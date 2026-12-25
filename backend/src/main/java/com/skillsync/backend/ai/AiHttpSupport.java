package com.skillsync.backend.ai;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;

import java.net.http.HttpClient;
import java.net.http.HttpHeaders;
import java.time.Duration;
import java.util.Locale;

final class AiHttpSupport {

    private AiHttpSupport() {
    }

    static HttpClient createHttpClient(int connectTimeoutSeconds) {
        int safeSeconds = Math.max(1, connectTimeoutSeconds);
        return HttpClient.newBuilder()
                .version(HttpClient.Version.HTTP_1_1)
                .connectTimeout(Duration.ofSeconds(safeSeconds))
                .build();
    }

    static boolean isApiKeySet(String apiKey, String placeholder) {
        if (apiKey == null) {
            return false;
        }
        String trimmed = apiKey.trim();
        return !trimmed.isEmpty() && (placeholder == null || !trimmed.equals(placeholder));
    }

    static String redactSecrets(String value, String... secrets) {
        if (value == null || value.isBlank()) {
            return "no error message returned";
        }
        String redacted = value;
        if (secrets != null) {
            for (String secret : secrets) {
                if (secret != null && !secret.isBlank()) {
                    redacted = redacted.replace(secret, "[REDACTED]");
                    redacted = redacted.replace(secret.trim(), "[REDACTED]");
                }
            }
        }
        return redacted;
    }

    static String extractJsonErrorMessage(ObjectMapper objectMapper, String body, String secretToRedact) {
        if (body == null || body.isBlank()) {
            return "no error message returned";
        }
        try {
            JsonNode root = objectMapper.readTree(body);
            JsonNode errorNode = root.path("error");
            if (errorNode.isTextual() && !errorNode.asText().isBlank()) {
                return redactSecrets(errorNode.asText(), secretToRedact);
            }
            JsonNode messageNode = errorNode.path("message");
            if (messageNode.isTextual() && !messageNode.asText().isBlank()) {
                return redactSecrets(messageNode.asText(), secretToRedact);
            }
        } catch (Exception ignored) {
            // Fall through to redacted raw excerpt.
        }
        String excerpt = body.length() > 300 ? body.substring(0, 300) : body;
        return redactSecrets(excerpt, secretToRedact);
    }

    static Long parseRetryAfterSeconds(HttpHeaders headers) {
        if (headers == null) {
            return null;
        }
        return headers.firstValue("Retry-After")
                .map(String::trim)
                .map(value -> {
                    try {
                        long seconds = Long.parseLong(value);
                        return seconds >= 0 ? seconds : null;
                    } catch (NumberFormatException ignored) {
                        return null;
                    }
                })
                .orElse(null);
    }

    static boolean looksLikeQuotaExhausted(String body, String errorMessage) {
        String combined = ((body == null ? "" : body) + " " + (errorMessage == null ? "" : errorMessage))
                .toLowerCase(Locale.ROOT);
        return combined.contains("insufficient_quota")
                || combined.contains("quota exceeded")
                || combined.contains("exceeded your current quota")
                || combined.contains("billing")
                || combined.contains("limit: 0")
                || (combined.contains("resource_exhausted") && combined.contains("quota"));
    }

    static String stripTrailingSlash(String url) {
        if (url == null) {
            return "";
        }
        String trimmed = url.trim();
        while (trimmed.endsWith("/")) {
            trimmed = trimmed.substring(0, trimmed.length() - 1);
        }
        return trimmed;
    }

    static String normalizeOpenAiRole(String role) {
        if (role == null) {
            return "user";
        }
        String normalized = role.trim().toLowerCase(Locale.ROOT);
        if ("model".equals(normalized) || "ai".equals(normalized) || "assistant".equals(normalized)) {
            return "assistant";
        }
        if ("system".equals(normalized)) {
            return "system";
        }
        return "user";
    }
}
