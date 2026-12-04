package com.lubaki;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.lubaki.account.entity.Account;
import com.lubaki.account.enums.AccountRole;
import com.lubaki.account.enums.AccountStatus;
import com.lubaki.account.repository.AccountRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.transaction.annotation.Transactional;

import java.util.Map;

import static org.junit.jupiter.api.Assertions.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest(properties = "recaptcha.enabled=false")
@AutoConfigureMockMvc
@Transactional
public class SecurityJwtIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private AccountRepository accountRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private ObjectMapper objectMapper;

    private Account customer;
    private Account otherCustomer;
    private Account manager;

    @BeforeEach
    void setUp() {
        customer = saveAccount("jwt_customer_1", "Test@12345", AccountRole.CUSTOMER, AccountStatus.ACTIVE);
        otherCustomer = saveAccount("jwt_customer_2", "Test@12345", AccountRole.CUSTOMER, AccountStatus.ACTIVE);
        manager = saveAccount("jwt_manager_1", "Test@12345", AccountRole.MANAGER, AccountStatus.ACTIVE);
    }

    private Account saveAccount(String userName, String rawPassword, AccountRole role, AccountStatus status) {
        Account acc = new Account();
        acc.setUserName(userName);
        acc.setPassWord(passwordEncoder.encode(rawPassword));
        acc.setRole(role);
        acc.setStatus(status);
        acc.setFirstName("Test");
        acc.setLastName(userName);
        acc.setEmail(userName + "@lubaki.test");
        return accountRepository.saveAndFlush(acc);
    }

    private String loginAndGetToken(String userName, String rawPassword) throws Exception {
        String body = objectMapper.writeValueAsString(Map.of(
                "userName", userName,
                "passWord", rawPassword
        ));
        String res = mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(body))
                .andExpect(status().isOk())
                .andReturn().getResponse().getContentAsString();
        JsonNode json = objectMapper.readTree(res);
        assertEquals("Bearer", json.get("tokenType").asText());
        String token = json.get("accessToken").asText();
        assertNotNull(token);
        assertFalse(token.isBlank());
        return token;
    }

    @Test
    void guestCanBrowsePublicEndpoints_butBlockedFromProtectedEndpoints() throws Exception {
        mockMvc.perform(get("/api/rooms"))
                .andExpect(status().isOk());

        mockMvc.perform(get("/api/bookings").param("accountId", String.valueOf(customer.getId())))
                .andExpect(status().isUnauthorized());

        mockMvc.perform(get("/api/manager/rooms"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void loginWithWrongPassword_returns401() throws Exception {
        String body = objectMapper.writeValueAsString(Map.of(
                "userName", customer.getUserName(),
                "passWord", "Wrong@99999"
        ));
        mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(body))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void customerJwt_allowsOwnBookings_blocksOtherCustomerAndManagerRoutes() throws Exception {
        String token = loginAndGetToken(customer.getUserName(), "Test@12345");

        // Chính chủ CUSTOMER xem được đơn của mình
        mockMvc.perform(get("/api/bookings")
                        .param("accountId", String.valueOf(customer.getId()))
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk());

        // CUSTOMER cố xem đơn của CUSTOMER khác -> 403
        mockMvc.perform(get("/api/bookings")
                        .param("accountId", String.valueOf(otherCustomer.getId()))
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isForbidden());

        // CUSTOMER cố gọi API quản lý -> 403
        mockMvc.perform(get("/api/manager/rooms")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isForbidden());
    }

    @Test
    void managerJwt_allowsManagerRoutes_blocksCustomerBookingRoutes() throws Exception {
        String token = loginAndGetToken(manager.getUserName(), "Test@12345");

        mockMvc.perform(get("/api/manager/rooms")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk());

        mockMvc.perform(get("/api/bookings")
                        .param("accountId", String.valueOf(manager.getId()))
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isForbidden());
    }

    @Test
    void notificationApi_onlyOwnerCustomerCanReadAndMarkRead() throws Exception {
        String customerToken = loginAndGetToken(customer.getUserName(), "Test@12345");
        String managerToken = loginAndGetToken(manager.getUserName(), "Test@12345");

        // Khách mới chưa có thông báo nào
        mockMvc.perform(get("/api/notifications/unread")
                        .param("accountId", String.valueOf(customer.getId()))
                        .header("Authorization", "Bearer " + customerToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.count").value(0));
        mockMvc.perform(put("/api/notifications/read")
                        .param("accountId", String.valueOf(customer.getId()))
                        .header("Authorization", "Bearer " + customerToken))
                .andExpect(status().isNoContent());

        // Xem thông báo của khách khác -> 403; quản lý gọi API của khách -> 403; chưa đăng nhập -> 401
        mockMvc.perform(get("/api/notifications/unread")
                        .param("accountId", String.valueOf(otherCustomer.getId()))
                        .header("Authorization", "Bearer " + customerToken))
                .andExpect(status().isForbidden());
        mockMvc.perform(get("/api/notifications/unread")
                        .param("accountId", String.valueOf(manager.getId()))
                        .header("Authorization", "Bearer " + managerToken))
                .andExpect(status().isForbidden());
        mockMvc.perform(get("/api/notifications/unread").param("accountId", String.valueOf(customer.getId())))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void loginLockedAfter5WrongAttempts_returns429() throws Exception {
        Account victim = saveAccount("jwt_lock_victim", "Test@12345", AccountRole.CUSTOMER, AccountStatus.ACTIVE);
        String wrongBody = objectMapper.writeValueAsString(Map.of(
                "userName", victim.getUserName(),
                "passWord", "Wrong@99999"
        ));

        for (int i = 0; i < 4; i++) {
            mockMvc.perform(post("/api/auth/login")
                            .contentType(MediaType.APPLICATION_JSON)
                            .content(wrongBody))
                    .andExpect(status().isUnauthorized());
        }

        // Lần sai thứ 5 kích hoạt khóa 5 phút -> 429
        mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(wrongBody))
                .andExpect(status().isTooManyRequests());

        // Đúng mật khẩu khi đang bị khóa vẫn bị chặn -> 429
        String rightBody = objectMapper.writeValueAsString(Map.of(
                "userName", victim.getUserName(),
                "passWord", "Test@12345"
        ));
        mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(rightBody))
                .andExpect(status().isTooManyRequests());
    }

    @Test
    void logoutRevokesToken_subsequentRequestsReturn401() throws Exception {
        String token = loginAndGetToken(manager.getUserName(), "Test@12345");

        mockMvc.perform(get("/api/manager/rooms")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk());

        mockMvc.perform(post("/api/auth/logout")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk());

        mockMvc.perform(get("/api/manager/rooms")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void refreshCookieRestoresSessionAndLogoutRevokesIt() throws Exception {
        String body = objectMapper.writeValueAsString(Map.of(
                "userName", "jwt_customer_1",
                "passWord", "Test@12345"
        ));
        var loginRes = mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(body))
                .andExpect(status().isOk())
                .andReturn().getResponse();
        jakarta.servlet.http.Cookie refresh = loginRes.getCookie("lubaki_refresh");
        assertNotNull(refresh);
        assertTrue(refresh.isHttpOnly());
        assertEquals("/api/auth", refresh.getPath());

        // Refresh token không được dùng như access token
        mockMvc.perform(get("/api/auth/profile/" + customer.getId())
                        .header("Authorization", "Bearer " + refresh.getValue()))
                .andExpect(status().isUnauthorized());

        String refreshRes = mockMvc.perform(post("/api/auth/refresh").cookie(refresh))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.userName").value("jwt_customer_1"))
                .andReturn().getResponse().getContentAsString();
        String newAccess = objectMapper.readTree(refreshRes).get("accessToken").asText();
        mockMvc.perform(get("/api/auth/profile/" + customer.getId())
                        .header("Authorization", "Bearer " + newAccess))
                .andExpect(status().isOk());

        mockMvc.perform(post("/api/auth/logout").cookie(refresh))
                .andExpect(status().isOk());
        mockMvc.perform(post("/api/auth/refresh").cookie(refresh))
                .andExpect(status().isUnauthorized());
        mockMvc.perform(post("/api/auth/refresh"))
                .andExpect(status().isUnauthorized());
    }
}
