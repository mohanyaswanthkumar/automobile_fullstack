package com.automobile.orderservice.dto;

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
    private String color;
    private String imageUrl;
    private String status;
    private String fuelType;
    private String transmission;
    private String bodyType;
}