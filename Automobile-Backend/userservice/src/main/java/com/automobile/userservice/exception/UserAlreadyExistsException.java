package com.automobile.userservice.exception;

public class UserAlreadyExistsException extends RuntimeException  {

    public UserAlreadyExistsException(String message) {
        super(message);
    }
}
