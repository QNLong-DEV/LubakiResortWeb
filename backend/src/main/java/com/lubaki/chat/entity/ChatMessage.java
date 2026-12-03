package com.lubaki.chat.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.lubaki.chat.enums.ChatMessageType;
import jakarta.persistence.*;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import com.lubaki.account.entity.Account;

@Entity
@Table(name = "ChatMessages")
@Data
@AllArgsConstructor
@NoArgsConstructor
public class ChatMessage {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "messageID")
    private Integer id;

    @Column(name = "content", nullable = false, columnDefinition = "LONGTEXT")
    private String content;

    @Enumerated(EnumType.STRING)
    @JdbcTypeCode(SqlTypes.VARCHAR)
    @Column(name = "messageType", nullable = false, length = 20, columnDefinition = "VARCHAR(20) DEFAULT 'TEXT'")
    private ChatMessageType messageType = ChatMessageType.TEXT;

    /**
     * Mã do trình duyệt tạo cho mỗi tin (crypto.randomUUID). Khách bấm "Gửi lại" thì gửi lại đúng mã này,
     * backend thấy mã đã có thì trả lại tin cũ, không lưu trùng. Tin của nhân viên để null.
     */
    @Column(name = "clientMessageId", length = 64, unique = true)
    private String clientMessageId;

    @Column(name = "isRead", nullable = false)
    private Boolean isRead = false;

    @Column(name = "createdAt", nullable = false, columnDefinition = "DATETIME DEFAULT CURRENT_TIMESTAMP")
    private LocalDateTime createdAt;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "accountID", nullable = false, foreignKey = @ForeignKey(name = "FK_ChatMessages_Accounts"))
    @JsonIgnoreProperties({"hibernateLazyInitializer", "handler", "passWord"})
    private Account account;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "conversationID", nullable = false, foreignKey = @ForeignKey(name = "FK_ChatMessages_Conversations"))
    @JsonIgnore
    private Conversation conversation;


    @PrePersist
    protected void onCreate() {
        if (createdAt == null) {
            createdAt = LocalDateTime.now();
        }
        if (isRead == null) {
            isRead = false;
        }
        if (messageType == null) {
            messageType = ChatMessageType.TEXT;
        }
    }


}
