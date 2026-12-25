package com.skillsync.backend.ai;

public class AiResult {

    private final String content;
    private final String provider;
    private final String model;
    private final boolean fallbackUsed;
    private final long elapsedMs;

    public AiResult(String content, String provider, String model, boolean fallbackUsed, long elapsedMs) {
        this.content = content;
        this.provider = provider;
        this.model = model;
        this.fallbackUsed = fallbackUsed;
        this.elapsedMs = elapsedMs;
    }

    public String getContent() {
        return content;
    }

    public String getProvider() {
        return provider;
    }

    public String getModel() {
        return model;
    }

    public boolean isFallbackUsed() {
        return fallbackUsed;
    }

    public long getElapsedMs() {
        return elapsedMs;
    }

    public AiResult withFallbackUsed(boolean used) {
        return new AiResult(this.content, this.provider, this.model, used, this.elapsedMs);
    }
}
