package com.EMS.Event.Auth;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.io.Decoders;
import io.jsonwebtoken.security.Keys;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import javax.crypto.SecretKey;
import java.time.Instant;
import java.util.Date;
import java.util.UUID;

@Service
public class JwtService {
    private final SecretKey signingKey;
    private final long accessTokenTtlMs;
    private final long refreshTokenTtlMs;

    public JwtService(
            @Value("${ems.jwt.secret:}") String secret,
            @Value("${ems.jwt.access-token-ttl-ms:900000}") long accessTokenTtlMs,
            @Value("${ems.jwt.refresh-token-ttl-ms:604800000}") long refreshTokenTtlMs
    ) {
        if (secret == null || secret.isBlank()) {
            throw new IllegalStateException("EMS_JWT_SECRET must be set to a base64-encoded key of at least 256 bits");
        }
        try {
            this.signingKey = Keys.hmacShaKeyFor(Decoders.BASE64.decode(secret));
        } catch (IllegalArgumentException exception) {
            throw new IllegalStateException("EMS_JWT_SECRET must be a base64-encoded key of at least 256 bits", exception);
        }
        if (accessTokenTtlMs <= 0 || refreshTokenTtlMs <= 0) {
            throw new IllegalArgumentException("JWT token lifetimes must be positive");
        }
        this.accessTokenTtlMs = accessTokenTtlMs;
        this.refreshTokenTtlMs = refreshTokenTtlMs;
    }

    public String createAccessToken(Long userId) {
        return createToken(userId, "access", accessTokenTtlMs, null);
    }

    public String createRefreshToken(Long userId) {
        return createToken(userId, "refresh", refreshTokenTtlMs, UUID.randomUUID().toString());
    }

    public Long parseAccessToken(String token) {
        Claims claims = parse(token);
        if (!"access".equals(claims.get("token_type", String.class))) {
            throw new IllegalArgumentException("Invalid access token");
        }
        return Long.valueOf(claims.getSubject());
    }

    public Long parseRefreshToken(String token) {
        Claims claims = parse(token);
        if (!"refresh".equals(claims.get("token_type", String.class)) || claims.getId() == null) {
            throw new IllegalArgumentException("Invalid refresh token");
        }
        return Long.valueOf(claims.getSubject());
    }

    public Instant refreshTokenExpiresAt() {
        return Instant.now().plusMillis(refreshTokenTtlMs);
    }

    public long accessTokenTtlSeconds() {
        return accessTokenTtlMs / 1000;
    }

    public long refreshTokenTtlSeconds() {
        return refreshTokenTtlMs / 1000;
    }

    private String createToken(Long userId, String tokenType, long ttlMs, String tokenId) {
        Instant now = Instant.now();
        var builder = Jwts.builder()
                .subject(userId.toString())
                .claim("token_type", tokenType)
                .issuedAt(Date.from(now))
                .expiration(Date.from(now.plusMillis(ttlMs)));
        if (tokenId != null) {
            builder.id(tokenId);
        }
        return builder.signWith(signingKey).compact();
    }

    private Claims parse(String token) {
        return Jwts.parser()
                .verifyWith(signingKey)
                .build()
                .parseSignedClaims(token)
                .getPayload();
    }
}
