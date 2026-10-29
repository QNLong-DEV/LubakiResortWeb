package com.lubaki.entity;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.persistence.*;
import java.math.BigDecimal;

@Entity
@Table(name = "Services")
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

    public ServiceEntity() {}

    public Integer getId() { return id; }
    public void setId(Integer id) { this.id = id; }

    public String getServiceName() { return serviceName; }
    public void setServiceName(String serviceName) { this.serviceName = serviceName; }

    public String getServiceDescription() { return serviceDescription; }
    public void setServiceDescription(String serviceDescription) { this.serviceDescription = serviceDescription; }

    public BigDecimal getServicePrice() { return servicePrice; }
    public void setServicePrice(BigDecimal servicePrice) { this.servicePrice = servicePrice; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }

    public TypeOfService getServiceType() { return serviceType; }
    public void setServiceType(TypeOfService serviceType) { this.serviceType = serviceType; }
}
