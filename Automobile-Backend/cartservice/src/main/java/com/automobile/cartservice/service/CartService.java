package com.automobile.cartservice.service;

import com.automobile.cartservice.client.VehicleClient;
import com.automobile.cartservice.dto.*;
import com.automobile.cartservice.exception.DuplicateCartItemException;
import com.automobile.cartservice.exception.ResourceNotFoundException;
import com.automobile.cartservice.model.CartItem;
import com.automobile.cartservice.model.CartItemType;
import com.automobile.cartservice.repository.CartItemRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;
import java.util.stream.Collectors;

@Service
@Transactional
public class CartService {

    @Autowired
    private CartItemRepository cartItemRepository;

    @Autowired
    private VehicleClient vehicleClient;

    // ─────────────────────────────────────────────
    // CART OPERATIONS
    // ─────────────────────────────────────────────

    /**
     * Add a vehicle to the user's cart.
     * Fetches vehicle details from vehicle-service and stores a snapshot.
     */
    public CartItemResponse addToCart(Long userId, AddToCartRequest request) {
        if (cartItemRepository.existsByUserIdAndVehicleIdAndItemType(
                userId, request.getVehicleId(), CartItemType.CART)) {
            throw new DuplicateCartItemException("Vehicle is already in your cart");
        }

        VehicleResponse vehicle = fetchVehicle(request.getVehicleId());

        CartItem item = CartItem.builder()
                .userId(userId)
                .vehicleId(vehicle.getId())
                .vehicleMake(vehicle.getMake())
                .vehicleModel(vehicle.getModel())
                .vehicleYear(vehicle.getYear())
                .vehiclePrice(vehicle.getPrice())
                .vehicleImageUrl(vehicle.getImageUrl())
                .vehicleColor(vehicle.getColor())
                .itemType(CartItemType.CART)
                .build();

        return mapToResponse(cartItemRepository.save(item), vehicle.getStatus());
    }

    /**
     * Remove a vehicle from the user's cart.
     */
    public void removeFromCart(Long userId, Long vehicleId) {
        if (!cartItemRepository.existsByUserIdAndVehicleIdAndItemType(
                userId, vehicleId, CartItemType.CART)) {
            throw new ResourceNotFoundException("Vehicle not found in your cart");
        }
        cartItemRepository.deleteByUserIdAndVehicleIdAndItemType(userId, vehicleId, CartItemType.CART);
    }

    /**
     * Get all cart items for a user.
     */
    @Transactional(readOnly = true)
    public List<CartItemResponse> getCart(Long userId) {
        return cartItemRepository.findByUserIdAndItemType(userId, CartItemType.CART)
                .stream()
                .map(item -> mapToResponseWithLiveStatus(item))
                .collect(Collectors.toList());
    }

    /**
     * Clear the entire cart for a user.
     */
    public void clearCart(Long userId) {
        cartItemRepository.deleteByUserIdAndItemType(userId, CartItemType.CART);
    }

    // ─────────────────────────────────────────────
    // WISHLIST OPERATIONS
    // ─────────────────────────────────────────────

    /**
     * Add a vehicle to the user's wishlist.
     */
    public CartItemResponse addToWishlist(Long userId, AddToCartRequest request) {
        if (cartItemRepository.existsByUserIdAndVehicleIdAndItemType(
                userId, request.getVehicleId(), CartItemType.WISHLIST)) {
            throw new DuplicateCartItemException("Vehicle is already in your wishlist");
        }

        VehicleResponse vehicle = fetchVehicle(request.getVehicleId());

        CartItem item = CartItem.builder()
                .userId(userId)
                .vehicleId(vehicle.getId())
                .vehicleMake(vehicle.getMake())
                .vehicleModel(vehicle.getModel())
                .vehicleYear(vehicle.getYear())
                .vehiclePrice(vehicle.getPrice())
                .vehicleImageUrl(vehicle.getImageUrl())
                .vehicleColor(vehicle.getColor())
                .itemType(CartItemType.WISHLIST)
                .build();

        return mapToResponse(cartItemRepository.save(item), vehicle.getStatus());
    }

    /**
     * Remove a vehicle from the user's wishlist.
     */
    public void removeFromWishlist(Long userId, Long vehicleId) {
        if (!cartItemRepository.existsByUserIdAndVehicleIdAndItemType(
                userId, vehicleId, CartItemType.WISHLIST)) {
            throw new ResourceNotFoundException("Vehicle not found in your wishlist");
        }
        cartItemRepository.deleteByUserIdAndVehicleIdAndItemType(userId, vehicleId, CartItemType.WISHLIST);
    }

    /**
     * Get all wishlist items for a user.
     */
    @Transactional(readOnly = true)
    public List<CartItemResponse> getWishlist(Long userId) {
        return cartItemRepository.findByUserIdAndItemType(userId, CartItemType.WISHLIST)
                .stream()
                .map(item -> mapToResponseWithLiveStatus(item))
                .collect(Collectors.toList());
    }

    /**
     * Clear the entire wishlist for a user.
     */
    public void clearWishlist(Long userId) {
        cartItemRepository.deleteByUserIdAndItemType(userId, CartItemType.WISHLIST);
    }

    /**
     * Move a vehicle from wishlist to cart.
     */
    public CartItemResponse moveToCart(Long userId, Long vehicleId) {
        // Remove from wishlist
        if (!cartItemRepository.existsByUserIdAndVehicleIdAndItemType(
                userId, vehicleId, CartItemType.WISHLIST)) {
            throw new ResourceNotFoundException("Vehicle not found in your wishlist");
        }
        cartItemRepository.deleteByUserIdAndVehicleIdAndItemType(userId, vehicleId, CartItemType.WISHLIST);

        // Add to cart (if not already there)
        AddToCartRequest req = new AddToCartRequest();
        req.setVehicleId(vehicleId);
        return addToCart(userId, req);
    }

    // ─────────────────────────────────────────────
    // SUMMARY
    // ─────────────────────────────────────────────

    /**
     * Get full cart + wishlist summary with total.
     */
    @Transactional(readOnly = true)
    public CartSummaryResponse getSummary(Long userId) {
        List<CartItemResponse> cartItems     = getCart(userId);
        List<CartItemResponse> wishlistItems = getWishlist(userId);

        BigDecimal cartTotal = cartItems.stream()
                .map(CartItemResponse::getVehiclePrice)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        return CartSummaryResponse.builder()
                .cartItems(cartItems)
                .wishlistItems(wishlistItems)
                .cartCount(cartItems.size())
                .wishlistCount(wishlistItems.size())
                .cartTotal(cartTotal)
                .build();
    }

    // ─────────────────────────────────────────────
    // HELPERS
    // ─────────────────────────────────────────────

    private VehicleResponse fetchVehicle(Long vehicleId) {
        try {
            return vehicleClient.getVehicleById(vehicleId);
        } catch (Exception e) {
            throw new ResourceNotFoundException("Vehicle not found with id: " + vehicleId);
        }
    }

    /**
     * Map with a live status check from vehicle service.
     */
    private CartItemResponse mapToResponseWithLiveStatus(CartItem item) {
        String liveStatus = null;
        try {
            VehicleResponse vehicle = vehicleClient.getVehicleById(item.getVehicleId());
            liveStatus = vehicle.getStatus();
        } catch (Exception e) {
            liveStatus = "UNKNOWN";
        }
        return mapToResponse(item, liveStatus);
    }

    private CartItemResponse mapToResponse(CartItem item, String vehicleStatus) {
        return CartItemResponse.builder()
                .id(item.getId())
                .vehicleId(item.getVehicleId())
                .vehicleMake(item.getVehicleMake())
                .vehicleModel(item.getVehicleModel())
                .vehicleYear(item.getVehicleYear())
                .vehiclePrice(item.getVehiclePrice())
                .vehicleImageUrl(item.getVehicleImageUrl())
                .vehicleColor(item.getVehicleColor())
                .vehicleStatus(vehicleStatus)
                .itemType(item.getItemType())
                .addedAt(item.getAddedAt())
                .build();
    }
}