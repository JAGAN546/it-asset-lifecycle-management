
package com.assetmanagement.lifecycle.dto;

public record DashboardResponse(
        long totalAssets,
        long availableAssets,
        long assignedAssets,
        long returnedAssets,
        long assetsInRepair,
        long retiredAssets,
        long totalEmployees,
        long activeEmployees,
        long inactiveEmployees,
        long activeAssignments,
        long activeMaintenanceRecords,
        long completedMaintenanceRecords
) {
}
