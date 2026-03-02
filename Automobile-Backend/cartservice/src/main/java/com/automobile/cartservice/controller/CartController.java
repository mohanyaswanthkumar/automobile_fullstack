package com.automobile.cartservice.controller;

import com.automobile.cartservice.dto.*;
import com.automobile.cartservice.service.CartService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/cart")
public class CartController {

    @Autowired
    private CartService cartService;

    // ─────────────────────────────────────────────
    // SUMMARY
    // ─────────────────────────────────────────────

    /**
     * GET /api/cart/summary
     * Get both cart and wishlist with total price.
     */
    @GetMapping("/summary")
    public ResponseEntity<CartSummaryResponse> getSummary(
            @RequestHeader("X-Auth-UserId") Long userId) {
        return ResponseEntity.ok(cartService.getSummary(userId));
    }

    // ─────────────────────────────────────────────
    // CART ENDPOINTS
    // ─────────────────────────────────────────────

    /**
     * GET /api/cart
     * Get all items in the user's cart.
     */
    @GetMapping
    public ResponseEntity<List<CartItemResponse>> getCart(
            @RequestHeader("X-Auth-UserId") Long userId) {
        return ResponseEntity.ok(cartService.getCart(userId));
    }

    /**
     * POST /api/cart
     * Add a vehicle to the cart.
     * Body: { "vehicleId": 1 }
     */
    @PostMapping
    public ResponseEntity<CartItemResponse> addToCart(
            @RequestHeader("X-Auth-UserId") Long userId,
            @Valid @RequestBody AddToCartRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(cartService.addToCart(userId, request));
    }

    /**
     * DELETE /api/cart/{vehicleId}
     * Remove a vehicle from the cart.
     */
    @DeleteMapping("/{vehicleId}")
    public ResponseEntity<ApiResponse> removeFromCart(
            @RequestHeader("X-Auth-UserId") Long userId,
            @PathVariable Long vehicleId) {
        cartService.removeFromCart(userId, vehicleId);
        return ResponseEntity.ok(ApiResponse.success("Vehicle removed from cart"));
    }

    /**
     * DELETE /api/cart/clear
     * Clear the entire cart.
     */
    @DeleteMapping("/clear")
    public ResponseEntity<ApiResponse> clearCart(
            @RequestHeader("X-Auth-UserId") Long userId) {
        cartService.clearCart(userId);
        return ResponseEntity.ok(ApiResponse.success("Cart cleared successfully"));
    }

    // ─────────────────────────────────────────────
    // WISHLIST ENDPOINTS
    // ─────────────────────────────────────────────

    /**
     * GET /api/cart/wishlist
     * Get all items in the user's wishlist.
     */
    @GetMapping("/wishlist")
    public ResponseEntity<List<CartItemResponse>> getWishlist(
            @RequestHeader("X-Auth-UserId") Long userId) {
        return ResponseEntity.ok(cartService.getWishlist(userId));
    }

    /**
     * POST /api/cart/wishlist
     * Add a vehicle to the wishlist.
     * Body: { "vehicleId": 1 }
     */
    @PostMapping("/wishlist")
    public ResponseEntity<CartItemResponse> addToWishlist(
            @RequestHeader("X-Auth-UserId") Long userId,
            @Valid @RequestBody AddToCartRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(cartService.addToWishlist(userId, request));
    }

    /**
     * DELETE /api/cart/wishlist/{vehicleId}
     * Remove a vehicle from the wishlist.
     */
    @DeleteMapping("/wishlist/{vehicleId}")
    public ResponseEntity<ApiResponse> removeFromWishlist(
            @RequestHeader("X-Auth-UserId") Long userId,
            @PathVariable Long vehicleId) {
        cartService.removeFromWishlist(userId, vehicleId);
        return ResponseEntity.ok(ApiResponse.success("Vehicle removed from wishlist"));
    }

    /**
     * DELETE /api/cart/wishlist/clear
     * Clear the entire wishlist.
     */
    @DeleteMapping("/wishlist/clear")
    public ResponseEntity<ApiResponse> clearWishlist(
            @RequestHeader("X-Auth-UserId") Long userId) {
        cartService.clearWishlist(userId);
        return ResponseEntity.ok(ApiResponse.success("Wishlist cleared successfully"));
    }

    /**
     * POST /api/cart/wishlist/{vehicleId}/move-to-cart
     * Move a vehicle from wishlist to cart.
     */
    @PostMapping("/wishlist/{vehicleId}/move-to-cart")
    public ResponseEntity<CartItemResponse> moveToCart(
            @RequestHeader("X-Auth-UserId") Long userId,
            @PathVariable Long vehicleId) {
        return ResponseEntity.ok(cartService.moveToCart(userId, vehicleId));
    }
}