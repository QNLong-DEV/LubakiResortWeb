package com.lubaki.room.repository;

import com.lubaki.room.entity.RoomImage;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Collection;
import java.util.List;

public interface RoomImageRepository extends JpaRepository<RoomImage, Integer> {
    List<RoomImage> findByRoom_IdInOrderByIdAsc(Collection<Integer> roomIds);
}
