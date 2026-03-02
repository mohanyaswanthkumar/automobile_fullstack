package com.automobile.servicerequest.exception;

public class ResourceNotFoundException extends RuntimeException  {

    public ResourceNotFoundException(String message) {
        super(message);
    }
}
