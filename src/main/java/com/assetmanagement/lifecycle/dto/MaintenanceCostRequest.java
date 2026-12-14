
package com.assetmanagement.lifecycle.dto;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PositiveOrZero;
import lombok.Data;

import java.math.BigDecimal;

@Data
public class MaintenanceCostRequest {

    @NotNull(message = "Repair cost is required")
    @PositiveOrZero(message = "Repair cost cannot be negative")
    private BigDecimal repairCost;
}
