package com.automobile.servicerequest.dto;

import com.automobile.servicerequest.model.ServiceRequestStatus;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
public class UpdateServiceRequestStatusRequest {

    @NotNull(message = "Status is required")
    private ServiceRequestStatus status;

    private String technicianNotes;

    private BigDecimal estimatedCost;

    public @NotNull(message = "Status is required") ServiceRequestStatus getStatus() {
        return status;
    }

    public void setStatus(@NotNull(message = "Status is required") ServiceRequestStatus status) {
        this.status = status;
    }

    public String getTechnicianNotes() {
        return technicianNotes;
    }

    public void setTechnicianNotes(String technicianNotes) {
        this.technicianNotes = technicianNotes;
    }

    public BigDecimal getEstimatedCost() {
        return estimatedCost;
    }

    public void setEstimatedCost(BigDecimal estimatedCost) {
        this.estimatedCost = estimatedCost;
    }

    public BigDecimal getActualCost() {
        return actualCost;
    }

    public void setActualCost(BigDecimal actualCost) {
        this.actualCost = actualCost;
    }

    public LocalDateTime getEstimatedCompletionDate() {
        return estimatedCompletionDate;
    }

    public void setEstimatedCompletionDate(LocalDateTime estimatedCompletionDate) {
        this.estimatedCompletionDate = estimatedCompletionDate;
    }

    public String getPartsRequired() {
        return partsRequired;
    }

    public void setPartsRequired(String partsRequired) {
        this.partsRequired = partsRequired;
    }

    private BigDecimal actualCost;

    private LocalDateTime estimatedCompletionDate;

    // Technician can update parts list too
    private String partsRequired;
}