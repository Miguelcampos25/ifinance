package com.ifinance.api.security;

import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.time.Instant;
import java.util.Date;
import java.util.stream.Collectors;

import javax.crypto.SecretKey;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import com.ifinance.api.permission.Permission;
import com.ifinance.api.user.User;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.JwtException;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;

@Service
public class JwtService {

    public static final String CLAIM_TYPE = "type";
    public static final String CLAIM_USER_ID = "user_id";
    public static final String CLAIM_AUTHORITIES = "authorities";
    private static final String TYPE_ACCESS = "access";
    private static final String TYPE_REFRESH = "refresh";

    private final SecretKey key;
    private final Duration accessExpiration;
    private final Duration refreshExpiration;

    public JwtService(@Value("${ifinance.jwt.secret}") String secret,
            @Value("${ifinance.jwt.expiration-minutes}") long expirationMinutes,
            @Value("${ifinance.jwt.refresh-expiration-days}") long refreshExpirationDays) {
        this.key = Keys.hmacShaKeyFor(secret.getBytes(StandardCharsets.UTF_8));
        this.accessExpiration = Duration.ofMinutes(expirationMinutes);
        this.refreshExpiration = Duration.ofDays(refreshExpirationDays);
    }

    // Access token: vida curta, leva nome e permissões (separadas por espaço, como na aula de 08/10)
    public String generate(User user) {
        Instant now = Instant.now();
        String authorities = user.getPermissions().stream()
                .map(Permission::getDescription)
                .sorted()
                .collect(Collectors.joining(" "));
        return Jwts.builder()
                .subject(user.getEmail())
                .claim(CLAIM_TYPE, TYPE_ACCESS)
                .claim(CLAIM_USER_ID, user.getId())
                .claim("name", user.getName())
                .claim(CLAIM_AUTHORITIES, authorities)
                .issuedAt(Date.from(now))
                .expiration(Date.from(now.plus(accessExpiration)))
                .signWith(key)
                .compact();
    }

    // Refresh token: vida longa, sem permissões. Só serve para pedir um novo access token.
    public String generateRefresh(User user) {
        Instant now = Instant.now();
        return Jwts.builder()
                .subject(user.getEmail())
                .claim(CLAIM_TYPE, TYPE_REFRESH)
                .claim(CLAIM_USER_ID, user.getId())
                .issuedAt(Date.from(now))
                .expiration(Date.from(now.plus(refreshExpiration)))
                .signWith(key)
                .compact();
    }

    public Duration getRefreshExpiration() {
        return refreshExpiration;
    }

    public Claims parseAccess(String token) {
        return parse(token, TYPE_ACCESS);
    }

    public Claims parseRefresh(String token) {
        return parse(token, TYPE_REFRESH);
    }

    private Claims parse(String token, String expectedType) {
        Claims claims = Jwts.parser().verifyWith(key).build().parseSignedClaims(token).getPayload();
        if (!expectedType.equals(claims.get(CLAIM_TYPE, String.class))) {
            throw new JwtException("Tipo de token inválido");
        }
        return claims;
    }
}
