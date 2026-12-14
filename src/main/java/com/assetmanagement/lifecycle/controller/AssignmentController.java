
package com.assetmanagement.lifecycle.controller;

import com.assetmanagement.lifecycle.dto.AssignmentRequest;
import com.assetmanagement.lifecycle.dto.AssignmentResponse;
import com.assetmanagement.lifecycle.dto.ReturnAssignmentRequest;

import com.assetmanagement.lifecycle.service.AssignmentService;

import jakarta.validation.Valid;

import lombok.RequiredArgsConstructor;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/assignments")
@RequiredArgsConstructor
@CrossOrigin(origins = "http://localhost:5173")
public class AssignmentController {

    private final AssignmentService assignmentService;

    // Assign asset
    @PostMapping("/assign")
    public ResponseEntity<AssignmentResponse> assignAsset(
            @Valid @RequestBody AssignmentRequest request) {

        AssignmentResponse response =
                assignmentService.assignAsset(request);

        return new ResponseEntity<>(response, HttpStatus.CREATED);
    }

    // Return asset
    @PutMapping("/{assignmentId}/return")
    public ResponseEntity<AssignmentResponse> returnAsset(
            @PathVariable Long assignmentId,
            @Valid @RequestBody ReturnAssignmentRequest request) {

        return ResponseEntity.ok(
                assignmentService.returnAsset(assignmentId, request)
        );
    }

    // Get all assignments
    @GetMapping
    public ResponseEntity<List<AssignmentResponse>> getAllAssignments() {

        return ResponseEntity.ok(
                assignmentService.getAllAssignments()
        );
    }

    // Get active assignments
    @GetMapping("/active")
    public ResponseEntity<List<AssignmentResponse>> getActiveAssignments() {

        return ResponseEntity.ok(
                assignmentService.getActiveAssignments()
        );
    }
}
