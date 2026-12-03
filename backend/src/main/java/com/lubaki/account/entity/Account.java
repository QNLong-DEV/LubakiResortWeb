package com.lubaki.account.entity;

import com.lubaki.account.enums.Gender;
import com.lubaki.account.enums.AccountStatus;
import com.lubaki.account.enums.AccountRole;
import com.fasterxml.jackson.annotation.JsonProperty;
import jakarta.persistence.*;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(
    name = "Accounts",
    uniqueConstraints = {
        @UniqueConstraint(name = "UQ_Accounts_userName", columnNames = {"userName"}),
        @UniqueConstraint(name = "UQ_Accounts_email", columnNames = {"email"})
    }
)
@Data
@AllArgsConstructor
@NoArgsConstructor
public class Account {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "accountID")
    private Integer id;

    @Column(name = "userName", nullable = false, length = 100, unique = true)
    private String userName;

    @Column(name = "passWord", nullable = false, length = 255)
    @JsonProperty(access = JsonProperty.Access.WRITE_ONLY)
    private String passWord;

    @Enumerated(EnumType.STRING)

    @JdbcTypeCode(SqlTypes.VARCHAR)
    @Column(name = "role", nullable = false, length = 30)
    private AccountRole role;

    @Enumerated(EnumType.STRING)

    @JdbcTypeCode(SqlTypes.VARCHAR)
    @Column(name = "status", nullable = false, length = 30)
    private AccountStatus status = AccountStatus.ACTIVE;

    @Column(name = "firstName", length = 100)
    private String firstName;

    @Column(name = "lastName", length = 100)
    private String lastName;

    @Column(name = "phone", length = 30)
    private String phone;

    @Column(name = "email", length = 255, unique = true)
    private String email;

    @Column(name = "dateBorn")
    private LocalDate dateBorn;

    @Enumerated(EnumType.STRING)

    @JdbcTypeCode(SqlTypes.VARCHAR)
    @Column(name = "gender", length = 20)
    private Gender gender;

    /** Đường dẫn ảnh đại diện, ví dụ /uploads/avatars/5-1a2b3c.png (file nằm ở thư mục app.upload-dir) */
    @Column(name = "avatarUrl", length = 255)
    private String avatarUrl;

    @Column(name = "createdAt", nullable = false, columnDefinition = "DATETIME DEFAULT CURRENT_TIMESTAMP")
    private LocalDateTime createdAt;

    @PrePersist
    protected void onCreate() {
        if (createdAt == null) {
            createdAt = LocalDateTime.now();
        }
        if (status == null) {
            status = AccountStatus.ACTIVE;
        }
    }
}
