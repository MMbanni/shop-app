package com.mbanni.shop.product.dto;

import com.mbanni.shop.product.ProductImage;
import jakarta.validation.constraints.*;
import org.hibernate.validator.constraints.URL;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

import static com.mbanni.shop.common.Constants.*;

public record CreateProductRequestDto(
        @NotBlank(message = "Name required")
        @Size(max = MAX_NAME_LENGTH)
        String name,

        @NotNull(message = "Stock required")
        @Min(value = 0, message = "Stock cannot be negative")
        @Max(value = 9999, message = "Stock cannot exceed 9999")
        Integer stock,

        @NotNull
        @Digits(integer = PRICE_PRECISION-SCALE, fraction = SCALE, message = "Price must have at most 6 integer digits and 2 decimal places")
        @DecimalMin(value = MIN_PRICE_SEK, message = "Min 4")
        @DecimalMax(value = MAX_PRICE_SEK, message = "Max 999999.99")
        BigDecimal price,

        @Size(max = 500, message = "Description must be at most 500 characters")
        String description,

        @Size(max = 10, message = "Use at most 10 images")
        List<@NotBlank(message = "Image URL required")
        @Size(max = 2048, message = "Image URL must be at most 2048 characters")
        @URL(protocol = "https", message = "Image must be a valid HTTPS URL")
        String> images,

        Map<String, String> attributes


){}
