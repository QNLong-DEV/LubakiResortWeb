package com.lubaki.controller;

import com.lubaki.dto.ChatMessageDTO;
import com.lubaki.dto.ConversationDTO;
import com.lubaki.entity.ChatMessage;
import com.lubaki.service.ChatMessageService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/manager/messages")
@CrossOrigin(origins = "http://localhost:5173")
@RequiredArgsConstructor
public class ChatMessageController {

    private final ChatMessageService chatMessageService;

    // 1. Lấy danh sách tất cả các cuộc trò chuyện (Cột 1)
    @GetMapping("/conversations")
    public List<ConversationDTO> getConversations() {
        return chatMessageService.getAllConversations();
    }

    // 2. Lấy toàn bộ tin nhắn của một cuộc trò chuyện (Cột 2)
    @GetMapping("/conversations/{id}")
    public List<ChatMessageDTO> getMessages(@PathVariable("id") Integer conversationId) {
        return chatMessageService.getMessagesByConversationId(conversationId);
    }

    // 3. Gửi tin nhắn phản hồi của Quản lý vào cuộc trò chuyện
    @PostMapping("/conversations/{id}")
    public ResponseEntity<?> sendMessage(
            @PathVariable("id") Integer conversationId,
            @RequestBody Map<String, Object> body
    ) {
        String content = body.getOrDefault("content", "").toString();
        // Mặc định tài khoản ID = 4 (Quản lý Phạm Thu Hà) nếu phía client không truyền
        Integer senderId = body.containsKey("senderId") && body.get("senderId") != null
                ? Integer.valueOf(body.get("senderId").toString())
                : 4;

        ChatMessage saved = chatMessageService.sendMessage(conversationId, senderId, content);
        return ResponseEntity.ok(Map.of(
                "messageID", saved.getId(),
                "status", "SUCCESS",
                "createdAt", saved.getCreatedAt() != null ? saved.getCreatedAt().toString() : ""
        ));
    }

    // 4. Đánh dấu tất cả tin nhắn trong hội thoại này là đã đọc
    @PutMapping("/conversations/{id}/read")
    public ResponseEntity<?> markAsRead(@PathVariable("id") Integer conversationId) {
        chatMessageService.markAsRead(conversationId, 4);
        return ResponseEntity.ok(Map.of("status", "SUCCESS", "message", "Đã đánh dấu đã đọc"));
    }

    // 5. Cập nhật trạng thái cuộc hội thoại (OPEN hoặc CLOSED)
    @PutMapping("/conversations/{id}/status")
    public ResponseEntity<?> updateStatus(
            @PathVariable("id") Integer conversationId,
            @RequestParam("status") String status
    ) {
        chatMessageService.updateConversationStatus(conversationId, status);
        return ResponseEntity.ok(Map.of("status", "SUCCESS", "message", "Cập nhật trạng thái thành công"));
    }
}
