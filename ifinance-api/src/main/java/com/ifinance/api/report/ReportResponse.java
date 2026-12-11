package com.ifinance.api.report;

import java.time.LocalDate;
import java.util.List;

import com.fasterxml.jackson.annotation.JsonFormat;

public record ReportResponse(
        @JsonFormat(pattern = "dd/MM/yyyy") LocalDate initialDate,
        @JsonFormat(pattern = "dd/MM/yyyy") LocalDate finalDate,
        ReportRow total,
        List<ReportRow> byCategory,
        List<ReportRow> byMonth) {
}
