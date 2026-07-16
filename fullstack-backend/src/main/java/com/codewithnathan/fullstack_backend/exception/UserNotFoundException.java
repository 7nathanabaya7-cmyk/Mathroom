package com.codewithnathan.fullstack_backend.exception;

//exception handler
public class UserNotFoundException extends RuntimeException {

    public UserNotFoundException(Long id) {
        super("Could not find the user with id " + id);
    }

    public UserNotFoundException(String email) {
        super("Could not find the user with email " + email);
    }
}