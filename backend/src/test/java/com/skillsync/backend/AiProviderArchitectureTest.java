package com.skillsync.backend.ai;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.sun.net.httpserver.HttpServer;
import org.junit.jupiter.api.Test;

import java.io.OutputStream;
import java.net.InetSocketAddress;
import java.net.http.HttpClient;
import java.nio.charset.StandardCharsets;
import java.util.List;
import java.util.concurrent.atomic.AtomicInteger;
import java.util.concurrent.atomic.AtomicReference;

import static org.junit.jupiter.api.Assertions.*;

public class AiProviderArchitectureTest {

    private final ObjectMapper objectMapper = new ObjectMapper();

    @Test
    void groqParsesSuccessAndSendsBearerHeader() throws Exception {
        AtomicReference<String> capturedAuth = new AtomicReference<>();
        HttpServer server = HttpServer.create(new InetSocketAddress("127.0.0.1", 0), 0);
        server.createContext("/openai/v1/chat/completions", exchange -> {
            capturedAuth.set(exchange.getRequestHeaders().getFirst("Authorization"));
            byte[] body = "{\"model\":\"llama-3.3-70b-versatile\",\"choices\":[{\"message\":{\"content\":\"Groq says hi!\"}}]}"
                    .getBytes(StandardCharsets.UTF_8);
            exchange.getResponseHeaders().add("Content-Type", "application/json");
            exchange.sendResponseHeaders(200, body.length);
            try (OutputStream os = exchange.getResponseBody()) {
                os.write(body);
            }
        });
        server.start();
        try {
            AiProperties props = new AiProperties();
            props.getGroq().setApiKey("fake-groq-test-key");
            props.getGroq().setBaseUrl("http://127.0.0.1:" + server.getAddress().getPort() + "/openai/v1/chat/completions");
            GroqProvider provider = new GroqProvider(objectMapper, props, HttpClient.newHttpClient());

            AiResult result = provider.generate(sampleRequest("Hi"));
            assertEquals("groq", result.getProvider());
            assertEquals("Groq says hi!", result.getContent());
            assertEquals("Bearer fake-groq-test-key", capturedAuth.get());
        } finally {
            server.stop(0);
        }
    }

    @Test
    void groqClassifiesQuotaRateLimitAndAuthErrorsWithoutExposingKey() throws Exception {
        AtomicInteger statusToReturn = new AtomicInteger(429);
        AtomicReference<String> responseJson = new AtomicReference<>();
        AtomicReference<String> retryAfter = new AtomicReference<>();
        AtomicInteger calls = new AtomicInteger(0);

        HttpServer server = HttpServer.create(new InetSocketAddress("127.0.0.1", 0), 0);
        server.createContext("/chat", exchange -> {
            calls.incrementAndGet();
            byte[] body = responseJson.get().getBytes(StandardCharsets.UTF_8);
            exchange.getResponseHeaders().add("Content-Type", "application/json");
            if (retryAfter.get() != null) {
                exchange.getResponseHeaders().add("Retry-After", retryAfter.get());
            }
            exchange.sendResponseHeaders(statusToReturn.get(), body.length);
            try (OutputStream os = exchange.getResponseBody()) {
                os.write(body);
            }
        });
        server.start();
        try {
            AiProperties props = new AiProperties();
            String secret = "super-secret-groq-key-123";
            props.getGroq().setApiKey(secret);
            props.getGroq().setBaseUrl("http://127.0.0.1:" + server.getAddress().getPort() + "/chat");
            GroqProvider provider = new GroqProvider(objectMapper, props, HttpClient.newHttpClient());

            // Quota exhausted (must not retry)
            calls.set(0);
            statusToReturn.set(429);
            retryAfter.set(null);
            responseJson.set("{\"error\":{\"message\":\"insufficient_quota: exceeded your current quota\"}}");
            AiProviderException quotaEx = assertThrows(AiProviderException.class, () -> provider.generate(sampleRequest("Hi")));
            assertEquals(AiErrorType.QUOTA_EXHAUSTED, quotaEx.getErrorType());
            assertFalse(quotaEx.isFallbackEligible());
            assertEquals(1, calls.get());

            // Rate limited with Retry-After header (must not retry)
            calls.set(0);
            retryAfter.set("12");
            responseJson.set("{\"error\":{\"message\":\"Rate limit reached\"}}");
            AiProviderException rateEx = assertThrows(AiProviderException.class, () -> provider.generate(sampleRequest("Hi")));
            assertEquals(AiErrorType.RATE_LIMITED, rateEx.getErrorType());
            assertEquals(12L, rateEx.getRetryAfterSeconds());
            assertEquals(1, calls.get());

            // Auth failure (key redacted)
            statusToReturn.set(401);
            retryAfter.set(null);
            responseJson.set("{\"error\":{\"message\":\"Invalid key " + secret + "\"}}");
            AiProviderException authEx = assertThrows(AiProviderException.class, () -> provider.generate(sampleRequest("Hi")));
            assertEquals(AiErrorType.AUTHENTICATION_ERROR, authEx.getErrorType());
            assertFalse(authEx.isFallbackEligible());
            assertFalse(authEx.getMessage().contains(secret));
        } finally {
            server.stop(0);
        }
    }

    @Test
    void groqHandlesTimeoutGracefully() throws Exception {
        HttpServer server = HttpServer.create(new InetSocketAddress("127.0.0.1", 0), 0);
        server.createContext("/chat", exchange -> {
            try {
                Thread.sleep(2500);
            } catch (InterruptedException ignored) {
                Thread.currentThread().interrupt();
            }
            byte[] body = "{}".getBytes(StandardCharsets.UTF_8);
            exchange.sendResponseHeaders(200, body.length);
            try (OutputStream os = exchange.getResponseBody()) {
                os.write(body);
            }
        });
        server.start();
        try {
            AiProperties props = new AiProperties();
            props.setRequestTimeoutSeconds(1);
            props.getGroq().setApiKey("fake-key");
            props.getGroq().setBaseUrl("http://127.0.0.1:" + server.getAddress().getPort() + "/chat");
            GroqProvider provider = new GroqProvider(objectMapper, props, HttpClient.newHttpClient());

            AiProviderException ex = assertThrows(AiProviderException.class, () -> provider.generate(sampleRequest("Hi")));
            assertEquals(AiErrorType.TIMEOUT, ex.getErrorType());
            assertTrue(ex.isFallbackEligible());
        } finally {
            server.stop(0);
        }
    }

    @Test
    void groqMalformedResponseThrowsMalformedError() {
        AiProperties props = new AiProperties();
        GroqProvider provider = new GroqProvider(objectMapper, props, HttpClient.newHttpClient());

        AiProviderException ex = assertThrows(AiProviderException.class,
                () -> provider.parseSuccessResponse("{not-json", "llama-3.3-70b-versatile", 5L, "fake-key"));
        assertEquals(AiErrorType.MALFORMED_RESPONSE, ex.getErrorType());

        AiProviderException emptyEx = assertThrows(AiProviderException.class,
                () -> provider.parseSuccessResponse("{\"choices\":[]}", "llama-3.3-70b-versatile", 5L, "fake-key"));
        assertEquals(AiErrorType.MALFORMED_RESPONSE, emptyEx.getErrorType());
    }

    @Test
    void geminiSendsHeaderNotQueryKeyAndParsesMultiPartText() throws Exception {
        AtomicReference<String> capturedHeader = new AtomicReference<>();
        AtomicReference<String> capturedQuery = new AtomicReference<>();
        HttpServer server = HttpServer.create(new InetSocketAddress("127.0.0.1", 0), 0);
        server.createContext("/v1beta/models/gemini-3.5-flash-lite:generateContent", exchange -> {
            capturedHeader.set(exchange.getRequestHeaders().getFirst("x-goog-api-key"));
            capturedQuery.set(exchange.getRequestURI().getQuery());
            byte[] body = "{\"candidates\":[{\"content\":{\"parts\":[{\"text\":\"Hello \"},{\"text\":\"from Gemini\"}]}}]}"
                    .getBytes(StandardCharsets.UTF_8);
            exchange.getResponseHeaders().add("Content-Type", "application/json");
            exchange.sendResponseHeaders(200, body.length);
            try (OutputStream os = exchange.getResponseBody()) {
                os.write(body);
            }
        });
        server.start();
        try {
            AiProperties props = new AiProperties();
            props.getGemini().setApiKey("fake-gemini-key");
            props.getGemini().setBaseUrl("http://127.0.0.1:" + server.getAddress().getPort() + "/v1beta");
            props.getGemini().setModel("gemini-3.5-flash-lite");
            GeminiProvider provider = new GeminiProvider(objectMapper, props, HttpClient.newHttpClient());

            AiResult result = provider.generate(sampleRequest("Hi"));
            assertEquals("gemini", result.getProvider());
            assertEquals("Hello from Gemini", result.getContent());
            assertEquals("fake-gemini-key", capturedHeader.get());
            assertNull(capturedQuery.get(), "API key must not be sent in the query string");
        } finally {
            server.stop(0);
        }
    }

    @Test
    void ollamaChecksAvailabilityParsesChatAndHandlesMissingModel() throws Exception {
        AtomicInteger chatStatus = new AtomicInteger(200);
        AtomicReference<String> chatBody = new AtomicReference<>(
                "{\"model\":\"llama3.2\",\"message\":{\"role\":\"assistant\",\"content\":\"Local Ollama reply\"}}"
        );
        HttpServer server = HttpServer.create(new InetSocketAddress("127.0.0.1", 0), 0);
        server.createContext("/api/tags", exchange -> {
            byte[] body = "{\"models\":[]}".getBytes(StandardCharsets.UTF_8);
            exchange.sendResponseHeaders(200, body.length);
            try (OutputStream os = exchange.getResponseBody()) {
                os.write(body);
            }
        });
        server.createContext("/api/chat", exchange -> {
            byte[] body = chatBody.get().getBytes(StandardCharsets.UTF_8);
            exchange.getResponseHeaders().add("Content-Type", "application/json");
            exchange.sendResponseHeaders(chatStatus.get(), body.length);
            try (OutputStream os = exchange.getResponseBody()) {
                os.write(body);
            }
        });
        server.start();
        try {
            AiProperties props = new AiProperties();
            props.getOllama().setBaseUrl("http://127.0.0.1:" + server.getAddress().getPort());
            props.getOllama().setModel("llama3.2");
            OllamaProvider provider = new OllamaProvider(objectMapper, props, HttpClient.newHttpClient());

            assertTrue(provider.isAvailable());
            AiResult result = provider.generate(sampleRequest("Explain Spring"));
            assertEquals("ollama", result.getProvider());
            assertEquals("Local Ollama reply", result.getContent());

            chatStatus.set(404);
            chatBody.set("{\"error\":\"model 'llama3.2' not found\"}");
            AiProviderException missingModel = assertThrows(AiProviderException.class, () -> provider.generate(sampleRequest("Hi")));
            assertEquals(AiErrorType.INVALID_REQUEST, missingModel.getErrorType());
            assertTrue(missingModel.getMessage().contains("not found locally"));
        } finally {
            server.stop(0);
        }
    }

    @Test
    void ollamaUnavailableWhenConnectionRefused() {
        AiProperties props = new AiProperties();
        props.getOllama().setBaseUrl("http://127.0.0.1:1");
        props.getOllama().setHealthTimeoutSeconds(1);
        OllamaProvider provider = new OllamaProvider(objectMapper, props, HttpClient.newHttpClient());

        assertFalse(provider.isAvailable());
        AiProviderException ex = assertThrows(AiProviderException.class, () -> provider.generate(sampleRequest("Hi")));
        assertEquals(AiErrorType.PROVIDER_UNAVAILABLE, ex.getErrorType());
    }

    @Test
    void routerSelectsPrimaryRespectsFallbackFlagsAndBlocksQuotaFallback() {
        AiProvider failingUnavailable = stubProvider("groq", AiErrorType.PROVIDER_UNAVAILABLE);
        AiProvider failingQuota = stubProvider("groq", AiErrorType.QUOTA_EXHAUSTED);
        AiProvider ruleBased = new RuleBasedAiProvider();

        // Fallback disabled -> surfaces primary error
        AiProperties disabledProps = new AiProperties();
        disabledProps.setProvider("groq");
        disabledProps.setFallbackEnabled(false);
        disabledProps.setFallbackProvider("rule-based");
        AiProviderRouter disabledRouter = new AiProviderRouter(disabledProps, List.of(failingUnavailable, ruleBased));
        assertThrows(AiProviderException.class, () -> disabledRouter.generate(sampleRequest("Java interview tips")));

        // Fallback enabled + eligible error -> uses configured fallback with fallbackUsed=true
        AiProperties enabledProps = new AiProperties();
        enabledProps.setProvider("groq");
        enabledProps.setFallbackEnabled(true);
        enabledProps.setFallbackProvider("rule-based");
        AiProviderRouter enabledRouter = new AiProviderRouter(enabledProps, List.of(failingUnavailable, ruleBased));
        AiResult fallbackResult = enabledRouter.generate(sampleRequest("Java interview tips"));
        assertEquals("rule-based", fallbackResult.getProvider());
        assertTrue(fallbackResult.isFallbackUsed());
        assertTrue(fallbackResult.getContent().contains("Offline / Rule-Based Fallback"));

        // Quota exhausted -> does NOT silently fall back
        AiProviderRouter quotaRouter = new AiProviderRouter(enabledProps, List.of(failingQuota, ruleBased));
        AiProviderException quotaEx = assertThrows(AiProviderException.class, () -> quotaRouter.generate(sampleRequest("Hi")));
        assertEquals(AiErrorType.QUOTA_EXHAUSTED, quotaEx.getErrorType());

        // Unsupported provider name -> clear INVALID_REQUEST error
        AiProperties badProps = new AiProperties();
        badProps.setProvider("unknown-llm");
        AiProviderRouter badRouter = new AiProviderRouter(badProps, List.of(ruleBased));
        AiProviderException badEx = assertThrows(AiProviderException.class, () -> badRouter.generate(sampleRequest("Hi")));
        assertEquals(AiErrorType.INVALID_REQUEST, badEx.getErrorType());
    }

    @Test
    void ruleBasedProviderReturnsStructuredResumeGuidance() {
        RuleBasedAiProvider provider = new RuleBasedAiProvider();
        assertTrue(provider.isConfigured());
        assertTrue(provider.isAvailable());
        AiResult result = provider.generate(sampleRequest("How can I improve my resume?"));
        assertEquals("rule-based", result.getProvider());
        assertTrue(result.getContent().contains("Resume Improvement Checklist"));
    }

    private AiRequest sampleRequest(String message) {
        return new AiRequest(
                "You are SkillSync AI.",
                List.of(new AiRequest.ChatTurn("user", "Earlier question"), new AiRequest.ChatTurn("model", "Earlier answer")),
                message
        );
    }

    private AiProvider stubProvider(String name, AiErrorType errorToThrow) {
        return new AiProvider() {
            @Override
            public String getName() {
                return name;
            }

            @Override
            public boolean isConfigured() {
                return true;
            }

            @Override
            public AiResult generate(AiRequest request) {
                throw new AiProviderException(name, errorToThrow, "Simulated " + errorToThrow);
            }
        };
    }
}
