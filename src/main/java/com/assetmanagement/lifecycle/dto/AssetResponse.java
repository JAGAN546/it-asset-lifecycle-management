
package com.assetmanagement.lifecycle.dto;

import com.assetmanagement.lifecycle.enums.AssetCondition;
import com.assetmanagement.lifecycle.enums.AssetStatus;

import java.math.BigDecimal;
import java.time.LocalDate;

public record AssetResponse(
        Long id,
        String assetCode,
        String assetName,
        String category,
        String brand,
        String model,
        String serialNumber,
        LocalDate purchaseDate,
        BigDecimal purchaseCost,
        AssetStatus status,
        AssetCondition assetCondition,
        String notes
) {
}
