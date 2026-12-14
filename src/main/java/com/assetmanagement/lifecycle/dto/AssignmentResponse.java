
package com.assetmanagement.lifecycle.dto;

import java.time.LocalDate;

public record AssignmentResponse(
        Long id,
        Long assetId,
        String assetCode,
        String assetName,
        Long employeeId,
        String employeeCode,
        String employeeName,
        LocalDate assignedDate,
        LocalDate returnedDate,
        String returnCondition,
        String notes
) {
}
