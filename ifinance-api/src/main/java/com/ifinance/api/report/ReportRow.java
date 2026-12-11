package com.ifinance.api.report;

import java.math.BigDecimal;

public record ReportRow(
        String label,
        BigDecimal receitas,
        BigDecimal despesas,
        BigDecimal investimentos,
        BigDecimal saldo) {
}
