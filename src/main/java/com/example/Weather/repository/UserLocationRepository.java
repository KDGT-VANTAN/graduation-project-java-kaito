package com.example.Weather.repository;

import com.example.Weather.entity.UserLocation;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface UserLocationRepository extends JpaRepository<UserLocation, Long> {
    List<UserLocation> findByUserId(Long userId);

    Optional<UserLocation> findByUserIdAndIsPrimaryTrue(Long userId);

    void deleteByUserIdAndIsPrimaryTrue(Long userId);
}
