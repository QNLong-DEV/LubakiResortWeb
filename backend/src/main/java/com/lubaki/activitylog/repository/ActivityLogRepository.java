package com.lubaki.activitylog.repository;

import com.lubaki.activitylog.dto.ActivityLogsDTO;
import com.lubaki.activitylog.entity.ActivityLog;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ActivityLogRepository extends JpaRepository<ActivityLog, Integer> {

    @Query("""
        SELECT new com.lubaki.activitylog.dto.ActivityLogsDTO(
            a.id,
            a.action,
            a.createdAt,
            a.description,
            a.performedBy,
            CAST(a.status AS string),
            a.target,
            a.beforeData,
            a.afterData
        )
        FROM ActivityLog a
        ORDER BY a.createdAt DESC
        """)
    List<ActivityLogsDTO> findAllOrdered(Pageable pageable);

    default List<ActivityLogsDTO> getByCreatedAtDesc() {
        return findAllOrdered(PageRequest.of(0, 5));
    }

    default List<ActivityLogsDTO> getAll() {
        return findAllOrdered(Pageable.unpaged());
    }
}
