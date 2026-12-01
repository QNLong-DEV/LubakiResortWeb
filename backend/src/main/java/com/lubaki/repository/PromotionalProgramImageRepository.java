package com.lubaki.repository;

import com.lubaki.entity.PromotionalProgramImage;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface PromotionalProgramImageRepository extends JpaRepository<PromotionalProgramImage, Integer> {
    @EntityGraph(attributePaths = "voucher")
    List<PromotionalProgramImage> findAllByOrderByIdDesc();

    boolean existsByVoucher_Id(Integer voucherId);
}
