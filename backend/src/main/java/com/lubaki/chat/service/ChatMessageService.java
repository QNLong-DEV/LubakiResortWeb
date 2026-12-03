package com.lubaki.chat.service;

import com.lubaki.chat.enums.ConversationStatus;
import com.lubaki.chat.dto.ChatMessageDTO;
import com.lubaki.chat.dto.ConversationDTO;
import com.lubaki.chat.entity.ChatMessage;
import com.lubaki.booking.entity.TimeChangeRequest;

import java.util.List;

public interface ChatMessageService {
    List<ConversationDTO> getAllConversations();
    List<ChatMessageDTO> getMessagesByConversationId(Integer conversationId);
    ChatMessage sendMessage(Integer conversationId, Integer senderAccountId, String content);
    void markAsRead(Integer conversationId);
    void updateConversationStatus(Integer conversationId, ConversationStatus status);
    TimeChangeRequest handleTimeChangeRequest(Integer requestId, boolean approved, Integer managerId);
}
