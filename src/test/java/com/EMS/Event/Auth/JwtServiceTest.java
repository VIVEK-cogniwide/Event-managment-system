package com.EMS.Event.Auth;

import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

class JwtServiceTest {
    private static final String TEST_SECRET = "MDEyMzQ1Njc4OWFiY2RlZjAxMjM0NTY3ODlhYmNkZWY=";

    @Test
    void accessAndRefreshTokensAreTypeBoundToTheirUse() {
        JwtService jwtService = new JwtService(TEST_SECRET, 60_000, 600_000);
        String accessToken = jwtService.createAccessToken(42L);
        String refreshToken = jwtService.createRefreshToken(42L);

        assertEquals(42L, jwtService.parseAccessToken(accessToken));
        assertEquals(42L, jwtService.parseRefreshToken(refreshToken));
        assertThrows(IllegalArgumentException.class, () -> jwtService.parseRefreshToken(accessToken));
        assertThrows(IllegalArgumentException.class, () -> jwtService.parseAccessToken(refreshToken));
    }
}
