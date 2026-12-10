package com.EMS.Event.Auth;

import com.EMS.Event.Model.RefreshToken;
import com.EMS.Event.Model.User;
import com.EMS.Event.Repository.RefreshTokenRepository;
import com.EMS.Event.Repository.UserRepository;
import com.EMS.Event.Security.Security;
import org.junit.jupiter.api.Test;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertNotEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.*;

class AuthServiceTest {
    private static final String TEST_SECRET = "MDEyMzQ1Njc4OWFiY2RlZjAxMjM0NTY3ODlhYmNkZWY=";

    @Test
    void loginMigratesExistingDoubleHashedPasswordAndRefreshRotatesToken() {
        UserRepository users = mock(UserRepository.class);
        RefreshTokenRepository refreshTokens = mock(RefreshTokenRepository.class);
        PasswordEncoder passwordEncoder = new BCryptPasswordEncoder(4);
        JwtService jwtService = new JwtService(TEST_SECRET, 60_000, 600_000);
        AuthService authService = new AuthService(users, refreshTokens, passwordEncoder, jwtService);

        User user = new User();
        user.setId(42L);
        user.setEmail("person@example.com");
        user.setFirstname("Test");
        user.setLastname("User");
        user.setPassword(Security.hashPassword(Security.hashPassword("long-passphrase")));
        when(users.findByEmailIgnoreCase("person@example.com")).thenReturn(user);

        AuthService.Session firstSession = authService.login("person@example.com", "long-passphrase");
        assertTrue(passwordEncoder.matches("long-passphrase", user.getPassword()));
        assertNotNull(firstSession.response().accessToken());

        var savedToken = org.mockito.ArgumentCaptor.forClass(RefreshToken.class);
        verify(refreshTokens).save(savedToken.capture());
        RefreshToken storedToken = savedToken.getValue();
        when(refreshTokens.findByTokenHashForUpdate(anyString())).thenReturn(Optional.of(storedToken));

        AuthService.Session rotatedSession = authService.refresh(firstSession.refreshToken());

        assertNotNull(rotatedSession.response().accessToken());
        assertNotEquals(firstSession.refreshToken(), rotatedSession.refreshToken());
        verify(refreshTokens).delete(storedToken);
        verify(refreshTokens, times(2)).save(any(RefreshToken.class));
    }
}
