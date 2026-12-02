package com.lubaki.repository;

import com.lubaki.entity.ZoneAmenity;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ZoneAmenityRepository extends JpaRepository<ZoneAmenity, Integer> {
    List<ZoneAmenity> findByZone_IdOrderByIdAsc(Integer zoneId);
}
