package com.skillsync.backend.controller;

import com.skillsync.backend.DTO.chat.*;
import com.skillsync.backend.entity.User;
import com.skillsync.backend.service.ChatService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/conversations")
public class ChatController {

    private final ChatService chatService;

    public ChatController(ChatService chatService) {
        this.chatService = chatService;
    }

    private User validateUser(User user) {
        if (user == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "User is not authenticated");
        }
        return user;
    }

    @GetMapping
    public ResponseEntity<List<ConversationResponse>> getConversations(@AuthenticationPrincipal User user) {
        User authenticatedUser = validateUser(user);
        List<ConversationResponse> conversations = chatService.getUserConversations(authenticatedUser);
        return ResponseEntity.ok(conversations);
    }

    @PostMapping
    public ResponseEntity<ConversationDetailResponse> createConversation(
            @AuthenticationPrincipal User user,
            @Valid @RequestBody(required = false) CreateConversationRequest request) {
        User authenticatedUser = validateUser(user);
        if (request == null) {
            request = new CreateConversationRequest();
        }
        ConversationDetailResponse response = chatService.createConversation(authenticatedUser, request);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @GetMapping("/provider-status")
    public ResponseEntity<Map<String, Object>> getProviderStatus(@AuthenticationPrincipal User user) {
        validateUser(user);
        return ResponseEntity.ok(chatService.getProviderStatus());
    }

    @GetMapping("/{id}")
    public ResponseEntity<ConversationDetailResponse> getConversation(
            @AuthenticationPrincipal User user,
            @PathVariable Long id) {
        User authenticatedUser = validateUser(user);
        ConversationDetailResponse response = chatService.getConversation(authenticatedUser, id);
        return ResponseEntity.ok(response);
    }

    @PostMapping("/{id}/messages")
    public ResponseEntity<MessageResponse> sendMessage(
            @AuthenticationPrincipal User user,
            @PathVariable Long id,
            @Valid @RequestBody SendMessageRequest request) {
        User authenticatedUser = validateUser(user);
        MessageResponse response = chatService.sendMessage(authenticatedUser, id, request);
        return ResponseEntity.ok(response);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteConversation(
            @AuthenticationPrincipal User user,
            @PathVariable Long id) {
        User authenticatedUser = validateUser(user);
        chatService.deleteConversation(authenticatedUser, id);
        return ResponseEntity.ok(Map.of("message", "Conversation deleted successfully", "id", id));
    }

    @ExceptionHandler(ResponseStatusException.class)
    public ResponseEntity<Map<String, String>> handleResponseStatusException(ResponseStatusException ex) {
        String message = ex.getReason() != null && !ex.getReason().isBlank()
                ? ex.getReason()
                : "Request could not be completed";
        return ResponseEntity.status(ex.getStatusCode()).body(Map.of("message", message));
    }
}
