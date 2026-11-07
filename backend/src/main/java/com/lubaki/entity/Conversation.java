package com.lubaki.entity;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Entity
@Table(name = "Conversations")
@Data
@AllArgsConstructor
@NoArgsConstructor
public class Conversation {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "conversationID")
    private Integer id;

    @Column(name = "status", nullable = false, length = 30)
    private String status = "OPEN";

    @Column(name = "createdAt", nullable = false, columnDefinition = "DATETIME DEFAULT CURRENT_TIMESTAMP")
    private LocalDateTime createdAt;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "customerID", nullable = false, foreignKey = @ForeignKey(name = "FK_Conversations_Customer"))
    @JsonIgnoreProperties({"hibernateLazyInitializer", "handler", "passWord"})
    private Account customer;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "managerID", foreignKey = @ForeignKey(name = "FK_Conversations_Manager"))
    @JsonIgnoreProperties({"hibernateLazyInitializer", "handler", "passWord"})
    private Account manager;


    @PrePersist
    protected void onCreate() {
        if (createdAt == null) {
            createdAt = LocalDateTime.now();
        }
        if (status == null) {
            status = "OPEN";
        }
    }


}
