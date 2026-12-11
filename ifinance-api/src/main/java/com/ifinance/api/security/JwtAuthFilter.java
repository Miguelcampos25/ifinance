package com.ifinance.api.security;

import java.io.IOException;
import java.util.Arrays;
import java.util.List;

import org.springframework.http.HttpHeaders;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.JwtException;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

@Component
public class JwtAuthFilter extends OncePerRequestFilter {

    private static final String BEARER_PREFIX = "Bearer ";

    private final JwtService jwtService;

    public JwtAuthFilter(JwtService jwtService) {
        this.jwtService = jwtService;
    }

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain chain)
            throws ServletException, IOException {
        String header = request.getHeader(HttpHeaders.AUTHORIZATION);
        if (header != null && header.startsWith(BEARER_PREFIX)) {
            authenticate(header.substring(BEARER_PREFIX.length()));
        }
        chain.doFilter(request, response);
    }

    private void authenticate(String token) {
        try {
            Claims claims = jwtService.parseAccess(token);
            if (claims.get(JwtService.CLAIM_USER_ID) instanceof Number userId) {
                AuthenticatedUser principal = new AuthenticatedUser(userId.longValue(), claims.getSubject());
                SecurityContextHolder.getContext().setAuthentication(
                        new UsernamePasswordAuthenticationToken(principal, null, authorities(claims)));
            }
        } catch (JwtException | IllegalArgumentException e) {
            SecurityContextHolder.clearContext();
        }
    }

    // "ROLE_A ROLE_B" -> [ROLE_A, ROLE_B], usadas pelos @PreAuthorize
    private List<SimpleGrantedAuthority> authorities(Claims claims) {
        String authorities = claims.get(JwtService.CLAIM_AUTHORITIES, String.class);
        if (authorities == null || authorities.isBlank()) {
            return List.of();
        }
        return Arrays.stream(authorities.split(" "))
                .filter(a -> !a.isBlank())
                .map(SimpleGrantedAuthority::new)
                .toList();
    }
}
