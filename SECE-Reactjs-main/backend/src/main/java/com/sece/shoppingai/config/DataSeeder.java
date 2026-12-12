package com.sece.shoppingai.config;

import com.sece.shoppingai.entity.AppUser;
import com.sece.shoppingai.entity.Product;
import com.sece.shoppingai.entity.Role;
import com.sece.shoppingai.repository.ProductRepository;
import com.sece.shoppingai.repository.UserRepository;
import java.math.BigDecimal;
import java.util.List;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;

@Configuration
public class DataSeeder {
  @Bean
  public CommandLineRunner seed(
      UserRepository users,
      ProductRepository products,
      PasswordEncoder encoder,
      @Value("${app.bootstrap-admin.email:}") String adminEmail,
      @Value("${app.bootstrap-admin.password:}") String adminPassword,
      @Value("${app.bootstrap-user.email:}") String userEmail,
      @Value("${app.bootstrap-user.password:}") String userPassword) {
    return args -> {
      if (adminEmail.isBlank() != adminPassword.isBlank()) {
        throw new IllegalStateException("Set both APP_BOOTSTRAP_ADMIN_EMAIL and APP_BOOTSTRAP_ADMIN_PASSWORD to provision an admin");
      }
      if (!adminEmail.isBlank()) {
        if (adminPassword.length() < 12) {
          throw new IllegalStateException("APP_BOOTSTRAP_ADMIN_PASSWORD must be at least 12 characters");
        }
        String normalizedEmail = adminEmail.trim().toLowerCase();
        if (users.findByEmail(normalizedEmail).isEmpty()) {
          users.save(new AppUser(normalizedEmail, encoder.encode(adminPassword), Role.ADMIN));
        }
      }

      if (!userEmail.isBlank() && !userPassword.isBlank()) {
        String normalizedUserEmail = userEmail.trim().toLowerCase();
        if (users.findByEmail(normalizedUserEmail).isEmpty()) {
          users.save(new AppUser(normalizedUserEmail, encoder.encode(userPassword), Role.USER));
        }
      }

      if (products.count() == 0) {
        products.saveAll(List.of(
            new Product("Budget Android Phone", new BigDecimal("14999"), "https://placehold.co/600x400/png?text=Phone", "A reliable smartphone with a vibrant display and all-day battery."),
            new Product("Premium Smartphone", new BigDecimal("49999"), "https://placehold.co/600x400/png?text=Premium+Phone", "A high-performance smartphone with an advanced camera and fast processor."),
            new Product("Wireless Headphones", new BigDecimal("3999"), "https://placehold.co/600x400/png?text=Headphones", "Comfortable wireless headphones with clear sound and noise isolation.")
        ));
      }
    };
  }
}
