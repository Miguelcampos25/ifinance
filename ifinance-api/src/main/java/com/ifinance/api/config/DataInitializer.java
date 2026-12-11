package com.ifinance.api.config;

import java.time.LocalDate;
import java.util.HashSet;
import java.util.List;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import com.ifinance.api.permission.Permission;
import com.ifinance.api.permission.PermissionRepository;
import com.ifinance.api.permission.Permissions;
import com.ifinance.api.user.Gender;
import com.ifinance.api.user.User;
import com.ifinance.api.user.UserRepository;
import com.ifinance.api.user.UserService;

/**
 * Executado ao subir a API. Garante que:
 * 1. todas as permissões existam no banco;
 * 2. usuários antigos (criados antes das permissões) recebam as permissões comuns;
 * 3. exista pelo menos um administrador.
 */
@Component
public class DataInitializer implements ApplicationRunner {

    private static final Logger log = LoggerFactory.getLogger(DataInitializer.class);

    private final PermissionRepository permissionRepository;
    private final UserRepository userRepository;
    private final UserService userService;
    private final PasswordEncoder passwordEncoder;
    private final String adminEmail;
    private final String adminPassword;

    public DataInitializer(PermissionRepository permissionRepository, UserRepository userRepository,
            UserService userService, PasswordEncoder passwordEncoder,
            @Value("${ifinance.admin.email}") String adminEmail,
            @Value("${ifinance.admin.password}") String adminPassword) {
        this.permissionRepository = permissionRepository;
        this.userRepository = userRepository;
        this.userService = userService;
        this.passwordEncoder = passwordEncoder;
        this.adminEmail = adminEmail.trim().toLowerCase();
        this.adminPassword = adminPassword;
    }

    @Override
    @Transactional
    public void run(ApplicationArguments args) {
        for (String description : Permissions.ALL) {
            if (permissionRepository.findByDescription(description).isEmpty()) {
                permissionRepository.save(new Permission(description));
            }
        }

        List<Permission> common = permissionRepository.findByDescriptionIn(Permissions.COMMON_USER);
        for (User user : userRepository.findAll()) {
            if (user.getPermissions().isEmpty()) {
                user.getPermissions().addAll(common);
            }
        }

        boolean hasAdmin = userRepository.findAll().stream().anyMatch(User::isAdmin);
        if (!hasAdmin) {
            createAdmin();
        }
    }

    private void createAdmin() {
        User admin = userRepository.findByEmailIgnoreCase(adminEmail).orElse(null);
        boolean isNew = admin == null;
        if (isNew) {
            admin = new User();
            admin.setName("Administrador");
            admin.setEmail(adminEmail);
            admin.setPassword(passwordEncoder.encode(adminPassword));
            admin.setBirthDate(LocalDate.of(2000, 1, 1));
            admin.setGender(Gender.PREFIRO_NAO_DIZER);
        }
        admin.setActive(true);
        admin.setPermissions(new HashSet<>(permissionRepository.findByDescriptionIn(Permissions.ALL)));
        User saved = userRepository.save(admin);
        if (isNew) {
            userService.createDefaultCategories(saved);
        }
        log.info("Administrador disponível: {}", adminEmail);
    }
}
