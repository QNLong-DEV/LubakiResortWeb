package com.lubaki.chat.controller;

import com.lubaki.ai.dto.AiChatSuggestResponse;
import com.lubaki.ai.service.ChatAiService;
import com.lubaki.chat.enums.ConversationStatus;
import com.lubaki.chat.dto.ChatMessageDTO;
import com.lubaki.chat.dto.ConversationDTO;
import com.lubaki.chat.entity.ChatMessage;
import com.lubaki.booking.entity.TimeChangeRequest;
import com.lubaki.common.security.CustomUserDetails;
import com.lubaki.chat.service.ChatMessageService;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/manager/messages")
@CrossOrigin(origins = "http://localhost:5173")
@RequiredArgsConstructor
@Tag(name = "16. Manager - Chat & Time Change", description = "Quản lý hội thoại CSKH, duyệt yêu cầu đổi giờ và gợi ý trả lời AI")
public class ChatMessageController {

    private final ChatMessageService chatMessageService;
    private final ChatAiService chatAiService;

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
            @RequestBody Map<String, Object> body,
            @AuthenticationPrincipal CustomUserDetails principal
    ) {
        String content = body.get("content") != null ? body.get("content").toString() : "";
        // Luôn ưu tiên ID từ người dùng đang đăng nhập (JWT) để tránh giả mạo senderId
        Integer senderId = principal != null
                ? principal.getAccountId()
                : (body.get("senderId") != null ? Integer.valueOf(body.get("senderId").toString()) : null);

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
        chatMessageService.markAsRead(conversationId);
        return ResponseEntity.ok(Map.of("status", "SUCCESS", "message", "Đã đánh dấu đã đọc"));
    }

    // 5. Cập nhật trạng thái cuộc hội thoại (WAITING_FOR_REPLY, PROCESSING hoặc COMPLETED)
    @PutMapping("/conversations/{id}/status")
    public ResponseEntity<?> updateStatus(
            @PathVariable("id") Integer conversationId,
            @RequestParam("status") ConversationStatus status
    ) {
        chatMessageService.updateConversationStatus(conversationId, status);
        return ResponseEntity.ok(Map.of("status", "SUCCESS", "message", "Cập nhật trạng thái thành công"));
    }

    // 6. Chấp nhận hoặc từ chối yêu cầu đổi giờ nhận/trả phòng khách gửi qua chat (UC35)
    @PutMapping("/time-change-requests/{requestId}")
    public ResponseEntity<?> handleTimeChange(
            @PathVariable("requestId") Integer requestId,
            @RequestBody Map<String, Object> body,
            @AuthenticationPrincipal CustomUserDetails principal
    ) {
        Object rawApproved = body.get("approved");
        if (!(rawApproved instanceof Boolean approved)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Vui lòng truyền trường approved (true hoặc false).");
        }
        Integer managerId = principal != null ? principal.getAccountId() : null;
        TimeChangeRequest updated = chatMessageService.handleTimeChangeRequest(requestId, approved, managerId);
        return ResponseEntity.ok(Map.of(
                "requestId", updated.getId(),
                "status", updated.getStatus().name(),
                "message", approved ? "Đã chấp nhận yêu cầu đổi giờ" : "Đã từ chối yêu cầu đổi giờ"
        ));
    }

    // 7. AI tóm tắt hội thoại & gợi ý câu trả lời nháp dựa trên dữ liệu thực từ DB
    @PostMapping("/conversations/{id}/ai-suggest")
    public AiChatSuggestResponse suggestReply(
            @PathVariable("id") Integer conversationId,
            @RequestBody(required = false) Map<String, Object> body
    ) {
        String extraInstruction = body != null && body.get("instruction") != null
                ? body.get("instruction").toString()
                : null;
        return chatAiService.suggestReplies(conversationId, extraInstruction);
    }
}
