package com.ifinance.api.category;

public record CategoryResponse(Long id, String name) {

    public static CategoryResponse of(Category c) {
        return new CategoryResponse(c.getId(), c.getName());
    }
}
