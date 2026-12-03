package com.lubaki.booking.repository;

import com.lubaki.booking.entity.TimeChangeRequest;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Collection;
import java.util.List;
import java.util.Optional;

@Repository
public interface TimeChangeRequestRepository extends JpaRepository<TimeChangeRequest, Integer> {

    @EntityGraph(attributePaths = {"bookingDetail", "bookingDetail.room"})
    List<TimeChangeRequest> findByMessage_IdIn(Collection<Integer> messageIds);

    @EntityGraph(attributePaths = {"bookingDetail", "bookingDetail.room"})
    Optional<TimeChangeRequest> findByMessage_Id(Integer messageId);
}
