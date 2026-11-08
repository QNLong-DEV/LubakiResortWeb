package com.lubaki.repository;

import com.lubaki.dto.ConversationDTO;
import com.lubaki.entity.Conversation;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ConversationRepository extends JpaRepository<Conversation, Integer> {

    @Query(value = """
        SELECT 
            c.conversationID AS conversationID,
            c.status AS status,
            c.createdAt AS createdAt,
            c.customerID AS customerID,
            c.managerID AS managerID,
            CONCAT(cust.firstName, ' ', cust.lastName) AS customerName,
            cust.phone AS customerPhone,
            cust.email AS customerEmail,
            (SELECT content FROM ChatMessages WHERE conversationID = c.conversationID ORDER BY createdAt DESC LIMIT 1) AS lastMessage,
            (SELECT createdAt FROM ChatMessages WHERE conversationID = c.conversationID ORDER BY createdAt DESC LIMIT 1) AS lastMessageAt,
            (SELECT COUNT(*) FROM ChatMessages WHERE conversationID = c.conversationID AND isRead = 0 AND accountID = c.customerID) AS unreadCount
        FROM Conversations c
        JOIN Accounts cust ON c.customerID = cust.accountID
        ORDER BY COALESCE(lastMessageAt, c.createdAt) DESC, c.conversationID DESC
        """, nativeQuery = true)
    List<ConversationDTO> getAllConversations();
}
