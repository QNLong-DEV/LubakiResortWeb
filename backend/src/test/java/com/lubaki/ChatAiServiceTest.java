package com.lubaki;

import com.lubaki.ai.dto.AiChatSuggestResponse;
import com.lubaki.ai.service.ChatAiService;
import com.lubaki.account.entity.Account;
import com.lubaki.booking.entity.Booking;
import com.lubaki.booking.entity.BookingDetail;
import com.lubaki.chat.entity.ChatMessage;
import com.lubaki.chat.entity.Conversation;
import com.lubaki.room.entity.Room;
import com.lubaki.account.enums.AccountRole;
import com.lubaki.account.enums.AccountStatus;
import com.lubaki.booking.enums.BookingStatus;
import com.lubaki.chat.enums.ChatMessageType;
import com.lubaki.chat.enums.ConversationStatus;
import com.lubaki.account.repository.AccountRepository;
import com.lubaki.booking.repository.BookingDetailRepository;
import com.lubaki.booking.repository.BookingRepository;
import com.lubaki.chat.repository.ChatMessageRepository;
import com.lubaki.chat.repository.ConversationRepository;
import com.lubaki.room.repository.RoomRepository;
import com.lubaki.amenity.repository.ServiceRepository;
import com.lubaki.voucher.repository.VoucherRepository;
import com.lubaki.common.security.CustomUserDetails;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;
import org.springframework.ai.chat.client.ChatClient;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.List;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.*;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.user;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest(properties = "recaptcha.enabled=false")
@AutoConfigureMockMvc
@Transactional
public class ChatAiServiceTest {

    @Autowired private MockMvc mockMvc;
    @Autowired private AccountRepository accountRepository;
    @Autowired private RoomRepository roomRepository;
    @Autowired private BookingRepository bookingRepository;
    @Autowired private BookingDetailRepository bookingDetailRepository;
    @Autowired private ServiceRepository serviceRepository;
    @Autowired private VoucherRepository voucherRepository;
    @Autowired private ConversationRepository conversationRepository;
    @Autowired private ChatMessageRepository chatMessageRepository;
    @Autowired private PasswordEncoder passwordEncoder;

    private Account customer;
    private Conversation conversation;

    @BeforeEach
    void setUp() {
        Account manager = createAccount("ai_manager", AccountRole.MANAGER, "0999000111", "aimanager@lubaki.test");
        customer = createAccount("ai_customer", AccountRole.CUSTOMER, "0988777666", "secret_pii@lubaki.test");

        Room room = roomRepository.findAll().stream().findFirst().orElseThrow();
        Booking booking = new Booking();
        booking.setAccount(customer);
        booking.setAmountOfRoom(1);
        booking.setAmountOfPeople(2);
        booking.setDiscountAmount(BigDecimal.ZERO);
        booking.setTotalOfBooking(new BigDecimal("2400000"));
        booking.setStatus(BookingStatus.CONFIRMED);
        booking.setNameOfCustomer("Nguyễn Văn Test");
        booking.setPhoneOfCustomer("0988777666");
        booking.setEmailOfCustomer("secret_pii@lubaki.test");
        booking.setCreatedAt(LocalDateTime.now());
        booking = bookingRepository.saveAndFlush(booking);

        BookingDetail detail = new BookingDetail();
        detail.setBooking(booking);
        detail.setRoom(room);
        detail.setPricePerNight(new BigDecimal("2400000"));
        detail.setNumberOfNight(1);
        detail.setCheckInDate(LocalDate.now().plusDays(2));
        detail.setCheckOutDate(LocalDate.now().plusDays(3));
        detail.setCheckInTime(LocalTime.of(14, 0));
        detail.setCheckOutTime(LocalTime.of(12, 0));
        bookingDetailRepository.saveAndFlush(detail);

        Conversation conv = new Conversation();
        conv.setCustomer(customer);
        conv.setManager(manager);
        conv.setBooking(null);
        conv.setStatus(ConversationStatus.WAITING_FOR_REPLY);
        conversation = conversationRepository.saveAndFlush(conv);

        for (int i = 1; i <= 12; i++) {
            ChatMessage msg = new ChatMessage();
            msg.setConversation(conversation);
            msg.setAccount(i % 2 == 1 ? customer : manager);
            msg.setMessageType(ChatMessageType.TEXT);
            msg.setContent(i == 12
                    ? "Resort có dịch vụ đưa đón sân bay Cam Ranh không, giá bao nhiêu?"
                    : "Tin nhắn thử nghiệm số " + i);
            msg.setIsRead(false);
            msg.setCreatedAt(LocalDateTime.now().minusMinutes(20 - i));
            chatMessageRepository.saveAndFlush(msg);
        }
    }

    private Account createAccount(String userName, AccountRole role, String phone, String email) {
        Account acc = new Account();
        acc.setUserName(userName);
        acc.setPassWord(passwordEncoder.encode("Test@12345"));
        acc.setRole(role);
        acc.setStatus(AccountStatus.ACTIVE);
        acc.setFirstName("Nguyễn");
        acc.setLastName("Test");
        acc.setPhone(phone);
        acc.setEmail(email);
        return accountRepository.saveAndFlush(acc);
    }

    @Test
    void suggestReplies_buildsGroundedPromptWithoutPiiAndTakesLast10Messages() {
        ChatClient mockChatClient = mock(ChatClient.class);
        ChatClient.ChatClientRequestSpec reqSpec = mock(ChatClient.ChatClientRequestSpec.class);
        ChatClient.CallResponseSpec callSpec = mock(ChatClient.CallResponseSpec.class);

        AiChatSuggestResponse expected = new AiChatSuggestResponse(
                "Khách hỏi dịch vụ đưa đón sân bay Cam Ranh và giá.",
                "Hỏi dịch vụ",
                "NORMAL",
                List.of(
                        new AiChatSuggestResponse.DraftOption("Ngắn gọn", "Dạ có, dịch vụ Đưa đón sân bay Cam Ranh giá 600.000đ/chiều ạ."),
                        new AiChatSuggestResponse.DraftOption("Chi tiết", "Dạ resort có xe 7 chỗ đưa đón 1 chiều sân bay Cam Ranh với giá 600.000đ ạ.")
                )
        );

        when(mockChatClient.prompt()).thenReturn(reqSpec);
        when(reqSpec.user(anyString())).thenReturn(reqSpec);
        when(reqSpec.call()).thenReturn(callSpec);
        when(callSpec.entity(AiChatSuggestResponse.class)).thenReturn(expected);

        @SuppressWarnings("unchecked")
        ObjectProvider<ChatClient> provider = mock(ObjectProvider.class);
        when(provider.getIfAvailable()).thenReturn(mockChatClient);

        ChatAiService service = new ChatAiService(
                provider,
                conversationRepository,
                chatMessageRepository,
                bookingRepository,
                serviceRepository,
                roomRepository,
                voucherRepository
        );

        AiChatSuggestResponse actual = service.suggestReplies(conversation.getId(), null);
        assertNotNull(actual);
        assertEquals(2, actual.drafts().size());

        ArgumentCaptor<String> promptCaptor = ArgumentCaptor.forClass(String.class);
        verify(reqSpec).user(promptCaptor.capture());
        String prompt = promptCaptor.getValue();

        assertFalse(prompt.contains("Tin nhắn thử nghiệm số 1\n"));
        assertFalse(prompt.contains("Tin nhắn thử nghiệm số 2\n"));
        assertTrue(prompt.contains("Tin nhắn thử nghiệm số 3"));
        assertTrue(prompt.contains("Đưa đón sân bay Cam Ranh"));
        assertTrue(prompt.contains("600.000đ"));
        assertTrue(prompt.contains("ĐƠN ĐẶT PHÒNG CỦA KHÁCH"));
        assertTrue(prompt.contains("CONFIRMED"));
        assertFalse(prompt.contains("secret_pii@lubaki.test"));
        assertFalse(prompt.contains("0988777666"));
    }

    @Test
    void suggestReplies_throws503WhenApiKeyNotConfigured() {
        @SuppressWarnings("unchecked")
        ObjectProvider<ChatClient> provider = mock(ObjectProvider.class);
        when(provider.getIfAvailable()).thenReturn(null);

        ChatAiService service = new ChatAiService(
                provider,
                conversationRepository,
                chatMessageRepository,
                bookingRepository,
                serviceRepository,
                roomRepository,
                voucherRepository
        );

        ResponseStatusException ex = assertThrows(ResponseStatusException.class,
                () -> service.suggestReplies(conversation.getId(), null));
        assertEquals(HttpStatus.SERVICE_UNAVAILABLE, ex.getStatusCode());
    }

    @Test
    void endpoint_requiresManagerRole() throws Exception {
        mockMvc.perform(post("/api/manager/messages/conversations/" + conversation.getId() + "/ai-suggest")
                        .with(user(new CustomUserDetails(customer)))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{}"))
                .andExpect(status().isForbidden());
    }
}
