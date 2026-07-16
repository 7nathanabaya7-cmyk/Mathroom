package com.codewithnathan.fullstack_backend.repository;

import com.codewithnathan.fullstack_backend.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;
import java.util.List;

//user repository, is the interface of classroom and includes all the abstract functions from JpaRepository
public interface UserRepository extends JpaRepository<User, Long> {
    Optional<User> findByEmail(String email);
    List<User> findByClassroomId(Long classroomId);
}