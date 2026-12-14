
package com.assetmanagement.lifecycle.service;

import com.assetmanagement.lifecycle.dto.MaintenanceRequest;
import com.assetmanagement.lifecycle.dto.MaintenanceStatusRequest;
import com.assetmanagement.lifecycle.dto.MaintenanceCostRequest;
import com.assetmanagement.lifecycle.dto.MaintenanceResponse;

import com.assetmanagement.lifecycle.entity.Asset;
import com.assetmanagement.lifecycle.entity.AssetEvent;
import com.assetmanagement.lifecycle.entity.MaintenanceRecord;

import com.assetmanagement.lifecycle.enums.AssetStatus;

import com.assetmanagement.lifecycle.repository.AssetRepository;
import com.assetmanagement.lifecycle.repository.AssetEventRepository;
import com.assetmanagement.lifecycle.repository.MaintenanceRecordRepository;

import lombok.RequiredArgsConstructor;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class MaintenanceService {

    private final AssetRepository assetRepository;
    private final MaintenanceRecordRepository maintenanceRecordRepository;
    private final AssetEventRepository assetEventRepository;

    // Create maintenance record

    @Transactional
    public MaintenanceResponse createMaintenance(
            Long assetId,
            MaintenanceRequest request) {

        Asset asset = assetRepository.findById(assetId)
                .orElseThrow(() ->
                        new RuntimeException("Asset not found"));

        if (asset.getStatus() == AssetStatus.ASSIGNED) {
            throw new RuntimeException(
                    "Cannot create maintenance for an assigned asset");
        }

        if (asset.getStatus() == AssetStatus.RETIRED) {
            throw new RuntimeException(
                    "Cannot create maintenance for a retired asset");
        }

        // Prevent duplicate active maintenance records
        boolean activeMaintenanceExists =
                maintenanceRecordRepository.findByAsset(asset)
                        .stream()
                        .anyMatch(record ->
                                "PENDING".equals(record.getRepairStatus())
                                        || "IN_PROGRESS".equals(record.getRepairStatus()));

        if (activeMaintenanceExists) {
            throw new RuntimeException(
                    "Asset already has an active maintenance process");
        }

        AssetStatus previousStatus = asset.getStatus();

        MaintenanceRecord record = new MaintenanceRecord();

        record.setAsset(asset);
        record.setIssueDescription(request.getIssueDescription());
        record.setReportedDate(LocalDate.now());
        record.setRepairStatus("PENDING");
        record.setRepairCost(request.getRepairCost());
        record.setCompletedDate(null);
        record.setRemarks(request.getRemarks());

        MaintenanceRecord savedRecord =
                maintenanceRecordRepository.save(record);

        asset.setStatus(AssetStatus.IN_REPAIR);
        assetRepository.save(asset);

        saveAssetEvent(
                asset,
                "MAINTENANCE_CREATED",
                previousStatus,
                AssetStatus.IN_REPAIR,
                "Maintenance created: " + request.getIssueDescription()
        );

        return convertToResponse(savedRecord);
    }


    // Get all maintenance records
    @Transactional(readOnly = true)
    public List<MaintenanceResponse> getAllMaintenanceRecords() {

        return maintenanceRecordRepository.findAll()
                .stream()
                .map(this::convertToResponse)
                .toList();
    }

    // Get maintenance records by asset ID
    @Transactional(readOnly = true)
    public List<MaintenanceResponse> getMaintenanceByAsset(Long assetId) {

        Asset asset = assetRepository.findById(assetId)
                .orElseThrow(() ->
                        new RuntimeException("Asset not found"));

        return maintenanceRecordRepository.findByAsset(asset)
                .stream()
                .map(this::convertToResponse)
                .toList();
    }

    // Update maintenance status
    @Transactional
    public MaintenanceResponse updateMaintenanceStatus(
            Long maintenanceId,
            MaintenanceStatusRequest request) {

        MaintenanceRecord record =
                maintenanceRecordRepository.findById(maintenanceId)
                        .orElseThrow(() ->
                                new RuntimeException("Maintenance record not found"));

        if ("COMPLETED".equals(record.getRepairStatus())) {
            throw new RuntimeException(
                    "Completed maintenance cannot be modified");
        }

        Asset asset = record.getAsset();

        if (asset.getStatus() == AssetStatus.RETIRED) {
            throw new RuntimeException(
                    "Cannot update maintenance for a retired asset");
        }

        String newRepairStatus = request.getStatus();

        AssetStatus previousStatus = asset.getStatus();

        record.setRepairStatus(newRepairStatus);

        if (request.getRemarks() != null) {
            record.setRemarks(request.getRemarks());
        }

        if ("COMPLETED".equals(newRepairStatus)) {

            record.setCompletedDate(LocalDate.now());
            asset.setStatus(AssetStatus.AVAILABLE);

        } else {

            record.setCompletedDate(null);
            asset.setStatus(AssetStatus.IN_REPAIR);
        }

        MaintenanceRecord updatedRecord =
                maintenanceRecordRepository.save(record);

        assetRepository.save(asset);

        saveAssetEvent(
                asset,
                "MAINTENANCE_" + newRepairStatus,
                previousStatus,
                asset.getStatus(),
                "Maintenance status updated to " + newRepairStatus
        );

        return convertToResponse(updatedRecord);
    }

    // Update repair cost
    @Transactional
    public MaintenanceResponse updateRepairCost(
            Long maintenanceId,
            MaintenanceCostRequest request) {

        MaintenanceRecord record =
                maintenanceRecordRepository.findById(maintenanceId)
                        .orElseThrow(() ->
                                new RuntimeException("Maintenance record not found"));

        if ("COMPLETED".equals(record.getRepairStatus())) {
            throw new RuntimeException(
                    "Cannot update cost of completed maintenance");
        }

        record.setRepairCost(request.getRepairCost());

        MaintenanceRecord updatedRecord =
                maintenanceRecordRepository.save(record);

        return convertToResponse(updatedRecord);
    }

    // Convert entity to response DTO
    private MaintenanceResponse convertToResponse(
            MaintenanceRecord record) {

        Asset asset = record.getAsset();

        return new MaintenanceResponse(
                record.getId(),
                asset.getId(),
                asset.getAssetCode(),
                asset.getAssetName(),
                record.getIssueDescription(),
                record.getReportedDate(),
                record.getRepairStatus(),
                record.getRepairCost(),
                record.getCompletedDate(),
                record.getRemarks()
        );
    }

    // Save asset history
    private void saveAssetEvent(
            Asset asset,
            String eventType,
            AssetStatus previousStatus,
            AssetStatus newStatus,
            String description) {

        AssetEvent event = new AssetEvent();

        event.setAsset(asset);
        event.setEventType(eventType);

        event.setPreviousStatus(
                previousStatus == null ? null : previousStatus.name());

        event.setNewStatus(newStatus.name());
        event.setDescription(description);
        event.setCreatedAt(LocalDateTime.now());

        assetEventRepository.save(event);
    }
}
