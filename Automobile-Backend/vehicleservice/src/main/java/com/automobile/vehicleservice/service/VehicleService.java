package com.automobile.vehicleservice.service;

import com.automobile.vehicleservice.dto.*;
import com.automobile.vehicleservice.exception.DuplicateVehicleException;
import com.automobile.vehicleservice.exception.ResourceNotFoundException;
import com.automobile.vehicleservice.model.*;
import com.automobile.vehicleservice.repository.VehicleRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;
import java.util.stream.Collectors;

@Service
@Transactional
public class VehicleService {

    @Autowired
    private VehicleRepository vehicleRepository;

    // ─────────────────────────────────────────────
    // CREATE (Admin only)
    // ─────────────────────────────────────────────

    public VehicleResponse addVehicle(VehicleRequest request) {
        if (vehicleRepository.existsByVin(request.getVin())) {
            throw new DuplicateVehicleException("A vehicle with VIN '" + request.getVin() + "' already exists");
        }

        Vehicle vehicle = mapToVehicle(request);
        if (vehicle.getStatus() == null) {
            vehicle.setStatus(VehicleStatus.AVAILABLE);
        }

        return mapToResponse(vehicleRepository.save(vehicle));
    }

    // ─────────────────────────────────────────────
    // READ
    // ─────────────────────────────────────────────

    @Transactional(readOnly = true)
    public PagedResponse<VehicleResponse> getAllVehicles(int page, int size, String sortBy, String sortDir) {
        Sort sort = sortDir.equalsIgnoreCase("desc")
                ? Sort.by(sortBy).descending()
                : Sort.by(sortBy).ascending();
        Pageable pageable = PageRequest.of(page, size, sort);
        Page<Vehicle> vehiclePage = vehicleRepository.findAll(pageable);
        return buildPagedResponse(vehiclePage);
    }

    @Transactional(readOnly = true)
    public PagedResponse<VehicleResponse> getAvailableVehicles(int page, int size) {
        Pageable pageable = PageRequest.of(page, size, Sort.by("createdAt").descending());
        Page<Vehicle> vehiclePage = vehicleRepository.findByStatus(VehicleStatus.AVAILABLE, pageable);
        return buildPagedResponse(vehiclePage);
    }

    @Transactional(readOnly = true)
    public VehicleResponse getVehicleById(Long id) {
        Vehicle vehicle = vehicleRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Vehicle not found with id: " + id));
        return mapToResponse(vehicle);
    }

    @Transactional(readOnly = true)
    public VehicleResponse getVehicleByVin(String vin) {
        Vehicle vehicle = vehicleRepository.findByVin(vin)
                .orElseThrow(() -> new ResourceNotFoundException("Vehicle not found with VIN: " + vin));
        return mapToResponse(vehicle);
    }

    @Transactional(readOnly = true)
    public PagedResponse<VehicleResponse> searchVehicles(String keyword, int page, int size) {
        Pageable pageable = PageRequest.of(page, size, Sort.by("createdAt").descending());
        Page<Vehicle> vehiclePage = vehicleRepository.searchVehicles(keyword, pageable);
        return buildPagedResponse(vehiclePage);
    }

    @Transactional(readOnly = true)
    public PagedResponse<VehicleResponse> filterVehicles(
            String make, String model,
            BigDecimal minPrice, BigDecimal maxPrice,
            FuelType fuelType, TransmissionType transmission,
            VehicleStatus status, Integer year,
            int page, int size) {

        Pageable pageable = PageRequest.of(page, size, Sort.by("price").ascending());
        Page<Vehicle> vehiclePage = vehicleRepository.filterVehicles(
                make, model, minPrice, maxPrice, fuelType, transmission, status, year, pageable);
        return buildPagedResponse(vehiclePage);
    }

    @Transactional(readOnly = true)
    public List<VehicleResponse> getVehiclesByStatus(VehicleStatus status) {
        return vehicleRepository.findByStatus(status).stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    // ─────────────────────────────────────────────
    // UPDATE (Admin only)
    // ─────────────────────────────────────────────

    public VehicleResponse updateVehicle(Long id, VehicleRequest request) {
        Vehicle existing = vehicleRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Vehicle not found with id: " + id));

        // If VIN changed, check it doesn't collide
        if (!existing.getVin().equals(request.getVin())
                && vehicleRepository.existsByVin(request.getVin())) {
            throw new DuplicateVehicleException("VIN '" + request.getVin() + "' is already assigned to another vehicle");
        }

        existing.setMake(request.getMake());
        existing.setModel(request.getModel());
        existing.setYear(request.getYear());
        existing.setVin(request.getVin());
        existing.setPrice(request.getPrice());
        existing.setDescription(request.getDescription());
        existing.setColor(request.getColor());
        existing.setMileage(request.getMileage());
        existing.setFuelType(request.getFuelType());
        existing.setTransmission(request.getTransmission());
        existing.setEngineCapacity(request.getEngineCapacity());
        existing.setSeatingCapacity(request.getSeatingCapacity());
        existing.setBodyType(request.getBodyType());
        existing.setFeatures(request.getFeatures());
        existing.setImageUrl(request.getImageUrl());
        existing.setAdditionalImages(request.getAdditionalImages());
        if (request.getStatus() != null) {
            existing.setStatus(request.getStatus());
        }

        return mapToResponse(vehicleRepository.save(existing));
    }

    /**
     * Update only the status of a vehicle (e.g. mark as SOLD).
     */
    public VehicleResponse updateVehicleStatus(Long id, VehicleStatus status) {
        Vehicle vehicle = vehicleRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Vehicle not found with id: " + id));
        vehicle.setStatus(status);
        return mapToResponse(vehicleRepository.save(vehicle));
    }

    // ─────────────────────────────────────────────
    // DELETE (Admin only)
    // ─────────────────────────────────────────────

    public void deleteVehicle(Long id) {
        Vehicle vehicle = vehicleRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Vehicle not found with id: " + id));
        vehicleRepository.delete(vehicle);
    }

    // ─────────────────────────────────────────────
    // MAPPERS
    // ─────────────────────────────────────────────

    private Vehicle mapToVehicle(VehicleRequest req) {
        return Vehicle.builder()
                .make(req.getMake())
                .model(req.getModel())
                .year(req.getYear())
                .vin(req.getVin())
                .price(req.getPrice())
                .description(req.getDescription())
                .color(req.getColor())
                .mileage(req.getMileage())
                .fuelType(req.getFuelType())
                .transmission(req.getTransmission())
                .engineCapacity(req.getEngineCapacity())
                .seatingCapacity(req.getSeatingCapacity())
                .bodyType(req.getBodyType())
                .features(req.getFeatures())
                .imageUrl(req.getImageUrl())
                .additionalImages(req.getAdditionalImages())
                .status(req.getStatus() != null ? req.getStatus() : VehicleStatus.AVAILABLE)
                .build();
    }

    private VehicleResponse mapToResponse(Vehicle v) {
        return VehicleResponse.builder()
                .id(v.getId())
                .make(v.getMake())
                .model(v.getModel())
                .year(v.getYear())
                .vin(v.getVin())
                .price(v.getPrice())
                .description(v.getDescription())
                .color(v.getColor())
                .mileage(v.getMileage())
                .fuelType(v.getFuelType())
                .transmission(v.getTransmission())
                .engineCapacity(v.getEngineCapacity())
                .seatingCapacity(v.getSeatingCapacity())
                .bodyType(v.getBodyType())
                .features(v.getFeatures())
                .imageUrl(v.getImageUrl())
                .additionalImages(v.getAdditionalImages())
                .status(v.getStatus())
                .createdAt(v.getCreatedAt())
                .updatedAt(v.getUpdatedAt())
                .build();
    }

    private PagedResponse<VehicleResponse> buildPagedResponse(Page<Vehicle> page) {
        List<VehicleResponse> content = page.getContent().stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
        return PagedResponse.<VehicleResponse>builder()
                .content(content)
                .page(page.getNumber())
                .size(page.getSize())
                .totalElements(page.getTotalElements())
                .totalPages(page.getTotalPages())
                .last(page.isLast())
                .first(page.isFirst())
                .build();
    }
}