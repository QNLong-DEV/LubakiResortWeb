package com.lubaki.repository;

import com.lubaki.entity.Zone;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ZoneRepository extends JpaRepository<Zone, Integer> {
    List<Zone> findAllByOrderByIdAsc();
}
