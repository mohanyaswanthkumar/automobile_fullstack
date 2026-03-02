package com.automobile.cartservice.dto;

import lombok.*;

import java.math.BigDecimal;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CartSummaryResponse {

    private List<CartItemResponse> cartItems;
    private List<CartItemResponse> wishlistItems;
    private int cartCount;
    private int wishlistCount;
    private BigDecimal cartTotal;
}