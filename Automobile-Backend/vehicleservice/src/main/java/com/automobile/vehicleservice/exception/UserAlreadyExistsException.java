package com.automobile.vehicleservice.exception;


public class UserAlreadyExistsException extends RuntimeException  {

    public UserAlreadyExistsException(String message) {
        super(message);
    }
}
