package com.skillsync.backend.ai;

public interface AiProvider {

    String getName();

    boolean isConfigured();

    default boolean isAvailable() {
        return isConfigured();
    }

    AiResult generate(AiRequest request);
}
