package com.ifinance.api.transaction;

import java.math.BigDecimal;
import java.time.LocalDate;

import com.fasterxml.jackson.annotation.JsonFormat;

public record TransactionResponse(
        Long id,
        TransactionType type,
        @JsonFormat(pattern = "dd/MM/yyyy") LocalDate date,
        BigDecimal amount,
        String description,
        Long categoryId,
        String categoryName) {

    public static TransactionResponse of(Transaction t) {
        return new TransactionResponse(
                t.getId(), t.getType(), t.getDate(), t.getAmount(), t.getDescription(),
                t.getCategory() != null ? t.getCategory().getId() : null,
                t.getCategory() != null ? t.getCategory().getName() : null);
    }
}
