package com.codewithnathan.fullstack_backend.controller;

//exception handler
import com.codewithnathan.fullstack_backend.exception.UserNotFoundException;

//database models
import com.codewithnathan.fullstack_backend.model.User;
import com.codewithnathan.fullstack_backend.model.Classroom;

//repositories
import com.codewithnathan.fullstack_backend.repository.ClassroomRepository;
import com.codewithnathan.fullstack_backend.repository.UserRepository;

//spring framework utilities
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Map;

//user controller, includes all the commands related to accessing and editing the user table.
@RestController
@CrossOrigin("http://localhost:3000")
public class UserController {

    //user repository
    @Autowired
    private UserRepository userRepository;

    //classroom repository
    @Autowired
    private ClassroomRepository classroomRepository;

    //user creation, used in registration.js page
    @PostMapping("/user")
    User newUser(@RequestBody User newUser) {

        boolean exists = userRepository.findByEmail(newUser.getEmail()).isPresent();
        if (exists) {
            throw new RuntimeException("Email " + newUser.getEmail() + " is already in use!");
        }

        if ("STUDENT".equals(newUser.getRole()) && newUser.getClassroom() != null) {
            Long classId = newUser.getClassroom().getId();

            Classroom classroom = classroomRepository.findById(classId)
                    .orElseThrow(() -> new RuntimeException("Classroom not found with ID: " + classId));

            newUser.setClassroom(classroom);
        }

        return userRepository.save(newUser);
    }

    //getter method for getting everything, I used it for the classroom.js page
    @GetMapping("/users")
    List<User> getAllUsers() {
        return userRepository.findAll();
    }

    @GetMapping("/login/{email}")
    User loginUser(@PathVariable String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new UserNotFoundException(email));
    }

    //returns the user details and finds it by email and not id.
    @GetMapping("/user/email/{email}")
    public User getUserByEmail(@PathVariable String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found with email: " + email));
    }

    //updates user progress after a question is done. I used it in the fullstack-front/src/modules folder
    @PutMapping("/user/update-progress")
    public User updateProgress(@RequestParam String email, @RequestParam Long progress) {
        return userRepository.findByEmail(email)
                .map(user -> {
                    user.setProgress(progress);
                    return userRepository.save(user);
                }).orElseThrow(() -> new RuntimeException("User not found with email: " + email));
    }

    //updates classroom based on members and student progress
    @PutMapping("/user/update-classroom")
    public User updateClassroom(@RequestParam String email, @RequestParam Long classroomId) {
        return userRepository.findByEmail(email)
                .map(user -> {
                    Classroom classroom = classroomRepository.findById(classroomId)
                            .orElseThrow(() -> new RuntimeException("Classroom not found"));
                    user.setClassroom(classroom);
                    return userRepository.save(user);
                }).orElseThrow(() -> new RuntimeException("User not found"));
    }

    @PutMapping("/user/{id}/levelup")
    User levelUp(@PathVariable Long id) {
        return userRepository.findById(id).map(user -> {
            user.setLevel(user.getLevel() + 1);
            return userRepository.save(user);
        }).orElseThrow(() -> new UserNotFoundException(id));
    }

    @Transactional
    @PutMapping("/user/{id}/update-correct")
    public ResponseEntity<User> updateCorrect(@PathVariable Long id) {
        return userRepository.findById(id).map(user -> {
            int newTotal = user.getTotalCorrect() + 1;

            //check for Level Up (Threshold: 25)
            //level up logic
            if (newTotal >= 25) {
                user.setLevel(user.getLevel() + 1);
                user.setTotalCorrect(0);
            } else {
                user.setTotalCorrect(newTotal);
            }

            User updated = userRepository.save(user);
            return ResponseEntity.ok(updated);
        }).orElse(ResponseEntity.notFound().build());
    }

    //for deleting account
    //TODO: add a delete account feature l8r

    @DeleteMapping("/user/{id}")
    String deleteUser(@PathVariable Long id) {
        if (!userRepository.existsById(id)) {
            throw new UserNotFoundException(id);
        }
        userRepository.deleteById(id);
        return "User with id " + id + " has been deleted successfully.";
    }
}