package com.lubaki.service.repository;

import com.lubaki.service.dto.ServiceDTO;
import com.lubaki.service.entity.ServiceEntity;
import com.lubaki.service.enums.ServiceStatus;
import jakarta.transaction.Transactional;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ServiceRepository extends JpaRepository<ServiceEntity, Integer> {
    @Query(value = "SELECT s.*, t.serviceTypeName " +
            "FROM Services s " +
            "LEFT JOIN TypeOfService t ON s.serviceTypeID = t.serviceTypeID", nativeQuery = true)
    List<ServiceDTO> getAllServiceManager();

    @Query(value = """
    SELECT s.*, t.serviceTypeName
    FROM Services s
    LEFT JOIN TypeOfService t ON s.serviceTypeID = t.serviceTypeID
    WHERE s.serviceID = :serviceId
""", nativeQuery = true)
    ServiceDTO getByIdManager(@Param("serviceId") Integer id);

    // Dịch vụ cho khách: kèm loại dịch vụ trong 1 câu truy vấn
    @EntityGraph(attributePaths = "serviceType")
    List<ServiceEntity> findByStatusOrderByServiceType_IdAscServiceNameAsc(ServiceStatus status);

    boolean existsByServiceNameIgnoreCase(String serviceName);

    boolean existsByServiceNameIgnoreCaseAndIdNot(String serviceName, Integer id);

    @Modifying
    @Transactional
    @Query(value = "UPDATE Services s\n" +
            "SET s.`status` = 'INACTIVE'\n" +
            "WHERE s.serviceID = :id", nativeQuery = true)
    int updateInActiveStatus(@Param("id") Integer id);

}
