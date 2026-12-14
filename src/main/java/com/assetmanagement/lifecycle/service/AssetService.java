
package com.assetmanagement.lifecycle.service;

import com.assetmanagement.lifecycle.dto.AssetRequest;
import com.assetmanagement.lifecycle.dto.AssetResponse;

import com.assetmanagement.lifecycle.entity.Asset;
import com.assetmanagement.lifecycle.entity.AssetEvent;

import com.assetmanagement.lifecycle.enums.AssetStatus;
import com.assetmanagement.lifecycle.enums.AssetCondition;

import com.assetmanagement.lifecycle.repository.AssetRepository;
import com.assetmanagement.lifecycle.repository.AssetEventRepository;
import com.assetmanagement.lifecycle.repository.AssignmentRepository;

import com.assetmanagement.lifecycle.exception.DuplicateResourceException;

import lombok.RequiredArgsConstructor;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class AssetService {

    private final AssetRepository assetRepository;
    private final AssetEventRepository assetEventRepository;
    private final AssignmentRepository assignmentRepository;

    // Create a new asset
    @Transactional
    public AssetResponse createAsset(AssetRequest request) {

        if (assetRepository.existsByAssetCode(request.getAssetCode())) {
            throw new DuplicateResourceException("Asset code already exists");
        }

        if (request.getSerialNumber() != null
                && !request.getSerialNumber().isBlank()
                && assetRepository.existsBySerialNumber(request.getSerialNumber())) {
            throw new DuplicateResourceException("Serial number already exists");
        }

        Asset asset = new Asset();

        updateAssetFields(asset, request);

        asset.setStatus(AssetStatus.AVAILABLE);

        if (asset.getAssetCondition() == null) {
            asset.setAssetCondition(AssetCondition.GOOD);
        }

        Asset savedAsset = assetRepository.save(asset);

        saveAssetEvent(
                savedAsset,
                "CREATED",
                null,
                AssetStatus.AVAILABLE,
                "Asset created"
        );

        return convertToResponse(savedAsset);
    }

    // Get all assets
    @Transactional(readOnly = true)
    public List<AssetResponse> getAllAssets() {

        return assetRepository.findAll()
                .stream()
                .map(this::convertToResponse)
                .toList();
    }

    // Get asset by ID
    @Transactional(readOnly = true)
    public AssetResponse getAssetById(Long id) {

        Asset asset = assetRepository.findById(id)
                .orElseThrow(() ->
                        new RuntimeException("Asset not found with id: " + id));

        return convertToResponse(asset);
    }

    // Update asset details
    @Transactional
    public AssetResponse updateAsset(Long id, AssetRequest request) {

        Asset asset = assetRepository.findById(id)
                .orElseThrow(() ->
                        new RuntimeException("Asset not found with id: " + id));

        if (!asset.getAssetCode().equals(request.getAssetCode())
                && assetRepository.existsByAssetCode(request.getAssetCode())) {
            throw new DuplicateResourceException("Asset code already exists");
        }

        if (request.getSerialNumber() != null
                && !request.getSerialNumber().isBlank()
                && !request.getSerialNumber().equals(asset.getSerialNumber())
                && assetRepository.existsBySerialNumber(request.getSerialNumber())) {
            throw new DuplicateResourceException("Serial number already exists");
        }

        updateAssetFields(asset, request);

        Asset updatedAsset = assetRepository.save(asset);

        return convertToResponse(updatedAsset);
    }

    // Retire an asset
    @Transactional
    public AssetResponse retireAsset(Long id) {

        Asset asset = assetRepository.findById(id)
                .orElseThrow(() ->
                        new RuntimeException("Asset not found with id: " + id));

        if (asset.getStatus() == AssetStatus.RETIRED) {
            throw new RuntimeException("Asset is already retired");
        }

        if (assignmentRepository
                .findByAssetAndReturnedDateIsNull(asset)
                .isPresent()) {
            throw new RuntimeException(
                    "Cannot retire an asset that is currently assigned");
        }

        AssetStatus previousStatus = asset.getStatus();

        asset.setStatus(AssetStatus.RETIRED);

        Asset savedAsset = assetRepository.save(asset);

        saveAssetEvent(
                savedAsset,
                "RETIRED",
                previousStatus,
                AssetStatus.RETIRED,
                "Asset retired"
        );

        return convertToResponse(savedAsset);
    }

    // Save asset history event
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

    // Convert Asset entity to AssetResponse DTO
    private AssetResponse convertToResponse(Asset asset) {

        return new AssetResponse(
                asset.getId(),
                asset.getAssetCode(),
                asset.getAssetName(),
                asset.getCategory(),
                asset.getBrand(),
                asset.getModel(),
                asset.getSerialNumber(),
                asset.getPurchaseDate(),
                asset.getPurchaseCost(),
                asset.getStatus(),
                asset.getAssetCondition(),
                asset.getNotes()
        );
    }

    // Update Asset entity using AssetRequest DTO
    private void updateAssetFields(Asset asset, AssetRequest request) {

        asset.setAssetCode(request.getAssetCode());
        asset.setAssetName(request.getAssetName());
        asset.setCategory(request.getCategory());
        asset.setBrand(request.getBrand());
        asset.setModel(request.getModel());
        asset.setSerialNumber(request.getSerialNumber());
        asset.setPurchaseDate(request.getPurchaseDate());
        asset.setPurchaseCost(request.getPurchaseCost());

        asset.setAssetCondition(
                request.getAssetCondition() != null
                        ? request.getAssetCondition()
                        : asset.getAssetCondition()
        );

        asset.setNotes(request.getNotes());
    }
}
