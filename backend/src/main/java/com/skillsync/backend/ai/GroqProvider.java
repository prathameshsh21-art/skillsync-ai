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
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.net.http.HttpTimeoutException;
import java.time.Duration;

@Component
public class GroqProvider implements AiProvider {

    public static final String PROVIDER_NAME = "groq";
    private static final Logger log = LoggerFactory.getLogger(GroqProvider.class);

    private final ObjectMapper objectMapper;
    private final AiProperties properties;
    private final HttpClient httpClient;

    @Autowired
    public GroqProvider(ObjectMapper objectMapper, AiProperties properties) {
        this(objectMapper, properties, AiHttpSupport.createHttpClient(properties.getConnectTimeoutSeconds()));
    }

    GroqProvider(ObjectMapper objectMapper, AiProperties properties, HttpClient httpClient) {
        this.objectMapper = objectMapper;
        this.properties = properties;
        this.httpClient = httpClient;
    }

    @PostConstruct
    void logStatus() {
        log.info("AI provider '{}' configured={} model={}",
                PROVIDER_NAME, isConfigured(), properties.getGroq().getModel());
    }

    @Override
    public String getName() {
        return PROVIDER_NAME;
    }

    @Override
    public boolean isConfigured() {
        return AiHttpSupport.isApiKeySet(properties.getGroq().getApiKey(), "YOUR_GROQ_API_KEY");
    }

    @Override
    public AiResult generate(AiRequest request) {
        if (!isConfigured()) {
            throw new AiProviderException(
                    PROVIDER_NAME,
                    AiErrorType.NOT_CONFIGURED,
                    "Groq API key is not configured. Please set the GROQ_API_KEY environment variable."
            );
        }

        String apiKey = properties.getGroq().getApiKey().trim();
        String model = properties.getGroq().getModel().trim();
        String endpointUrl = properties.getGroq().getBaseUrl().trim();
        int timeoutSeconds = Math.max(1, properties.getRequestTimeoutSeconds());

        long startedAt = 0L;
        try {
            String requestBody = buildRequestBody(request, model);

            HttpRequest httpRequest = HttpRequest.newBuilder()
                    .uri(URI.create(endpointUrl))
                    .header("Content-Type", "application/json")
                    .header("Authorization", "Bearer " + apiKey)
                    .timeout(Duration.ofSeconds(timeoutSeconds))
                    .POST(HttpRequest.BodyPublishers.ofString(requestBody))
                    .build();

            startedAt = System.nanoTime();
            HttpResponse<String> response = httpClient.send(httpRequest, HttpResponse.BodyHandlers.ofString());
            long elapsedMs = (System.nanoTime() - startedAt) / 1_000_000;
            log.info("Groq response status={} model={} elapsed_ms={}", response.statusCode(), model, elapsedMs);

            if (response.statusCode() >= 200 && response.statusCode() < 300) {
                return parseSuccessResponse(response.body(), model, elapsedMs, apiKey);
            }

            throw classifyErrorResponse(response, apiKey);
        } catch (AiProviderException e) {
            throw e;
        } catch (HttpTimeoutException e) {
            long elapsedMs = elapsedSince(startedAt);
            log.error("Groq request timed out model={} elapsed_ms={}", model, elapsedMs);
            throw new AiProviderException(
                    PROVIDER_NAME,
                    AiErrorType.TIMEOUT,
                    0,
                    null,
                    "Groq timed out while generating a response. Please try again.",
                    e
            );
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            throw new AiProviderException(
                    PROVIDER_NAME,
                    AiErrorType.PROVIDER_UNAVAILABLE,
                    0,
                    null,
                    "Groq request was interrupted.",
                    e
            );
        } catch (Exception e) {
            long elapsedMs = elapsedSince(startedAt);
            String safeMessage = AiHttpSupport.redactSecrets(e.getMessage(), apiKey);
            log.error("Groq request failed exception={} elapsed_ms={} message={}",
                    e.getClass().getSimpleName(), elapsedMs, safeMessage);
            throw new AiProviderException(
                    PROVIDER_NAME,
                    AiErrorType.PROVIDER_UNAVAILABLE,
                    0,
                    null,
                    "Unable to reach Groq right now: " + safeMessage,
                    e
            );
        }
    }

    String buildRequestBody(AiRequest request, String model) throws Exception {
        ObjectNode root = objectMapper.createObjectNode();
        root.put("model", model);

        ArrayNode messages = root.putArray("messages");
        if (request.getSystemInstruction() != null && !request.getSystemInstruction().trim().isEmpty()) {
            ObjectNode sys = messages.addObject();
            sys.put("role", "system");
            sys.put("content", request.getSystemInstruction());
        }

        for (AiRequest.ChatTurn turn : request.getConversationHistory()) {
            if (turn.getContent() != null && !turn.getContent().trim().isEmpty()) {
                ObjectNode msg = messages.addObject();
                msg.put("role", AiHttpSupport.normalizeOpenAiRole(turn.getRole()));
                msg.put("content", turn.getContent());
            }
        }

        if (request.getUserMessage() != null && !request.getUserMessage().trim().isEmpty()) {
            ObjectNode latest = messages.addObject();
            latest.put("role", "user");
            latest.put("content", request.getUserMessage());
        }

        root.put("temperature", request.getTemperature());
        root.put("max_completion_tokens", request.getMaxOutputTokens());
        return objectMapper.writeValueAsString(root);
    }

    AiResult parseSuccessResponse(String body, String model, long elapsedMs, String apiKey) {
        try {
            JsonNode json = objectMapper.readTree(body);
            JsonNode choices = json.path("choices");
            if (choices.isArray() && choices.size() > 0) {
                JsonNode contentNode = choices.get(0).path("message").path("content");
                if (contentNode.isTextual() && !contentNode.asText().trim().isEmpty()) {
                    String resolvedModel = json.path("model").isTextual() ? json.path("model").asText() : model;
                    return new AiResult(contentNode.asText(), PROVIDER_NAME, resolvedModel, false, elapsedMs);
                }
            }
        } catch (Exception e) {
            String safeMessage = AiHttpSupport.redactSecrets(e.getMessage(), apiKey);
            log.error("Failed to parse Groq response JSON: {}", safeMessage);
            throw new AiProviderException(
                    PROVIDER_NAME,
                    AiErrorType.MALFORMED_RESPONSE,
                    0,
                    null,
                    "Groq returned an unreadable response format.",
                    e
            );
        }

        throw new AiProviderException(
                PROVIDER_NAME,
                AiErrorType.MALFORMED_RESPONSE,
                "Groq returned an empty response. Please try again."
        );
    }

    private AiProviderException classifyErrorResponse(HttpResponse<String> response, String apiKey) {
        int status = response.statusCode();
        String errorMessage = AiHttpSupport.extractJsonErrorMessage(objectMapper, response.body(), apiKey);
        Long retryAfter = AiHttpSupport.parseRetryAfterSeconds(response.headers());
        log.error("Groq API error status={} retry_after={} message={}", status, retryAfter, errorMessage);

        if (status == 401 || status == 403) {
            return new AiProviderException(
                    PROVIDER_NAME,
                    AiErrorType.AUTHENTICATION_ERROR,
                    status,
                    "Groq authentication failed (HTTP " + status + "). Please verify your GROQ_API_KEY configuration."
            );
        }
        if (status == 400 || status == 404 || status == 422) {
            return new AiProviderException(
                    PROVIDER_NAME,
                    AiErrorType.INVALID_REQUEST,
                    status,
                    "Groq request or model configuration error (HTTP " + status + "): " + errorMessage
            );
        }
        if (status == 429) {
            if (AiHttpSupport.looksLikeQuotaExhausted(response.body(), errorMessage)) {
                return new AiProviderException(
                        PROVIDER_NAME,
                        AiErrorType.QUOTA_EXHAUSTED,
                        status,
                        retryAfter,
                        "Groq quota is exhausted (HTTP 429). Please check your Groq billing or usage limits.",
                        null
                );
            }
            String retryNote = retryAfter != null ? " Retry after approximately " + retryAfter + " seconds." : " Please wait briefly before trying again.";
            return new AiProviderException(
                    PROVIDER_NAME,
                    AiErrorType.RATE_LIMITED,
                    status,
                    retryAfter,
                    "Groq is currently rate-limited (HTTP 429)." + retryNote,
                    null
            );
        }
        return new AiProviderException(
                PROVIDER_NAME,
                AiErrorType.PROVIDER_UNAVAILABLE,
                status,
                "Groq is temporarily unavailable (HTTP " + status + "): " + errorMessage
        );
    }

    private long elapsedSince(long startedAt) {
        return startedAt == 0L ? 0L : (System.nanoTime() - startedAt) / 1_000_000;
    }
}
