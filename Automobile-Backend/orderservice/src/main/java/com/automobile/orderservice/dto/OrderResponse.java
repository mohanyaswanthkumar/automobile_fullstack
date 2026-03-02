package com.automobile.orderservice.dto;

import com.automobile.orderservice.model.OrderStatus;
import com.automobile.orderservice.model.PaymentMethod;
import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class OrderResponse {

    private Long id;
    private String orderNumber;
    private Long customerId;
    private String customerName;
    private String customerEmail;
    private String customerPhone;
    private Long vehicleId;
    private String vehicleMake;
    private String vehicleModel;
    private Integer vehicleYear;
    private String vehicleVin;
    private String vehicleColor;
    private String vehicleImageUrl;
    private BigDecimal orderAmount;
    private PaymentMethod paymentMethod;
    private String shippingAddress;
    private String notes;
    private OrderStatus status;
    private LocalDateTime statusUpdatedAt;
    private String statusUpdatedBy;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}