
package com.assetmanagement.lifecycle.dto;

import java.math.BigDecimal;
import java.time.LocalDate;

public record MaintenanceResponse(
        Long id,
        Long assetId,
        String assetCode,
        String assetName,
        String issueDescription,
        LocalDate reportedDate,
        String repairStatus,
        BigDecimal repairCost,
        LocalDate completedDate,
        String remarks
) {
}
