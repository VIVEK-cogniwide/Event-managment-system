package com.EMS.Event.Auth;

public record AuthResponse(String accessToken, String tokenType, long expiresIn, UserResponse user) {
}
