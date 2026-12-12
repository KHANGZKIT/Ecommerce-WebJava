package com.ecommerce.userservice.config;

import com.ecommerce.userservice.model.User;
import com.ecommerce.userservice.model.UserRole;
import com.ecommerce.userservice.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Slf4j
@Component
@RequiredArgsConstructor
public class AdminAccountSeeder implements CommandLineRunner {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    @Value("${ADMIN_SEED_USERNAME:}")
    private String adminUsername;

    @Value("${ADMIN_SEED_PASSWORD:}")
    private String adminPassword;

    @Override
    public void run(String... args) {
        String normalizedUser = adminUsername == null ? "" : adminUsername.trim().toLowerCase();
        if (normalizedUser.isEmpty() || adminPassword == null || adminPassword.isEmpty()) {
            return;
        }
        if (!userRepository.existsByEmail(normalizedUser)) {
            User admin = User.builder()
                    .firstName("Admin")
                    .lastName("TechGear")
                    .email(normalizedUser)
                    .password(passwordEncoder.encode(adminPassword))
                    .role(UserRole.ADMIN)
                    .enabled(true)
                    .build();
            userRepository.save(admin);
            log.info("Seeded configured primary admin account.");
        }
    }
}
