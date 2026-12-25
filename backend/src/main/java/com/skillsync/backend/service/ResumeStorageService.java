package com.skillsync.backend.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.Resource;
import org.springframework.core.io.UrlResource;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.Locale;
import java.util.Set;
import java.util.UUID;

@Service
public class ResumeStorageService {

    private static final String PDF_CONTENT_TYPE = "application/pdf";
    private static final String DOCX_CONTENT_TYPE = "application/vnd.openxmlformats-officedocument.wordprocessingml.document";
    private static final Set<String> ALLOWED_PDF_MIME_TYPES = Set.of(
            PDF_CONTENT_TYPE,
            "application/x-pdf",
            "application/octet-stream"
    );
    private static final Set<String> ALLOWED_DOCX_MIME_TYPES = Set.of(
            DOCX_CONTENT_TYPE,
            "application/octet-stream",
            "application/zip"
    );

    private final Path storageRoot;
    private final long maxFileSizeBytes;

    public ResumeStorageService(
            @Value("${resume.storage-dir:./uploads/resumes}") String storageDir,
            @Value("${resume.max-file-size-bytes:5242880}") long maxFileSizeBytes) {
        this.storageRoot = Paths.get(storageDir).toAbsolutePath().normalize();
        this.maxFileSizeBytes = Math.max(1024L, maxFileSizeBytes);
    }

    public ValidatedUpload validateAndRead(MultipartFile file) {
        if (file == null || file.isEmpty() || file.getSize() <= 0) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Uploaded resume file is empty.");
        }

        if (file.getSize() > maxFileSizeBytes) {
            throw new ResponseStatusException(
                    HttpStatus.PAYLOAD_TOO_LARGE,
                    "Resume file exceeds the maximum allowed size of " + (maxFileSizeBytes / (1024 * 1024)) + " MB."
            );
        }

        String sanitizedOriginal = sanitizeFilename(file.getOriginalFilename());
        String lowerName = sanitizedOriginal.toLowerCase(Locale.ROOT);
        String fileType;
        String canonicalContentType;

        if (lowerName.endsWith(".pdf")) {
            fileType = "PDF";
            canonicalContentType = PDF_CONTENT_TYPE;
        } else if (lowerName.endsWith(".docx")) {
            fileType = "DOCX";
            canonicalContentType = DOCX_CONTENT_TYPE;
        } else {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Unsupported file type. Only PDF (.pdf) and Word (.docx) resumes are supported."
            );
        }

        String declaredMime = file.getContentType() != null
                ? file.getContentType().trim().toLowerCase(Locale.ROOT)
                : "application/octet-stream";

        if ("PDF".equals(fileType) && !ALLOWED_PDF_MIME_TYPES.contains(declaredMime)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid MIME type for PDF resume.");
        }
        if ("DOCX".equals(fileType) && !ALLOWED_DOCX_MIME_TYPES.contains(declaredMime)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid MIME type for DOCX resume.");
        }

        byte[] bytes;
        try {
            bytes = file.getBytes();
        } catch (IOException e) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Unable to read uploaded file.", e);
        }

        if (bytes.length == 0) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Uploaded resume file is empty.");
        }
        if (bytes.length > maxFileSizeBytes) {
            throw new ResponseStatusException(
                    HttpStatus.PAYLOAD_TOO_LARGE,
                    "Resume file exceeds the maximum allowed size of " + (maxFileSizeBytes / (1024 * 1024)) + " MB."
            );
        }

        validateFileSignature(fileType, bytes);

        return new ValidatedUpload(sanitizedOriginal, fileType, canonicalContentType, bytes);
    }

    public String store(byte[] bytes, String fileType) {
        try {
            Files.createDirectories(storageRoot);
            String extension = "PDF".equals(fileType) ? "pdf" : "docx";
            String storedFilename = UUID.randomUUID() + "." + extension;
            Path target = resolveSafe(storedFilename);
            Files.write(target, bytes);
            return storedFilename;
        } catch (IOException e) {
            throw new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR, "Failed to store resume file safely.", e);
        }
    }

    public Resource loadAsResource(String storedFilename) {
        try {
            Path target = resolveSafe(storedFilename);
            if (!Files.exists(target) || !Files.isRegularFile(target)) {
                throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Stored resume file was not found.");
            }
            Resource resource = new UrlResource(target.toUri());
            if (!resource.exists() || !resource.isReadable()) {
                throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Stored resume file is not readable.");
            }
            return resource;
        } catch (ResponseStatusException e) {
            throw e;
        } catch (Exception e) {
            throw new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR, "Failed to load stored resume file.", e);
        }
    }

    public void deleteIfExists(String storedFilename) {
        if (storedFilename == null || storedFilename.isBlank()) {
            return;
        }
        try {
            Path target = resolveSafe(storedFilename);
            Files.deleteIfExists(target);
        } catch (Exception ignored) {
            // Best-effort cleanup of stored file
        }
    }

    private Path resolveSafe(String storedFilename) {
        if (storedFilename == null || storedFilename.isBlank()
                || storedFilename.contains("..")
                || storedFilename.contains("/")
                || storedFilename.contains("\\")) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid stored filename.");
        }
        Path resolved = storageRoot.resolve(storedFilename).normalize();
        if (!resolved.startsWith(storageRoot)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid file path.");
        }
        return resolved;
    }

    public String sanitizeFilename(String rawFilename) {
        if (rawFilename == null || rawFilename.isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Resume filename is missing.");
        }
        String normalized = rawFilename.replace('\\', '/');
        int lastSlash = normalized.lastIndexOf('/');
        String base = lastSlash >= 0 ? normalized.substring(lastSlash + 1) : normalized;
        base = base.replaceAll("[\\r\\n\\t\\p{Cntrl}]", "_").trim();
        if (base.isEmpty() || ".".equals(base) || "..".equals(base)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid resume filename.");
        }
        if (base.length() > 180) {
            int dotIdx = base.lastIndexOf('.');
            String ext = dotIdx > 0 ? base.substring(dotIdx) : "";
            base = base.substring(0, 180 - ext.length()) + ext;
        }
        return base;
    }

    private void validateFileSignature(String fileType, byte[] bytes) {
        if ("PDF".equals(fileType)) {
            // %PDF-
            if (bytes.length < 5
                    || bytes[0] != 0x25
                    || bytes[1] != 0x50
                    || bytes[2] != 0x44
                    || bytes[3] != 0x46
                    || bytes[4] != 0x2D) {
                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "File content does not match a valid PDF signature."
                );
            }
        } else if ("DOCX".equals(fileType)) {
            // ZIP local file header signature PK\x03\x04
            if (bytes.length < 4
                    || bytes[0] != 0x50
                    || bytes[1] != 0x4B
                    || bytes[2] != 0x03
                    || bytes[3] != 0x04) {
                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "File content does not match a valid DOCX archive signature."
                );
            }
        }
    }

    public static class ValidatedUpload {
        private final String originalFilename;
        private final String fileType;
        private final String contentType;
        private final byte[] bytes;

        public ValidatedUpload(String originalFilename, String fileType, String contentType, byte[] bytes) {
            this.originalFilename = originalFilename;
            this.fileType = fileType;
            this.contentType = contentType;
            this.bytes = bytes;
        }

        public String getOriginalFilename() {
            return originalFilename;
        }

        public String getFileType() {
            return fileType;
        }

        public String getContentType() {
            return contentType;
        }

        public byte[] getBytes() {
            return bytes;
        }
    }
}
