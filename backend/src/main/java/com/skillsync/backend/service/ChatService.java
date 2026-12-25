package com.skillsync.backend.service;

import com.skillsync.backend.DTO.chat.*;
import com.skillsync.backend.ai.AiProviderException;
import com.skillsync.backend.ai.AiProviderRouter;
import com.skillsync.backend.ai.AiRequest;
import com.skillsync.backend.ai.AiResult;
import com.skillsync.backend.entity.*;
import com.skillsync.backend.repository.CandidateRepository;
import com.skillsync.backend.repository.ConversationMessageRepository;
import com.skillsync.backend.repository.ConversationRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
public class ChatService {

    private final ConversationRepository conversationRepository;
    private final ConversationMessageRepository messageRepository;
    private final CandidateRepository candidateRepository;
    private final AiProviderRouter aiProviderRouter;

    public ChatService(ConversationRepository conversationRepository,
                       ConversationMessageRepository messageRepository,
                       CandidateRepository candidateRepository,
                       AiProviderRouter aiProviderRouter) {
        this.conversationRepository = conversationRepository;
        this.messageRepository = messageRepository;
        this.candidateRepository = candidateRepository;
        this.aiProviderRouter = aiProviderRouter;
    }

    @Transactional(readOnly = true)
    public List<ConversationResponse> getUserConversations(User user) {
        List<Conversation> conversations = conversationRepository.findByUserOrderByUpdatedAtDesc(user);
        return conversations.stream().map(conv -> {
            String preview = "";
            List<ConversationMessage> messages = messageRepository.findByConversationOrderBySequenceNumberAsc(conv);
            if (!messages.isEmpty()) {
                ConversationMessage lastMsg = messages.get(messages.size() - 1);
                preview = lastMsg.getContent();
                if (preview.length() > 60) {
                    preview = preview.substring(0, 57) + "...";
                }
            }
            return new ConversationResponse(
                    conv.getId(),
                    conv.getTitle(),
                    conv.getStatus(),
                    preview,
                    conv.getCreatedAt(),
                    conv.getUpdatedAt()
            );
        }).collect(Collectors.toList());
    }

    @Transactional
    public ConversationDetailResponse createConversation(User user, CreateConversationRequest request) {
        String title = request.getTitle();
        if (title == null || title.trim().isEmpty()) {
            if (request.getInitialMessage() != null && !request.getInitialMessage().trim().isEmpty()) {
                title = generateTitleFromMessage(request.getInitialMessage());
            } else {
                title = "New Career Chat";
            }
        }

        Conversation conversation = new Conversation(user, title);
        conversation = conversationRepository.save(conversation);

        List<MessageResponse> messageResponses = new ArrayList<>();

        if (request.getInitialMessage() != null && !request.getInitialMessage().trim().isEmpty()) {
            MessageResponse aiResponse = processUserMessage(user, conversation, request.getInitialMessage().trim());
            // Add both user message and AI message to detail
            List<ConversationMessage> msgs = messageRepository.findByConversationOrderBySequenceNumberAsc(conversation);
            for (ConversationMessage m : msgs) {
                messageResponses.add(new MessageResponse(
                        m.getId(),
                        m.getSender().name(),
                        m.getContent(),
                        m.getSequenceNumber(),
                        m.getTimestamp()
                ));
            }
        }

        return new ConversationDetailResponse(
                conversation.getId(),
                conversation.getTitle(),
                conversation.getStatus(),
                conversation.getCreatedAt(),
                conversation.getUpdatedAt(),
                messageResponses
        );
    }

    @Transactional(readOnly = true)
    public ConversationDetailResponse getConversation(User user, Long conversationId) {
        Conversation conversation = conversationRepository.findByIdAndUser(conversationId, user)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Conversation not found or access denied"));

        List<ConversationMessage> messages = messageRepository.findByConversationOrderBySequenceNumberAsc(conversation);

        List<MessageResponse> messageResponses = messages.stream().map(m -> new MessageResponse(
                m.getId(),
                m.getSender().name(),
                m.getContent(),
                m.getSequenceNumber(),
                m.getTimestamp()
        )).collect(Collectors.toList());

        return new ConversationDetailResponse(
                conversation.getId(),
                conversation.getTitle(),
                conversation.getStatus(),
                conversation.getCreatedAt(),
                conversation.getUpdatedAt(),
                messageResponses
        );
    }

    @Transactional
    public MessageResponse sendMessage(User user, Long conversationId, SendMessageRequest request) {
        Conversation conversation = conversationRepository.findByIdAndUser(conversationId, user)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Conversation not found or access denied"));

        return processUserMessage(user, conversation, request.getMessage().trim());
    }

    @Transactional
    public void deleteConversation(User user, Long conversationId) {
        Conversation conversation = conversationRepository.findByIdAndUser(conversationId, user)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Conversation not found or access denied"));

        conversationRepository.delete(conversation);
    }

    private MessageResponse processUserMessage(User user, Conversation conversation, String userMessageText) {
        List<ConversationMessage> existingMessages = messageRepository.findByConversationOrderBySequenceNumberAsc(conversation);
        int nextSeq = existingMessages.size() + 1;

        // Auto-update title if it's currently a default generic title and this is the first interaction
        if (("New Career Chat".equalsIgnoreCase(conversation.getTitle()) || "New Conversation".equalsIgnoreCase(conversation.getTitle()))
                && existingMessages.isEmpty()) {
            conversation.setTitle(generateTitleFromMessage(userMessageText));
        }

        // Save User Message
        ConversationMessage userMsg = new ConversationMessage(conversation, MessageSender.USER, userMessageText, nextSeq);
        messageRepository.save(userMsg);

        // Build recent context window (last 12 messages prior to current)
        List<AiRequest.ChatTurn> historyTurns = new ArrayList<>();
        int startIndex = Math.max(0, existingMessages.size() - 12);
        for (int i = startIndex; i < existingMessages.size(); i++) {
            ConversationMessage m = existingMessages.get(i);
            historyTurns.add(new AiRequest.ChatTurn(
                    m.getSender() == MessageSender.AI ? "model" : "user",
                    m.getContent()
            ));
        }

        // Build system instruction with personalized SkillSync context
        String systemInstruction = buildSystemInstruction(user);

        // Call shared AI provider router before saving the AI turn so transient failures are never stored as AI messages
        AiResult aiResult;
        try {
            aiResult = aiProviderRouter.generate(new AiRequest(systemInstruction, historyTurns, userMessageText));
        } catch (AiProviderException e) {
            throw new ResponseStatusException(e.toHttpStatus(), e.getMessage(), e);
        }

        String aiResponseText = aiResult != null ? aiResult.getContent() : null;
        if (aiResponseText == null || aiResponseText.trim().isEmpty()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_GATEWAY,
                    "The AI service returned an empty response. Please try again."
            );
        }

        // Save AI Message
        ConversationMessage aiMsg = new ConversationMessage(conversation, MessageSender.AI, aiResponseText, nextSeq + 1);
        aiMsg = messageRepository.save(aiMsg);

        conversation.setUpdatedAt(LocalDateTime.now());
        conversationRepository.save(conversation);

        return new MessageResponse(
                aiMsg.getId(),
                aiMsg.getSender().name(),
                aiMsg.getContent(),
                aiMsg.getSequenceNumber(),
                aiMsg.getTimestamp(),
                aiResult.getProvider(),
                aiResult.isFallbackUsed()
        );
    }

    private String buildSystemInstruction(User user) {
        StringBuilder sb = new StringBuilder();
        sb.append("You are SkillSync AI, an intelligent, empathetic, and knowledgeable Personal Career & Learning Assistant.\n");
        sb.append("Your capabilities include:\n");
        sb.append("- Answering general educational and programming concepts clearly with crisp explanations and code snippets when helpful.\n");
        sb.append("- Explaining Java, Spring Boot, DSA, full-stack, and software engineering principles in detail.\n");
        sb.append("- Assisting with career path planning, skill gap analysis, and tailored learning roadmaps.\n");
        sb.append("- Formulating interview preparation questions and evaluating candidate answers.\n");
        sb.append("- Giving constructive resume improvement and project ideas.\n\n");
        sb.append("You should answer all questions helpfully (general educational questions, coding questions, career questions, interview preparation, etc.). Format responses cleanly using GitHub Markdown (headings, bullet points, code blocks where appropriate).\n\n");

        if (user != null) {
            sb.append("--- Current Student / Candidate Profile ---\n");
            sb.append("Name: ").append(user.getName() != null ? user.getName() : "Candidate").append("\n");

            Optional<Candidate> candidateOpt = candidateRepository.findByUser(user);
            if (candidateOpt.isPresent()) {
                Candidate c = candidateOpt.get();
                if (c.getDegree() != null && !c.getDegree().isEmpty()) {
                    sb.append("Degree: ").append(c.getDegree());
                    if (c.getBranch() != null) sb.append(" (").append(c.getBranch()).append(")");
                    sb.append("\n");
                }
                if (c.getCollege() != null && !c.getCollege().isEmpty()) {
                    sb.append("College: ").append(c.getCollege()).append("\n");
                }
                if (c.getTargetDomain() != null && !c.getTargetDomain().isEmpty()) {
                    sb.append("Target Career Domain: ").append(c.getTargetDomain()).append("\n");
                }
                if (c.getCurrentDomain() != null && !c.getCurrentDomain().isEmpty()) {
                    sb.append("Current Focus Domain: ").append(c.getCurrentDomain()).append("\n");
                }
                if (c.getSkills() != null && !c.getSkills().isEmpty()) {
                    sb.append("Current Skills: ").append(c.getSkills()).append("\n");
                }
                if (c.getExperienceYears() != null && c.getExperienceYears() > 0) {
                    sb.append("Experience: ").append(c.getExperienceYears()).append(" years\n");
                }
            }
            sb.append("-------------------------------------------\n");
            sb.append("Personalize career guidance and learning suggestions using the candidate's profile whenever relevant, but answer general inquiries directly.\n");
        }

        return sb.toString();
    }

    public java.util.Map<String, Object> getProviderStatus() {
        return aiProviderRouter.getProviderStatus();
    }

    private String generateTitleFromMessage(String message) {
        if (message == null || message.trim().isEmpty()) {
            return "New Career Chat";
        }
        String cleaned = message.trim().replaceAll("[\\r\\n]+", " ");
        if (cleaned.length() > 40) {
            cleaned = cleaned.substring(0, 37) + "...";
        }
        return cleaned;
    }
}
