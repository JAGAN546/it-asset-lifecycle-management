
package com.assetmanagement.lifecycle.controller;

import com.assetmanagement.lifecycle.dto.AssetEventResponse;
import com.assetmanagement.lifecycle.service.AssetEventService;

import lombok.RequiredArgsConstructor;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/asset-events")
@RequiredArgsConstructor
@CrossOrigin(origins = "http://localhost:5173")
public class AssetEventController {

    private final AssetEventService assetEventService;

    // Get history for a particular asset
    @GetMapping("/asset/{assetId}")
    public ResponseEntity<List<AssetEventResponse>> getAssetHistory(
            @PathVariable Long assetId) {

        return ResponseEntity.ok(
                assetEventService.getAssetHistory(assetId)
        );
    }

    // Get all asset history events
    @GetMapping
    public ResponseEntity<List<AssetEventResponse>> getAllAssetEvents() {

        return ResponseEntity.ok(
                assetEventService.getAllAssetEvents()
        );
    }
}
