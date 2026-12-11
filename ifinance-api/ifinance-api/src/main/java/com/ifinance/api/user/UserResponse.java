package com.ifinance.api.user;

import java.time.LocalDate;

import com.fasterxml.jackson.annotation.JsonFormat;

public record UserResponse(
        Long id,
        String name,
        String email,
        @JsonFormat(pattern = "dd/MM/yyyy") LocalDate date,
        Gender gender,
        boolean active) {

    public static UserResponse of(User u) {
        return new UserResponse(u.getId(), u.getName(), u.getEmail(), u.getBirthDate(), u.getGender(), u.isActive());
    }
}
