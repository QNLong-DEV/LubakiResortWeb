package com.lubaki.repository;

import com.lubaki.dto.ActivityLogsDTO;
import com.lubaki.entity.ActivityLog;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ActivityLogRepository extends JpaRepository<ActivityLog,Integer> {
    @Query(value = "SELECT *\n" +
            "FROM activitylogs a\n" +
            "ORDER BY a.createdAt DESC\n" +
            "LIMIT 5",nativeQuery = true)
    List<ActivityLogsDTO> getByCreatedAtDesc();


    @Query(value="select * from activitylogs",nativeQuery = true)
    List<ActivityLogsDTO> getAll();
}
