package com.lubaki.chat.controller;

import com.lubaki.chat.dto.ChatMessagePage;
import com.lubaki.chat.dto.CustomerChatMessageResponse;
import com.lubaki.chat.dto.CustomerConversationResponse;
import com.lubaki.chat.dto.SendChatMessageRequest;
import com.lubaki.chat.dto.TimeChangeRequestBody;
import com.lubaki.common.security.CustomUserDetails;
import com.lubaki.common.security.SecurityUtils;
import com.lubaki.chat.service.CustomerChatService;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * Chat phía khách hàng (UC23). Ghi dữ liệu bằng REST; tin mới được đẩy tới trình duyệt qua WebSocket /ws/chat.
 * Chưa có JWT nên accountId gửi kèm request; service luôn kiểm tra hộp thoại thuộc đúng tài khoản (BM-06).
 */
@RestController
@RequestMapping("/api/conversations")
@CrossOrigin(origins = "http://localhost:5173")
@RequiredArgsConstructor
@Tag(name = "09. Chat (Khách hàng)", description = "Hội thoại, gửi tin nhắn và yêu cầu đổi giờ nhận/trả phòng")
public class ConversationController {

    private final CustomerChatService customerChatService;

    @GetMapping
    public List<CustomerConversationResponse> getConversations(@RequestParam("accountId") Integer accountId,
                                                               @AuthenticationPrincipal CustomUserDetails principal) {
        SecurityUtils.requireSelf(principal, accountId);
        return customerChatService.getConversations(accountId);
    }

    @GetMapping("/{id}/messages")
    public ChatMessagePage getMessages(@PathVariable("id") Integer conversationId,
                                       @RequestParam("accountId") Integer accountId,
                                       @RequestParam(value = "beforeId", required = false) Integer beforeId,
                                       @AuthenticationPrincipal CustomUserDetails principal) {
        SecurityUtils.requireSelf(principal, accountId);
        return customerChatService.getMessages(conversationId, accountId, beforeId);
    }

    @PostMapping("/{id}/messages")
    @ResponseStatus(HttpStatus.CREATED)
    public CustomerChatMessageResponse sendMessage(@PathVariable("id") Integer conversationId,
                                                   @Valid @RequestBody SendChatMessageRequest request,
                                                   @AuthenticationPrincipal CustomUserDetails principal) {
        SecurityUtils.requireSelf(principal, request.accountId());
        return customerChatService.sendMessage(conversationId, request);
    }

    @PutMapping("/{id}/read")
    public CustomerConversationResponse markAsRead(@PathVariable("id") Integer conversationId,
                                                   @RequestParam("accountId") Integer accountId,
                                                   @AuthenticationPrincipal CustomUserDetails principal) {
        SecurityUtils.requireSelf(principal, accountId);
        return customerChatService.markAsRead(conversationId, accountId);
    }

    @PostMapping("/{id}/time-change-requests")
    @ResponseStatus(HttpStatus.CREATED)
    public CustomerChatMessageResponse createTimeChangeRequest(@PathVariable("id") Integer conversationId,
                                                               @Valid @RequestBody TimeChangeRequestBody body,
                                                               @AuthenticationPrincipal CustomUserDetails principal) {
        SecurityUtils.requireSelf(principal, body.accountId());
        return customerChatService.createTimeChangeRequest(conversationId, body);
    }
}
