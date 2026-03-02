package com.automobile.cartservice.model;

import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;

@Entity
@Table(
        name = "cart_items",
        uniqueConstraints = {
                // A user cannot add the same vehicle to the same type (CART/WISHLIST) twice
                @UniqueConstraint(columnNames = {"user_id", "vehicle_id", "item_type"})
        }
)
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CartItem {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "user_id", nullable = false)
    private Long userId;

    @Column(name = "vehicle_id", nullable = false)
    private Long vehicleId;

    // Snapshot fields — stored at the time the item was added
    // so if vehicle info changes, the cart still shows what the user saw
    @Column(name = "vehicle_make")
    private String vehicleMake;

    @Column(name = "vehicle_model")
    private String vehicleModel;

    @Column(name = "vehicle_year")
    private Integer vehicleYear;

    @Column(name = "vehicle_price")
    private java.math.BigDecimal vehiclePrice;

    @Column(name = "vehicle_image_url", length = 500)
    private String vehicleImageUrl;

    @Column(name = "vehicle_color")
    private String vehicleColor;

    @Enumerated(EnumType.STRING)
    @Column(name = "item_type", nullable = false)
    private CartItemType itemType;

    @Column(nullable = false, updatable = false)
    private LocalDateTime addedAt;

    @PrePersist
    protected void onCreate() {
        addedAt = LocalDateTime.now();
    }
}