
package com.assetmanagement.lifecycle.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.PositiveOrZero;
import lombok.Data;

import java.math.BigDecimal;

@Data
public class MaintenanceRequest {

    @NotBlank(message = "Issue description is required")
    private String issueDescription;

    @PositiveOrZero(message = "Repair cost cannot be negative")
    private BigDecimal repairCost;

    private String remarks;
}
