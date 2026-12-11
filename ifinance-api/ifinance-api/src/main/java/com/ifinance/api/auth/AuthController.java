package com.ifinance.api.auth;

import java.time.Duration;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseCookie;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.web.bind.annotation.CookieValue;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import com.ifinance.api.error.UnauthorizedException;
import com.ifinance.api.security.JwtService;
import com.ifinance.api.user.User;
import com.ifinance.api.user.UserRepository;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.JwtException;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.validation.Valid;

@RestController
@RequestMapping("/auth")
public class AuthController {

    private static final String REFRESH_COOKIE = "refreshToken";
    private static final String REFRESH_COOKIE_PATH = "/auth";
    private static final String SESSION_EXPIRED = "Sessão expirada. Faça login novamente.";

    private final AuthenticationManager authenticationManager;
    private final UserRepository userRepository;
    private final JwtService jwtService;
    private final boolean secureCookie;

    public AuthController(AuthenticationManager authenticationManager, UserRepository userRepository,
            JwtService jwtService, @Value("${ifinance.jwt.refresh-cookie-secure}") boolean secureCookie) {
        this.authenticationManager = authenticationManager;
        this.userRepository = userRepository;
        this.jwtService = jwtService;
        this.secureCookie = secureCookie;
    }

    // Devolve o access token no corpo e grava o refresh token em um cookie HttpOnly
    @PostMapping("/login")
    public TokenResponse login(@Valid @RequestBody LoginRequest request, HttpServletResponse response) {
        String username = request.username().trim();
        authenticationManager.authenticate(new UsernamePasswordAuthenticationToken(username, request.password()));
        User user = userRepository.findByEmailIgnoreCase(username).orElseThrow();
        addRefreshCookie(response, jwtService.generateRefresh(user), jwtService.getRefreshExpiration());
        return new TokenResponse(jwtService.generate(user));
    }

    // Gera um novo access token a partir do cookie do refresh token.
    // As permissões são lidas de novo do banco, então mudanças feitas pelo administrador valem aqui.
    @PostMapping("/refresh")
    public TokenResponse refresh(@CookieValue(name = REFRESH_COOKIE, required = false) String refreshToken) {
        if (refreshToken == null || refreshToken.isBlank()) {
            throw new UnauthorizedException(SESSION_EXPIRED);
        }
        Long userId;
        try {
            Claims claims = jwtService.parseRefresh(refreshToken);
            userId = claims.get(JwtService.CLAIM_USER_ID, Number.class).longValue();
        } catch (JwtException | IllegalArgumentException | NullPointerException e) {
            throw new UnauthorizedException(SESSION_EXPIRED);
        }
        User user = userRepository.findById(userId)
                .filter(User::isActive)
                .orElseThrow(() -> new UnauthorizedException(SESSION_EXPIRED));
        return new TokenResponse(jwtService.generate(user));
    }

    // Para fazer logout, gravamos um cookie vazio que expira imediatamente
    @PostMapping("/logout")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void logout(HttpServletResponse response) {
        addRefreshCookie(response, "", Duration.ZERO);
    }

    private void addRefreshCookie(HttpServletResponse response, String value, Duration maxAge) {
        ResponseCookie cookie = ResponseCookie.from(REFRESH_COOKIE, value)
                .httpOnly(true)
                .secure(secureCookie)
                .path(REFRESH_COOKIE_PATH)
                .maxAge(maxAge)
                .sameSite("Strict")
                .build();
        response.addHeader(HttpHeaders.SET_COOKIE, cookie.toString());
    }
}
