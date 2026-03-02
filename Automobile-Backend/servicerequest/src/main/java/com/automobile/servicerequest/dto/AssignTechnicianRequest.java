package com.automobile.servicerequest.dto;

import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class AssignTechnicianRequest {

    @NotNull(message = "Technician ID is required")
    private Long technicianId;

    public @NotNull(message = "Technician ID is required") Long getTechnicianId() {
        return technicianId;
    }

    public void setTechnicianId(@NotNull(message = "Technician ID is required") Long technicianId) {
        this.technicianId = technicianId;
    }
}