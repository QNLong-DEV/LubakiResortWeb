package com.lubaki.chat.repository;

import com.lubaki.chat.dto.ConversationDTO;
import com.lubaki.chat.entity.Conversation;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ConversationRepository extends JpaRepository<Conversation, Integer> {

    @Query(value = """
        SELECT 
            c.conversationID AS conversationID,
            c.status AS status,
            c.createdAt AS createdAt,
            c.bookingID AS bookingID,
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
        WHERE EXISTS (SELECT 1 FROM ChatMessages m WHERE m.conversationID = c.conversationID)
        ORDER BY COALESCE(lastMessageAt, c.createdAt) DESC, c.conversationID DESC
        """, nativeQuery = true)
    List<ConversationDTO> getAllConversations();

    // ---------- Hộp thoại phía khách (UC23) ----------

    /** Hộp "Trao đổi chung" của khách (không gắn đơn) */
    Optional<Conversation> findFirstByCustomer_IdAndBookingIsNullOrderByIdAsc(Integer customerId);

    /** Hộp thoại của một đơn */
    Optional<Conversation> findByCustomer_IdAndBooking_Id(Integer customerId, Integer bookingId);

    List<Conversation> findByCustomer_IdOrderByIdAsc(Integer customerId);

    /** Chủ hộp thoại, dùng khi kiểm tra quyền đăng ký kênh WebSocket */
    @Query("SELECT c.customer.id FROM Conversation c WHERE c.id = :id")
    Optional<Integer> findCustomerIdById(@Param("id") Integer id);
}
