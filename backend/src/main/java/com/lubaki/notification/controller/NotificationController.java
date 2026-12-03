package com.lubaki.notification.controller;

import com.lubaki.notification.dto.NotificationDtos.UnreadNotifications;
import com.lubaki.common.security.CustomUserDetails;
import com.lubaki.common.security.SecurityUtils;
import com.lubaki.notification.service.NotificationService;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import com.lubaki.notification.dto.NotificationDtos;

/**
 * Thông báo đơn đổi trạng thái (yêu cầu 8).
 *   GET /api/notifications/unread?accountId=   số đơn có thay đổi chưa xem + mã các đơn đó
 *   PUT /api/notifications/read?accountId=     đánh dấu đã xem hết (khi khách mở trang lịch sử đặt phòng)
 */
@RestController
@RequestMapping("/api/notifications")
@RequiredArgsConstructor
@Tag(name = "08. Notifications (Khách hàng)", description = "Thông báo trạng thái đơn chưa đọc và đánh dấu đã đọc")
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
