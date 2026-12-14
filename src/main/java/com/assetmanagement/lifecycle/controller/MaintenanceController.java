
package com.assetmanagement.lifecycle.controller;

import com.assetmanagement.lifecycle.dto.MaintenanceRequest;
import com.assetmanagement.lifecycle.dto.MaintenanceStatusRequest;
import com.assetmanagement.lifecycle.dto.MaintenanceCostRequest;
import com.assetmanagement.lifecycle.dto.MaintenanceResponse;

import com.assetmanagement.lifecycle.service.MaintenanceService;

import jakarta.validation.Valid;

import lombok.RequiredArgsConstructor;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/maintenance")
@RequiredArgsConstructor
@CrossOrigin(origins = "http://localhost:5173")
public class MaintenanceController {

    private final MaintenanceService maintenanceService;

    // Create maintenance record
    @PostMapping("/{assetId}")
    public ResponseEntity<MaintenanceResponse> createMaintenance(
            @PathVariable Long assetId,
            @Valid @RequestBody MaintenanceRequest request) {

        MaintenanceResponse response =
                maintenanceService.createMaintenance(assetId, request);

        return new ResponseEntity<>(response, HttpStatus.CREATED);
    }

    // Get all maintenance records
    @GetMapping
    public ResponseEntity<List<MaintenanceResponse>> getAllMaintenanceRecords() {

        return ResponseEntity.ok(
                maintenanceService.getAllMaintenanceRecords()
        );
    }

    // Get maintenance records by asset ID
    @GetMapping("/asset/{assetId}")
    public ResponseEntity<List<MaintenanceResponse>> getMaintenanceByAsset(
            @PathVariable Long assetId) {

        return ResponseEntity.ok(
                maintenanceService.getMaintenanceByAsset(assetId)
        );
    }

    // Update maintenance status
    @PutMapping("/{maintenanceId}/status")
    public ResponseEntity<MaintenanceResponse> updateMaintenanceStatus(
            @PathVariable Long maintenanceId,
            @Valid @RequestBody MaintenanceStatusRequest request) {

        return ResponseEntity.ok(
                maintenanceService.updateMaintenanceStatus(
                        maintenanceId, request)
        );
    }

    // Update repair cost
    @PutMapping("/{maintenanceId}/cost")
    public ResponseEntity<MaintenanceResponse> updateRepairCost(
            @PathVariable Long maintenanceId,
            @Valid @RequestBody MaintenanceCostRequest request) {

        return ResponseEntity.ok(
                maintenanceService.updateRepairCost(
                        maintenanceId, request)
        );
    }
}
