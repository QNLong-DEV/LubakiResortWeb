package com.lubaki;

import com.lubaki.ai.dto.AiReportInsightResponse;
import com.lubaki.ai.service.ReportAiService;
import com.lubaki.account.entity.Account;
import com.lubaki.account.enums.AccountRole;
import com.lubaki.account.enums.AccountStatus;
import com.lubaki.account.repository.AccountRepository;
import com.lubaki.review.repository.ReviewRepository;
import com.lubaki.voucher.repository.VoucherRepository;
import com.lubaki.common.security.CustomUserDetails;
import com.lubaki.statistics.service.StaticsManagerService;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;
import org.springframework.ai.chat.client.ChatClient;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDate;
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
public class ReportAiServiceTest {

    @Autowired private MockMvc mockMvc;
    @Autowired private StaticsManagerService staticsManagerService;
    @Autowired private VoucherRepository voucherRepository;
    @Autowired private ReviewRepository reviewRepository;
    @Autowired private AccountRepository accountRepository;
    @Autowired private PasswordEncoder passwordEncoder;

    @Test
    void analyzeReport_includesRealStatsReviewsAndVoucherStatus() {
        ChatClient mockChatClient = mock(ChatClient.class);
        ChatClient.ChatClientRequestSpec reqSpec = mock(ChatClient.ChatClientRequestSpec.class);
        ChatClient.CallResponseSpec callSpec = mock(ChatClient.CallResponseSpec.class);

        AiReportInsightResponse expected = new AiReportInsightResponse(
                "Doanh thu năm 2026 chủ yếu đến từ lưu trú.",
                List.of("Voucher FLASH30 đang ở trạng thái DISABLED."),
                List.of("Kiểm tra lại điều hòa tại phòng có đánh giá 3 sao.")
        );

        when(mockChatClient.prompt()).thenReturn(reqSpec);
        when(reqSpec.user(anyString())).thenReturn(reqSpec);
        when(reqSpec.call()).thenReturn(callSpec);
        when(callSpec.entity(AiReportInsightResponse.class)).thenReturn(expected);

        @SuppressWarnings("unchecked")
        ObjectProvider<ChatClient> provider = mock(ObjectProvider.class);
        when(provider.getIfAvailable()).thenReturn(mockChatClient);

        ReportAiService service = new ReportAiService(
                provider,
                staticsManagerService,
                voucherRepository,
                reviewRepository
        );

        LocalDate start = LocalDate.of(2026, 1, 1);
        LocalDate end = LocalDate.of(2026, 12, 31);
        AiReportInsightResponse actual = service.analyzeReport("YEAR", LocalDate.of(2026, 10, 15), start, end);

        assertNotNull(actual);
        assertEquals(1, actual.anomalies().size());
        assertEquals(1, actual.recommendations().size());

        ArgumentCaptor<String> captor = ArgumentCaptor.forClass(String.class);
        verify(reqSpec).user(captor.capture());
        String prompt = captor.getValue();

        assertTrue(prompt.contains("KỲ BÁO CÁO: YEAR"));
        assertTrue(prompt.contains("FLASH30"));
        assertTrue(prompt.contains("DISABLED"));
        assertTrue(prompt.contains("điều hòa"));
    }

    @Test
    void analyzeReport_throws503WhenChatClientUnavailable() {
        @SuppressWarnings("unchecked")
        ObjectProvider<ChatClient> provider = mock(ObjectProvider.class);
        when(provider.getIfAvailable()).thenReturn(null);

        ReportAiService service = new ReportAiService(
                provider,
                staticsManagerService,
                voucherRepository,
                reviewRepository
        );

        ResponseStatusException ex = assertThrows(ResponseStatusException.class,
                () -> service.analyzeReport("MONTH", LocalDate.of(2026, 10, 1),
                        LocalDate.of(2026, 10, 1), LocalDate.of(2026, 10, 31)));
        assertEquals(HttpStatus.SERVICE_UNAVAILABLE, ex.getStatusCode());
    }

    @Test
    void endpoint_requiresManagerRole() throws Exception {
        Account customer = new Account();
        customer.setUserName("report_ai_customer");
        customer.setPassWord(passwordEncoder.encode("Test@12345"));
        customer.setRole(AccountRole.CUSTOMER);
        customer.setStatus(AccountStatus.ACTIVE);
        customer.setEmail("report_ai_cust@lubaki.test");
        customer = accountRepository.saveAndFlush(customer);

        mockMvc.perform(post("/api/manager/statics/ai-insight")
                        .param("period", "YEAR")
                        .param("date", "2026-10-15")
                        .with(user(new CustomUserDetails(customer))))
                .andExpect(status().isForbidden());
    }
}
