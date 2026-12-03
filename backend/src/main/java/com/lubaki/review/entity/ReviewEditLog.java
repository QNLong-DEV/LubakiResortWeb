package com.lubaki.review.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import com.lubaki.account.entity.Account;

/**
 * Lịch sử sửa đánh giá: mỗi lần khách sửa lưu một dòng gồm nội dung trước và sau khi sửa.
 * Dùng để đối soát khi có khiếu nại; khách sửa bao nhiêu lần cũng được.
 */
@Entity
@Table(name = "ReviewEditLogs")
@Data
@AllArgsConstructor
@NoArgsConstructor
public class ReviewEditLog {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "logID")
    private Integer id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "reviewID", nullable = false, foreignKey = @ForeignKey(name = "FK_ReviewEditLogs_Reviews"))
    private Review review;

    /** Người sửa (chính chủ đánh giá) */
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "accountID", nullable = false, foreignKey = @ForeignKey(name = "FK_ReviewEditLogs_Accounts"))
    private Account account;

    @Column(name = "oldRating", nullable = false)
    private Integer oldRating;

    @Column(name = "oldComment", columnDefinition = "LONGTEXT")
    private String oldComment;

    @Column(name = "newRating", nullable = false)
    private Integer newRating;

    @Column(name = "newComment", columnDefinition = "LONGTEXT")
    private String newComment;

    @Column(name = "editedAt", nullable = false, columnDefinition = "DATETIME DEFAULT CURRENT_TIMESTAMP")
    private LocalDateTime editedAt;

    @PrePersist
    protected void onCreate() {
        if (editedAt == null) {
            editedAt = LocalDateTime.now();
        }
    }
}
