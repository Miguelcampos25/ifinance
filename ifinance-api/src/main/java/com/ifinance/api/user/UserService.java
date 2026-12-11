package com.ifinance.api.user;

import java.util.HashSet;
import java.util.List;
import java.util.Locale;

import org.springframework.data.domain.Sort;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.ifinance.api.category.Category;
import com.ifinance.api.category.CategoryRepository;
import com.ifinance.api.error.BusinessException;
import com.ifinance.api.error.ConflictException;
import com.ifinance.api.error.NotFoundException;
import com.ifinance.api.permission.Permission;
import com.ifinance.api.permission.PermissionRepository;
import com.ifinance.api.permission.Permissions;

@Service
public class UserService {

    private static final List<String> DEFAULT_CATEGORIES = List.of(
            "Alimentação", "Moradia", "Transporte", "Saúde", "Lazer",
            "Educação", "Salário", "Investimentos", "Outros");

    private final UserRepository userRepository;
    private final CategoryRepository categoryRepository;
    private final PermissionRepository permissionRepository;
    private final PasswordEncoder passwordEncoder;

    public UserService(UserRepository userRepository, CategoryRepository categoryRepository,
            PermissionRepository permissionRepository, PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.categoryRepository = categoryRepository;
        this.permissionRepository = permissionRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Transactional
    public UserResponse register(UserRequest request) {
        String email = request.email().trim().toLowerCase(Locale.ROOT);
        if (userRepository.existsByEmailIgnoreCase(email)) {
            throw new ConflictException("Já existe um usuário cadastrado com este e-mail.");
        }

        User user = new User();
        user.setName(request.name().trim());
        user.setEmail(email);
        user.setPassword(passwordEncoder.encode(request.password()));
        user.setBirthDate(request.date());
        user.setGender(request.gender());
        // Todo usuário novo recebe as permissões comuns (nunca a de administrador)
        user.setPermissions(new HashSet<>(permissionRepository.findByDescriptionIn(Permissions.COMMON_USER)));
        User saved = userRepository.save(user);

        createDefaultCategories(saved);
        return UserResponse.of(saved);
    }

    public void createDefaultCategories(User user) {
        categoryRepository.saveAll(DEFAULT_CATEGORIES.stream()
                .map(name -> new Category(name, user))
                .toList());
    }

    // ---------- Gestão de usuários (somente administrador) ----------

    @Transactional(readOnly = true)
    public List<UserAdminResponse> list() {
        return userRepository.findAll(Sort.by("name")).stream().map(UserAdminResponse::of).toList();
    }

    @Transactional
    public void updateActive(Long loggedUserId, Long id, Boolean active) {
        if (active == null) {
            throw new BusinessException("Informe se o usuário está ativo.");
        }
        User user = findOtherUser(loggedUserId, id, "Você não pode desativar o seu próprio usuário.");
        user.setActive(active);
    }

    @Transactional
    public void updateAdmin(Long loggedUserId, Long id, Boolean admin) {
        if (admin == null) {
            throw new BusinessException("Informe se o usuário é administrador.");
        }
        User user = findOtherUser(loggedUserId, id, "Você não pode alterar o seu próprio perfil.");
        Permission adminPermission = permissionRepository.findByDescription(Permissions.ADMIN).orElseThrow();
        if (admin) {
            user.getPermissions().add(adminPermission);
        } else {
            user.getPermissions().removeIf(p -> p.getDescription().equals(Permissions.ADMIN));
        }
    }

    // O administrador não pode mexer em si mesmo: assim sempre sobra pelo menos um administrador ativo
    private User findOtherUser(Long loggedUserId, Long id, String selfMessage) {
        if (id.equals(loggedUserId)) {
            throw new BusinessException(selfMessage);
        }
        return userRepository.findById(id).orElseThrow(() -> new NotFoundException("Usuário não encontrado."));
    }
}
