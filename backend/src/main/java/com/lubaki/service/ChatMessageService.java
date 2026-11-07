package com.lubaki.service;

import com.lubaki.dto.ChatMessageDTO;
import com.lubaki.dto.ConversationDTO;
import com.lubaki.entity.ChatMessage;

import java.util.List;

public interface ChatMessageService {
    List<ConversationDTO> getAllConversations();
    List<ChatMessageDTO> getMessagesByConversationId(Integer conversationId);
    ChatMessage sendMessage(Integer conversationId, Integer senderAccountId, String content);
    void markAsRead(Integer conversationId, Integer managerAccountId);
    void updateConversationStatus(Integer conversationId, String status);
}
