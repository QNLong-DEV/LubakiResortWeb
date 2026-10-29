package com.lubaki.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "TypeOfFees")
public class TypeOfFee {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "typeOfFeeID")
    private Integer id;

    @Column(name = "typeName", nullable = false, length = 100)
    private String typeName;

    public TypeOfFee() {}

    public Integer getId() { return id; }
    public void setId(Integer id) { this.id = id; }

    public String getTypeName() { return typeName; }
    public void setTypeName(String typeName) { this.typeName = typeName; }
}
