package com.automobile.orderservice.controller;

import com.automobile.orderservice.dto.*;
import com.automobile.orderservice.model.OrderStatus;
import com.automobile.orderservice.service.OrderService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/orders")
public class OrderController {

    @Autowired
    private OrderService orderService;

    // ─────────────────────────────────────────────
    // CUSTOMER ENDPOINTS
    // ─────────────────────────────────────────────

    /**
     * POST /api/orders
     * Customer places a new order.
     */
    @PostMapping
    @PreAuthorize("hasRole('CUSTOMER')")
    public ResponseEntity<OrderResponse> placeOrder(
            @RequestHeader("X-Auth-UserId")  Long   customerId,
            @RequestHeader("X-Auth-User")    String username,
            @Valid @RequestBody CreateOrderRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(orderService.placeOrder(customerId, username, request));
    }

    /**
     * GET /api/orders/my-orders
     * Customer views their own orders (paginated).
     */
    @GetMapping("/my-orders")
    @PreAuthorize("hasRole('CUSTOMER')")
    public ResponseEntity<PagedResponse<OrderResponse>> getMyOrders(
            @RequestHeader("X-Auth-UserId")     Long customerId,
            @RequestParam(defaultValue = "0")   int page,
            @RequestParam(defaultValue = "10")  int size) {
        return ResponseEntity.ok(orderService.getMyOrders(customerId, page, size));
    }

    /**
     * GET /api/orders/my-orders/{orderId}
     * Customer views a specific own order.
     */
    @GetMapping("/my-orders/{orderId}")
    @PreAuthorize("hasRole('CUSTOMER')")
    public ResponseEntity<OrderResponse> getMyOrderById(
            @RequestHeader("X-Auth-UserId") Long customerId,
            @PathVariable Long orderId) {
        return ResponseEntity.ok(orderService.getMyOrderById(customerId, orderId));
    }

    /**
     * PATCH /api/orders/my-orders/{orderId}/cancel
     * Customer cancels a PENDING order.
     */
    @PatchMapping("/my-orders/{orderId}/cancel")
    @PreAuthorize("hasRole('CUSTOMER')")
    public ResponseEntity<OrderResponse> cancelMyOrder(
            @RequestHeader("X-Auth-UserId") Long customerId,
            @PathVariable Long orderId) {
        return ResponseEntity.ok(orderService.cancelMyOrder(customerId, orderId));
    }

    // ─────────────────────────────────────────────
    // SALES / ADMIN ENDPOINTS
    // ─────────────────────────────────────────────

    /**
     * GET /api/orders/all
     * Sales/Admin views all orders (paginated).
     */
    @GetMapping("/all")
    @PreAuthorize("hasAnyRole('SALES', 'ADMIN')")
    public ResponseEntity<PagedResponse<OrderResponse>> getAllOrders(
            @RequestParam(defaultValue = "0")           int page,
            @RequestParam(defaultValue = "15")          int size,
            @RequestParam(defaultValue = "createdAt")   String sortBy,
            @RequestParam(defaultValue = "desc")        String sortDir) {
        return ResponseEntity.ok(orderService.getAllOrders(page, size, sortBy, sortDir));
    }

    /**
     * GET /api/orders/summary
     * Sales/Admin gets order statistics for dashboard.
     */
    @GetMapping("/summary")
    @PreAuthorize("hasAnyRole('SALES', 'ADMIN')")
    public ResponseEntity<OrderSummaryResponse> getOrderSummary() {
        return ResponseEntity.ok(orderService.getOrderSummary());
    }

    /**
     * GET /api/orders/search?keyword=
     * Sales/Admin searches orders by customer name, email, order number, vehicle.
     */
    @GetMapping("/search")
    @PreAuthorize("hasAnyRole('SALES', 'ADMIN')")
    public ResponseEntity<PagedResponse<OrderResponse>> searchOrders(
            @RequestParam String keyword,
            @RequestParam(defaultValue = "0")  int page,
            @RequestParam(defaultValue = "15") int size) {
        return ResponseEntity.ok(orderService.searchOrders(keyword, page, size));
    }

    /**
     * GET /api/orders/status/{status}
     * Sales/Admin filters orders by status.
     */
    @GetMapping("/status/{status}")
    @PreAuthorize("hasAnyRole('SALES', 'ADMIN')")
    public ResponseEntity<PagedResponse<OrderResponse>> getOrdersByStatus(
            @PathVariable OrderStatus status,
            @RequestParam(defaultValue = "0")  int page,
            @RequestParam(defaultValue = "15") int size) {
        return ResponseEntity.ok(orderService.getOrdersByStatus(status, page, size));
    }

    /**
     * GET /api/orders/{orderId}
     * Get any order by ID (Sales/Admin, or Customer viewing own).
     */
    @GetMapping("/{orderId}")
    public ResponseEntity<OrderResponse> getOrderById(@PathVariable Long orderId) {
        return ResponseEntity.ok(orderService.getOrderById(orderId));
    }

    /**
     * GET /api/orders/number/{orderNumber}
     * Get order by order number.
     */
    @GetMapping("/number/{orderNumber}")
    public ResponseEntity<OrderResponse> getOrderByNumber(@PathVariable String orderNumber) {
        return ResponseEntity.ok(orderService.getOrderByNumber(orderNumber));
    }

    /**
     * PATCH /api/orders/{orderId}/status
     * Sales/Admin updates an order status.
     * Body: { "status": "CONFIRMED", "notes": "Payment verified" }
     */
    @PatchMapping("/{orderId}/status")
    @PreAuthorize("hasAnyRole('SALES', 'ADMIN')")
    public ResponseEntity<OrderResponse> updateOrderStatus(
            @PathVariable Long orderId,
            @RequestHeader("X-Auth-User") String updatedBy,
            @Valid @RequestBody UpdateOrderStatusRequest request) {
        return ResponseEntity.ok(orderService.updateOrderStatus(orderId, request, updatedBy));
    }
}