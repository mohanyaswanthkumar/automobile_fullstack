package com.automobile.vehicleservice.dto;

import com.automobile.vehicleservice.model.FuelType;
import com.automobile.vehicleservice.model.TransmissionType;
import com.automobile.vehicleservice.model.VehicleStatus;
import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class VehicleResponse {

    private Long id;
    private String make;
    private String model;
    private Integer year;
    private String vin;
    private BigDecimal price;
    private String description;
    private String color;
    private Integer mileage;
    private FuelType fuelType;
    private TransmissionType transmission;
    private String engineCapacity;
    private Integer seatingCapacity;
    private String bodyType;
    private String features;
    private String imageUrl;
    private String additionalImages;
    private VehicleStatus status;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}