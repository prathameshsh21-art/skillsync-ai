package com.skillsync.backend.ai;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.node.ArrayNode;
import com.fasterxml.jackson.databind.node.ObjectNode;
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
public class OllamaProvider implements AiProvider {

    public static final String PROVIDER_NAME = "ollama";
    private static final Logger log = LoggerFactory.getLogger(OllamaProvider.class);

    private final ObjectMapper objectMapper;
    private final AiProperties properties;
    private final HttpClient httpClient;

    @Autowired
    public OllamaProvider(ObjectMapper objectMapper, AiProperties properties) {
        this(objectMapper, properties, AiHttpSupport.createHttpClient(properties.getConnectTimeoutSeconds()));
    }

    OllamaProvider(ObjectMapper objectMapper, AiProperties properties, HttpClient httpClient) {
        this.objectMapper = objectMapper;
        this.properties = properties;
        this.httpClient = httpClient;
    }

    @Override
    public String getName() {
        return PROVIDER_NAME;
    }

    @Override
    public boolean isConfigured() {
        String baseUrl = properties.getOllama().getBaseUrl();
        String model = properties.getOllama().getModel();
        return baseUrl != null && !baseUrl.trim().isEmpty() && model != null && !model.trim().isEmpty();
    }

    @Override
    public boolean isAvailable() {
        if (!isConfigured()) {
            return false;
        }
        String baseUrl = AiHttpSupport.stripTrailingSlash(properties.getOllama().getBaseUrl());
        int healthTimeout = Math.max(1, properties.getOllama().getHealthTimeoutSeconds());
        try {
            HttpRequest ping = HttpRequest.newBuilder()
                    .uri(URI.create(baseUrl + "/api/tags"))
                    .timeout(Duration.ofSeconds(healthTimeout))
                    .GET()
                    .build();
            HttpResponse<Void> response = httpClient.send(ping, HttpResponse.BodyHandlers.discarding());
            return response.statusCode() >= 200 && response.statusCode() < 300;
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            return false;
        } catch (Exception e) {
            log.debug("Ollama availability check failed: {}", e.getClass().getSimpleName());
            return false;
        }
    }

    @Override
    public AiResult generate(AiRequest request) {
        if (!isConfigured()) {
            throw new AiProviderException(
                    PROVIDER_NAME,
                    AiErrorType.NOT_CONFIGURED,
                    "Ollama base URL or model is not configured."
            );
        }

        if (!isAvailable()) {
            throw new AiProviderException(
                    PROVIDER_NAME,
                    AiErrorType.PROVIDER_UNAVAILABLE,
                    "Local Ollama service is unavailable. Ensure Ollama is running on the configured backend URL."
            );
        }

        String baseUrl = AiHttpSupport.stripTrailingSlash(properties.getOllama().getBaseUrl());
        String model = properties.getOllama().getModel().trim();
        int timeoutSeconds = Math.max(1, properties.getRequestTimeoutSeconds());

        long startedAt = 0L;
        try {
            String requestBody = buildRequestBody(request, model);

            HttpRequest httpRequest = HttpRequest.newBuilder()
                    .uri(URI.create(baseUrl + "/api/chat"))
                    .header("Content-Type", "application/json")
                    .timeout(Duration.ofSeconds(timeoutSeconds))
                    .POST(HttpRequest.BodyPublishers.ofString(requestBody))
                    .build();

            startedAt = System.nanoTime();
            HttpResponse<String> response = httpClient.send(httpRequest, HttpResponse.BodyHandlers.ofString());
            long elapsedMs = (System.nanoTime() - startedAt) / 1_000_000;
            log.info("Ollama response status={} model={} elapsed_ms={}", response.statusCode(), model, elapsedMs);

            if (response.statusCode() >= 200 && response.statusCode() < 300) {
                return parseSuccessResponse(response.body(), model, elapsedMs);
            }

            throw classifyErrorResponse(response, model);
        } catch (AiProviderException e) {
            throw e;
        } catch (HttpTimeoutException e) {
            long elapsedMs = elapsedSince(startedAt);
            log.error("Ollama request timed out model={} elapsed_ms={}", model, elapsedMs);
            throw new AiProviderException(
                    PROVIDER_NAME,
                    AiErrorType.TIMEOUT,
                    0,
                    null,
                    "Ollama timed out while generating a response. Please try again.",
                    e
            );
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            throw new AiProviderException(
                    PROVIDER_NAME,
                    AiErrorType.PROVIDER_UNAVAILABLE,
                    0,
                    null,
                    "Ollama request was interrupted.",
                    e
            );
        } catch (Exception e) {
            long elapsedMs = elapsedSince(startedAt);
            log.error("Ollama request failed exception={} elapsed_ms={}", e.getClass().getSimpleName(), elapsedMs);
            throw new AiProviderException(
                    PROVIDER_NAME,
                    AiErrorType.PROVIDER_UNAVAILABLE,
                    0,
                    null,
                    "Unable to reach the configured Ollama service right now.",
                    e
            );
        }
    }

    String buildRequestBody(AiRequest request, String model) throws Exception {
        ObjectNode root = objectMapper.createObjectNode();
        root.put("model", model);
        root.put("stream", false);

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

        ObjectNode options = root.putObject("options");
        options.put("temperature", request.getTemperature());
        options.put("num_predict", request.getMaxOutputTokens());
        return objectMapper.writeValueAsString(root);
    }

    AiResult parseSuccessResponse(String body, String model, long elapsedMs) {
        try {
            JsonNode json = objectMapper.readTree(body);
            if (json.has("error") && json.get("error").isTextual() && !json.get("error").asText().isBlank()) {
                throw new AiProviderException(
                        PROVIDER_NAME,
                        AiErrorType.INVALID_REQUEST,
                        "Ollama error: " + json.get("error").asText()
                );
            }
            JsonNode contentNode = json.path("message").path("content");
            if (contentNode.isTextual() && !contentNode.asText().trim().isEmpty()) {
                String resolvedModel = json.path("model").isTextual() ? json.path("model").asText() : model;
                return new AiResult(contentNode.asText(), PROVIDER_NAME, resolvedModel, false, elapsedMs);
            }
        } catch (AiProviderException e) {
            throw e;
        } catch (Exception e) {
            log.error("Failed to parse Ollama response JSON: {}", e.getMessage());
            throw new AiProviderException(
                    PROVIDER_NAME,
                    AiErrorType.MALFORMED_RESPONSE,
                    0,
                    null,
                    "Ollama returned an unreadable response format.",
                    e
            );
        }

        throw new AiProviderException(
                PROVIDER_NAME,
                AiErrorType.MALFORMED_RESPONSE,
                "Ollama returned an empty response. Please try again."
        );
    }

    private AiProviderException classifyErrorResponse(HttpResponse<String> response, String model) {
        int status = response.statusCode();
        String message = AiHttpSupport.extractJsonErrorMessage(objectMapper, response.body(), null);
        log.error("Ollama API error status={} model={} message={}", status, model, message);

        if (status == 404) {
            return new AiProviderException(
                    PROVIDER_NAME,
                    AiErrorType.INVALID_REQUEST,
                    status,
                    "Ollama model '" + model + "' was not found locally. Please pull it manually on the host machine (auto-download is disabled)."
            );
        }
        if (status == 400 || status == 422) {
            return new AiProviderException(
                    PROVIDER_NAME,
                    AiErrorType.INVALID_REQUEST,
                    status,
                    "Ollama request error (HTTP " + status + "): " + message
            );
        }
        return new AiProviderException(
                PROVIDER_NAME,
                AiErrorType.PROVIDER_UNAVAILABLE,
                status,
                "Ollama service is unavailable (HTTP " + status + "): " + message
        );
    }

    private long elapsedSince(long startedAt) {
        return startedAt == 0L ? 0L : (System.nanoTime() - startedAt) / 1_000_000;
    }
}
