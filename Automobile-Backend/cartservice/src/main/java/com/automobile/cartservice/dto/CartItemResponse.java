package com.automobile.cartservice.dto;

import com.automobile.cartservice.model.CartItemType;
import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CartItemResponse {

    private Long id;
    private Long vehicleId;
    private String vehicleMake;
    private String vehicleModel;
    private Integer vehicleYear;
    private BigDecimal vehiclePrice;
    private String vehicleImageUrl;
    private String vehicleColor;
    private String vehicleStatus;
    private CartItemType itemType;
    private LocalDateTime addedAt;
}