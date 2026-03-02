package com.automobile.servicerequest.model;

public enum ServiceRequestStatus {
    SUBMITTED,      // Customer just submitted
    ACKNOWLEDGED,   // Technician has seen it
    IN_PROGRESS,    // Technician is working on it
    PARTS_ORDERED,  // Waiting for parts
    COMPLETED,      // Work is done
    CANCELLED       // Cancelled by customer or admin
}