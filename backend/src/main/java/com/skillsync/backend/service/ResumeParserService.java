package com.skillsync.backend.service;

import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.text.PDFTextStripper;
import org.apache.poi.xwpf.usermodel.XWPFDocument;
import org.apache.poi.xwpf.usermodel.XWPFParagraph;
import org.apache.poi.xwpf.usermodel.XWPFTable;
import org.apache.poi.xwpf.usermodel.XWPFTableCell;
import org.apache.poi.xwpf.usermodel.XWPFTableRow;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.util.ArrayList;
import java.util.List;

@Service
public class ResumeParserService {

    private static final Logger log = LoggerFactory.getLogger(ResumeParserService.class);
    private static final int MIN_EXTRACTED_CHARS = 40;
    private static final int MIN_WORD_COUNT = 5;

    public String extractText(byte[] bytes, String fileType) {
        if (bytes == null || bytes.length == 0) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Cannot extract text from an empty file.");
        }

        String rawText;
        if ("PDF".equalsIgnoreCase(fileType)) {
            rawText = extractFromPdf(bytes);
        } else if ("DOCX".equalsIgnoreCase(fileType)) {
            rawText = extractFromDocx(bytes);
        } else {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Unsupported resume format: " + fileType);
        }

        String normalized = normalizeText(rawText);
        validateSufficientText(normalized, fileType);
        log.info("Resume text extracted successfully type={} chars={}", fileType, normalized.length());
        return normalized;
    }

    private String extractFromPdf(byte[] bytes) {
        try (PDDocument document = PDDocument.load(bytes)) {
            if (document.isEncrypted()) {
                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "Password-protected or encrypted PDFs cannot be parsed. Please upload an unlocked PDF."
                );
            }
            PDFTextStripper stripper = new PDFTextStripper();
            stripper.setSortByPosition(true);
            return stripper.getText(document);
        } catch (ResponseStatusException e) {
            throw e;
        } catch (IOException e) {
            log.warn("PDF parsing failed: {}", e.getClass().getSimpleName());
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "The uploaded PDF appears corrupted or unreadable."
            );
        } catch (Exception e) {
            log.warn("Unexpected PDF parsing failure: {}", e.getClass().getSimpleName());
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "The uploaded PDF could not be processed."
            );
        }
    }

    private String extractFromDocx(byte[] bytes) {
        try (ByteArrayInputStream bais = new ByteArrayInputStream(bytes);
             XWPFDocument document = new XWPFDocument(bais)) {
            StringBuilder sb = new StringBuilder();

            for (XWPFParagraph paragraph : document.getParagraphs()) {
                String text = paragraph.getText();
                if (text != null && !text.isBlank()) {
                    sb.append(text.trim()).append('\n');
                }
            }

            for (XWPFTable table : document.getTables()) {
                for (XWPFTableRow row : table.getRows()) {
                    List<String> cellTexts = new ArrayList<>();
                    for (XWPFTableCell cell : row.getTableCells()) {
                        String cellText = cell.getText();
                        if (cellText != null && !cellText.isBlank()) {
                            cellTexts.add(cellText.trim());
                        }
                    }
                    if (!cellTexts.isEmpty()) {
                        sb.append(String.join(" | ", cellTexts)).append('\n');
                    }
                }
            }

            return sb.toString();
        } catch (ResponseStatusException e) {
            throw e;
        } catch (Exception e) {
            log.warn("DOCX parsing failed: {}", e.getClass().getSimpleName());
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "The uploaded DOCX appears corrupted or is not a valid Word document."
            );
        }
    }

    String normalizeText(String raw) {
        if (raw == null) {
            return "";
        }
        String unifiedNewlines = raw.replace("\r\n", "\n").replace("\r", "\n");
        String[] lines = unifiedNewlines.split("\n");
        List<String> cleanedLines = new ArrayList<>();
        boolean previousBlank = false;

        for (String line : lines) {
            String collapsed = line.replaceAll("[\\t\\x0B\\f ]+", " ").trim();
            if (collapsed.isEmpty()) {
                if (!previousBlank && !cleanedLines.isEmpty()) {
                    cleanedLines.add("");
                    previousBlank = true;
                }
            } else {
                cleanedLines.add(collapsed);
                previousBlank = false;
            }
        }

        while (!cleanedLines.isEmpty() && cleanedLines.get(cleanedLines.size() - 1).isEmpty()) {
            cleanedLines.remove(cleanedLines.size() - 1);
        }

        return String.join("\n", cleanedLines);
    }

    private void validateSufficientText(String normalized, String fileType) {
        if (normalized.length() < MIN_EXTRACTED_CHARS) {
            String hint = "PDF".equalsIgnoreCase(fileType)
                    ? " If this is a scanned or image-only PDF, OCR is not supported yet—please upload a text-based PDF or DOCX."
                    : " Please upload a resume containing readable text.";
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Insufficient readable text could be extracted from the uploaded resume." + hint
            );
        }

        String alphaOnly = normalized.replaceAll("[^\\p{Alnum}\\s]", " ").trim();
        String[] words = alphaOnly.isEmpty() ? new String[0] : alphaOnly.split("\\s+");
        if (words.length < MIN_WORD_COUNT) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "The uploaded resume does not contain enough readable words for analysis. If it is image-only, OCR is not supported yet."
            );
        }
    }
}
