package com.automobile.vehicleservice.dto;

import com.automobile.vehicleservice.model.FuelType;
import com.automobile.vehicleservice.model.TransmissionType;
import com.automobile.vehicleservice.model.VehicleStatus;
import jakarta.validation.constraints.*;
import lombok.Data;

import java.math.BigDecimal;

@Data
public class VehicleRequest {

    @NotBlank(message = "Make is required")
    private String make;

    @NotBlank(message = "Model is required")
    private String model;

    @NotNull(message = "Year is required")
    @Min(value = 1900, message = "Year must be after 1900")
    @Max(value = 2100, message = "Year seems invalid")
    private Integer year;

    @NotBlank(message = "VIN is required")
    private String vin;

    @NotNull(message = "Price is required")
    @DecimalMin(value = "0.0", message = "Price must be positive")
    private BigDecimal price;

    private String description;
    private String color;
    private Integer mileage;

    @NotNull(message = "Fuel type is required")
    private FuelType fuelType;

    @NotNull(message = "Transmission is required")
    private TransmissionType transmission;

    private String engineCapacity;
    private Integer seatingCapacity;
    private String bodyType;
    private String features;
    private String imageUrl;
    private String additionalImages;
    private VehicleStatus status;
}