package com.automobile.orderservice.service;

import com.automobile.orderservice.client.UserClient;
import com.automobile.orderservice.client.VehicleClient;
import com.automobile.orderservice.dto.*;
import com.automobile.orderservice.exception.BadRequestException;
import com.automobile.orderservice.exception.ResourceNotFoundException;
import com.automobile.orderservice.model.Order;
import com.automobile.orderservice.model.OrderStatus;
import com.automobile.orderservice.repository.OrderRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.*;
import java.util.concurrent.atomic.AtomicLong;
import java.util.stream.Collectors;

@Service
@Transactional
public class OrderService {

    @Autowired
    private OrderRepository orderRepository;

    @Autowired
    private VehicleClient vehicleClient;

    @Autowired
    private UserClient userClient;

    // Thread-safe counter for order number generation
    private static final AtomicLong orderCounter = new AtomicLong(0);

    // ─────────────────────────────────────────────
    // PLACE ORDER (Customer)
    // ─────────────────────────────────────────────

    /**
     * Place a new order for a vehicle.
     * - Validates vehicle is AVAILABLE
     * - Fetches customer info
     * - Snapshots vehicle data
     * - Marks vehicle as RESERVED after order
     */
    public OrderResponse placeOrder(Long customerId, String customerUsername,
                                    CreateOrderRequest request) {
        // Fetch vehicle details
        VehicleResponse vehicle;
        try {
            vehicle = vehicleClient.getVehicleById(request.getVehicleId());
        } catch (Exception e) {
            throw new ResourceNotFoundException("Vehicle not found with id: " + request.getVehicleId());
        }

        // Validate vehicle is available
        if (!"AVAILABLE".equalsIgnoreCase(vehicle.getStatus())) {
            throw new BadRequestException(
                    "Vehicle is not available for purchase. Current status: " + vehicle.getStatus());
        }

        // Fetch customer info
        UserResponse customer;
        try {
            customer = userClient.getUserById(customerId);
        } catch (Exception e) {
            throw new ResourceNotFoundException("Customer not found with id: " + customerId);
        }

        // Build order
        String orderNumber = generateOrderNumber();
        String shippingAddress = request.getShippingAddress() != null
                ? request.getShippingAddress()
                : customer.getAddress();

        Order order = Order.builder()
                .orderNumber(orderNumber)
                .customerId(customerId)
                .customerName(customer.getFirstName() + " " + customer.getLastName())
                .customerEmail(customer.getEmail())
                .customerPhone(customer.getPhone())
                .vehicleId(vehicle.getId())
                .vehicleMake(vehicle.getMake())
                .vehicleModel(vehicle.getModel())
                .vehicleYear(vehicle.getYear())
                .vehicleVin(vehicle.getVin())
                .vehicleColor(vehicle.getColor())
                .vehicleImageUrl(vehicle.getImageUrl())
                .orderAmount(vehicle.getPrice())
                .paymentMethod(request.getPaymentMethod())
                .shippingAddress(shippingAddress)
                .notes(request.getNotes())
                .status(OrderStatus.PENDING)
                .build();

        Order saved = orderRepository.save(order);

        // Mark vehicle as RESERVED so it can't be ordered again
        try {
            vehicleClient.updateVehicleStatus(vehicle.getId(), Map.of("status", "RESERVED"));
        } catch (Exception e) {
            // Log but don't fail the order
        }

        return mapToResponse(saved);
    }

    // ─────────────────────────────────────────────
    // READ - CUSTOMER
    // ─────────────────────────────────────────────

    @Transactional(readOnly = true)
    public PagedResponse<OrderResponse> getMyOrders(Long customerId, int page, int size) {
        Pageable pageable = PageRequest.of(page, size);
        Page<Order> orderPage = orderRepository.findByCustomerIdOrderByCreatedAtDesc(customerId, pageable);
        return buildPagedResponse(orderPage);
    }

    @Transactional(readOnly = true)
    public OrderResponse getMyOrderById(Long customerId, Long orderId) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new ResourceNotFoundException("Order not found with id: " + orderId));

        // Customers can only view their own orders
        if (!order.getCustomerId().equals(customerId)) {
            throw new BadRequestException("You are not authorised to view this order");
        }
        return mapToResponse(order);
    }

    // ─────────────────────────────────────────────
    // READ - SALES / ADMIN
    // ─────────────────────────────────────────────

    @Transactional(readOnly = true)
    public PagedResponse<OrderResponse> getAllOrders(int page, int size, String sortBy, String sortDir) {
        Sort sort = sortDir.equalsIgnoreCase("desc")
                ? Sort.by(sortBy).descending()
                : Sort.by(sortBy).ascending();
        Pageable pageable = PageRequest.of(page, size, sort);
        Page<Order> orderPage = orderRepository.findAllByOrderByCreatedAtDesc(pageable);
        return buildPagedResponse(orderPage);
    }

    @Transactional(readOnly = true)
    public OrderResponse getOrderById(Long orderId) {
        return mapToResponse(orderRepository.findById(orderId)
                .orElseThrow(() -> new ResourceNotFoundException("Order not found with id: " + orderId)));
    }

    @Transactional(readOnly = true)
    public OrderResponse getOrderByNumber(String orderNumber) {
        return mapToResponse(orderRepository.findByOrderNumber(orderNumber)
                .orElseThrow(() -> new ResourceNotFoundException("Order not found: " + orderNumber)));
    }

    @Transactional(readOnly = true)
    public PagedResponse<OrderResponse> getOrdersByStatus(OrderStatus status, int page, int size) {
        Pageable pageable = PageRequest.of(page, size, Sort.by("createdAt").descending());
        Page<Order> orderPage = orderRepository.findByStatusOrderByCreatedAtDesc(status, pageable);
        return buildPagedResponse(orderPage);
    }

    @Transactional(readOnly = true)
    public PagedResponse<OrderResponse> searchOrders(String keyword, int page, int size) {
        Pageable pageable = PageRequest.of(page, size, Sort.by("createdAt").descending());
        Page<Order> orderPage = orderRepository.searchOrders(keyword, pageable);
        return buildPagedResponse(orderPage);
    }

    @Transactional(readOnly = true)
    public OrderSummaryResponse getOrderSummary() {
        long total     = orderRepository.count();
        long pending   = orderRepository.countByStatus(OrderStatus.PENDING);
        long confirmed = orderRepository.countByStatus(OrderStatus.CONFIRMED);
        long delivered = orderRepository.countByStatus(OrderStatus.DELIVERED);
        long cancelled = orderRepository.countByStatus(OrderStatus.CANCELLED);

        BigDecimal totalRevenue = orderRepository.findByStatus(OrderStatus.DELIVERED)
                .stream()
                .map(Order::getOrderAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        Map<String, Long> byStatus = new LinkedHashMap<>();
        for (OrderStatus s : OrderStatus.values()) {
            byStatus.put(s.name(), orderRepository.countByStatus(s));
        }

        return OrderSummaryResponse.builder()
                .totalOrders(total)
                .pendingOrders(pending)
                .confirmedOrders(confirmed)
                .deliveredOrders(delivered)
                .cancelledOrders(cancelled)
                .totalRevenue(totalRevenue)
                .ordersByStatus(byStatus)
                .build();
    }

    // ─────────────────────────────────────────────
    // UPDATE STATUS (Sales / Admin)
    // ─────────────────────────────────────────────

    public OrderResponse updateOrderStatus(Long orderId, UpdateOrderStatusRequest request,
                                           String updatedBy) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new ResourceNotFoundException("Order not found with id: " + orderId));

        // Validate transition: cannot update CANCELLED or DELIVERED back to PENDING
        if (order.getStatus() == OrderStatus.CANCELLED
                || order.getStatus() == OrderStatus.DELIVERED) {
            throw new BadRequestException(
                    "Cannot update status of a " + order.getStatus() + " order");
        }

        OrderStatus oldStatus = order.getStatus();
        order.setStatus(request.getStatus());
        order.setStatusUpdatedAt(LocalDateTime.now());
        order.setStatusUpdatedBy(updatedBy);
        if (request.getNotes() != null) {
            order.setNotes(request.getNotes());
        }

        // If order is CANCELLED — release the vehicle back to AVAILABLE
        if (request.getStatus() == OrderStatus.CANCELLED
                && oldStatus != OrderStatus.CANCELLED) {
            try {
                vehicleClient.updateVehicleStatus(order.getVehicleId(), Map.of("status", "AVAILABLE"));
            } catch (Exception e) {
                // Log but don't fail
            }
        }

        // If order is DELIVERED — mark vehicle as SOLD
        if (request.getStatus() == OrderStatus.DELIVERED) {
            try {
                vehicleClient.updateVehicleStatus(order.getVehicleId(), Map.of("status", "SOLD"));
            } catch (Exception e) {
                // Log but don't fail
            }
        }

        return mapToResponse(orderRepository.save(order));
    }

    // ─────────────────────────────────────────────
    // CANCEL (Customer — only PENDING orders)
    // ─────────────────────────────────────────────

    public OrderResponse cancelMyOrder(Long customerId, Long orderId) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new ResourceNotFoundException("Order not found with id: " + orderId));

        if (!order.getCustomerId().equals(customerId)) {
            throw new BadRequestException("You are not authorised to cancel this order");
        }

        if (order.getStatus() != OrderStatus.PENDING) {
            throw new BadRequestException(
                    "Only PENDING orders can be cancelled. Current status: " + order.getStatus());
        }

        order.setStatus(OrderStatus.CANCELLED);
        order.setStatusUpdatedAt(LocalDateTime.now());
        order.setStatusUpdatedBy("customer:" + customerId);

        // Release vehicle back to AVAILABLE
        try {
            vehicleClient.updateVehicleStatus(order.getVehicleId(), Map.of("status", "AVAILABLE"));
        } catch (Exception e) {
            // Log but don't fail
        }

        return mapToResponse(orderRepository.save(order));
    }

    // ─────────────────────────────────────────────
    // HELPERS
    // ─────────────────────────────────────────────

    /**
     * Generate unique order number: ORD-YYYYMMDD-XXXXXX
     */
    private String generateOrderNumber() {
        String date    = LocalDateTime.now().format(DateTimeFormatter.ofPattern("yyyyMMdd"));
        long   count   = orderRepository.count() + orderCounter.incrementAndGet();
        return String.format("ORD-%s-%06d", date, count);
    }

    private OrderResponse mapToResponse(Order o) {
        return OrderResponse.builder()
                .id(o.getId())
                .orderNumber(o.getOrderNumber())
                .customerId(o.getCustomerId())
                .customerName(o.getCustomerName())
                .customerEmail(o.getCustomerEmail())
                .customerPhone(o.getCustomerPhone())
                .vehicleId(o.getVehicleId())
                .vehicleMake(o.getVehicleMake())
                .vehicleModel(o.getVehicleModel())
                .vehicleYear(o.getVehicleYear())
                .vehicleVin(o.getVehicleVin())
                .vehicleColor(o.getVehicleColor())
                .vehicleImageUrl(o.getVehicleImageUrl())
                .orderAmount(o.getOrderAmount())
                .paymentMethod(o.getPaymentMethod())
                .shippingAddress(o.getShippingAddress())
                .notes(o.getNotes())
                .status(o.getStatus())
                .statusUpdatedAt(o.getStatusUpdatedAt())
                .statusUpdatedBy(o.getStatusUpdatedBy())
                .createdAt(o.getCreatedAt())
                .updatedAt(o.getUpdatedAt())
                .build();
    }

    private PagedResponse<OrderResponse> buildPagedResponse(Page<Order> page) {
        List<OrderResponse> content = page.getContent().stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
        return PagedResponse.<OrderResponse>builder()
                .content(content)
                .page(page.getNumber())
                .size(page.getSize())
                .totalElements(page.getTotalElements())
                .totalPages(page.getTotalPages())
                .last(page.isLast())
                .first(page.isFirst())
                .build();
    }
}