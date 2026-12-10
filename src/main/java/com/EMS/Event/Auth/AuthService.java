package com.EMS.Event.Auth;

import com.EMS.Event.Model.RefreshToken;
import com.EMS.Event.Model.User;
import com.EMS.Event.Repository.RefreshTokenRepository;
import com.EMS.Event.Repository.UserRepository;
import com.EMS.Event.Security.Security;
import io.jsonwebtoken.JwtException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.util.HexFormat;
import java.util.Locale;

@Service
public class AuthService {
    private final UserRepository userRepository;
    private final RefreshTokenRepository refreshTokenRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    public AuthService(
            UserRepository userRepository,
            RefreshTokenRepository refreshTokenRepository,
            PasswordEncoder passwordEncoder,
            JwtService jwtService
    ) {
        this.userRepository = userRepository;
        this.refreshTokenRepository = refreshTokenRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
    }

    @Transactional
    public UserResponse register(RegistrationRequest request) {
        if (request == null
                || request.firstname() == null || request.firstname().isBlank()
                || request.lastname() == null || request.lastname().isBlank()
                || request.email() == null || request.email().isBlank()
                || !request.email().trim().matches("^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$")
                || request.password() == null || request.password().length() < 8) {
            throw new IllegalArgumentException("Provide your name, a valid email, and a password of at least 8 characters");
        }
        String email = normalizeEmail(request.email());
        if (userRepository.findByEmailIgnoreCase(email) != null) {
            throw new DuplicateEmailException();
        }

        User user = new User();
        user.setFirstname(request.firstname().trim());
        user.setLastname(request.lastname().trim());
        user.setEmail(email);
        user.setPassword(passwordEncoder.encode(request.password()));
        return UserResponse.from(userRepository.save(user));
    }

    @Transactional
    public Session login(String email, String password) {
        User user = userRepository.findByEmailIgnoreCase(normalizeEmail(email));
        if (user == null || password == null || !passwordMatchesAndUpgrade(user, password)) {
            throw new AuthenticationFailureException();
        }
        return issueSession(user);
    }

    @Transactional
    public Session refresh(String refreshToken) {
        if (refreshToken == null || refreshToken.isBlank()) {
            throw new AuthenticationFailureException();
        }
        try {
            Long userId = jwtService.parseRefreshToken(refreshToken);
            RefreshToken storedToken = refreshTokenRepository.findByTokenHashForUpdate(hashToken(refreshToken))
                    .orElseThrow(AuthenticationFailureException::new);
            if (!storedToken.getUser().getId().equals(userId)
                    || !storedToken.getExpiresAt().isAfter(java.time.Instant.now())) {
                throw new AuthenticationFailureException();
            }
            User user = storedToken.getUser();
            refreshTokenRepository.delete(storedToken);
            return issueSession(user);
        } catch (JwtException | IllegalArgumentException exception) {
            throw new AuthenticationFailureException();
        }
    }

    @Transactional
    public void logout(String refreshToken) {
        if (refreshToken != null && !refreshToken.isBlank()) {
            refreshTokenRepository.deleteByTokenHash(hashToken(refreshToken));
        }
    }

    @Transactional(readOnly = true)
    public UserResponse getUser(Long userId) {
        return userRepository.findById(userId)
                .map(UserResponse::from)
                .orElseThrow(AuthenticationFailureException::new);
    }

    private boolean passwordMatchesAndUpgrade(User user, String rawPassword) {
        String storedPassword = user.getPassword();
        if (storedPassword != null && storedPassword.startsWith("$2")) {
            return passwordEncoder.matches(rawPassword, storedPassword);
        }
        if (storedPassword != null && Security.matchesLegacyPassword(rawPassword, storedPassword)) {
            user.setPassword(passwordEncoder.encode(rawPassword));
            userRepository.save(user);
            return true;
        }
        return false;
    }

    private Session issueSession(User user) {
        String refreshToken = jwtService.createRefreshToken(user.getId());
        refreshTokenRepository.deleteByExpiresAtBefore(java.time.Instant.now());
        refreshTokenRepository.save(new RefreshToken(
                hashToken(refreshToken),
                user,
                jwtService.refreshTokenExpiresAt()
        ));
        return new Session(
                new AuthResponse(jwtService.createAccessToken(user.getId()), "Bearer",
                        jwtService.accessTokenTtlSeconds(), UserResponse.from(user)),
                refreshToken
        );
    }

    private String normalizeEmail(String email) {
        return email == null ? "" : email.trim().toLowerCase(Locale.ROOT);
    }

    private String hashToken(String token) {
        try {
            byte[] digest = MessageDigest.getInstance("SHA-256").digest(token.getBytes(StandardCharsets.UTF_8));
            return HexFormat.of().formatHex(digest);
        } catch (NoSuchAlgorithmException exception) {
            throw new IllegalStateException("SHA-256 is unavailable", exception);
        }
    }

    public record Session(AuthResponse response, String refreshToken) {
    }

    public static class AuthenticationFailureException extends RuntimeException {
    }

    public static class DuplicateEmailException extends RuntimeException {
    }
}
