package com.codewithnathan.fullstack_backend.repository;

import com.codewithnathan.fullstack_backend.model.Classroom;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

//classroom repository, is the interface of classroom and includes all the abstract functions from JpaRepository
@Repository
public interface ClassroomRepository extends JpaRepository<Classroom, Long> {
}