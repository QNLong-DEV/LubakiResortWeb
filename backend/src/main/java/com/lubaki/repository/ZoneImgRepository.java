package com.lubaki.repository;

import com.lubaki.entity.ZoneImg;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ZoneImgRepository extends JpaRepository<ZoneImg, Integer> {
    List<ZoneImg> findByZone_IdOrderByIdAsc(Integer zoneId);
}
