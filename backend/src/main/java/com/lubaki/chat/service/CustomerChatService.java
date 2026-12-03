package com.lubaki.chat.service;

import com.lubaki.chat.dto.ChatMessagePage;
import com.lubaki.chat.dto.CustomerChatMessageResponse;
import com.lubaki.chat.dto.CustomerConversationResponse;
import com.lubaki.chat.dto.SendChatMessageRequest;
import com.lubaki.chat.dto.TimeChangeRequestBody;

import java.util.List;

/** Nghiệp vụ chat phía khách hàng (UC23): mỗi đơn một hộp thoại + một hộp "Trao đổi chung". */
public interface CustomerChatService {

    /** Danh sách hộp thoại; hộp chưa có thì tự tạo (Trao đổi chung và các đơn còn hiệu lực) */
    List<CustomerConversationResponse> getConversations(Integer accountId);

    /** Lịch sử tin nhắn, mỗi trang 30 tin; beforeId = null là trang mới nhất */
    ChatMessagePage getMessages(Integer conversationId, Integer accountId, Integer beforeId);

    /** Gửi tin; cùng clientMessageId gửi lại thì trả tin cũ, không lưu trùng */
    CustomerChatMessageResponse sendMessage(Integer conversationId, SendChatMessageRequest request);

    /** Khách đã đọc các tin của nhân viên trong hộp thoại */
    CustomerConversationResponse markAsRead(Integer conversationId, Integer accountId);

    /** Gửi yêu cầu đổi giờ nhận / trả phòng trong hộp thoại của đơn */
    CustomerChatMessageResponse createTimeChangeRequest(Integer conversationId, TimeChangeRequestBody body);
}
