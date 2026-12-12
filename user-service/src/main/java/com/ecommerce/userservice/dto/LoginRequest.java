package com.ecommerce.userservice.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Data;
import io.swagger.v3.oas.annotations.media.Schema;

@Data
public class LoginRequest {

    @NotBlank(message = "Email or username is required")
    @Size(max = 255, message = "Email must not exceed 255 characters")
    @Schema(example = "user@example.com")
    private String email;

    @NotBlank(message = "Password is required")
    @Size(min = 1, max = 100, message = "Password must not exceed 100 characters")
    @Schema(example = "********")
    private String password;
}
