package com.example.Weather.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import com.example.Weather.entity.User;

public interface UserRepository extends JpaRepository<User, Long> {
    boolean existsByEmail(String email);

    java.util.Optional<User> findByEmail(String email);
}
