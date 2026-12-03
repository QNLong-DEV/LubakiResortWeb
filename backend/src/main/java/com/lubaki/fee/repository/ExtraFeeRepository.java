package com.lubaki.fee.repository;

import com.lubaki.fee.entity.ExtraFee;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Collection;
import java.util.List;

public interface ExtraFeeRepository extends JpaRepository<ExtraFee, Integer> {
    @EntityGraph(attributePaths = {"typeOfFee", "invoice"})
    List<ExtraFee> findByBooking_IdInOrderByIdAsc(Collection<Integer> bookingIds);
}
