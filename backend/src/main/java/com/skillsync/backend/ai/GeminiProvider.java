package com.skillsync.backend.ai;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.node.ArrayNode;
import com.fasterxml.jackson.databind.node.ObjectNode;
import jakarta.annotation.PostConstruct;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Component;

import java.net.URI;
import java.net.URLEncoder;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.net.http.HttpTimeoutException;
import java.nio.charset.StandardCharsets;
import java.time.Duration;

@Component
public class GeminiProvider implements AiProvider {

    public static final String PROVIDER_NAME = "gemini";
    private static final Logger log = LoggerFactory.getLogger(GeminiProvider.class);

    private final ObjectMapper objectMapper;
    private final AiProperties properties;
    private final HttpClient httpClient;

    @Autowired
    public GeminiProvider(ObjectMapper objectMapper, AiProperties properties) {
        this(objectMapper, properties, AiHttpSupport.createHttpClient(properties.getConnectTimeoutSeconds()));
    }

    GeminiProvider(ObjectMapper objectMapper, AiProperties properties, HttpClient httpClient) {
        this.objectMapper = objectMapper;
        this.properties = properties;
        this.httpClient = httpClient;
    }

    @PostConstruct
    void logStatus() {
        log.info("AI provider '{}' configured={} model={}",
                PROVIDER_NAME, isConfigured(), properties.getGemini().getModel());
    }

    @Override
    public String getName() {
        return PROVIDER_NAME;
    }

    @Override
    public boolean isConfigured() {
        return AiHttpSupport.isApiKeySet(properties.getGemini().getApiKey(), "YOUR_GEMINI_API_KEY");
    }

    @Override
    public AiResult generate(AiRequest request) {
        if (!isConfigured()) {
            throw new AiProviderException(
                    PROVIDER_NAME,
                    AiErrorType.NOT_CONFIGURED,
                    "Gemini API key is not configured. Please set the GEMINI_API_KEY environment variable."
            );
        }

        String apiKey = properties.getGemini().getApiKey().trim();
        String model = properties.getGemini().getModel().trim();
        String baseUrl = AiHttpSupport.stripTrailingSlash(properties.getGemini().getBaseUrl());
        String encodedModel = URLEncoder.encode(model, StandardCharsets.UTF_8);
        String endpointUrl = baseUrl + "/models/" + encodedModel + ":generateContent";
        int timeoutSeconds = Math.max(1, properties.getRequestTimeoutSeconds());

        long startedAt = 0L;
        try {
            String requestBody = buildRequestBody(request);

            // Use x-goog-api-key header instead of putting the API key in the URL query string.
            HttpRequest httpRequest = HttpRequest.newBuilder()
                    .uri(URI.create(endpointUrl))
                    .header("Content-Type", "application/json")
                    .header("x-goog-api-key", apiKey)
                    .timeout(Duration.ofSeconds(timeoutSeconds))
                    .POST(HttpRequest.BodyPublishers.ofString(requestBody))
                    .build();

            startedAt = System.nanoTime();
            HttpResponse<String> response = httpClient.send(httpRequest, HttpResponse.BodyHandlers.ofString());
            long elapsedMs = (System.nanoTime() - startedAt) / 1_000_000;
            log.info("Gemini response status={} model={} elapsed_ms={} http={}",
                    response.statusCode(), model, elapsedMs, response.version());

            if (response.statusCode() >= 200 && response.statusCode() < 300) {
                return parseSuccessResponse(response.body(), model, elapsedMs, apiKey);
            }

            throw classifyErrorResponse(response, apiKey);
        } catch (AiProviderException e) {
            throw e;
        } catch (HttpTimeoutException e) {
            long elapsedMs = elapsedSince(startedAt);
            log.error("Gemini request timed out model={} elapsed_ms={}", model, elapsedMs);
            throw new AiProviderException(
                    PROVIDER_NAME,
                    AiErrorType.TIMEOUT,
                    0,
                    null,
                    "Gemini timed out while generating a response. Please try again.",
                    e
            );
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            throw new AiProviderException(
                    PROVIDER_NAME,
                    AiErrorType.PROVIDER_UNAVAILABLE,
                    0,
                    null,
                    "Gemini request was interrupted.",
                    e
            );
        } catch (Exception e) {
            long elapsedMs = elapsedSince(startedAt);
            String safeMessage = AiHttpSupport.redactSecrets(e.getMessage(), apiKey);
            log.error("Gemini request failed exception={} elapsed_ms={} message={}",
                    e.getClass().getSimpleName(), elapsedMs, safeMessage);
            throw new AiProviderException(
                    PROVIDER_NAME,
                    AiErrorType.PROVIDER_UNAVAILABLE,
                    0,
                    null,
                    "Unable to reach Gemini right now: " + safeMessage,
                    e
            );
        }
    }

    String buildRequestBody(AiRequest request) throws Exception {
        ObjectNode rootNode = objectMapper.createObjectNode();

        if (request.getSystemInstruction() != null && !request.getSystemInstruction().trim().isEmpty()) {
            ObjectNode sysInstructionNode = rootNode.putObject("system_instruction");
            ArrayNode sysParts = sysInstructionNode.putArray("parts");
            sysParts.addObject().put("text", request.getSystemInstruction());
        }

        ArrayNode contentsNode = rootNode.putArray("contents");
        for (AiRequest.ChatTurn turn : request.getConversationHistory()) {
            if (turn.getContent() != null && !turn.getContent().trim().isEmpty()) {
                ObjectNode contentNode = contentsNode.addObject();
                String role = turn.getRole();
                boolean isModel = "model".equalsIgnoreCase(role)
                        || "ai".equalsIgnoreCase(role)
                        || "assistant".equalsIgnoreCase(role);
                contentNode.put("role", isModel ? "model" : "user");
                contentNode.putArray("parts").addObject().put("text", turn.getContent());
            }
        }

        if (request.getUserMessage() != null && !request.getUserMessage().trim().isEmpty()) {
            ObjectNode latestNode = contentsNode.addObject();
            latestNode.put("role", "user");
            latestNode.putArray("parts").addObject().put("text", request.getUserMessage());
        }

        ObjectNode genConfig = rootNode.putObject("generationConfig");
        genConfig.put("temperature", request.getTemperature());
        genConfig.put("maxOutputTokens", request.getMaxOutputTokens());
        return objectMapper.writeValueAsString(rootNode);
    }

    AiResult parseSuccessResponse(String body, String model, long elapsedMs, String apiKey) {
        try {
            JsonNode responseJson = objectMapper.readTree(body);
            JsonNode candidates = responseJson.path("candidates");
            if (candidates.isArray() && candidates.size() > 0) {
                JsonNode parts = candidates.get(0).path("content").path("parts");
                if (parts.isArray() && parts.size() > 0) {
                    StringBuilder fullResponse = new StringBuilder();
                    for (JsonNode part : parts) {
                        if (part.has("text") && part.get("text").isTextual()) {
                            fullResponse.append(part.get("text").asText());
                        }
                    }
                    if (!fullResponse.toString().trim().isEmpty()) {
                        return new AiResult(fullResponse.toString(), PROVIDER_NAME, model, false, elapsedMs);
                    }
                }
            }
        } catch (Exception e) {
            String safeMessage = AiHttpSupport.redactSecrets(e.getMessage(), apiKey);
            log.error("Failed to parse Gemini response JSON: {}", safeMessage);
            throw new AiProviderException(
                    PROVIDER_NAME,
                    AiErrorType.MALFORMED_RESPONSE,
                    0,
                    null,
                    "Gemini returned an unreadable response format.",
                    e
            );
        }

        throw new AiProviderException(
                PROVIDER_NAME,
                AiErrorType.MALFORMED_RESPONSE,
                "Gemini returned an empty response. Please try again."
        );
    }

    private AiProviderException classifyErrorResponse(HttpResponse<String> response, String apiKey) {
        int status = response.statusCode();
        String googleMessage = AiHttpSupport.extractJsonErrorMessage(objectMapper, response.body(), apiKey);
        Long retryAfter = AiHttpSupport.parseRetryAfterSeconds(response.headers());
        log.error("Gemini API error status={} retry_after={} message={}", status, retryAfter, googleMessage);

        if (status == 401 || status == 403) {
            return new AiProviderException(
                    PROVIDER_NAME,
                    AiErrorType.AUTHENTICATION_ERROR,
                    status,
                    "Gemini authentication failed (HTTP " + status + "). Please verify your GEMINI_API_KEY configuration."
            );
        }
        if (status == 400 || status == 404 || status == 422) {
            return new AiProviderException(
                    PROVIDER_NAME,
                    AiErrorType.INVALID_REQUEST,
                    status,
                    "Gemini request or model configuration error (HTTP " + status + "): " + googleMessage
            );
        }
        if (status == 429) {
            if (AiHttpSupport.looksLikeQuotaExhausted(response.body(), googleMessage)) {
                return new AiProviderException(
                        PROVIDER_NAME,
                        AiErrorType.QUOTA_EXHAUSTED,
                        status,
                        retryAfter,
                        "Gemini quota is exhausted (HTTP 429). Please check your Google AI quota or switch providers.",
                        null
                );
            }
            String retryNote = retryAfter != null ? " Retry after approximately " + retryAfter + " seconds." : " Please wait briefly before trying again.";
            return new AiProviderException(
                    PROVIDER_NAME,
                    AiErrorType.RATE_LIMITED,
                    status,
                    retryAfter,
                    "Gemini is currently rate-limited (HTTP 429)." + retryNote,
                    null
            );
        }
        return new AiProviderException(
                PROVIDER_NAME,
                AiErrorType.PROVIDER_UNAVAILABLE,
                status,
                "Gemini is temporarily unavailable (HTTP " + status + "): " + googleMessage
        );
    }

    private long elapsedSince(long startedAt) {
        return startedAt == 0L ? 0L : (System.nanoTime() - startedAt) / 1_000_000;
    }
}
