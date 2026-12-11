package com.ifinance.api.user;

import java.util.List;

import com.ifinance.api.permission.Permission;

// Dados exibidos na tela de gestão de usuários (nunca inclui a senha)
public record UserAdminResponse(
        Long id,
        String name,
        String email,
        boolean active,
        boolean admin,
        List<String> permissions) {

    public static UserAdminResponse of(User u) {
        return new UserAdminResponse(u.getId(), u.getName(), u.getEmail(), u.isActive(), u.isAdmin(),
                u.getPermissions().stream().map(Permission::getDescription).sorted().toList());
    }
}
