package com.ifinance.api.permission;

import java.util.List;

// Nomes das permissões usadas nos @PreAuthorize da API e nas rotas do Angular
public final class Permissions {

    public static final String SEARCH_TRANSACTION = "ROLE_SEARCH_TRANSACTION";
    public static final String REGISTER_TRANSACTION = "ROLE_REGISTER_TRANSACTION";
    public static final String REMOVE_TRANSACTION = "ROLE_REMOVE_TRANSACTION";
    public static final String SEARCH_CATEGORY = "ROLE_SEARCH_CATEGORY";
    public static final String REGISTER_CATEGORY = "ROLE_REGISTER_CATEGORY";
    public static final String REMOVE_CATEGORY = "ROLE_REMOVE_CATEGORY";
    public static final String SEARCH_REPORT = "ROLE_SEARCH_REPORT";
    public static final String ADMIN = "ROLE_ADMIN";

    // Permissões que todo usuário recebe ao se cadastrar
    public static final List<String> COMMON_USER = List.of(
            SEARCH_TRANSACTION, REGISTER_TRANSACTION, REMOVE_TRANSACTION,
            SEARCH_CATEGORY, REGISTER_CATEGORY, REMOVE_CATEGORY,
            SEARCH_REPORT);

    public static final List<String> ALL = List.of(
            SEARCH_TRANSACTION, REGISTER_TRANSACTION, REMOVE_TRANSACTION,
            SEARCH_CATEGORY, REGISTER_CATEGORY, REMOVE_CATEGORY,
            SEARCH_REPORT, ADMIN);

    private Permissions() {
    }
}
