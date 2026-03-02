package com.automobile.vehicleservice.exception;


public class BadRequestException extends RuntimeException   {
    public BadRequestException(String message) {
        super(message);
    }
}
