
package com.assetmanagement.lifecycle.service;

import com.assetmanagement.lifecycle.dto.DashboardResponse;
import com.assetmanagement.lifecycle.enums.AssetStatus;

import com.assetmanagement.lifecycle.repository.AssetRepository;
import com.assetmanagement.lifecycle.repository.EmployeeRepository;
import com.assetmanagement.lifecycle.repository.AssignmentRepository;
import com.assetmanagement.lifecycle.repository.MaintenanceRecordRepository;

import lombok.RequiredArgsConstructor;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class DashboardService {

    private final AssetRepository assetRepository;
    private final EmployeeRepository employeeRepository;
    private final AssignmentRepository assignmentRepository;
    private final MaintenanceRecordRepository maintenanceRecordRepository;

    @Transactional(readOnly = true)
    public DashboardResponse getDashboard() {

        long totalAssets = assetRepository.count();

        long available = assetRepository.countByStatus(AssetStatus.AVAILABLE);
        long assigned = assetRepository.countByStatus(AssetStatus.ASSIGNED);
        long returned = assetRepository.countByStatus(AssetStatus.RETURNED);
        long inRepair = assetRepository.countByStatus(AssetStatus.IN_REPAIR);
        long retired = assetRepository.countByStatus(AssetStatus.RETIRED);

        long totalEmployees = employeeRepository.count();
        long activeEmployees = employeeRepository.countByIsActive(true);
        long inactiveEmployees = employeeRepository.countByIsActive(false);

        long activeAssignments =
                assignmentRepository.countByReturnedDateIsNull();

        long activeMaintenance =
                maintenanceRecordRepository.countByRepairStatus("PENDING")
                        + maintenanceRecordRepository.countByRepairStatus("IN_PROGRESS");

        long completedMaintenance =
                maintenanceRecordRepository.countByRepairStatus("COMPLETED");

        return new DashboardResponse(
                totalAssets,
                available,
                assigned,
                returned,
                inRepair,
                retired,
                totalEmployees,
                activeEmployees,
                inactiveEmployees,
                activeAssignments,
                activeMaintenance,
                completedMaintenance
        );
    }
}
