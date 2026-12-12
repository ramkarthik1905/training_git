package com.sece.shoppingai.controller;

import com.sece.shoppingai.dto.AuthDtos.*;
import com.sece.shoppingai.entity.AppUser;
import com.sece.shoppingai.entity.Role;
import com.sece.shoppingai.repository.UserRepository;
import com.sece.shoppingai.security.JwtService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/auth")
public class AuthController {
  private final UserRepository users;
  private final PasswordEncoder passwordEncoder;
  private final JwtService jwtService;

  public AuthController(UserRepository users, PasswordEncoder passwordEncoder, JwtService jwtService) {
    this.users = users;
    this.passwordEncoder = passwordEncoder;
    this.jwtService = jwtService;
  }

  @PostMapping("/register")
  public ResponseEntity<String> register(@Valid @RequestBody RegisterRequest request) {
    String email = request.email();
    if (users.findByEmail(email).isPresent()) {
      return ResponseEntity.badRequest().body("Email already exists. Please log in.");
    }
    try {
      users.save(new AppUser(email, passwordEncoder.encode(request.password()), Role.USER));
    } catch (DataIntegrityViolationException exception) {
      return ResponseEntity.badRequest().body("Email already exists. Please log in.");
    }
    return ResponseEntity.ok("registered successfully");
  }

  @PostMapping("/login")
  public ResponseEntity<?> login(@Valid @RequestBody LoginRequest request) {
    String email = request.email().trim().toLowerCase();
    var user = users.findByEmail(email).orElse(null);
    if (user == null || !passwordEncoder.matches(request.password(), user.getPassword())) {
      return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("invalid email or password");
    }
    return ResponseEntity.ok(new LoginResponse(jwtService.generate(email, user.getRole().name()), user.getRole().name()));
  }
}
