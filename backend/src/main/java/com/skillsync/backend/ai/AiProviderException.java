package com.skillsync.backend.ai;

import org.springframework.http.HttpStatus;

public class AiProviderException extends RuntimeException {

    private final String provider;
    private final AiErrorType errorType;
    private final int httpStatus;
    private final Long retryAfterSeconds;

    public AiProviderException(String provider, AiErrorType errorType, String message) {
        this(provider, errorType, 0, null, message, null);
    }

    public AiProviderException(String provider, AiErrorType errorType, int httpStatus, String message) {
        this(provider, errorType, httpStatus, null, message, null);
    }

    public AiProviderException(String provider,
                               AiErrorType errorType,
                               int httpStatus,
                               Long retryAfterSeconds,
                               String message,
                               Throwable cause) {
        super(message, cause);
        this.provider = provider;
        this.errorType = errorType;
        this.httpStatus = httpStatus;
        this.retryAfterSeconds = retryAfterSeconds;
    }

    public String getProvider() {
        return provider;
    }

    public AiErrorType getErrorType() {
        return errorType;
    }

    public int getHttpStatus() {
        return httpStatus;
    }

    public Long getRetryAfterSeconds() {
        return retryAfterSeconds;
    }

    /**
     * Only temporary unavailability, timeouts, or missing provider configuration may trigger
     * a configured fallback. Never fall back silently to mask invalid requests, auth errors,
     * malformed responses, or exhausted quotas.
     */
    public boolean isFallbackEligible() {
        return errorType == AiErrorType.TIMEOUT
                || errorType == AiErrorType.PROVIDER_UNAVAILABLE
                || errorType == AiErrorType.NOT_CONFIGURED;
    }

    public HttpStatus toHttpStatus() {
        return switch (errorType) {
            case NOT_CONFIGURED, PROVIDER_UNAVAILABLE -> HttpStatus.SERVICE_UNAVAILABLE;
            case QUOTA_EXHAUSTED, RATE_LIMITED -> HttpStatus.TOO_MANY_REQUESTS;
            case TIMEOUT -> HttpStatus.GATEWAY_TIMEOUT;
            case AUTHENTICATION_ERROR, INVALID_REQUEST, MALFORMED_RESPONSE -> HttpStatus.BAD_GATEWAY;
        };
    }
}
