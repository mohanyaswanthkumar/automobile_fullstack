package com.automobile.servicerequest.service;

import com.automobile.servicerequest.client.UserClient;
import com.automobile.servicerequest.dto.*;
import com.automobile.servicerequest.exception.BadRequestException;
import com.automobile.servicerequest.exception.ResourceNotFoundException;
import com.automobile.servicerequest.model.*;
import com.automobile.servicerequest.repository.ServiceRequestRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.*;
import java.util.concurrent.atomic.AtomicLong;
import java.util.stream.Collectors;

@Service
@Transactional
public class ServiceRequestService {

    @Autowired
    private ServiceRequestRepository serviceRequestRepository;

    @Autowired
    private UserClient userClient;

    private static final AtomicLong srCounter = new AtomicLong(0);

    // ─────────────────────────────────────────────
    // CUSTOMER: SUBMIT
    // ─────────────────────────────────────────────

    public ServiceRequestResponse submitRequest(Long customerId,
                                                CreateServiceRequestRequest req) {
        // Fetch customer info
        UserResponse customer;
        try {
            customer = userClient.getUserById(customerId);
        } catch (Exception e) {
            throw new ResourceNotFoundException("Customer not found with id: " + customerId);
        }

        ServiceRequest sr = ServiceRequest.builder()
                .requestNumber(generateRequestNumber())
                .customerId(customerId)
                .customerName(customer.getFirstName() + " " + customer.getLastName())
                .customerEmail(customer.getEmail())
                .customerPhone(customer.getPhone())
                .vehicleId(req.getVehicleId())
                .vehicleMake(req.getVehicleMake())
                .vehicleModel(req.getVehicleModel())
                .vehicleYear(req.getVehicleYear())
                .vehicleVin(req.getVehicleVin())
                .vehicleRegistrationNumber(req.getVehicleRegistrationNumber())
                .title(req.getTitle())
                .description(req.getDescription())
                .partsRequired(req.getPartsRequired())
                .priority(req.getPriority() != null ? req.getPriority() : ServiceRequestPriority.MEDIUM)
                .status(ServiceRequestStatus.SUBMITTED)
                .build();

        return mapToResponse(serviceRequestRepository.save(sr));
    }

    // ─────────────────────────────────────────────
    // CUSTOMER: VIEW OWN
    // ─────────────────────────────────────────────

    @Transactional(readOnly = true)
    public PagedResponse<ServiceRequestResponse> getMyRequests(Long customerId, int page, int size) {
        Pageable pageable = PageRequest.of(page, size);
        Page<ServiceRequest> srPage =
                serviceRequestRepository.findByCustomerIdOrderByCreatedAtDesc(customerId, pageable);
        return buildPagedResponse(srPage);
    }

    @Transactional(readOnly = true)
    public ServiceRequestResponse getMyRequestById(Long customerId, Long requestId) {
        ServiceRequest sr = findById(requestId);
        if (!sr.getCustomerId().equals(customerId)) {
            throw new BadRequestException("You are not authorised to view this service request");
        }
        return mapToResponse(sr);
    }

    // ─────────────────────────────────────────────
    // CUSTOMER: CANCEL OWN
    // ─────────────────────────────────────────────

    public ServiceRequestResponse cancelMyRequest(Long customerId, Long requestId) {
        ServiceRequest sr = findById(requestId);

        if (!sr.getCustomerId().equals(customerId)) {
            throw new BadRequestException("You are not authorised to cancel this service request");
        }
        if (sr.getStatus() == ServiceRequestStatus.COMPLETED
                || sr.getStatus() == ServiceRequestStatus.CANCELLED) {
            throw new BadRequestException("Cannot cancel a " + sr.getStatus() + " request");
        }

        sr.setStatus(ServiceRequestStatus.CANCELLED);
        sr.setStatusUpdatedAt(LocalDateTime.now());
        sr.setStatusUpdatedBy("customer:" + customerId);
        return mapToResponse(serviceRequestRepository.save(sr));
    }

    // ─────────────────────────────────────────────
    // TECHNICIAN: VIEW ASSIGNED / UNASSIGNED
    // ─────────────────────────────────────────────

    @Transactional(readOnly = true)
    public PagedResponse<ServiceRequestResponse> getAssignedRequests(Long technicianId,
                                                                     int page, int size) {
        Pageable pageable = PageRequest.of(page, size);
        Page<ServiceRequest> srPage =
                serviceRequestRepository
                        .findByAssignedTechnicianIdOrderByPriorityDescCreatedAtDesc(
                                technicianId, pageable);
        return buildPagedResponse(srPage);
    }

    @Transactional(readOnly = true)
    public PagedResponse<ServiceRequestResponse> getUnassignedRequests(int page, int size) {
        Pageable pageable = PageRequest.of(page, size);
        Page<ServiceRequest> srPage =
                serviceRequestRepository
                        .findByAssignedTechnicianIdIsNullAndStatusNotOrderByPriorityDescCreatedAtDesc(
                                ServiceRequestStatus.CANCELLED, pageable);
        return buildPagedResponse(srPage);
    }

    // ─────────────────────────────────────────────
    // TECHNICIAN: SELF-ASSIGN
    // ─────────────────────────────────────────────

    public ServiceRequestResponse selfAssign(Long technicianId, String technicianUsername,
                                             Long requestId) {
        ServiceRequest sr = findById(requestId);

        if (sr.getStatus() == ServiceRequestStatus.CANCELLED
                || sr.getStatus() == ServiceRequestStatus.COMPLETED) {
            throw new BadRequestException("Cannot assign a " + sr.getStatus() + " request");
        }

        // Fetch technician name
        String technicianName = technicianUsername;
        try {
            UserResponse tech = userClient.getUserById(technicianId);
            technicianName = tech.getFirstName() + " " + tech.getLastName();
        } catch (Exception ignored) {}

        sr.setAssignedTechnicianId(technicianId);
        sr.setAssignedTechnicianName(technicianName);
        if (sr.getStatus() == ServiceRequestStatus.SUBMITTED) {
            sr.setStatus(ServiceRequestStatus.ACKNOWLEDGED);
            sr.setStatusUpdatedAt(LocalDateTime.now());
            sr.setStatusUpdatedBy("technician:" + technicianId);
        }
        return mapToResponse(serviceRequestRepository.save(sr));
    }

    // ─────────────────────────────────────────────
    // TECHNICIAN / ADMIN: UPDATE STATUS
    // ─────────────────────────────────────────────

    public ServiceRequestResponse updateStatus(Long requestId,
                                               UpdateServiceRequestStatusRequest req,
                                               Long updatedById,
                                               String updatedByUsername) {
        ServiceRequest sr = findById(requestId);

        if (sr.getStatus() == ServiceRequestStatus.CANCELLED) {
            throw new BadRequestException("Cannot update a CANCELLED service request");
        }

        sr.setStatus(req.getStatus());
        sr.setStatusUpdatedAt(LocalDateTime.now());
        sr.setStatusUpdatedBy(updatedByUsername);

        if (req.getTechnicianNotes()         != null) sr.setTechnicianNotes(req.getTechnicianNotes());
        if (req.getEstimatedCost()           != null) sr.setEstimatedCost(req.getEstimatedCost());
        if (req.getActualCost()              != null) sr.setActualCost(req.getActualCost());
        if (req.getEstimatedCompletionDate() != null) sr.setEstimatedCompletionDate(req.getEstimatedCompletionDate());
        if (req.getPartsRequired()           != null) sr.setPartsRequired(req.getPartsRequired());

        // If completing — stamp completed time
        if (req.getStatus() == ServiceRequestStatus.COMPLETED) {
            sr.setCompletedAt(LocalDateTime.now());
        }

        return mapToResponse(serviceRequestRepository.save(sr));
    }

    // ─────────────────────────────────────────────
    // ADMIN: ASSIGN TECHNICIAN
    // ─────────────────────────────────────────────

    public ServiceRequestResponse assignTechnician(Long requestId,
                                                   AssignTechnicianRequest req) {
        ServiceRequest sr = findById(requestId);

        // Fetch technician details and validate role
        UserResponse technician;
        try {
            technician = userClient.getUserById(req.getTechnicianId());
        } catch (Exception e) {
            throw new ResourceNotFoundException("Technician not found with id: " + req.getTechnicianId());
        }

        if (!"TECHNICIAN".equalsIgnoreCase(technician.getRole())) {
            throw new BadRequestException("User with id " + req.getTechnicianId() + " is not a TECHNICIAN");
        }

        sr.setAssignedTechnicianId(technician.getId());
        sr.setAssignedTechnicianName(technician.getFirstName() + " " + technician.getLastName());
        if (sr.getStatus() == ServiceRequestStatus.SUBMITTED) {
            sr.setStatus(ServiceRequestStatus.ACKNOWLEDGED);
            sr.setStatusUpdatedAt(LocalDateTime.now());
            sr.setStatusUpdatedBy("admin");
        }
        return mapToResponse(serviceRequestRepository.save(sr));
    }

    // ─────────────────────────────────────────────
    // ADMIN / TECHNICIAN: ALL REQUESTS
    // ─────────────────────────────────────────────

    @Transactional(readOnly = true)
    public PagedResponse<ServiceRequestResponse> getAllRequests(int page, int size) {
        Pageable pageable = PageRequest.of(page, size, Sort.by("createdAt").descending());
        return buildPagedResponse(serviceRequestRepository.findAllByOrderByCreatedAtDesc(pageable));
    }

    @Transactional(readOnly = true)
    public PagedResponse<ServiceRequestResponse> getRequestsByStatus(
            ServiceRequestStatus status, int page, int size) {
        Pageable pageable = PageRequest.of(page, size);
        return buildPagedResponse(
                serviceRequestRepository.findByStatusOrderByPriorityDescCreatedAtDesc(status, pageable));
    }

    @Transactional(readOnly = true)
    public PagedResponse<ServiceRequestResponse> searchRequests(String keyword, int page, int size) {
        Pageable pageable = PageRequest.of(page, size, Sort.by("createdAt").descending());
        return buildPagedResponse(serviceRequestRepository.searchRequests(keyword, pageable));
    }

    @Transactional(readOnly = true)
    public ServiceRequestResponse getRequestById(Long id) {
        return mapToResponse(findById(id));
    }

    @Transactional(readOnly = true)
    public ServiceRequestSummaryResponse getSummary() {
        long total       = serviceRequestRepository.count();
        long submitted   = serviceRequestRepository.countByStatus(ServiceRequestStatus.SUBMITTED);
        long inProgress  = serviceRequestRepository.countByStatus(ServiceRequestStatus.IN_PROGRESS);
        long completed   = serviceRequestRepository.countByStatus(ServiceRequestStatus.COMPLETED);
        long cancelled   = serviceRequestRepository.countByStatus(ServiceRequestStatus.CANCELLED);
        long unassigned  = serviceRequestRepository
                .findByAssignedTechnicianIdIsNullAndStatusNotOrderByPriorityDescCreatedAtDesc(
                        ServiceRequestStatus.CANCELLED, PageRequest.of(0, Integer.MAX_VALUE))
                .getTotalElements();

        Map<String, Long> byStatus = new LinkedHashMap<>();
        for (ServiceRequestStatus s : ServiceRequestStatus.values()) {
            byStatus.put(s.name(), serviceRequestRepository.countByStatus(s));
        }

        Map<String, Long> byPriority = new LinkedHashMap<>();
        for (ServiceRequestPriority p : ServiceRequestPriority.values()) {
            byPriority.put(p.name(),
                    serviceRequestRepository.findAll().stream()
                            .filter(sr -> sr.getPriority() == p)
                            .count());
        }

        return ServiceRequestSummaryResponse.builder()
                .totalRequests(total)
                .submittedRequests(submitted)
                .inProgressRequests(inProgress)
                .completedRequests(completed)
                .cancelledRequests(cancelled)
                .unassignedRequests(unassigned)
                .requestsByStatus(byStatus)
                .requestsByPriority(byPriority)
                .build();
    }

    // ─────────────────────────────────────────────
    // HELPERS
    // ─────────────────────────────────────────────

    private ServiceRequest findById(Long id) {
        return serviceRequestRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Service request not found with id: " + id));
    }

    private String generateRequestNumber() {
        String date  = LocalDateTime.now().format(DateTimeFormatter.ofPattern("yyyyMMdd"));
        long   count = serviceRequestRepository.count() + srCounter.incrementAndGet();
        return String.format("SR-%s-%06d", date, count);
    }

    private ServiceRequestResponse mapToResponse(ServiceRequest sr) {
        return ServiceRequestResponse.builder()
                .id(sr.getId())
                .requestNumber(sr.getRequestNumber())
                .customerId(sr.getCustomerId())
                .customerName(sr.getCustomerName())
                .customerEmail(sr.getCustomerEmail())
                .customerPhone(sr.getCustomerPhone())
                .vehicleId(sr.getVehicleId())
                .vehicleMake(sr.getVehicleMake())
                .vehicleModel(sr.getVehicleModel())
                .vehicleYear(sr.getVehicleYear())
                .vehicleVin(sr.getVehicleVin())
                .vehicleRegistrationNumber(sr.getVehicleRegistrationNumber())
                .title(sr.getTitle())
                .description(sr.getDescription())
                .partsRequired(sr.getPartsRequired())
                .priority(sr.getPriority())
                .status(sr.getStatus())
                .assignedTechnicianId(sr.getAssignedTechnicianId())
                .assignedTechnicianName(sr.getAssignedTechnicianName())
                .technicianNotes(sr.getTechnicianNotes())
                .estimatedCost(sr.getEstimatedCost())
                .actualCost(sr.getActualCost())
                .estimatedCompletionDate(sr.getEstimatedCompletionDate())
                .completedAt(sr.getCompletedAt())
                .statusUpdatedAt(sr.getStatusUpdatedAt())
                .statusUpdatedBy(sr.getStatusUpdatedBy())
                .createdAt(sr.getCreatedAt())
                .updatedAt(sr.getUpdatedAt())
                .build();
    }

    private PagedResponse<ServiceRequestResponse> buildPagedResponse(Page<ServiceRequest> page) {
        List<ServiceRequestResponse> content = page.getContent().stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
        return PagedResponse.<ServiceRequestResponse>builder()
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