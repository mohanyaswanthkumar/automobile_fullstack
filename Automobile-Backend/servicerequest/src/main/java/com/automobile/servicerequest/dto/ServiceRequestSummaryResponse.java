package com.automobile.servicerequest.dto;

import lombok.*;
import java.util.Map;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ServiceRequestSummaryResponse {
    private long totalRequests;
    private long submittedRequests;
    private long inProgressRequests;
    private long completedRequests;
    private long cancelledRequests;
    private long unassignedRequests;
    private Map<String, Long> requestsByStatus;
    private Map<String, Long> requestsByPriority;
}