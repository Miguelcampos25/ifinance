package com.ifinance.api.report;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.YearMonth;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.TreeMap;
import java.util.function.Function;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.ifinance.api.error.BusinessException;
import com.ifinance.api.transaction.Transaction;
import com.ifinance.api.transaction.TransactionRepository;
import com.ifinance.api.transaction.TransactionSpecs;

@Service
public class ReportService {

    private static final String NO_CATEGORY = "Sem categoria";

    private final TransactionRepository transactionRepository;

    public ReportService(TransactionRepository transactionRepository) {
        this.transactionRepository = transactionRepository;
    }

    @Transactional(readOnly = true)
    public ReportResponse summary(Long userId, LocalDate initialDate, LocalDate finalDate) {
        LocalDate end = finalDate != null ? finalDate : LocalDate.now();
        LocalDate start = initialDate != null ? initialDate : end.withDayOfMonth(1);
        if (start.isAfter(end)) {
            throw new BusinessException("A data inicial não pode ser posterior à data final.");
        }

        List<Transaction> transactions = transactionRepository
                .findAll(TransactionSpecs.filter(userId, null, start, end));

        List<ReportRow> byCategory = group(transactions,
                t -> t.getCategory() != null ? t.getCategory().getName() : NO_CATEGORY);
        byCategory.sort(Comparator.comparing(ReportRow::label, String.CASE_INSENSITIVE_ORDER));

        List<ReportRow> byMonth = group(transactions, t -> YearMonth.from(t.getDate()).toString());

        return new ReportResponse(start, end, total("Total", transactions), byCategory, byMonth);
    }

    private List<ReportRow> group(List<Transaction> transactions, Function<Transaction, String> keyFn) {
        Map<String, List<Transaction>> groups = new TreeMap<>();
        for (Transaction t : transactions) {
            groups.computeIfAbsent(keyFn.apply(t), k -> new ArrayList<>()).add(t);
        }
        List<ReportRow> rows = new ArrayList<>();
        groups.forEach((label, list) -> rows.add(total(label, list)));
        return rows;
    }

    private ReportRow total(String label, List<Transaction> list) {
        BigDecimal receitas = BigDecimal.ZERO;
        BigDecimal despesas = BigDecimal.ZERO;
        BigDecimal investimentos = BigDecimal.ZERO;
        for (Transaction t : list) {
            switch (t.getType()) {
                case RECEITA -> receitas = receitas.add(t.getAmount());
                case DESPESA -> despesas = despesas.add(t.getAmount());
                case INVESTIMENTO -> investimentos = investimentos.add(t.getAmount());
            }
        }
        BigDecimal saldo = receitas.subtract(despesas).subtract(investimentos);
        return new ReportRow(label, receitas, despesas, investimentos, saldo);
    }
}
