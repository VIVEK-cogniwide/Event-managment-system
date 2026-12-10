package com.EMS.Event.Auth;

import com.EMS.Event.Model.User;

public record UserResponse(Long id, String firstname, String lastname, String email) {
    public static UserResponse from(User user) {
        return new UserResponse(user.getId(), user.getFirstname(), user.getLastname(), user.getEmail());
    }
}
