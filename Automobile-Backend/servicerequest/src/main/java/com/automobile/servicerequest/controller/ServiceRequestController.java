package com.automobile.servicerequest.controller;

import com.automobile.servicerequest.dto.*;
import com.automobile.servicerequest.model.ServiceRequestStatus;
import com.automobile.servicerequest.service.ServiceRequestService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/service-requests")
public class ServiceRequestController {

    @Autowired
    private ServiceRequestService serviceRequestService;

    // ─────────────────────────────────────────────
    // CUSTOMER ENDPOINTS
    // ─────────────────────────────────────────────

    /**
     * POST /api/service-requests
     * Customer submits a new service request.
     */
    @PostMapping
    @PreAuthorize("hasRole('CUSTOMER')")
    public ResponseEntity<ServiceRequestResponse> submitRequest(
            @RequestHeader("X-Auth-UserId") Long customerId,
            @Valid @RequestBody CreateServiceRequestRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(serviceRequestService.submitRequest(customerId, request));
    }

    /**
     * GET /api/service-requests/my-requests
     * Customer views their own requests (paginated).
     */
    @GetMapping("/my-requests")
    @PreAuthorize("hasRole('CUSTOMER')")
    public ResponseEntity<PagedResponse<ServiceRequestResponse>> getMyRequests(
            @RequestHeader("X-Auth-UserId")    Long customerId,
            @RequestParam(defaultValue = "0")  int page,
            @RequestParam(defaultValue = "10") int size) {
        return ResponseEntity.ok(serviceRequestService.getMyRequests(customerId, page, size));
    }

    /**
     * GET /api/service-requests/my-requests/{requestId}
     * Customer views a specific own request.
     */
    @GetMapping("/my-requests/{requestId}")
    @PreAuthorize("hasRole('CUSTOMER')")
    public ResponseEntity<ServiceRequestResponse> getMyRequestById(
            @RequestHeader("X-Auth-UserId") Long customerId,
            @PathVariable Long requestId) {
        return ResponseEntity.ok(serviceRequestService.getMyRequestById(customerId, requestId));
    }

    /**
     * PATCH /api/service-requests/my-requests/{requestId}/cancel
     * Customer cancels their own SUBMITTED/ACKNOWLEDGED request.
     */
    @PatchMapping("/my-requests/{requestId}/cancel")
    @PreAuthorize("hasRole('CUSTOMER')")
    public ResponseEntity<ServiceRequestResponse> cancelMyRequest(
            @RequestHeader("X-Auth-UserId") Long customerId,
            @PathVariable Long requestId) {
        return ResponseEntity.ok(serviceRequestService.cancelMyRequest(customerId, requestId));
    }

    // ─────────────────────────────────────────────
    // TECHNICIAN ENDPOINTS
    // ─────────────────────────────────────────────

    /**
     * GET /api/service-requests/assigned
     * Technician views their assigned requests.
     */
    @GetMapping("/assigned")
    @PreAuthorize("hasRole('TECHNICIAN')")
    public ResponseEntity<PagedResponse<ServiceRequestResponse>> getAssignedRequests(
            @RequestHeader("X-Auth-UserId")    Long technicianId,
            @RequestParam(defaultValue = "0")  int page,
            @RequestParam(defaultValue = "10") int size) {
        return ResponseEntity.ok(serviceRequestService.getAssignedRequests(technicianId, page, size));
    }

    /**
     * GET /api/service-requests/unassigned
     * Technician views all unassigned requests (to self-pick).
     */
    @GetMapping("/unassigned")
    @PreAuthorize("hasRole('TECHNICIAN')")
    public ResponseEntity<PagedResponse<ServiceRequestResponse>> getUnassignedRequests(
            @RequestParam(defaultValue = "0")  int page,
            @RequestParam(defaultValue = "10") int size) {
        return ResponseEntity.ok(serviceRequestService.getUnassignedRequests(page, size));
    }

    /**
     * PATCH /api/service-requests/{requestId}/self-assign
     * Technician self-assigns an unassigned request.
     */
    @PatchMapping("/{requestId}/self-assign")
    @PreAuthorize("hasRole('TECHNICIAN')")
    public ResponseEntity<ServiceRequestResponse> selfAssign(
            @RequestHeader("X-Auth-UserId") Long technicianId,
            @RequestHeader("X-Auth-User")   String technicianUsername,
            @PathVariable Long requestId) {
        return ResponseEntity.ok(
                serviceRequestService.selfAssign(technicianId, technicianUsername, requestId));
    }

    /**
     * PATCH /api/service-requests/{requestId}/status
     * Technician or Admin updates request status with notes, cost, etc.
     */
    @PatchMapping("/{requestId}/status")
    @PreAuthorize("hasAnyRole('TECHNICIAN', 'ADMIN')")
    public ResponseEntity<ServiceRequestResponse> updateStatus(
            @RequestHeader("X-Auth-UserId") Long updatedById,
            @RequestHeader("X-Auth-User")   String updatedByUsername,
            @PathVariable Long requestId,
            @Valid @RequestBody UpdateServiceRequestStatusRequest request) {
        return ResponseEntity.ok(
                serviceRequestService.updateStatus(requestId, request, updatedById, updatedByUsername));
    }

    // ─────────────────────────────────────────────
    // ADMIN ENDPOINTS
    // ─────────────────────────────────────────────

    /**
     * GET /api/service-requests/all
     * Admin/Technician views all requests (paginated).
     */
    @GetMapping("/all")
    @PreAuthorize("hasAnyRole('ADMIN', 'TECHNICIAN')")
    public ResponseEntity<PagedResponse<ServiceRequestResponse>> getAllRequests(
            @RequestParam(defaultValue = "0")  int page,
            @RequestParam(defaultValue = "15") int size) {
        return ResponseEntity.ok(serviceRequestService.getAllRequests(page, size));
    }

    /**
     * GET /api/service-requests/summary
     * Dashboard stats (Admin/Technician).
     */
    @GetMapping("/summary")
    @PreAuthorize("hasAnyRole('ADMIN', 'TECHNICIAN')")
    public ResponseEntity<ServiceRequestSummaryResponse> getSummary() {
        return ResponseEntity.ok(serviceRequestService.getSummary());
    }

    /**
     * GET /api/service-requests/search?keyword=
     * Search across all service requests (Admin/Technician).
     */
    @GetMapping("/search")
    @PreAuthorize("hasAnyRole('ADMIN', 'TECHNICIAN')")
    public ResponseEntity<PagedResponse<ServiceRequestResponse>> searchRequests(
            @RequestParam String keyword,
            @RequestParam(defaultValue = "0")  int page,
            @RequestParam(defaultValue = "15") int size) {
        return ResponseEntity.ok(serviceRequestService.searchRequests(keyword, page, size));
    }

    /**
     * GET /api/service-requests/status/{status}
     * Filter by status (Admin/Technician).
     */
    @GetMapping("/status/{status}")
    @PreAuthorize("hasAnyRole('ADMIN', 'TECHNICIAN')")
    public ResponseEntity<PagedResponse<ServiceRequestResponse>> getRequestsByStatus(
            @PathVariable ServiceRequestStatus status,
            @RequestParam(defaultValue = "0")  int page,
            @RequestParam(defaultValue = "15") int size) {
        return ResponseEntity.ok(serviceRequestService.getRequestsByStatus(status, page, size));
    }

    /**
     * GET /api/service-requests/{requestId}
     * Get any request by ID.
     */
    @GetMapping("/{requestId}")
    public ResponseEntity<ServiceRequestResponse> getRequestById(@PathVariable Long requestId) {
        return ResponseEntity.ok(serviceRequestService.getRequestById(requestId));
    }

    /**
     * PATCH /api/service-requests/{requestId}/assign
     * Admin assigns a technician to a request.
     */
    @PatchMapping("/{requestId}/assign")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ServiceRequestResponse> assignTechnician(
            @PathVariable Long requestId,
            @Valid @RequestBody AssignTechnicianRequest request) {
        return ResponseEntity.ok(serviceRequestService.assignTechnician(requestId, request));
    }
}