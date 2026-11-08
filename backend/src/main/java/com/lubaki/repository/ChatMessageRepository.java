package com.lubaki.repository;

import com.lubaki.dto.ChatMessageDTO;
import com.lubaki.entity.ChatMessage;
import jakarta.transaction.Transactional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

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
            a.role AS senderRole
        FROM ChatMessages cm
        JOIN Accounts a ON cm.accountID = a.accountID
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
}
