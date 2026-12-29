package com.mbanni.shop.user.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record ContactRequest(
        @NotNull
        @Email
        String email,

        @NotNull
        @Size(max = 500, message = "Description must be at most 500 characters")
        String message
) {
}
