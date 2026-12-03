package com.lubaki.amenity.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Entity
@Table(name = "TypeOfService")
@Data
@AllArgsConstructor
@NoArgsConstructor
public class TypeOfService {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "serviceTypeID")
    private Integer id;

    @Column(name = "serviceTypeName", nullable = false, length = 100)
    private String serviceTypeName;


}
