package com.lubaki.common.config;

import com.lubaki.chat.realtime.ChatSubscriptionInterceptor;
import lombok.RequiredArgsConstructor;
import org.springframework.context.annotation.Configuration;
import org.springframework.messaging.simp.config.ChannelRegistration;
import org.springframework.messaging.simp.config.MessageBrokerRegistry;
import org.springframework.scheduling.concurrent.ThreadPoolTaskScheduler;
import org.springframework.web.socket.config.annotation.EnableWebSocketMessageBroker;
import org.springframework.web.socket.config.annotation.StompEndpointRegistry;
import org.springframework.web.socket.config.annotation.WebSocketMessageBrokerConfigurer;

/**
 * WebSocket + STOMP cho chat thời gian thực (UC23, HN-08).
 *
 * - Trình duyệt kết nối tới ws://localhost:8080/ws/chat (một kết nối dùng chung cho mọi hộp thoại).
 * - Simple broker trong bộ nhớ quản lý các kênh /topic/...: backend gửi vào kênh, mọi trình duyệt
 *   đã SUBSCRIBE kênh đó nhận được ngay.
 * - Không nhận tin từ trình duyệt qua socket (không có @MessageMapping): gửi tin đi qua REST để kiểm tra
 *   dữ liệu và báo lỗi như bình thường; socket chỉ dùng để đẩy tin về.
 */
@Configuration
@EnableWebSocketMessageBroker
@RequiredArgsConstructor
public class WebSocketConfig implements WebSocketMessageBrokerConfigurer {

    private final ChatSubscriptionInterceptor chatSubscriptionInterceptor;

    @Override
    public void registerStompEndpoints(StompEndpointRegistry registry) {
        registry.addEndpoint("/ws/chat")
                .setAllowedOrigins("http://localhost:5173");
    }

    @Override
    public void configureMessageBroker(MessageBrokerRegistry registry) {
        // Heartbeat 10 giây hai chiều: phát hiện kết nối chết để trình duyệt tự kết nối lại
        ThreadPoolTaskScheduler heartbeatScheduler = new ThreadPoolTaskScheduler();
        heartbeatScheduler.setPoolSize(1);
        heartbeatScheduler.setThreadNamePrefix("ws-heartbeat-");
        heartbeatScheduler.initialize();

        registry.enableSimpleBroker("/topic")
                .setHeartbeatValue(new long[]{10000, 10000})
                .setTaskScheduler(heartbeatScheduler);
        registry.setApplicationDestinationPrefixes("/app");
    }

    @Override
    public void configureClientInboundChannel(ChannelRegistration registration) {
        // Kiểm tra mọi khung (frame) trình duyệt gửi lên: CONNECT, SUBSCRIBE, SEND
        registration.interceptors(chatSubscriptionInterceptor);
    }
}
