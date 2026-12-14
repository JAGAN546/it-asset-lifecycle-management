
package com.assetmanagement.lifecycle.dto;

import com.assetmanagement.lifecycle.enums.AssetCondition;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PositiveOrZero;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDate;

@Data
public class AssetRequest {

    @NotBlank(message = "Asset code is required")
    private String assetCode;

    @NotBlank(message = "Asset name is required")
    private String assetName;

    @NotBlank(message = "Category is required")
    private String category;

    private String brand;

    private String model;

    private String serialNumber;

    @NotNull(message = "Purchase date is required")
    private LocalDate purchaseDate;

    @NotNull(message = "Purchase cost is required")
    @PositiveOrZero(message = "Purchase cost cannot be negative")
    private BigDecimal purchaseCost;

    private AssetCondition assetCondition;

    private String notes;
}
