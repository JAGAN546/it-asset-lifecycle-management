
package com.assetmanagement.lifecycle.service;

import com.assetmanagement.lifecycle.dto.AssignmentRequest;
import com.assetmanagement.lifecycle.dto.AssignmentResponse;
import com.assetmanagement.lifecycle.dto.ReturnAssignmentRequest;

import com.assetmanagement.lifecycle.entity.Asset;
import com.assetmanagement.lifecycle.entity.Employee;
import com.assetmanagement.lifecycle.entity.Assignment;
import com.assetmanagement.lifecycle.entity.AssetEvent;
import com.assetmanagement.lifecycle.entity.MaintenanceRecord;

import com.assetmanagement.lifecycle.enums.AssetStatus;
import com.assetmanagement.lifecycle.enums.AssetCondition;

import com.assetmanagement.lifecycle.repository.AssetRepository;
import com.assetmanagement.lifecycle.repository.EmployeeRepository;
import com.assetmanagement.lifecycle.repository.AssignmentRepository;
import com.assetmanagement.lifecycle.repository.AssetEventRepository;
import com.assetmanagement.lifecycle.repository.MaintenanceRecordRepository;

import lombok.RequiredArgsConstructor;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class AssignmentService {

    private final AssetRepository assetRepository;
    private final EmployeeRepository employeeRepository;
    private final AssignmentRepository assignmentRepository;
    private final AssetEventRepository assetEventRepository;
    private final MaintenanceRecordRepository maintenanceRecordRepository;

    // Assign an asset to an employee
    @Transactional
    public AssignmentResponse assignAsset(AssignmentRequest request) {

        Asset asset = assetRepository.findById(request.getAssetId())
                .orElseThrow(() ->
                        new RuntimeException("Asset not found"));

        Employee employee = employeeRepository.findById(request.getEmployeeId())
                .orElseThrow(() ->
                        new RuntimeException("Employee not found"));

        if (!Boolean.TRUE.equals(employee.getIsActive())) {
            throw new RuntimeException(
                    "Cannot assign asset to an inactive employee");
        }

        if (asset.getStatus() != AssetStatus.AVAILABLE
                && asset.getStatus() != AssetStatus.RETURNED) {
            throw new RuntimeException(
                    "Only available or returned assets can be assigned");
        }

        if (assignmentRepository
                .findByAssetAndReturnedDateIsNull(asset)
                .isPresent()) {
            throw new RuntimeException(
                    "Asset already has an active assignment");
        }

        AssetStatus previousStatus = asset.getStatus();

        Assignment assignment = new Assignment();

        assignment.setAsset(asset);
        assignment.setEmployee(employee);
        assignment.setAssignedDate(LocalDate.now());

        Assignment savedAssignment =
                assignmentRepository.save(assignment);

        asset.setStatus(AssetStatus.ASSIGNED);
        assetRepository.save(asset);

        saveAssetEvent(
                asset,
                employee,
                "ASSIGNED",
                previousStatus,
                AssetStatus.ASSIGNED,
                "Asset assigned to " + employee.getName()
        );

        return convertToResponse(savedAssignment);
    }

    // Return an assigned asset
    @Transactional
    public AssignmentResponse returnAsset(
            Long assignmentId,
            ReturnAssignmentRequest request) {

        Assignment assignment = assignmentRepository.findById(assignmentId)
                .orElseThrow(() ->
                        new RuntimeException("Assignment not found"));

        if (assignment.getReturnedDate() != null) {
            throw new RuntimeException(
                    "This assignment has already been returned");
        }

        Asset asset = assignment.getAsset();

        AssetStatus previousStatus = asset.getStatus();

        AssetCondition condition;

        try {
            condition = AssetCondition.valueOf(
                    request.getReturnCondition().toUpperCase()
            );
        } catch (IllegalArgumentException ex) {
            throw new IllegalArgumentException(
                    "Invalid return condition. Use GOOD, FAIR, or POOR");
        }

        assignment.setReturnedDate(LocalDate.now());
        assignment.setReturnCondition(condition.name());
        assignment.setNotes(request.getNotes());

        asset.setAssetCondition(condition);

        AssetStatus newStatus =
                condition == AssetCondition.POOR
                        ? AssetStatus.IN_REPAIR
                        : AssetStatus.AVAILABLE;

        asset.setStatus(newStatus);

        Assignment savedAssignment =
                assignmentRepository.save(assignment);

        assetRepository.save(asset);

        // Record the asset return event
        saveAssetEvent(
                asset,
                assignment.getEmployee(),
                "RETURNED",
                previousStatus,
                newStatus,
                "Asset returned with condition: " + condition
        );

        // Automatically create maintenance for POOR condition
        if (condition == AssetCondition.POOR) {

            boolean activeMaintenanceExists =
                    maintenanceRecordRepository.findByAsset(asset)
                            .stream()
                            .anyMatch(record ->
                                    "PENDING".equals(record.getRepairStatus())
                                            || "IN_PROGRESS".equals(record.getRepairStatus()));

            if (!activeMaintenanceExists) {

                MaintenanceRecord maintenanceRecord =
                        new MaintenanceRecord();

                maintenanceRecord.setAsset(asset);

                maintenanceRecord.setIssueDescription(
                        "Asset returned in POOR condition. Inspection required."
                );

                maintenanceRecord.setReportedDate(LocalDate.now());

                maintenanceRecord.setRepairStatus("PENDING");

                maintenanceRecord.setRepairCost(BigDecimal.ZERO);

                maintenanceRecord.setCompletedDate(null);

                String remarks =
                        "Automatically created after return in POOR condition.";

                if (request.getNotes() != null
                        && !request.getNotes().isBlank()) {
                    remarks += " Return notes: " + request.getNotes();
                }

                maintenanceRecord.setRemarks(remarks);

                maintenanceRecordRepository.save(maintenanceRecord);

                // Record automatic maintenance creation in asset history
                saveAssetEvent(
                        asset,
                        assignment.getEmployee(),
                        "MAINTENANCE_CREATED",
                        AssetStatus.IN_REPAIR,
                        AssetStatus.IN_REPAIR,
                        "Automatic maintenance record created after poor-condition return."
                );
            }
        }

        return convertToResponse(savedAssignment);
    }

    // Get all assignments
    @Transactional(readOnly = true)
    public List<AssignmentResponse> getAllAssignments() {

        return assignmentRepository.findAll()
                .stream()
                .map(this::convertToResponse)
                .toList();
    }

    // Get active assignments
    @Transactional(readOnly = true)
    public List<AssignmentResponse> getActiveAssignments() {

        return assignmentRepository.findByReturnedDateIsNull()
                .stream()
                .map(this::convertToResponse)
                .toList();
    }

    // Convert Assignment entity to response DTO
    private AssignmentResponse convertToResponse(Assignment assignment) {

        Asset asset = assignment.getAsset();
        Employee employee = assignment.getEmployee();

        return new AssignmentResponse(
                assignment.getId(),
                asset.getId(),
                asset.getAssetCode(),
                asset.getAssetName(),
                employee.getId(),
                employee.getEmployeeCode(),
                employee.getName(),
                assignment.getAssignedDate(),
                assignment.getReturnedDate(),
                assignment.getReturnCondition(),
                assignment.getNotes()
        );
    }

    // Save asset history
    private void saveAssetEvent(
            Asset asset,
            Employee employee,
            String eventType,
            AssetStatus previousStatus,
            AssetStatus newStatus,
            String description) {

        AssetEvent event = new AssetEvent();

        event.setAsset(asset);
        event.setEmployee(employee);
        event.setEventType(eventType);

        event.setPreviousStatus(
                previousStatus == null ? null : previousStatus.name());

        event.setNewStatus(newStatus.name());
        event.setDescription(description);
        event.setCreatedAt(LocalDateTime.now());

        assetEventRepository.save(event);
    }
}
