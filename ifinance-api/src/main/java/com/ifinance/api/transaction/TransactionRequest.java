package com.ifinance.api.transaction;

import java.math.BigDecimal;
import java.time.LocalDate;

import com.fasterxml.jackson.annotation.JsonFormat;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record TransactionRequest(
        @NotNull(message = "Informe o tipo da transação")
        TransactionType type,

        @NotNull(message = "Informe uma data")
        @JsonFormat(pattern = "dd/MM/yyyy")
        LocalDate date,

        @NotNull(message = "Informe um valor")
        @DecimalMin(value = "0.01", message = "O valor deve ser maior que zero")
        @Digits(integer = 13, fraction = 2, message = "O valor deve ter no máximo 13 dígitos inteiros e 2 casas decimais")
        BigDecimal amount,

        @NotBlank(message = "Informe uma descrição")
        @Size(max = 100, message = "A descrição deve ter no máximo 100 caracteres")
        String description,

        Long categoryId) {
}
