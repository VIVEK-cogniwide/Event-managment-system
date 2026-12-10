package com.EMS.Event.Auth;

public record RegistrationRequest(String firstname, String lastname, String email, String password) {
}
