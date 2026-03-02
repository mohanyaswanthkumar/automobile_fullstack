package com.automobile.vehicleservice.controller;

import com.automobile.vehicleservice.dto.*;
import com.automobile.vehicleservice.model.FuelType;
import com.automobile.vehicleservice.model.TransmissionType;
import com.automobile.vehicleservice.model.VehicleStatus;
import com.automobile.vehicleservice.service.VehicleService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/vehicles")
public class VehicleController {

    @Autowired
    private VehicleService vehicleService;

    // ─────────────────────────────────────────────
    // PUBLIC / ALL AUTHENTICATED - READ
    // ─────────────────────────────────────────────

    /**
     * GET /api/vehicles/all
     * Get all vehicles with pagination (public).
     */
    @GetMapping("/all")
    public ResponseEntity<PagedResponse<VehicleResponse>> getAllVehicles(
            @RequestParam(defaultValue = "0")    int page,
            @RequestParam(defaultValue = "12")   int size,
            @RequestParam(defaultValue = "createdAt") String sortBy,
            @RequestParam(defaultValue = "desc") String sortDir) {
        return ResponseEntity.ok(vehicleService.getAllVehicles(page, size, sortBy, sortDir));
    }

    /**
     * GET /api/vehicles/available
     * Get only available vehicles (public).
     */
    @GetMapping("/available")
    public ResponseEntity<PagedResponse<VehicleResponse>> getAvailableVehicles(
            @RequestParam(defaultValue = "0")  int page,
            @RequestParam(defaultValue = "12") int size) {
        return ResponseEntity.ok(vehicleService.getAvailableVehicles(page, size));
    }

    /**
     * GET /api/vehicles/{id}
     * Get a single vehicle by ID (public).
     */
    @GetMapping("/{id}")
    public ResponseEntity<VehicleResponse> getVehicleById(@PathVariable Long id) {
        return ResponseEntity.ok(vehicleService.getVehicleById(id));
    }

    /**
     * GET /api/vehicles/vin/{vin}
     * Get vehicle by VIN.
     */
    @GetMapping("/vin/{vin}")
    public ResponseEntity<VehicleResponse> getVehicleByVin(@PathVariable String vin) {
        return ResponseEntity.ok(vehicleService.getVehicleByVin(vin));
    }

    /**
     * GET /api/vehicles/search?keyword=toyota
     * Full-text search across make, model, description, body type, color.
     */
    @GetMapping("/search")
    public ResponseEntity<PagedResponse<VehicleResponse>> searchVehicles(
            @RequestParam String keyword,
            @RequestParam(defaultValue = "0")  int page,
            @RequestParam(defaultValue = "12") int size) {
        return ResponseEntity.ok(vehicleService.searchVehicles(keyword, page, size));
    }

    /**
     * GET /api/vehicles/filter
     * Advanced filter: make, model, price range, fuel type, transmission, status, year.
     */
    @GetMapping("/filter")
    public ResponseEntity<PagedResponse<VehicleResponse>> filterVehicles(
            @RequestParam(required = false) String make,
            @RequestParam(required = false) String model,
            @RequestParam(required = false) BigDecimal minPrice,
            @RequestParam(required = false) BigDecimal maxPrice,
            @RequestParam(required = false) FuelType fuelType,
            @RequestParam(required = false) TransmissionType transmission,
            @RequestParam(required = false) VehicleStatus status,
            @RequestParam(required = false) Integer year,
            @RequestParam(defaultValue = "0")  int page,
            @RequestParam(defaultValue = "12") int size) {
        return ResponseEntity.ok(vehicleService.filterVehicles(
                make, model, minPrice, maxPrice, fuelType, transmission, status, year, page, size));
    }

    /**
     * GET /api/vehicles/status/{status}
     * Get vehicles by status.
     */
    @GetMapping("/status/{status}")
    public ResponseEntity<List<VehicleResponse>> getVehiclesByStatus(
            @PathVariable VehicleStatus status) {
        return ResponseEntity.ok(vehicleService.getVehiclesByStatus(status));
    }

    // ─────────────────────────────────────────────
    // ADMIN ONLY - WRITE
    // ─────────────────────────────────────────────

    /**
     * POST /api/vehicles
     * Add a new vehicle (Admin only).
     */
    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<VehicleResponse> addVehicle(
            @Valid @RequestBody VehicleRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(vehicleService.addVehicle(request));
    }

    /**
     * PUT /api/vehicles/{id}
     * Update a vehicle completely (Admin only).
     */
    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<VehicleResponse> updateVehicle(
            @PathVariable Long id,
            @Valid @RequestBody VehicleRequest request) {
        return ResponseEntity.ok(vehicleService.updateVehicle(id, request));
    }

    /**
     * PATCH /api/vehicles/{id}/status
     * Update only vehicle status (Admin only).
     * Body: { "status": "SOLD" }
     */
    @PatchMapping("/{id}/status")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<VehicleResponse> updateVehicleStatus(
            @PathVariable Long id,
            @RequestBody Map<String, String> body) {
        VehicleStatus status = VehicleStatus.valueOf(body.get("status").toUpperCase());
        return ResponseEntity.ok(vehicleService.updateVehicleStatus(id, status));
    }

    /**
     * DELETE /api/vehicles/{id}
     * Delete a vehicle permanently (Admin only).
     */
    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse> deleteVehicle(@PathVariable Long id) {
        vehicleService.deleteVehicle(id);
        return ResponseEntity.ok(ApiResponse.success("Vehicle deleted successfully"));
    }
}