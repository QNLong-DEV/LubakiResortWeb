package com.lubaki.entity;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

@Entity
@Table(name = "Services")
@Data
@AllArgsConstructor
@NoArgsConstructor
public class ServiceEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "serviceID")
    private Integer id;

    @Column(name = "serviceName", nullable = false, length = 150)
    private String serviceName;

    @Column(name = "serviceDescription", columnDefinition = "LONGTEXT")
    private String serviceDescription;

    @Column(name = "servicePrice", nullable = false, precision = 12, scale = 2)
    private BigDecimal servicePrice;

    @Column(name = "status", nullable = false, length = 30)
    private String status = "ACTIVE";

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "serviceTypeID", nullable = false, foreignKey = @ForeignKey(name = "FK_Services_TypeOfService"))
    @JsonIgnoreProperties({"hibernateLazyInitializer", "handler"})
    private TypeOfService serviceType;


}
