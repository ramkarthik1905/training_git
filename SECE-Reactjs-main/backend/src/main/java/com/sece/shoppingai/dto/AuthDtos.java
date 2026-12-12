package com.sece.shoppingai.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import java.util.Locale;

public class AuthDtos {
  public record RegisterRequest(
      @NotBlank(message = "Email is required")
      @Email(message = "Enter a valid email address")
      String email,
      @NotBlank(message = "Password is required")
      @Size(min = 8, message = "Password must be at least 8 characters")
      String password
  ) {
    public RegisterRequest {
      if (email != null) {
        email = email.trim().toLowerCase(Locale.ROOT);
      }
    }
  }

  public record LoginRequest(
      @NotBlank(message = "Email is required")
      @Email(message = "Enter a valid email address")
      String email,
      @NotBlank(message = "Password is required")
      String password
  ) {
    public LoginRequest {
      if (email != null) {
        email = email.trim().toLowerCase(Locale.ROOT);
      }
    }
  }

  public record LoginResponse(String token, String role) {}
}
