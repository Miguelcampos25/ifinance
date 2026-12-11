package com.ifinance.api.permission;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

// Permissão (perfil) que pode ser dada a um usuário. Ex.: ROLE_SEARCH_TRANSACTION
@Entity
@Table(name = "permissions")
public class Permission {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true, length = 50)
    private String description;

    protected Permission() {
    }

    public Permission(String description) {
        this.description = description;
    }

    public Long getId() { return id; }
    public String getDescription() { return description; }
}
