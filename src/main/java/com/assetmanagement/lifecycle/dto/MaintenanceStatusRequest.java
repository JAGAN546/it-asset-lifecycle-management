
package com.assetmanagement.lifecycle.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import lombok.Data;

@Data
public class MaintenanceStatusRequest {

    @NotBlank(message = "Repair status is required")
    @Pattern(
            regexp = "PENDING|IN_PROGRESS|COMPLETED",
            message = "Status must be PENDING, IN_PROGRESS, or COMPLETED"
    )
    private String status;

    private String remarks;
}
