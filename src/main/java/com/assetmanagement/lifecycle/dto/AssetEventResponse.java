
package com.assetmanagement.lifecycle.dto;

import java.time.LocalDateTime;

public record AssetEventResponse(
        Long id,
        Long assetId,
        String assetCode,
        String assetName,
        String eventType,
        String previousStatus,
        String newStatus,
        Long employeeId,
        String employeeName,
        String description,
        LocalDateTime createdAt
) {
}
