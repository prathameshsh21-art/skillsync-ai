package com.skillsync.backend.ai;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;

@Service
public class AiProviderRouter {

    private static final Logger log = LoggerFactory.getLogger(AiProviderRouter.class);

    private final AiProperties properties;
    private final Map<String, AiProvider> providers;

    public AiProviderRouter(AiProperties properties, List<AiProvider> providerList) {
        this.properties = properties;
        Map<String, AiProvider> map = new LinkedHashMap<>();
        for (AiProvider provider : providerList) {
            map.put(normalize(provider.getName()), provider);
        }
        this.providers = Map.copyOf(map);
    }

    public AiResult generate(AiRequest request) {
        String primaryName = getActiveProviderName();
        AiProvider primary = providers.get(primaryName);
        if (primary == null) {
            throw new AiProviderException(
                    primaryName,
                    AiErrorType.INVALID_REQUEST,
                    "Unsupported AI_PROVIDER configured: '" + primaryName + "'. Supported values: groq, gemini, ollama, rule-based."
            );
        }

        try {
            return primary.generate(request);
        } catch (AiProviderException primaryEx) {
            String fallbackName = getFallbackProviderName();
            boolean canFallback = properties.isFallbackEnabled()
                    && primaryEx.isFallbackEligible()
                    && !fallbackName.isEmpty()
                    && !fallbackName.equals(primaryName);

            if (!canFallback) {
                throw primaryEx;
            }

            AiProvider fallback = providers.get(fallbackName);
            if (fallback == null) {
                log.error("Configured AI_FALLBACK_PROVIDER '{}' is not supported; surfacing primary error", fallbackName);
                throw primaryEx;
            }

            log.warn("Primary AI provider '{}' failed ({}); falling back to configured provider '{}'",
                    primaryName, primaryEx.getErrorType(), fallbackName);

            AiResult fallbackResult = fallback.generate(request);
            return fallbackResult.withFallbackUsed(true);
        }
    }

    public String getActiveProviderName() {
        String configured = normalize(properties.getProvider());
        return configured.isEmpty() ? GroqProvider.PROVIDER_NAME : configured;
    }

    public boolean isFallbackEnabled() {
        return properties.isFallbackEnabled();
    }

    public String getFallbackProviderName() {
        return normalize(properties.getFallbackProvider());
    }

    public boolean isActiveProviderConfigured() {
        AiProvider provider = providers.get(getActiveProviderName());
        return provider != null && provider.isConfigured();
    }

    public Map<String, Object> getProviderStatus() {
        String activeName = getActiveProviderName();
        AiProvider active = providers.get(activeName);
        boolean configured = active != null && active.isConfigured();
        boolean fallbackEnabled = properties.isFallbackEnabled();
        String fallbackName = getFallbackProviderName();
        boolean fallbackConfigured = !fallbackName.isEmpty()
                && providers.containsKey(fallbackName)
                && providers.get(fallbackName).isConfigured();

        Map<String, Object> status = new LinkedHashMap<>();
        status.put("provider", activeName);
        status.put("configured", configured);
        status.put("fallbackEnabled", fallbackEnabled);
        status.put("fallbackProvider", fallbackName);
        status.put("fallbackConfigured", fallbackConfigured);
        return status;
    }

    private String normalize(String name) {
        return name == null ? "" : name.trim().toLowerCase(Locale.ROOT);
    }
}
