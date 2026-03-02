package com.automobile.cartservice.dto;

import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class AddToCartRequest {

    @NotNull(message = "Vehicle ID is required")
    private Long vehicleId;
}