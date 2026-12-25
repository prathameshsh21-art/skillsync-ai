package com.skillsync.backend;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.skillsync.backend.DTO.RegisterRequest;
import com.skillsync.backend.ai.AiErrorType;
import com.skillsync.backend.ai.AiProviderException;
import com.skillsync.backend.ai.AiProviderRouter;
import com.skillsync.backend.ai.AiRequest;
import com.skillsync.backend.ai.AiResult;
import com.skillsync.backend.repository.CandidateRepository;
import com.skillsync.backend.repository.ConversationRepository;
import com.skillsync.backend.repository.ResumeAnalysisRepository;
import com.skillsync.backend.repository.ResumeRepository;
import com.skillsync.backend.repository.UserRepository;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import java.nio.charset.StandardCharsets;
import java.util.Map;

import static org.hamcrest.Matchers.containsString;
import static org.hamcrest.Matchers.hasSize;
import static org.hamcrest.Matchers.is;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.multipart;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
public class ResumeControllerIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private ResumeAnalysisRepository resumeAnalysisRepository;

    @Autowired
    private ResumeRepository resumeRepository;

    @Autowired
    private ConversationRepository conversationRepository;

    @Autowired
    private CandidateRepository candidateRepository;

    @Autowired
    private UserRepository userRepository;

    @MockitoBean
    private AiProviderRouter aiProviderRouter;

    @BeforeEach
    public void cleanBefore() {
        cleanAll();
    }

    @AfterEach
    public void cleanAfter() {
        cleanAll();
    }

    private void cleanAll() {
        resumeAnalysisRepository.deleteAll();
        resumeRepository.deleteAll();
        conversationRepository.deleteAll();
        candidateRepository.deleteAll();
        userRepository.deleteAll();
    }

    @Test
    @DisplayName("Upload validates auth, PDF/DOCX types, empty, oversized, and corrupted files")
    public void uploadValidationRules() throws Exception {
        byte[] pdfBytes = ResumeParserAndAnalysisTest.createPdfBytes(
                "Priya Nair - Software Engineer. Skills: Java 17, Spring Boot, MySQL, React, Docker."
        );
        byte[] docxBytes = ResumeParserAndAnalysisTest.createDocxBytes(
                "Priya Nair - Software Engineer. Skills: Java 17, Spring Boot, MySQL, React, Docker."
        );

        MockMultipartFile unauthPdf = new MockMultipartFile("file", "resume.pdf", "application/pdf", pdfBytes);
        mockMvc.perform(multipart("/api/resumes/upload").file(unauthPdf))
                .andExpect(status().isUnauthorized());

        String token = registerAndToken("Priya Nair", "priya.upload@skillsync.ai", "priyaPass123");

        MockMultipartFile validPdf = new MockMultipartFile("file", "priya_resume.pdf", "application/pdf", pdfBytes);
        mockMvc.perform(multipart("/api/resumes/upload")
                        .file(validPdf)
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.originalFilename", is("priya_resume.pdf")))
                .andExpect(jsonPath("$.fileType", is("PDF")))
                .andExpect(jsonPath("$.processingStatus", is("PARSED")));

        MockMultipartFile validDocx = new MockMultipartFile(
                "file",
                "priya_resume.docx",
                "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
                docxBytes
        );
        mockMvc.perform(multipart("/api/resumes/upload")
                        .file(validDocx)
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.fileType", is("DOCX")))
                .andExpect(jsonPath("$.processingStatus", is("PARSED")));

        MockMultipartFile unsupportedTxt = new MockMultipartFile(
                "file", "notes.txt", "text/plain", "Plain text resume".getBytes(StandardCharsets.UTF_8)
        );
        mockMvc.perform(multipart("/api/resumes/upload")
                        .file(unsupportedTxt)
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isBadRequest());

        MockMultipartFile emptyPdf = new MockMultipartFile("file", "empty.pdf", "application/pdf", new byte[0]);
        mockMvc.perform(multipart("/api/resumes/upload")
                        .file(emptyPdf)
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isBadRequest());

        byte[] oversized = new byte[(5 * 1024 * 1024) + 1024];
        oversized[0] = '%';
        oversized[1] = 'P';
        oversized[2] = 'D';
        oversized[3] = 'F';
        MockMultipartFile oversizedPdf = new MockMultipartFile("file", "huge.pdf", "application/pdf", oversized);
        mockMvc.perform(multipart("/api/resumes/upload")
                        .file(oversizedPdf)
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isPayloadTooLarge());

        MockMultipartFile corruptedPdf = new MockMultipartFile(
                "file", "broken.pdf", "application/pdf", "%PDF-1.4\nbroken".getBytes(StandardCharsets.UTF_8)
        );
        mockMvc.perform(multipart("/api/resumes/upload")
                        .file(corruptedPdf)
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isBadRequest());
    }

    @Test
    @DisplayName("Candidate ownership blocks reading, downloading, deleting, or analyzing another user's resume")
    public void enforcesStrictCandidateOwnership() throws Exception {
        String ownerToken = registerAndToken("Owner One", "owner.resume@skillsync.ai", "ownerPass123");
        String otherToken = registerAndToken("Other Two", "other.resume@skillsync.ai", "otherPass123");

        byte[] pdfBytes = ResumeParserAndAnalysisTest.createPdfBytes(
                "Owner One - Java Backend Developer. Skills: Java 17, Spring Boot, JPA, MySQL."
        );
        long resumeId = uploadResumeAndReturnId(ownerToken, "owner_cv.pdf", pdfBytes);

        mockMvc.perform(get("/api/resumes")
                        .header("Authorization", "Bearer " + ownerToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(1)));

        mockMvc.perform(get("/api/resumes/" + resumeId + "/download")
                        .header("Authorization", "Bearer " + ownerToken))
                .andExpect(status().isOk())
                .andExpect(header().string("Content-Disposition", containsString("attachment")));

        when(aiProviderRouter.generate(any(AiRequest.class)))
                .thenReturn(new AiResult(validAiJsonResponse(), "groq", "llama-3.3-70b-versatile", false, 150L));

        MvcResult analysisResult = mockMvc.perform(post("/api/resumes/" + resumeId + "/analyze")
                        .header("Authorization", "Bearer " + ownerToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{}"))
                .andExpect(status().isOk())
                .andReturn();
        long analysisId = objectMapper.readTree(analysisResult.getResponse().getContentAsString()).get("id").asLong();

        // Another user cannot view, download, analyze, list analyses, view analysis, or delete
        mockMvc.perform(get("/api/resumes/" + resumeId)
                        .header("Authorization", "Bearer " + otherToken))
                .andExpect(status().isNotFound());

        mockMvc.perform(get("/api/resumes/" + resumeId + "/download")
                        .header("Authorization", "Bearer " + otherToken))
                .andExpect(status().isNotFound());

        mockMvc.perform(post("/api/resumes/" + resumeId + "/analyze")
                        .header("Authorization", "Bearer " + otherToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{}"))
                .andExpect(status().isNotFound());

        mockMvc.perform(get("/api/resumes/" + resumeId + "/analyses")
                        .header("Authorization", "Bearer " + otherToken))
                .andExpect(status().isNotFound());

        mockMvc.perform(get("/api/analyses/" + analysisId)
                        .header("Authorization", "Bearer " + otherToken))
                .andExpect(status().isNotFound());

        mockMvc.perform(delete("/api/resumes/" + resumeId)
                        .header("Authorization", "Bearer " + otherToken))
                .andExpect(status().isNotFound());

        // Owner can delete their own resume
        mockMvc.perform(delete("/api/resumes/" + resumeId)
                        .header("Authorization", "Bearer " + ownerToken))
                .andExpect(status().isOk());

        assertEquals(0, resumeRepository.count());
    }

    @Test
    @DisplayName("AI analysis saves valid results and never persists malformed, timed-out, or quota-exhausted failures")
    public void handlesAiSuccessAndFailureSafely() throws Exception {
        String token = registerAndToken("Ananya Sen", "ananya.ai@skillsync.ai", "ananyaPass123");
        byte[] pdfBytes = ResumeParserAndAnalysisTest.createPdfBytes(
                "Ananya Sen - Java & React Engineer. Projects: SkillSync Career Platform using Spring Boot and MySQL."
        );
        long resumeId = uploadResumeAndReturnId(token, "ananya_cv.pdf", pdfBytes);

        // 1. Malformed AI output -> 502, nothing persisted
        when(aiProviderRouter.generate(any(AiRequest.class)))
                .thenReturn(new AiResult("{invalid json", "groq", "llama-3.3-70b-versatile", false, 90L));

        mockMvc.perform(post("/api/resumes/" + resumeId + "/analyze")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{}"))
                .andExpect(status().isBadGateway());
        assertEquals(0, resumeAnalysisRepository.count());

        // 2. Provider timeout -> 504, nothing persisted
        when(aiProviderRouter.generate(any(AiRequest.class)))
                .thenThrow(new AiProviderException("groq", AiErrorType.TIMEOUT, 504, "Groq request timed out."));

        mockMvc.perform(post("/api/resumes/" + resumeId + "/analyze")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{}"))
                .andExpect(status().isGatewayTimeout());
        assertEquals(0, resumeAnalysisRepository.count());

        // 3. Quota exhausted -> 429, nothing persisted
        when(aiProviderRouter.generate(any(AiRequest.class)))
                .thenThrow(new AiProviderException("groq", AiErrorType.QUOTA_EXHAUSTED, 429, "Quota exhausted."));

        mockMvc.perform(post("/api/resumes/" + resumeId + "/analyze")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{}"))
                .andExpect(status().isTooManyRequests());
        assertEquals(0, resumeAnalysisRepository.count());

        // 4. Valid AI response with Job Description -> 200, saved and retrievable
        when(aiProviderRouter.generate(any(AiRequest.class)))
                .thenReturn(new AiResult(validAiJsonResponse(), "groq", "llama-3.3-70b-versatile", false, 180L));

        MvcResult success = mockMvc.perform(post("/api/resumes/" + resumeId + "/analyze")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "jobDescription",
                                "Hiring Java Spring Boot developer with React, Docker, and MySQL experience."
                        ))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.overallScore", is(82)))
                .andExpect(jsonPath("$.jobDescriptionProvided", is(true)))
                .andExpect(jsonPath("$.aiProvider", is("groq")))
                .andReturn();

        JsonNode created = objectMapper.readTree(success.getResponse().getContentAsString());
        long analysisId = created.get("id").asLong();
        assertTrue(created.get("scoreDisclaimer").asText().toLowerCase().contains("estimated skillsync"));
        assertEquals(1, resumeAnalysisRepository.count());

        mockMvc.perform(get("/api/resumes/" + resumeId + "/analyses")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(1)));

        mockMvc.perform(get("/api/analyses/" + analysisId)
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id", is((int) analysisId)));
    }

    private long uploadResumeAndReturnId(String token, String filename, byte[] pdfBytes) throws Exception {
        MockMultipartFile file = new MockMultipartFile("file", filename, "application/pdf", pdfBytes);
        MvcResult result = mockMvc.perform(multipart("/api/resumes/upload")
                        .file(file)
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isCreated())
                .andReturn();
        return objectMapper.readTree(result.getResponse().getContentAsString()).get("id").asLong();
    }

    private String registerAndToken(String name, String email, String password) throws Exception {
        RegisterRequest req = new RegisterRequest();
        req.setName(name);
        req.setEmail(email);
        req.setPassword(password);

        MvcResult result = mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(req)))
                .andExpect(status().isOk())
                .andReturn();
        return objectMapper.readTree(result.getResponse().getContentAsString()).get("token").asText();
    }

    private String validAiJsonResponse() {
        return """
                {
                  "overallScore": 82,
                  "skillsIdentified": ["Java 17", "Spring Boot", "MySQL", "React"],
                  "missingSkills": ["Docker"],
                  "strengths": ["Clear full-stack project alignment"],
                  "weaknesses": ["No containerization experience listed"],
                  "improvementSuggestions": ["Add unit test coverage metrics and Docker setup details"],
                  "sectionFeedback": {
                    "summary": "Clear career objective.",
                    "skills": "Relevant Java and React skills.",
                    "projects": "Strong capstone project.",
                    "experience": "Quantify project impact.",
                    "education": "Complete."
                  },
                  "jobMatch": {
                    "matchSummary": "Strong match on Java, Spring Boot, React, and MySQL.",
                    "matchingSkills": ["Java 17", "Spring Boot", "React", "MySQL"],
                    "missingSkills": ["Docker"],
                    "relevantKeywords": ["REST API", "JWT"],
                    "experienceAlignment": "Well aligned for junior full-stack roles.",
                    "areasToImprove": ["Add Docker containerization basics"],
                    "tailoringRecommendations": ["Mention Docker or container basics if practiced."]
                  }
                }
                """;
    }
}
