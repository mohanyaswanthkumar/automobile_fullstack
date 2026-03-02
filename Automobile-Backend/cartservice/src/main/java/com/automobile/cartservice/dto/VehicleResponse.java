package com.automobile.cartservice.dto;

import lombok.Data;

import java.math.BigDecimal;

@Data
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
    private String fuelType;
    private String transmission;
    private String engineCapacity;
    private Integer seatingCapacity;
    private String bodyType;
    private String features;
    private String imageUrl;
    private String additionalImages;
    private String status;
}