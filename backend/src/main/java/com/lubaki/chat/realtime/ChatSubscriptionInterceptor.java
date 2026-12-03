package com.lubaki.chat.realtime;

import com.lubaki.account.entity.Account;
import com.lubaki.account.enums.AccountRole;
import com.lubaki.account.enums.AccountStatus;
import com.lubaki.account.repository.AccountRepository;
import com.lubaki.chat.repository.ConversationRepository;
import com.lubaki.common.security.JwtService;
import io.jsonwebtoken.JwtException;
import lombok.RequiredArgsConstructor;
import org.springframework.messaging.Message;
import org.springframework.messaging.MessageChannel;
import org.springframework.messaging.MessagingException;
import org.springframework.messaging.simp.stomp.StompCommand;
import org.springframework.messaging.simp.stomp.StompHeaderAccessor;
import org.springframework.messaging.support.ChannelInterceptor;
import org.springframework.messaging.support.MessageHeaderAccessor;
import org.springframework.stereotype.Component;

import java.util.Map;

/**
 * Kiểm tra quyền trên kết nối WebSocket (BM-06: không xem được hộp thoại của người khác).
 *
 * CONNECT:   trình duyệt gửi header "accountId"; tài khoản phải tồn tại và đang hoạt động.
 * SUBSCRIBE: chỉ cho nghe kênh của chính mình (khách) hoặc mọi hộp thoại (quản lý).
 * SEND:      từ chối, vì gửi tin đi qua REST.
 *
 * Hạn chế: project chưa có JWT nên accountId do trình duyệt tự khai. Khi có đăng nhập bằng token,
 * thay accountId bằng tài khoản đọc từ token ở bước CONNECT.
 */
@Component
@RequiredArgsConstructor
public class ChatSubscriptionInterceptor implements ChannelInterceptor {

    private static final String ACCOUNT_ID = "accountId";
    private static final String ROLE = "role";
    private final JwtService jwtService;
    private final AccountRepository accountRepository;
    private final ConversationRepository conversationRepository;

    @Override
    public Message<?> preSend(Message<?> message, MessageChannel channel) {
        StompHeaderAccessor accessor = MessageHeaderAccessor.getAccessor(message, StompHeaderAccessor.class);
        if (accessor == null || accessor.getCommand() == null) {
            return message; // heartbeat và các khung không có lệnh
        }

        switch (accessor.getCommand()) {
            case CONNECT -> rememberAccount(accessor);
            case SUBSCRIBE -> checkSubscription(accessor);
            case SEND -> throw new MessagingException("Gửi tin qua REST API, không gửi qua WebSocket.");
            default -> { }
        }
        return message;
    }

    /** Lưu tài khoản vào phiên WebSocket để các lần SUBSCRIBE sau dùng lại */
    private void rememberAccount(StompHeaderAccessor accessor) {
        String authHeader = accessor.getFirstNativeHeader("Authorization");
        if (authHeader == null || !authHeader.startsWith("Bearer ")) {
            throw new MessagingException("Thiếu JWT token khi kết nối WebSocket.");
        }

        String token = authHeader.substring(7).trim();
        String username;
        try {
            username = jwtService.extractUsername(token);
        } catch (JwtException | IllegalArgumentException e) {
            throw new MessagingException("JWT token không hợp lệ hoặc đã hết hạn.");
        }

        Account account = accountRepository.findByUserName(username).orElse(null);
        if (account == null || account.getStatus() != AccountStatus.ACTIVE) {
            throw new MessagingException("Tài khoản không hợp lệ hoặc đang bị khóa.");
        }
        Map<String, Object> session = accessor.getSessionAttributes();
        if (session != null) {
            session.put(ACCOUNT_ID, account.getId());
            session.put(ROLE, account.getRole());
        }
    }

    private void checkSubscription(StompHeaderAccessor accessor) {
        Map<String, Object> session = accessor.getSessionAttributes();
        Integer accountId = session == null ? null : (Integer) session.get(ACCOUNT_ID);
        AccountRole role = session == null ? null : (AccountRole) session.get(ROLE);
        String destination = accessor.getDestination();
        if (accountId == null || destination == null) {
            throw new MessagingException("Chưa xác định tài khoản của kết nối.");
        }

        boolean allowed;
        if (ChatTopics.MANAGER_CONVERSATIONS.equals(destination)) {
            // Kênh tổng hợp hội thoại: chỉ nhân viên quản lý được nghe
            allowed = role == AccountRole.MANAGER;
        } else if (destination.startsWith(ChatTopics.CUSTOMER_PREFIX)) {
            // Kênh danh sách hộp thoại: đúng tài khoản khách đó
            allowed = accountId.equals(parseId(destination.substring(ChatTopics.CUSTOMER_PREFIX.length())));
        } else if (destination.startsWith(ChatTopics.CONVERSATION_PREFIX)) {
            // Kênh một hộp thoại: chủ hộp thoại hoặc nhân viên quản lý
            Integer conversationId = parseId(destination.substring(ChatTopics.CONVERSATION_PREFIX.length()));
            allowed = role == AccountRole.MANAGER || (conversationId != null
                    && conversationRepository.findCustomerIdById(conversationId).map(accountId::equals).orElse(false));
        } else {
            allowed = false;
        }

        if (!allowed) {
            throw new MessagingException("Không có quyền nhận tin của kênh " + destination);
        }
    }

    private static Integer parseId(String value) {
        try {
            return value == null ? null : Integer.valueOf(value.trim());
        } catch (NumberFormatException e) {
            return null;
        }
    }
}
