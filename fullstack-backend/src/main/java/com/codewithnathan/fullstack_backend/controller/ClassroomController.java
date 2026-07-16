package com.codewithnathan.fullstack_backend.controller;

import com.codewithnathan.fullstack_backend.model.Classroom;
import com.codewithnathan.fullstack_backend.model.User;
import com.codewithnathan.fullstack_backend.repository.ClassroomRepository;
import com.codewithnathan.fullstack_backend.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

//classroom controller, includes all the commands related to accessing and editing the classroom table.
@RestController
@CrossOrigin("http://localhost:3000")
public class ClassroomController {

    @Autowired
    private ClassroomRepository classroomRepository;

    @Autowired
    private UserRepository userRepository;

    //classroom creation
    @PostMapping("/classroom")
    public ResponseEntity<?> createClassroom(@RequestBody Classroom classroom) {
        if (classroomRepository.existsById(classroom.getId())) {
            return ResponseEntity.badRequest().body("Classroom ID " + classroom.getId() + " is already taken!");
        }

        //throws error when grade given is > 6
        if (classroom.getGrade() > 6) {
            return ResponseEntity.badRequest().body("Error: Maximum grade allowed is 6.");
        }

        //throws error when grade given is < 1
        if (classroom.getGrade() < 1) {
            return ResponseEntity.badRequest().body("Error: Minimum grade allowed is 1.");
        }

        return ResponseEntity.ok(classroomRepository.save(classroom));
    }

    //get classroom details
    @GetMapping("/classroom/students/{classId}")
    public List<User> getStudentsByClass(@PathVariable Long classId) {
        return userRepository.findByClassroomId(classId);
    }

    //classroom deletion feature
    @DeleteMapping("/classroom/{id}")
    public String deleteClassroom(@PathVariable Long id) {
        Classroom classroom = classroomRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Classroom not found"));

        List<User> linkedUsers = userRepository.findAll().stream()
                .filter(user -> user.getClassroom() != null && user.getClassroom().getId().equals(id))
                .toList();

        for (User user : linkedUsers) {
            user.setClassroom(null);
            userRepository.save(user);
        }

        classroomRepository.delete(classroom);

        return "Classroom " + id + " deleted successfully.";
    }
}