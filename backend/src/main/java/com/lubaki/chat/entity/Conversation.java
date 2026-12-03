package com.lubaki.chat.entity;

import com.lubaki.chat.enums.ConversationStatus;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.persistence.*;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import com.lubaki.account.entity.Account;
import com.lubaki.booking.entity.Booking;

@Entity
@Table(
    name = "Conversations",
    // Mỗi đơn chỉ có một hộp thoại. bookingID null = hộp "Trao đổi chung" (MariaDB cho phép nhiều NULL,
    // nên hộp chung được giữ duy nhất bằng code trong CustomerChatServiceImpl)
    uniqueConstraints = @UniqueConstraint(name = "UQ_Conversations_Customer_Booking", columnNames = {"customerID", "bookingID"})
)
@Data
@AllArgsConstructor
@NoArgsConstructor
public class Conversation {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "conversationID")
    private Integer id;

    @Enumerated(EnumType.STRING)

    @JdbcTypeCode(SqlTypes.VARCHAR)
    @Column(name = "status", nullable = false, length = 30)
    private ConversationStatus status = ConversationStatus.WAITING_FOR_REPLY;

    @Column(name = "createdAt", nullable = false, columnDefinition = "DATETIME DEFAULT CURRENT_TIMESTAMP")
    private LocalDateTime createdAt;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "customerID", nullable = false, foreignKey = @ForeignKey(name = "FK_Conversations_Customer"))
    @JsonIgnoreProperties({"hibernateLazyInitializer", "handler", "passWord"})
    private Account customer;

    /** Đơn đặt phòng của hộp thoại; null là hộp "Trao đổi chung" */
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "bookingID", foreignKey = @ForeignKey(name = "FK_Conversations_Bookings"))
    @JsonIgnoreProperties({"hibernateLazyInitializer", "handler"})
    private Booking booking;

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
            status = ConversationStatus.WAITING_FOR_REPLY;
        }
    }


}
