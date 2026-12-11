package com.ifinance.api.transaction;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

import org.springframework.data.jpa.domain.Specification;

import jakarta.persistence.criteria.JoinType;
import jakarta.persistence.criteria.Predicate;

public final class TransactionSpecs {

    private TransactionSpecs() {
    }

    public static Specification<Transaction> filter(Long userId, TransactionType type,
            LocalDate initialDate, LocalDate finalDate) {
        return (root, query, cb) -> {
            if (query != null && Transaction.class.equals(query.getResultType())) {
                root.fetch("category", JoinType.LEFT);
            }

            List<Predicate> predicates = new ArrayList<>();
            predicates.add(cb.equal(root.get("user").get("id"), userId));
            if (type != null) {
                predicates.add(cb.equal(root.get("type"), type));
            }
            if (initialDate != null) {
                predicates.add(cb.greaterThanOrEqualTo(root.<LocalDate>get("date"), initialDate));
            }
            if (finalDate != null) {
                predicates.add(cb.lessThanOrEqualTo(root.<LocalDate>get("date"), finalDate));
            }
            return cb.and(predicates.toArray(new Predicate[0]));
        };
    }
}
