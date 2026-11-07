package com.lubaki.service.impl;

import com.lubaki.dto.ChatMessageDTO;
import com.lubaki.dto.ConversationDTO;
import com.lubaki.entity.Account;
import com.lubaki.entity.ChatMessage;
import com.lubaki.entity.Conversation;
import com.lubaki.repository.ChatMessageRepository;
import com.lubaki.repository.ConversationRepository;
import com.lubaki.service.ChatMessageService;
import jakarta.persistence.EntityManager;
import jakarta.persistence.PersistenceContext;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class ChatMessageServiceImpl implements ChatMessageService {

    private final ConversationRepository conversationRepository;
    private final ChatMessageRepository chatMessageRepository;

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

        ChatMessage message = new ChatMessage();
        message.setContent(content.trim());
        message.setIsRead(false);
        message.setCreatedAt(LocalDateTime.now());
        message.setConversation(conversation);
        message.setAccount(entityManager.getReference(Account.class, senderAccountId));

        return chatMessageRepository.save(message);
    }

    @Override
    @Transactional
    public void markAsRead(Integer conversationId, Integer managerAccountId) {
        chatMessageRepository.markMessagesAsRead(conversationId, managerAccountId);
    }

    @Override
    @Transactional
    public void updateConversationStatus(Integer conversationId, String status) {
        Conversation conversation = conversationRepository.findById(conversationId)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy cuộc hội thoại ID: " + conversationId));
        conversation.setStatus(status.toUpperCase());
        conversationRepository.save(conversation);
    }
}
