package com.ifinance.api.user;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import com.ifinance.api.security.AuthenticatedUser;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/users")
public class UserController {

    private final UserService userService;

    public UserController(UserService userService) {
        this.userService = userService;
    }

    // Autocadastro: público (liberado no SecurityConfig)
    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public UserResponse register(@Valid @RequestBody UserRequest request) {
        return userService.register(request);
    }

    @GetMapping
    @PreAuthorize("hasAuthority('ROLE_ADMIN')")
    public List<UserAdminResponse> list() {
        return userService.list();
    }

    // Corpo: true ou false
    @PutMapping("/{id}/active")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @PreAuthorize("hasAuthority('ROLE_ADMIN')")
    public void updateActive(@AuthenticationPrincipal AuthenticatedUser user, @PathVariable Long id,
            @RequestBody Boolean active) {
        userService.updateActive(user.id(), id, active);
    }

    // Corpo: true (dá o perfil de administrador) ou false (retira)
    @PutMapping("/{id}/admin")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @PreAuthorize("hasAuthority('ROLE_ADMIN')")
    public void updateAdmin(@AuthenticationPrincipal AuthenticatedUser user, @PathVariable Long id,
            @RequestBody Boolean admin) {
        userService.updateAdmin(user.id(), id, admin);
    }
}
