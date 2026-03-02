package com.automobile.servicerequest.repository;

import com.automobile.servicerequest.model.ServiceRequest;
import com.automobile.servicerequest.model.ServiceRequestPriority;
import com.automobile.servicerequest.model.ServiceRequestStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ServiceRequestRepository extends JpaRepository<ServiceRequest, Long> {

    Optional<ServiceRequest> findByRequestNumber(String requestNumber);

    // Customer queries
    List<ServiceRequest> findByCustomerIdOrderByCreatedAtDesc(Long customerId);

    Page<ServiceRequest> findByCustomerIdOrderByCreatedAtDesc(Long customerId, Pageable pageable);

    // Technician queries
    List<ServiceRequest> findByAssignedTechnicianIdOrderByPriorityDescCreatedAtDesc(Long technicianId);

    Page<ServiceRequest> findByAssignedTechnicianIdOrderByPriorityDescCreatedAtDesc(
            Long technicianId, Pageable pageable);

    // Filter by status
    Page<ServiceRequest> findByStatusOrderByPriorityDescCreatedAtDesc(
            ServiceRequestStatus status, Pageable pageable);

    // Filter by priority
    Page<ServiceRequest> findByPriorityOrderByCreatedAtDesc(
            ServiceRequestPriority priority, Pageable pageable);

    // Unassigned requests (for technician to pick up)
    Page<ServiceRequest> findByAssignedTechnicianIdIsNullAndStatusNotOrderByPriorityDescCreatedAtDesc(
            ServiceRequestStatus status, Pageable pageable);

    // All paginated for admin
    Page<ServiceRequest> findAllByOrderByCreatedAtDesc(Pageable pageable);

    // Search
    @Query("SELECT sr FROM ServiceRequest sr WHERE " +
            "LOWER(sr.requestNumber) LIKE LOWER(CONCAT('%', :keyword, '%')) OR " +
            "LOWER(sr.customerName) LIKE LOWER(CONCAT('%', :keyword, '%')) OR " +
            "LOWER(sr.title) LIKE LOWER(CONCAT('%', :keyword, '%')) OR " +
            "LOWER(sr.description) LIKE LOWER(CONCAT('%', :keyword, '%')) OR " +
            "LOWER(sr.vehicleMake) LIKE LOWER(CONCAT('%', :keyword, '%')) OR " +
            "LOWER(sr.vehicleModel) LIKE LOWER(CONCAT('%', :keyword, '%')) OR " +
            "LOWER(sr.vehicleVin) LIKE LOWER(CONCAT('%', :keyword, '%'))")
    Page<ServiceRequest> searchRequests(@Param("keyword") String keyword, Pageable pageable);

    // Stats
    long countByStatus(ServiceRequestStatus status);

    long countByAssignedTechnicianId(Long technicianId);
}