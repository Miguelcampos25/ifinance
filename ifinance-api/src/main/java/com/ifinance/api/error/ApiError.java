package com.ifinance.api.error;

public record ApiError(String userMessage, String developerMessage) {
}
