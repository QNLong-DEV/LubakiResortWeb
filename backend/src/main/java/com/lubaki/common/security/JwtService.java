package com.lubaki.common.security;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.JwtException;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.io.Decoders;
import io.jsonwebtoken.security.Keys;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.stereotype.Service;

import javax.crypto.SecretKey;
import java.util.Date;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
public class JwtService {

    private static final String TYPE_CLAIM = "type";
    private static final String REFRESH_TYPE = "refresh";

    private final SecretKey key;
    private final long expirationMs;
    private final long refreshExpirationMs;

    public JwtService(@Value("${app.jwt.secret}") String secret,
                      @Value("${app.jwt.expiration-ms}") long expirationMs,
                      @Value("${app.jwt.refresh-expiration-ms:604800000}") long refreshExpirationMs) {
        this.key = Keys.hmacShaKeyFor(Decoders.BASE64.decode(secret));
        this.expirationMs = expirationMs;
        this.refreshExpirationMs = refreshExpirationMs;
    }

    public String generateToken(UserDetails user) {
        String roles = user.getAuthorities().stream()
                .map(GrantedAuthority::getAuthority)
                .collect(Collectors.joining(","));
        Integer accountId = user instanceof CustomUserDetails custom ? custom.getAccountId() : null;
        return buildToken(accountId, user.getUsername(), roles);
    }

    public String generateToken(Integer accountId, String username, String role) {
        String roles = role.startsWith("ROLE_") ? role : "ROLE_" + role;
        return buildToken(accountId, username, roles);
    }

    private String buildToken(Integer accountId, String username, String roles) {
        Date now = new Date();
        var builder = Jwts.builder()
                .subject(username)
                .claim("roles", roles)
                .issuedAt(now)
                .expiration(new Date(now.getTime() + expirationMs))
                .signWith(key);
        if (accountId != null) {
            builder.claim("accountId", accountId);
        }
        return builder.compact();
    }

    /**
     * Refresh token: chỉ dùng để xin access token mới qua /api/auth/refresh,
     * được gửi trong cookie HttpOnly nên JavaScript phía trình duyệt không đọc được.
     */
    public String generateRefreshToken(Integer accountId, String username) {
        Date now = new Date();
        return Jwts.builder()
                .subject(username)
                .claim("accountId", accountId)
                .claim(TYPE_CLAIM, REFRESH_TYPE)
                .id(UUID.randomUUID().toString())
                .issuedAt(now)
                .expiration(new Date(now.getTime() + refreshExpirationMs))
                .signWith(key)
                .compact();
    }

    public boolean isRefreshToken(String token) throws JwtException {
        return REFRESH_TYPE.equals(parseClaims(token).get(TYPE_CLAIM, String.class));
    }

    public String extractUsername(String token) throws JwtException {
        return parseClaims(token).getSubject();
    }

    public Integer extractAccountId(String token) throws JwtException {
        return parseClaims(token).get("accountId", Integer.class);
    }

    public Date extractExpiration(String token) throws JwtException {
        return parseClaims(token).getExpiration();
    }

    private Claims parseClaims(String token) {
        return Jwts.parser()
                .verifyWith(key)
                .build()
                .parseSignedClaims(token)
                .getPayload();
    }

    public long getExpirationSeconds() {
        return expirationMs / 1000;
    }

    public long getRefreshExpirationSeconds() {
        return refreshExpirationMs / 1000;
    }
}