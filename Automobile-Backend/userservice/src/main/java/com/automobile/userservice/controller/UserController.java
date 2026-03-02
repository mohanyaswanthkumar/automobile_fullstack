package com.automobile.userservice.controller;

import com.automobile.userservice.dto.*;
import com.automobile.userservice.model.Role;
import com.automobile.userservice.service.UserService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/users")
public class UserController {

    @Autowired
    private UserService userService;

    // ─────────────────────────────────────────────
    // PUBLIC ENDPOINTS (no auth required)
    // ─────────────────────────────────────────────

    /**
     * POST /api/users/register
     * Register a new user account.
     */
    @PostMapping("/register")
    public ResponseEntity<AuthResponse> register(@Valid @RequestBody RegisterRequest request) {
        AuthResponse response = userService.register(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    /**
     * POST /api/users/login
     * Login with username/email and password.
     */
    @PostMapping("/login")
    public ResponseEntity<AuthResponse> login(@Valid @RequestBody LoginRequest request) {
        AuthResponse response = userService.login(request);
        return ResponseEntity.ok(response);
    }

    // ─────────────────────────────────────────────
    // PROFILE ENDPOINTS (all authenticated users)
    // ─────────────────────────────────────────────

    /**
     * GET /api/users/profile
     * Get own profile (username extracted from JWT via X-Auth-User header).
     */
    @GetMapping("/profile")
    public ResponseEntity<UserResponse> getProfile(
            @RequestHeader("X-Auth-User") String username) {
        return ResponseEntity.ok(userService.getProfile(username));
    }

    /**
     * PUT /api/users/profile
     * Update own profile.
     */
    @PutMapping("/profile")
    public ResponseEntity<UserResponse> updateProfile(
            @RequestHeader("X-Auth-User") String username,
            @RequestBody UpdateProfileRequest request) {
        return ResponseEntity.ok(userService.updateProfile(username, request));
    }

    /**
     * GET /api/users/{id}
     * Get user by ID (used internally by other services or admin).
     */
    @GetMapping("/{id}")
    public ResponseEntity<UserResponse> getUserById(@PathVariable Long id) {
        return ResponseEntity.ok(userService.getUserById(id));
    }

    // ─────────────────────────────────────────────
    // ADMIN ENDPOINTS
    // ─────────────────────────────────────────────

    /**
     * GET /api/users/admin/all
     * Get all users (Admin only).
     */
    @GetMapping("/admin/all")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<UserResponse>> getAllUsers() {
        return ResponseEntity.ok(userService.getAllUsers());
    }

    /**
     * GET /api/users/admin/role/{role}
     * Get users by role (Admin only).
     */
    @GetMapping("/admin/role/{role}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<UserResponse>> getUsersByRole(@PathVariable Role role) {
        return ResponseEntity.ok(userService.getUsersByRole(role));
    }

    /**
     * PUT /api/users/admin/{id}
     * Admin update any user (role, active status, etc).
     */
    @PutMapping("/admin/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<UserResponse> adminUpdateUser(
            @PathVariable Long id,
            @RequestBody UpdateUserRequest request) {
        return ResponseEntity.ok(userService.adminUpdateUser(id, request));
    }

    /**
     * DELETE /api/users/admin/{id}
     * Permanently delete a user (Admin only).
     */
    @DeleteMapping("/admin/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse> deleteUser(@PathVariable Long id) {
        userService.deleteUser(id);
        return ResponseEntity.ok(ApiResponse.success("User deleted successfully"));
    }

    /**
     * PATCH /api/users/admin/{id}/deactivate
     * Soft-deactivate a user account (Admin only).
     */
    @PatchMapping("/admin/{id}/deactivate")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<UserResponse> deactivateUser(@PathVariable Long id) {
        return ResponseEntity.ok(userService.deactivateUser(id));
    }

    /**
     * PATCH /api/users/admin/{id}/activate
     * Re-activate a deactivated user (Admin only).
     */
    @PatchMapping("/admin/{id}/activate")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<UserResponse> activateUser(@PathVariable Long id) {
        return ResponseEntity.ok(userService.activateUser(id));
    }
}