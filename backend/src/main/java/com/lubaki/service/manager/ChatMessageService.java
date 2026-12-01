package com.lubaki.service.manager;

import com.lubaki.enums.ConversationStatus;
import com.lubaki.dto.ChatMessageDTO;
import com.lubaki.dto.ConversationDTO;
import com.lubaki.entity.ChatMessage;
import com.lubaki.entity.TimeChangeRequest;

import java.util.List;

public interface ChatMessageService {
    List<ConversationDTO> getAllConversations();
    List<ChatMessageDTO> getMessagesByConversationId(Integer conversationId);
    ChatMessage sendMessage(Integer conversationId, Integer senderAccountId, String content);
    void markAsRead(Integer conversationId);
    void updateConversationStatus(Integer conversationId, ConversationStatus status);
    TimeChangeRequest handleTimeChangeRequest(Integer requestId, boolean approved, Integer managerId);
}
