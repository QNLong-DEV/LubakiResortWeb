package com.lubaki;

import com.lubaki.entity.Account;
import com.lubaki.entity.Booking;
import com.lubaki.entity.BookingDetail;
import com.lubaki.entity.ChatMessage;
import com.lubaki.entity.Conversation;
import com.lubaki.entity.Room;
import com.lubaki.entity.TimeChangeRequest;
import com.lubaki.entity.Voucher;
import com.lubaki.enums.AccountRole;
import com.lubaki.enums.AccountStatus;
import com.lubaki.enums.BookingStatus;
import com.lubaki.enums.ChatMessageType;
import com.lubaki.enums.ConversationStatus;
import com.lubaki.enums.TimeChangeStatus;
import com.lubaki.enums.TimeChangeType;
import com.lubaki.enums.VoucherStatus;
import com.lubaki.repository.AccountRepository;
import com.lubaki.repository.ActivityLogRepository;
import com.lubaki.repository.BookingDetailRepository;
import com.lubaki.repository.BookingRepository;
import com.lubaki.repository.ChatMessageRepository;
import com.lubaki.repository.ConversationRepository;
import com.lubaki.repository.RoomRepository;
import com.lubaki.repository.TimeChangeRequestRepository;
import com.lubaki.repository.VoucherRepository;
import com.lubaki.security.CustomUserDetails;
import com.lubaki.service.RoomService;
import com.lubaki.service.manager.VoucherManagerService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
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

import static org.junit.jupiter.api.Assertions.*;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.user;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/**
 * Kiểm tra các sửa lỗi ưu tiên 2 (duyệt đổi giờ trong chat UC35, voucher UC46/UC47/UC49, trùng số phòng UC37).
 */
@SpringBootTest(properties = "recaptcha.enabled=false")
@AutoConfigureMockMvc
@Transactional
public class ManagerPriorityTwoTest {

    @Autowired private MockMvc mockMvc;
    @Autowired private AccountRepository accountRepository;
    @Autowired private ActivityLogRepository activityLogRepository;
    @Autowired private RoomRepository roomRepository;
    @Autowired private BookingRepository bookingRepository;
    @Autowired private BookingDetailRepository bookingDetailRepository;
    @Autowired private ConversationRepository conversationRepository;
    @Autowired private ChatMessageRepository chatMessageRepository;
    @Autowired private TimeChangeRequestRepository timeChangeRequestRepository;
    @Autowired private VoucherRepository voucherRepository;
    @Autowired private VoucherManagerService voucherManagerService;
    @Autowired private RoomService roomService;
    @Autowired private PasswordEncoder passwordEncoder;

    private Account manager;
    private Account customer;

    @BeforeEach
    void setUp() {
        manager = createAccount("p2_manager", AccountRole.MANAGER);
        customer = createAccount("p2_customer", AccountRole.CUSTOMER);
    }

    private Account createAccount(String userName, AccountRole role) {
        Account acc = new Account();
        acc.setUserName(userName);
        acc.setPassWord(passwordEncoder.encode("Test@12345"));
        acc.setRole(role);
        acc.setStatus(AccountStatus.ACTIVE);
        acc.setFirstName("Test");
        acc.setLastName(userName);
        acc.setEmail(userName + "@lubaki.test");
        return accountRepository.saveAndFlush(acc);
    }

    @Test
    void approveTimeChangeRequest_updatesBookingDetailTimeAndStatus() throws Exception {
        Room room = roomRepository.findAll().stream().findFirst().orElseThrow();

        Booking booking = new Booking();
        booking.setAccount(customer);
        booking.setAmountOfRoom(1);
        booking.setAmountOfPeople(2);
        booking.setDiscountAmount(BigDecimal.ZERO);
        booking.setTotalOfBooking(new BigDecimal("1000000"));
        booking.setStatus(BookingStatus.CONFIRMED);
        booking.setCreatedAt(LocalDateTime.now());
        booking = bookingRepository.saveAndFlush(booking);

        BookingDetail detail = new BookingDetail();
        detail.setBooking(booking);
        detail.setRoom(room);
        detail.setPricePerNight(new BigDecimal("1000000"));
        detail.setNumberOfNight(1);
        detail.setCheckInDate(LocalDate.now().plusDays(1));
        detail.setCheckOutDate(LocalDate.now().plusDays(2));
        detail.setCheckInTime(LocalTime.of(14, 0));
        detail.setCheckOutTime(LocalTime.of(12, 0));
        detail = bookingDetailRepository.saveAndFlush(detail);

        Conversation conv = new Conversation();
        conv.setCustomer(customer);
        conv.setManager(manager);
        conv.setBooking(booking);
        conv.setStatus(ConversationStatus.WAITING_FOR_REPLY);
        conv = conversationRepository.saveAndFlush(conv);

        ChatMessage msg = new ChatMessage();
        msg.setConversation(conv);
        msg.setAccount(customer);
        msg.setMessageType(ChatMessageType.TIME_CHANGE);
        msg.setContent("Xin nhận phòng sớm 11:00");
        msg.setIsRead(false);
        msg.setCreatedAt(LocalDateTime.now());
        msg = chatMessageRepository.saveAndFlush(msg);

        TimeChangeRequest req = new TimeChangeRequest();
        req.setMessage(msg);
        req.setBookingDetail(detail);
        req.setType(TimeChangeType.EARLY_CHECKIN);
        req.setRequestedTime(LocalTime.of(11, 0));
        req.setStatus(TimeChangeStatus.PENDING);
        req = timeChangeRequestRepository.saveAndFlush(req);

        CustomUserDetails principal = new CustomUserDetails(manager);
        mockMvc.perform(put("/api/manager/messages/time-change-requests/{id}", req.getId())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"approved\":true}")
                        .with(user(principal)))
                .andExpect(status().isOk());

        TimeChangeRequest savedReq = timeChangeRequestRepository.findById(req.getId()).orElseThrow();
        BookingDetail savedDetail = bookingDetailRepository.findById(detail.getId()).orElseThrow();
        assertEquals(TimeChangeStatus.APPROVED, savedReq.getStatus());
        assertEquals(LocalTime.of(11, 0), savedDetail.getCheckInTime());
    }

    @Test
    void voucherRules_duplicateCode_lockUsedEdit_andHardOrSoftDelete() {
        Voucher unused = new Voucher();
        unused.setVoucherCode("P2UNUSED");
        unused.setDiscountPercent(new BigDecimal("10"));
        unused.setMaxDiscountValue(new BigDecimal("200000"));
        unused.setMinValueOfBooking(new BigDecimal("500000"));
        unused.setStartAt(LocalDateTime.now().minusDays(1));
        unused.setEndAt(LocalDateTime.now().plusDays(10));
        unused.setUsageLimit(50);
        unused = voucherManagerService.save(unused);

        // UC46: trùng mã -> 409
        Voucher dup = new Voucher();
        dup.setVoucherCode("p2unused");
        dup.setDiscountPercent(new BigDecimal("15"));
        dup.setStartAt(LocalDateTime.now());
        dup.setEndAt(LocalDateTime.now().plusDays(5));
        ResponseStatusException dupEx = assertThrows(ResponseStatusException.class, () -> voucherManagerService.save(dup));
        assertEquals(HttpStatus.CONFLICT, dupEx.getStatusCode());

        // UC49: voucher chưa dùng -> xóa hẳn khỏi DB
        Integer unusedId = unused.getId();
        assertTrue(voucherManagerService.disable(unusedId));
        assertTrue(voucherRepository.findById(unusedId).isEmpty());

        // Voucher đã từng dùng -> chặn sửa endAt (UC47), chỉ cho đổi status, xóa -> DISABLED (UC49)
        Voucher used = new Voucher();
        used.setVoucherCode("P2USED");
        used.setDiscountPercent(new BigDecimal("20"));
        used.setMaxDiscountValue(new BigDecimal("300000"));
        used.setMinValueOfBooking(BigDecimal.ZERO);
        used.setStartAt(LocalDateTime.now().minusDays(2));
        used.setEndAt(LocalDateTime.now().plusDays(10));
        used.setUsageLimit(10);
        used.setUsageCount(1);
        used = voucherRepository.saveAndFlush(used);

        Voucher editAttempt = new Voucher();
        editAttempt.setEndAt(LocalDateTime.now().plusDays(30));
        Integer usedId = used.getId();
        ResponseStatusException editEx = assertThrows(ResponseStatusException.class,
                () -> voucherManagerService.update(usedId, editAttempt));
        assertEquals(HttpStatus.CONFLICT, editEx.getStatusCode());

        assertTrue(voucherManagerService.disable(usedId));
        Voucher reloadedUsed = voucherRepository.findById(usedId).orElseThrow();
        assertEquals(VoucherStatus.DISABLED, reloadedUsed.getStatus());
    }

    @Test
    void createRoom_duplicateRoomNumber_throwsConflict() {
        Room existing = roomRepository.findAll().stream().findFirst().orElseThrow();

        Room dupRoom = new Room();
        dupRoom.setRoomNumber(existing.getRoomNumber());
        dupRoom.setRoomName("Phòng trùng");
        dupRoom.setBasePrice(new BigDecimal("900000"));
        dupRoom.setFloor(existing.getFloor());
        dupRoom.setRoomType(existing.getRoomType());

        ResponseStatusException ex = assertThrows(ResponseStatusException.class,
                () -> roomService.createRoom(dupRoom));
        assertEquals(HttpStatus.CONFLICT, ex.getStatusCode());
    }

    @Test
    void roomGallery_addAndDeleteImage_succeeds() throws Exception {
        Room room = roomRepository.findAll().stream().findFirst().orElseThrow();
        CustomUserDetails principal = new CustomUserDetails(manager);

        String responseJson = mockMvc.perform(post("/api/manager/rooms/{id}/images", room.getId())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"imgUrl\":\"/uploads/rooms/test-gallery.png\"}")
                        .with(user(principal)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.imgUrl").value("/uploads/rooms/test-gallery.png"))
                .andReturn().getResponse().getContentAsString();

        int imageId = new com.fasterxml.jackson.databind.ObjectMapper().readTree(responseJson).get("id").asInt();

        mockMvc.perform(delete("/api/manager/rooms/{id}/images/{imageId}", room.getId(), imageId)
                        .with(user(principal)))
                .andExpect(status().isOk());
    }

    @Test
    void contentEndpoints_publicAndManagerZonesAndBanners_work() throws Exception {
        mockMvc.perform(get("/api/zones")).andExpect(status().isOk());
        mockMvc.perform(get("/api/banners")).andExpect(status().isOk());

        CustomUserDetails principal = new CustomUserDetails(manager);
        mockMvc.perform(get("/api/manager/content/zones").with(user(principal)))
                .andExpect(status().isOk());
        mockMvc.perform(get("/api/manager/content/banners").with(user(principal)))
                .andExpect(status().isOk());
    }

    @Test
    void approveTimeChangeRequest_sameDayOverlap_throwsConflict() throws Exception {
        Room room = roomRepository.findAll().stream().findFirst().orElseThrow();
        LocalDate turnoverDate = LocalDate.now().plusYears(1);

        // Đơn A trả phòng 12:00 cùng ngày
        Booking departingBooking = new Booking();
        departingBooking.setAccount(customer);
        departingBooking.setAmountOfRoom(1);
        departingBooking.setAmountOfPeople(2);
        departingBooking.setDiscountAmount(BigDecimal.ZERO);
        departingBooking.setTotalOfBooking(new BigDecimal("1000000"));
        departingBooking.setStatus(BookingStatus.CONFIRMED);
        departingBooking.setCreatedAt(LocalDateTime.now());
        departingBooking = bookingRepository.saveAndFlush(departingBooking);

        BookingDetail departingDetail = new BookingDetail();
        departingDetail.setBooking(departingBooking);
        departingDetail.setRoom(room);
        departingDetail.setPricePerNight(new BigDecimal("1000000"));
        departingDetail.setNumberOfNight(1);
        departingDetail.setCheckInDate(turnoverDate.minusDays(1));
        departingDetail.setCheckOutDate(turnoverDate);
        departingDetail.setCheckInTime(LocalTime.of(14, 0));
        departingDetail.setCheckOutTime(LocalTime.of(12, 0));
        bookingDetailRepository.saveAndFlush(departingDetail);

        // Đơn B xin nhận phòng sớm 11:00 cùng ngày -> trùng với 12:00 của Đơn A
        Booking arrivingBooking = new Booking();
        arrivingBooking.setAccount(customer);
        arrivingBooking.setAmountOfRoom(1);
        arrivingBooking.setAmountOfPeople(2);
        arrivingBooking.setDiscountAmount(BigDecimal.ZERO);
        arrivingBooking.setTotalOfBooking(new BigDecimal("1000000"));
        arrivingBooking.setStatus(BookingStatus.CONFIRMED);
        arrivingBooking.setCreatedAt(LocalDateTime.now());
        arrivingBooking = bookingRepository.saveAndFlush(arrivingBooking);

        BookingDetail arrivingDetail = new BookingDetail();
        arrivingDetail.setBooking(arrivingBooking);
        arrivingDetail.setRoom(room);
        arrivingDetail.setPricePerNight(new BigDecimal("1000000"));
        arrivingDetail.setNumberOfNight(1);
        arrivingDetail.setCheckInDate(turnoverDate);
        arrivingDetail.setCheckOutDate(turnoverDate.plusDays(1));
        arrivingDetail.setCheckInTime(LocalTime.of(14, 0));
        arrivingDetail.setCheckOutTime(LocalTime.of(12, 0));
        arrivingDetail = bookingDetailRepository.saveAndFlush(arrivingDetail);

        Conversation conv = new Conversation();
        conv.setCustomer(customer);
        conv.setManager(manager);
        conv.setBooking(arrivingBooking);
        conv.setStatus(ConversationStatus.WAITING_FOR_REPLY);
        conv = conversationRepository.saveAndFlush(conv);

        ChatMessage msg = new ChatMessage();
        msg.setConversation(conv);
        msg.setAccount(customer);
        msg.setMessageType(ChatMessageType.TIME_CHANGE);
        msg.setContent("Xin nhận phòng sớm 11:00");
        msg.setIsRead(false);
        msg.setCreatedAt(LocalDateTime.now());
        msg = chatMessageRepository.saveAndFlush(msg);

        TimeChangeRequest req = new TimeChangeRequest();
        req.setMessage(msg);
        req.setBookingDetail(arrivingDetail);
        req.setType(TimeChangeType.EARLY_CHECKIN);
        req.setRequestedTime(LocalTime.of(11, 0));
        req.setStatus(TimeChangeStatus.PENDING);
        req = timeChangeRequestRepository.saveAndFlush(req);

        CustomUserDetails principal = new CustomUserDetails(manager);
        mockMvc.perform(put("/api/manager/messages/time-change-requests/{id}", req.getId())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"approved\":true}")
                        .with(user(principal)))
                .andExpect(status().isConflict());

        assertEquals(TimeChangeStatus.PENDING, timeChangeRequestRepository.findById(req.getId()).orElseThrow().getStatus());
    }

    @Test
    void roomTypeStatics_includesRoomRevenueField() throws Exception {
        CustomUserDetails principal = new CustomUserDetails(manager);
        mockMvc.perform(get("/api/manager/statics/roomTypeByYear")
                        .param("date", LocalDate.now().toString())
                        .with(user(principal)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].nhomPhong").exists())
                .andExpect(jsonPath("$[0].doanhThuRoom").exists());
    }

    @Test
    void managerProfile_updateAndChangePassword_recordsActivityLogs() throws Exception {
        CustomUserDetails principal = new CustomUserDetails(manager);
        mockMvc.perform(put("/api/manager/profile/{id}", manager.getId())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"firstName\":\"Updated\",\"lastName\":\"Manager\",\"email\":\"" + manager.getEmail() + "\"}")
                        .with(user(principal)))
                .andExpect(status().isOk());

        mockMvc.perform(post("/api/manager/profile/{id}/change-password", manager.getId())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"oldPassword\":\"Test@12345\",\"newPassword\":\"NewPass@12345\"}")
                        .with(user(principal)))
                .andExpect(status().isOk());

        var logs = activityLogRepository.findAll();
        assertTrue(logs.stream().anyMatch(l -> "Cập nhật hồ sơ".equals(l.getAction()) && ("Tài khoản #" + manager.getId()).equals(l.getTarget())));
        assertTrue(logs.stream().anyMatch(l -> "Đổi mật khẩu".equals(l.getAction()) && ("Tài khoản #" + manager.getId()).equals(l.getTarget())));
    }
}
