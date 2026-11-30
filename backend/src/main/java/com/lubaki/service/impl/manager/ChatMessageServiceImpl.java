package com.lubaki.service.impl.manager;

import com.lubaki.chat.ChatPayloadBuilder;
import com.lubaki.chat.ChatPushEvent;
import com.lubaki.enums.ConversationStatus;
import com.lubaki.dto.ChatMessageDTO;
import com.lubaki.dto.ConversationDTO;
import com.lubaki.entity.Account;
import com.lubaki.entity.ChatMessage;
import com.lubaki.entity.Conversation;
import com.lubaki.repository.ChatMessageRepository;
import com.lubaki.repository.ConversationRepository;
import com.lubaki.service.manager.ChatMessageService;
import jakarta.persistence.EntityManager;
import jakarta.persistence.PersistenceContext;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class ChatMessageServiceImpl implements ChatMessageService {

    private final ConversationRepository conversationRepository;
    private final ChatMessageRepository chatMessageRepository;
    private final ChatPayloadBuilder payloadBuilder;
    private final ApplicationEventPublisher eventPublisher;

    @PersistenceContext
    private EntityManager entityManager;

    @Override
    public List<ConversationDTO> getAllConversations() {
        return conversationRepository.getAllConversations();
    }

    @Override
    public List<ChatMessageDTO> getMessagesByConversationId(Integer conversationId) {
        return chatMessageRepository.getMessagesByConversationId(conversationId);
    }

    @Override
    @Transactional
    public ChatMessage sendMessage(Integer conversationId, Integer senderAccountId, String content) {
        if (content == null || content.trim().isEmpty()) {
            throw new IllegalArgumentException("Nội dung tin nhắn không được để trống!");
        }

        Conversation conversation = conversationRepository.findById(conversationId)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy cuộc hội thoại ID: " + conversationId));

        // Không truyền người gửi thì mặc định là quản lý phụ trách cuộc hội thoại
        Account sender;
        if (senderAccountId == null) {
            sender = conversation.getManager();
            if (sender == null) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Cuộc hội thoại chưa có quản lý phụ trách, cần truyền senderId!");
            }
        } else {
            boolean isParticipant = senderAccountId.equals(conversation.getCustomer().getId())
                    || (conversation.getManager() != null && senderAccountId.equals(conversation.getManager().getId()));
            if (!isParticipant) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Tài khoản " + senderAccountId + " không thuộc cuộc hội thoại này!");
            }
            sender = entityManager.getReference(Account.class, senderAccountId);
        }

        // Khách nhắn -> chờ phản hồi; quản lý trả lời hội thoại đang chờ -> đang xử lý
        boolean fromCustomer = sender.getId().equals(conversation.getCustomer().getId());
        if (fromCustomer) {
            conversation.setStatus(ConversationStatus.WAITING_FOR_REPLY);
        } else if (conversation.getStatus() == ConversationStatus.WAITING_FOR_REPLY) {
            conversation.setStatus(ConversationStatus.PROCESSING);
        }

        ChatMessage message = new ChatMessage();
        message.setContent(content.trim());
        message.setIsRead(false);
        message.setCreatedAt(LocalDateTime.now());
        message.setConversation(conversation);
        message.setAccount(sender);

        ChatMessage saved = chatMessageRepository.save(message);

        // Đẩy tin tới khách qua WebSocket (gửi thật sự sau khi transaction commit - ChatEventPublisher)
        eventPublisher.publishEvent(new ChatPushEvent(ChatPushEvent.MESSAGE, conversationId,
                conversation.getCustomer().getId(), payloadBuilder.toMessage(saved), payloadBuilder.toConversation(conversation)));
        return saved;
    }

    @Override
    @Transactional
    public void markAsRead(Integer conversationId) {
        Conversation conversation = conversationRepository.findById(conversationId)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy cuộc hội thoại ID: " + conversationId));
        // Quản lý mở hội thoại thì các tin của khách hàng được tính là đã đọc
        chatMessageRepository.markCustomerMessagesAsRead(conversationId, conversation.getCustomer().getId());
    }

    @Override
    @Transactional
    public void updateConversationStatus(Integer conversationId, ConversationStatus status) {
        Conversation conversation = conversationRepository.findById(conversationId)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy cuộc hội thoại ID: " + conversationId));
        conversation.setStatus(status);
        conversationRepository.save(conversation);
    }
}
