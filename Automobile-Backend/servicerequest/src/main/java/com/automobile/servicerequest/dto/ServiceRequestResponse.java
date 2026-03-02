package com.automobile.servicerequest.dto;

import com.automobile.servicerequest.model.ServiceRequestPriority;
import com.automobile.servicerequest.model.ServiceRequestStatus;
import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ServiceRequestResponse {

    private Long id;
    private String requestNumber;

    // Customer
    private Long customerId;
    private String customerName;
    private String customerEmail;
    private String customerPhone;

    // Vehicle
    private Long vehicleId;
    private String vehicleMake;
    private String vehicleModel;
    private Integer vehicleYear;
    private String vehicleVin;
    private String vehicleRegistrationNumber;

    // Request details
    private String title;
    private String description;
    private String partsRequired;
    private ServiceRequestPriority priority;
    private ServiceRequestStatus status;

    // Technician
    private Long assignedTechnicianId;
    private String assignedTechnicianName;
    private String technicianNotes;

    // Cost & timing
    private BigDecimal estimatedCost;
    private BigDecimal actualCost;
    private LocalDateTime estimatedCompletionDate;
    private LocalDateTime completedAt;

    // Audit
    private LocalDateTime statusUpdatedAt;
    private String statusUpdatedBy;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}