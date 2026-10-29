package com.lubaki.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "TypeOfService")
public class TypeOfService {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "serviceTypeID")
    private Integer id;

    @Column(name = "serviceTypeName", nullable = false, length = 100)
    private String serviceTypeName;

    public TypeOfService() {}

    public Integer getId() { return id; }
    public void setId(Integer id) { this.id = id; }

    public String getServiceTypeName() { return serviceTypeName; }
    public void setServiceTypeName(String serviceTypeName) { this.serviceTypeName = serviceTypeName; }
}
