package com.automobile.cartservice.repository;

import com.automobile.cartservice.model.CartItem;
import com.automobile.cartservice.model.CartItemType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface CartItemRepository extends JpaRepository<CartItem, Long> {

    // Get all items of a specific type for a user
    List<CartItem> findByUserIdAndItemType(Long userId, CartItemType itemType);

    // Check if a vehicle is already in cart/wishlist
    Optional<CartItem> findByUserIdAndVehicleIdAndItemType(Long userId, Long vehicleId, CartItemType itemType);

    boolean existsByUserIdAndVehicleIdAndItemType(Long userId, Long vehicleId, CartItemType itemType);

    // Remove a specific item
    void deleteByUserIdAndVehicleIdAndItemType(Long userId, Long vehicleId, CartItemType itemType);

    // Clear entire cart or wishlist for a user
    void deleteByUserIdAndItemType(Long userId, CartItemType itemType);

    // Count items in cart/wishlist
    long countByUserIdAndItemType(Long userId, CartItemType itemType);

    // Get all items for a user (both cart and wishlist)
    List<CartItem> findByUserId(Long userId);
}