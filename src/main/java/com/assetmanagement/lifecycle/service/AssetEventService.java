
package com.assetmanagement.lifecycle.service;

import com.assetmanagement.lifecycle.dto.AssetEventResponse;

import com.assetmanagement.lifecycle.entity.Asset;
import com.assetmanagement.lifecycle.entity.AssetEvent;
import com.assetmanagement.lifecycle.entity.Employee;

import com.assetmanagement.lifecycle.repository.AssetRepository;
import com.assetmanagement.lifecycle.repository.AssetEventRepository;

import lombok.RequiredArgsConstructor;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class AssetEventService {

    private final AssetRepository assetRepository;
    private final AssetEventRepository assetEventRepository;

    // Get history of a particular asset
    @Transactional(readOnly = true)
    public List<AssetEventResponse> getAssetHistory(Long assetId) {

        Asset asset = assetRepository.findById(assetId)
                .orElseThrow(() ->
                        new RuntimeException("Asset not found"));

        return assetEventRepository
                .findByAssetOrderByCreatedAtDesc(asset)
                .stream()
                .map(this::convertToResponse)
                .toList();
    }

    // Get all asset history events
    @Transactional(readOnly = true)
    public List<AssetEventResponse> getAllAssetEvents() {

        return assetEventRepository.findAll()
                .stream()
                .map(this::convertToResponse)
                .toList();
    }

    // Convert entity to response DTO
    private AssetEventResponse convertToResponse(AssetEvent event) {

        Asset asset = event.getAsset();
        Employee employee = event.getEmployee();

        return new AssetEventResponse(
                event.getId(),
                asset.getId(),
                asset.getAssetCode(),
                asset.getAssetName(),
                event.getEventType(),
                event.getPreviousStatus(),
                event.getNewStatus(),
                employee != null ? employee.getId() : null,
                employee != null ? employee.getName() : null,
                event.getDescription(),
                event.getCreatedAt()
        );
    }
}
