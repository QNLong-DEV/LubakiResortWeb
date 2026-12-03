package com.lubaki.fee.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Entity
@Table(name = "TypeOfFees")
@Data
@AllArgsConstructor
@NoArgsConstructor
public class TypeOfFee {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "typeOfFeeID")
    private Integer id;

    @Column(name = "typeName", nullable = false, length = 100)
    private String typeName;


}
