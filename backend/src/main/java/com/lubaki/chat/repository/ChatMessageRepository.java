package com.lubaki.chat.repository;

import com.lubaki.chat.dto.ChatMessageDTO;
import com.lubaki.chat.entity.ChatMessage;
import jakarta.transaction.Transactional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import org.springframework.data.domain.Pageable;

@Repository
public interface ChatMessageRepository extends JpaRepository<ChatMessage, Integer> {

    @Query(value = """
        SELECT 
            cm.messageID AS messageID,
            cm.conversationID AS conversationID,
            cm.content AS content,
            cm.isRead AS isRead,
            cm.createdAt AS createdAt,
            cm.accountID AS accountID,
            TRIM(CONCAT(COALESCE(a.firstName, ''), ' ', COALESCE(a.lastName, ''))) AS senderName,
            a.role AS senderRole,
            tcr.requestID AS timeChangeRequestId,
            tcr.type AS timeChangeType,
            TIME_FORMAT(tcr.requestedTime, '%H:%i') AS timeChangeTime,
            tcr.status AS timeChangeStatus
        FROM ChatMessages cm
        JOIN Accounts a ON cm.accountID = a.accountID
        LEFT JOIN TimeChangeRequests tcr ON tcr.messageID = cm.messageID
        WHERE cm.conversationID = :conversationId
        ORDER BY cm.createdAt ASC, cm.messageID ASC
        """, nativeQuery = true)
    List<ChatMessageDTO> getMessagesByConversationId(@Param("conversationId") Integer conversationId);

    @Modifying
    @Transactional
    @Query(value = """
        UPDATE ChatMessages 
        SET isRead = 1 
        WHERE conversationID = :conversationId 
          AND isRead = 0 
          AND accountID = :customerId
        """, nativeQuery = true)
    int markCustomerMessagesAsRead(
        @Param("conversationId") Integer conversationId,
        @Param("customerId") Integer customerId
    );

    // ---------- Phía khách (UC23) ----------

    Optional<ChatMessage> findByClientMessageId(String clientMessageId);

    /** Trang tin mới nhất (id giảm dần); service đảo lại thành cũ đến mới */
    List<ChatMessage> findByConversation_IdOrderByIdDesc(Integer conversationId, Pageable pageable);

    /** Trang tin cũ hơn beforeId, dùng khi khách cuộn lên xem tin cũ */
    List<ChatMessage> findByConversation_IdAndIdLessThanOrderByIdDesc(Integer conversationId, Integer beforeId, Pageable pageable);

    Optional<ChatMessage> findFirstByConversation_IdOrderByIdDesc(Integer conversationId);

    /** Số tin của nhân viên khách chưa đọc */
    long countByConversation_IdAndIsReadFalseAndAccount_IdNot(Integer conversationId, Integer customerId);

    /** Khách mở hộp thoại: các tin của nhân viên được tính là đã đọc */
    @Modifying
    @Transactional
    @Query(value = """
        UPDATE ChatMessages
        SET isRead = 1
        WHERE conversationID = :conversationId
          AND isRead = 0
          AND accountID <> :customerId
        """, nativeQuery = true)
    int markStaffMessagesAsRead(@Param("conversationId") Integer conversationId,
                                @Param("customerId") Integer customerId);
}
