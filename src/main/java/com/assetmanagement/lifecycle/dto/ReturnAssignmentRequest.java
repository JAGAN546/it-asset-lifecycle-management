
package com.assetmanagement.lifecycle.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import lombok.Data;

@Data
public class ReturnAssignmentRequest {

    @NotBlank(message = "Return condition is required")
    @Pattern(
            regexp = "GOOD|FAIR|POOR",
            message = "Condition must be GOOD, FAIR, or POOR"
    )
    private String returnCondition;

    private String notes;
}
