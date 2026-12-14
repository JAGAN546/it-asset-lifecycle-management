
package com.assetmanagement.lifecycle.controller;

import com.assetmanagement.lifecycle.dto.AssetRequest;
import com.assetmanagement.lifecycle.dto.AssetResponse;
import com.assetmanagement.lifecycle.service.AssetService;

import jakarta.validation.Valid;

import lombok.RequiredArgsConstructor;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/assets")
@RequiredArgsConstructor
@CrossOrigin(origins = "http://localhost:5173")
public class AssetController {

    private final AssetService assetService;

    // Create asset
    @PostMapping
    public ResponseEntity<AssetResponse> createAsset(
            @Valid @RequestBody AssetRequest request) {

        AssetResponse savedAsset = assetService.createAsset(request);

        return new ResponseEntity<>(savedAsset, HttpStatus.CREATED);
    }

    // Get all assets
    @GetMapping
    public ResponseEntity<List<AssetResponse>> getAllAssets() {

        return ResponseEntity.ok(assetService.getAllAssets());
    }

    // Get asset by ID
    @GetMapping("/{id}")
    public ResponseEntity<AssetResponse> getAssetById(
            @PathVariable Long id) {

        return ResponseEntity.ok(assetService.getAssetById(id));
    }

    // Update asset
    @PutMapping("/{id}")
    public ResponseEntity<AssetResponse> updateAsset(
            @PathVariable Long id,
            @Valid @RequestBody AssetRequest request) {

        return ResponseEntity.ok(
                assetService.updateAsset(id, request)
        );
    }

    // Retire asset
    @PutMapping("/{id}/retire")
    public ResponseEntity<AssetResponse> retireAsset(
            @PathVariable Long id) {

        return ResponseEntity.ok(assetService.retireAsset(id));
    }
}
