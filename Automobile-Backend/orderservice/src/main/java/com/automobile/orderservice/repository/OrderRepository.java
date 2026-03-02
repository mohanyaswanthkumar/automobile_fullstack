package com.automobile.orderservice.repository;

import com.automobile.orderservice.model.Order;
import com.automobile.orderservice.model.OrderStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Repository
public interface OrderRepository extends JpaRepository<Order, Long> {

    Optional<Order> findByOrderNumber(String orderNumber);

    // Customer: get own orders
    List<Order> findByCustomerIdOrderByCreatedAtDesc(Long customerId);

    Page<Order> findByCustomerIdOrderByCreatedAtDesc(Long customerId, Pageable pageable);

    // Sales: get all orders with pagination
    Page<Order> findAllByOrderByCreatedAtDesc(Pageable pageable);

    // Filter by status
    List<Order> findByStatus(OrderStatus status);

    Page<Order> findByStatusOrderByCreatedAtDesc(OrderStatus status, Pageable pageable);

    // Check if a customer has already ordered a specific vehicle
    boolean existsByCustomerIdAndVehicleId(Long customerId, Long vehicleId);

    // Orders for a specific vehicle
    List<Order> findByVehicleId(Long vehicleId);

    // Orders within a date range
    @Query("SELECT o FROM Order o WHERE o.createdAt BETWEEN :start AND :end ORDER BY o.createdAt DESC")
    List<Order> findOrdersBetweenDates(
            @Param("start") LocalDateTime start,
            @Param("end") LocalDateTime end);

    // Search by customer name, email, order number, or vehicle details
    @Query("SELECT o FROM Order o WHERE " +
            "LOWER(o.orderNumber) LIKE LOWER(CONCAT('%', :keyword, '%')) OR " +
            "LOWER(o.customerName) LIKE LOWER(CONCAT('%', :keyword, '%')) OR " +
            "LOWER(o.customerEmail) LIKE LOWER(CONCAT('%', :keyword, '%')) OR " +
            "LOWER(o.vehicleMake) LIKE LOWER(CONCAT('%', :keyword, '%')) OR " +
            "LOWER(o.vehicleModel) LIKE LOWER(CONCAT('%', :keyword, '%'))")
    Page<Order> searchOrders(@Param("keyword") String keyword, Pageable pageable);

    // Count orders by status
    long countByStatus(OrderStatus status);
}