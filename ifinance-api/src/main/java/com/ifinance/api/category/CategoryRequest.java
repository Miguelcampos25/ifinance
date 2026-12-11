package com.ifinance.api.category;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record CategoryRequest(
        @NotBlank(message = "Informe o nome da categoria")
        @Size(max = 40, message = "O nome da categoria deve ter no máximo 40 caracteres")
        String name) {
}
