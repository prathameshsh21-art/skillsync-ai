package com.skillsync.backend;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.skillsync.backend.DTO.resume.ResumeAnalysisResponse;
import com.skillsync.backend.ai.AiProviderRouter;
import com.skillsync.backend.ai.AiRequest;
import com.skillsync.backend.ai.AiResult;
import com.skillsync.backend.entity.Candidate;
import com.skillsync.backend.entity.Resume;
import com.skillsync.backend.entity.ResumeAnalysis;
import com.skillsync.backend.repository.ResumeAnalysisRepository;
import com.skillsync.backend.service.ResumeAnalysisService;
import com.skillsync.backend.service.ResumeParserService;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.pdmodel.PDPage;
import org.apache.pdfbox.pdmodel.PDPageContentStream;
import org.apache.pdfbox.pdmodel.font.PDType1Font;
import org.apache.poi.xwpf.usermodel.XWPFDocument;
import org.apache.poi.xwpf.usermodel.XWPFParagraph;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import java.io.ByteArrayOutputStream;
import java.nio.charset.StandardCharsets;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

public class ResumeParserAndAnalysisTest {

    private final ResumeParserService parserService = new ResumeParserService();

    @Test
    @DisplayName("PDFBox extracts readable text from a valid PDF resume")
    public void extractsTextFromValidPdf() throws Exception {
        byte[] pdfBytes = createPdfBytes(
                "Asha Rao - Backend Engineer. Skills: Java 17, Spring Boot, MySQL, REST APIs, Docker, JUnit."
        );

        String extracted = parserService.extractText(pdfBytes, "PDF");

        assertTrue(extracted.contains("Asha Rao"));
        assertTrue(extracted.contains("Spring Boot"));
        assertTrue(extracted.contains("MySQL"));
    }

    @Test
    @DisplayName("Apache POI extracts readable text from a valid DOCX resume")
    public void extractsTextFromValidDocx() throws Exception {
        byte[] docxBytes = createDocxBytes(
                "Rohan Verma - Full Stack Developer. Skills: React, JavaScript, Java, Spring Security, PostgreSQL."
        );

        String extracted = parserService.extractText(docxBytes, "DOCX");

        assertTrue(extracted.contains("Rohan Verma"));
        assertTrue(extracted.contains("React"));
        assertTrue(extracted.contains("Spring Security"));
    }

    @Test
    @DisplayName("Blank or image-only PDF is rejected with clear OCR-not-supported message")
    public void rejectsBlankOrImageOnlyPdf() throws Exception {
        byte[] blankPdf = createBlankPdfBytes();

        ResponseStatusException ex = assertThrows(
                ResponseStatusException.class,
                () -> parserService.extractText(blankPdf, "PDF")
        );

        assertEquals(HttpStatus.BAD_REQUEST, ex.getStatusCode());
        assertNotNull(ex.getReason());
        assertTrue(ex.getReason().toLowerCase().contains("ocr"));
    }

    @Test
    @DisplayName("Corrupted PDF and DOCX bytes are rejected with 400 Bad Request")
    public void rejectsCorruptedDocuments() {
        byte[] badPdf = "%PDF-1.4\ncorrupted-binary-payload".getBytes(StandardCharsets.UTF_8);
        byte[] badDocx = new byte[]{0x50, 0x4B, 0x03, 0x04, 0x00, 0x01, 0x02};

        ResponseStatusException pdfEx = assertThrows(
                ResponseStatusException.class,
                () -> parserService.extractText(badPdf, "PDF")
        );
        assertEquals(HttpStatus.BAD_REQUEST, pdfEx.getStatusCode());

        ResponseStatusException docxEx = assertThrows(
                ResponseStatusException.class,
                () -> parserService.extractText(badDocx, "DOCX")
        );
        assertEquals(HttpStatus.BAD_REQUEST, docxEx.getStatusCode());
    }

    @Test
    @DisplayName("ResumeAnalysisService parses valid structured JSON including JD comparison")
    public void parsesValidStructuredAnalysisWithJobDescription() {
        AiProviderRouter router = mock(AiProviderRouter.class);
        ResumeAnalysisRepository repo = mock(ResumeAnalysisRepository.class);
        ResumeAnalysisService service = new ResumeAnalysisService(router, repo, new ObjectMapper());

        String validJson = """
                {
                  "overallScore": 78,
                  "skillsIdentified": ["Java 17", "Spring Boot", "MySQL"],
                  "missingSkills": ["Kubernetes", "Redis"],
                  "strengths": ["Clear backend project architecture"],
                  "weaknesses": ["Missing quantified impact metrics"],
                  "improvementSuggestions": ["Add latency or throughput metrics to project bullets"],
                  "sectionFeedback": {
                    "summary": "Concise target role statement.",
                    "skills": "Strong core Java stack.",
                    "projects": "Good REST API coverage.",
                    "experience": "Add internship outcomes.",
                    "education": "Degree details are clear."
                  },
                  "jobMatch": {
                    "matchSummary": "Strong Java backend fit with minor cloud-native gaps.",
                    "matchingSkills": ["Java 17", "Spring Boot", "MySQL"],
                    "missingSkills": ["Kubernetes"],
                    "relevantKeywords": ["REST API", "JWT"],
                    "experienceAlignment": "Aligned with entry-level backend engineer expectations.",
                    "areasToImprove": ["Add Kubernetes deployment notes"],
                    "tailoringRecommendations": ["Highlight Spring Security JWT work near the top."]
                  }
                }
                """;

        when(router.generate(any(AiRequest.class)))
                .thenReturn(new AiResult(validJson, "groq", "llama-3.3-70b-versatile", false, 240L));
        when(repo.save(any(ResumeAnalysis.class))).thenAnswer(inv -> {
            ResumeAnalysis saved = inv.getArgument(0);
            saved.setId(42L);
            return saved;
        });

        Resume resume = new Resume();
        resume.setId(7L);
        resume.setOriginalFilename("asha_resume.pdf");
        resume.setExtractedText("Asha Rao Java 17 Spring Boot MySQL REST APIs.");

        Candidate candidate = new Candidate();
        candidate.setTargetDomain("Backend Engineer");
        candidate.setSkills("Java, Spring Boot");

        ResumeAnalysisResponse response = service.analyzeAndSave(
                resume,
                candidate,
                "Looking for a Backend Engineer with Java 17, Spring Boot, MySQL, and Kubernetes."
        );

        assertEquals(42L, response.getId());
        assertEquals(7L, response.getResumeId());
        assertEquals(78, response.getOverallScore());
        assertTrue(response.getScoreDisclaimer().toLowerCase().contains("estimated skillsync"));
        assertTrue(response.isJobDescriptionProvided());
        assertNotNull(response.getJobMatch());
        assertEquals("groq", response.getAiProvider());
        assertTrue(response.getSkillsIdentified().contains("Spring Boot"));
        verify(repo).save(any(ResumeAnalysis.class));
    }

    @Test
    @DisplayName("Malformed AI JSON or out-of-range score returns 502 and is never saved")
    public void rejectsMalformedAiResponseWithoutSaving() {
        AiProviderRouter router = mock(AiProviderRouter.class);
        ResumeAnalysisRepository repo = mock(ResumeAnalysisRepository.class);
        ResumeAnalysisService service = new ResumeAnalysisService(router, repo, new ObjectMapper());

        Resume resume = new Resume();
        resume.setId(8L);
        resume.setOriginalFilename("resume.pdf");
        resume.setExtractedText("Java developer resume content with sufficient characters.");

        when(router.generate(any(AiRequest.class)))
                .thenReturn(new AiResult("not valid json at all", "groq", "llama-3.3-70b-versatile", false, 100L));

        ResponseStatusException nonJsonEx = assertThrows(
                ResponseStatusException.class,
                () -> service.analyzeAndSave(resume, null, null)
        );
        assertEquals(HttpStatus.BAD_GATEWAY, nonJsonEx.getStatusCode());

        when(router.generate(any(AiRequest.class)))
                .thenReturn(new AiResult("{\"overallScore\": 150, \"skillsIdentified\": []}", "groq", "llama-3.3-70b-versatile", false, 100L));

        ResponseStatusException rangeEx = assertThrows(
                ResponseStatusException.class,
                () -> service.analyzeAndSave(resume, null, null)
        );
        assertEquals(HttpStatus.BAD_GATEWAY, rangeEx.getStatusCode());

        verify(repo, never()).save(any(ResumeAnalysis.class));
    }

    static byte[] createPdfBytes(String text) throws Exception {
        try (PDDocument doc = new PDDocument(); ByteArrayOutputStream baos = new ByteArrayOutputStream()) {
            PDPage page = new PDPage();
            doc.addPage(page);
            try (PDPageContentStream stream = new PDPageContentStream(doc, page)) {
                stream.beginText();
                stream.setFont(PDType1Font.HELVETICA, 12);
                stream.newLineAtOffset(50, 700);
                stream.showText(text);
                stream.endText();
            }
            doc.save(baos);
            return baos.toByteArray();
        }
    }

    static byte[] createBlankPdfBytes() throws Exception {
        try (PDDocument doc = new PDDocument(); ByteArrayOutputStream baos = new ByteArrayOutputStream()) {
            doc.addPage(new PDPage());
            doc.save(baos);
            return baos.toByteArray();
        }
    }

    static byte[] createDocxBytes(String text) throws Exception {
        try (XWPFDocument doc = new XWPFDocument(); ByteArrayOutputStream baos = new ByteArrayOutputStream()) {
            XWPFParagraph paragraph = doc.createParagraph();
            paragraph.createRun().setText(text);
            doc.write(baos);
            return baos.toByteArray();
        }
    }
}
