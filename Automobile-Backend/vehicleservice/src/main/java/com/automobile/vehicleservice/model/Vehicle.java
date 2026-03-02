package com.automobile.vehicleservice.model;

import jakarta.persistence.*;
import jakarta.validation.constraints.*;
import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "vehicles")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class Vehicle {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotBlank
    @Column(nullable = false)
    private String make;           // e.g. Toyota

    @NotBlank
    @Column(nullable = false)
    private String model;          // e.g. Camry

    @NotNull
    @Min(1900)
    @Column(nullable = false)
    private Integer year;

    @NotBlank
    @Column(nullable = false, unique = true)
    private String vin;            // Vehicle Identification Number

    @NotNull
    @DecimalMin("0.0")
    @Column(nullable = false, precision = 12, scale = 2)
    private BigDecimal price;

    @Column(length = 2000)
    private String description;

    @Column
    private String color;

    @Column
    private Integer mileage;       // in km

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private FuelType fuelType;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private TransmissionType transmission;

    @Column
    private String engineCapacity;  // e.g. 2.0L, 1500cc

    @Column
    private Integer seatingCapacity;

    @Column
    private String bodyType;        // Sedan, SUV, Hatchback, etc.

    @Column(length = 1000)
    private String features;        // comma-separated or JSON string

    // Primary image URL (stored as URL path)
    @Column(length = 500)
    private String imageUrl;

    // Additional image URLs (comma-separated)
    @Column(length = 2000)
    private String additionalImages;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    @Builder.Default
    public VehicleStatus status = VehicleStatus.AVAILABLE;

    @Column(nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @Column
    private LocalDateTime updatedAt;

    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
        updatedAt = LocalDateTime.now();
    }

    @PreUpdate
    protected void onUpdate() {
        updatedAt = LocalDateTime.now();
    }
}