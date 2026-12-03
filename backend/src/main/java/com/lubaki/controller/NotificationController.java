package com.lubaki.controller;

import com.lubaki.dto.NotificationDtos.UnreadNotifications;
import com.lubaki.security.CustomUserDetails;
import com.lubaki.security.SecurityUtils;
import com.lubaki.service.NotificationService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

/**
 * Thông báo đơn đổi trạng thái (yêu cầu 8).
 *   GET /api/notifications/unread?accountId=   số đơn có thay đổi chưa xem + mã các đơn đó
 *   PUT /api/notifications/read?accountId=     đánh dấu đã xem hết (khi khách mở trang lịch sử đặt phòng)
 */
@RestController
@RequestMapping("/api/notifications")
@RequiredArgsConstructor
public class NotificationController {

    private final NotificationService notificationService;

    @GetMapping("/unread")
    public UnreadNotifications getUnread(@RequestParam("accountId") Integer accountId,
                                         @AuthenticationPrincipal CustomUserDetails principal) {
        SecurityUtils.requireSelf(principal, accountId);
        return notificationService.getUnread(accountId);
    }

    @PutMapping("/read")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void markAllRead(@RequestParam("accountId") Integer accountId,
                            @AuthenticationPrincipal CustomUserDetails principal) {
        SecurityUtils.requireSelf(principal, accountId);
        notificationService.markAllRead(accountId);
    }
}
