package com.lubaki;

import com.lubaki.service.dto.ServiceDTO;
import com.lubaki.account.entity.Account;
import com.lubaki.activitylog.entity.ActivityLog;
import com.lubaki.booking.entity.Booking;
import com.lubaki.booking.entity.BookingServiceEntity;
import com.lubaki.service.entity.ServiceEntity;
import com.lubaki.service.entity.TypeOfService;
import com.lubaki.booking.enums.BookingStatus;
import com.lubaki.service.enums.ServiceStatus;
import com.lubaki.account.repository.AccountRepository;
import com.lubaki.activitylog.repository.ActivityLogRepository;
import com.lubaki.booking.repository.BookingRepository;
import com.lubaki.booking.repository.BookingServiceRepository;
import com.lubaki.service.repository.ServiceRepository;
import com.lubaki.service.service.ServiceManagerService;
import jakarta.persistence.EntityManager;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.HttpStatus;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.nio.file.Files;
import java.nio.file.Path;
import java.time.LocalDateTime;

import static org.junit.jupiter.api.Assertions.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.multipart;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/**
 * Kiểm tra thêm, cập nhật và xóa dịch vụ theo UC44 (tự rollback sau mỗi test, không làm bẩn DB).
 */
@SpringBootTest
@AutoConfigureMockMvc
@Transactional
public class ServiceManagerTest {

    @Autowired
    private ServiceManagerService serviceManagerService;

    @Autowired
    private ServiceRepository serviceRepository;

    @Autowired
    private ActivityLogRepository activityLogRepository;

    @Autowired
    private BookingRepository bookingRepository;

    @Autowired
    private BookingServiceRepository bookingServiceRepository;

    @Autowired
    private AccountRepository accountRepository;

    @Autowired
    private EntityManager entityManager;

    @Autowired
    private MockMvc mockMvc;

    private ServiceEntity createSampleService(String name) {
        TypeOfService type = new TypeOfService();
        type.setId(1);

        ServiceEntity created = new ServiceEntity();
        created.setServiceName(name);
        created.setServiceDescription("Mo ta ban dau");
        created.setServicePrice(new BigDecimal("100000"));
        created.setStatus(ServiceStatus.ACTIVE);
        created.setServiceType(type);
        return serviceManagerService.save(created);
    }

    private Booking attachBooking(ServiceEntity service, BookingStatus status) {
        Account account = accountRepository.findAll().stream().findFirst().orElseThrow();

        Booking booking = new Booking();
        booking.setAccount(account);
        booking.setAmountOfRoom(1);
        booking.setAmountOfPeople(2);
        booking.setDiscountAmount(BigDecimal.ZERO);
        booking.setTotalOfBooking(new BigDecimal("100000"));
        booking.setIsModified(false);
        booking.setStatus(status);
        booking.setCreatedAt(LocalDateTime.now());
        Booking savedBooking = bookingRepository.save(booking);

        BookingServiceEntity bs = new BookingServiceEntity();
        bs.setBooking(savedBooking);
        bs.setService(service);
        bs.setQuantity(1);
        bs.setUnitPrice(service.getServicePrice());
        bookingServiceRepository.save(bs);

        return savedBooking;
    }

    @Test
    void updateAndHardDeleteUnusedService() {
        ServiceEntity saved = createSampleService("Test Spa Service");
        assertNotNull(saved.getId());

        TypeOfService nextType = new TypeOfService();
        nextType.setId(5);

        ServiceEntity patch = new ServiceEntity();
        patch.setServiceName("Test Spa Updated");
        patch.setServiceDescription("Mo ta moi");
        patch.setImgUrl("/uploads/services/test-spa.png");
        patch.setServicePrice(new BigDecimal("250000"));
        patch.setStatus(ServiceStatus.OUT_OF_SERVICE);
        patch.setServiceType(nextType);

        ServiceEntity updated = serviceManagerService.update(saved.getId(), patch);
        assertNotNull(updated);

        entityManager.flush();
        entityManager.clear();

        ServiceDTO reloaded = serviceRepository.getByIdManager(saved.getId());
        assertNotNull(reloaded);
        assertEquals("Test Spa Updated", reloaded.getServiceName());
        assertEquals("Mo ta moi", reloaded.getServiceDescription());
        assertEquals("/uploads/services/test-spa.png", reloaded.getImgUrl());
        assertEquals(250000.0, reloaded.getServicePrice());
        assertEquals("OUT_OF_SERVICE", reloaded.getStatus());
        assertEquals(5, reloaded.getServiceTypeId());

        // Chưa từng nằm trong đơn nào -> xóa cứng khỏi DB
        boolean deleted = serviceManagerService.updateInActiveStatus(saved.getId());
        assertTrue(deleted);

        entityManager.flush();
        entityManager.clear();

        assertTrue(serviceRepository.findById(saved.getId()).isEmpty(), "Dịch vụ chưa có đơn phải bị xóa cứng");

        String expectedTarget = "Dịch vụ #" + saved.getId();
        ActivityLog deleteLog = activityLogRepository.findAll().stream()
                .filter(log -> expectedTarget.equals(log.getTarget()) && "Xóa dịch vụ".equals(log.getDescription()))
                .findFirst()
                .orElse(null);
        assertNotNull(deleteLog, "Phải ghi ActivityLog khi xóa cứng dịch vụ");
        assertEquals("Xóa vĩnh viễn dịch vụ", deleteLog.getAction());
        assertNull(deleteLog.getAfterData());
    }

    @Test
    void deleteService_rejectsWhenInUnfinishedBooking() {
        ServiceEntity saved = createSampleService("Test Unfinished Booking Service");
        attachBooking(saved, BookingStatus.CONFIRMED);

        entityManager.flush();
        entityManager.clear();

        ResponseStatusException ex = assertThrows(ResponseStatusException.class,
                () -> serviceManagerService.updateInActiveStatus(saved.getId()));
        assertEquals(HttpStatus.CONFLICT, ex.getStatusCode());
    }

    @Test
    void deleteService_softDeletesWhenOnlyInCompletedBooking() {
        ServiceEntity saved = createSampleService("Test Completed Booking Service");
        attachBooking(saved, BookingStatus.CHECKED_OUT);

        entityManager.flush();
        entityManager.clear();

        boolean inactivated = serviceManagerService.updateInActiveStatus(saved.getId());
        assertTrue(inactivated);

        entityManager.flush();
        entityManager.clear();

        ServiceDTO afterDelete = serviceRepository.getByIdManager(saved.getId());
        assertNotNull(afterDelete);
        assertEquals("INACTIVE", afterDelete.getStatus());

        String expectedTarget = "Dịch vụ #" + saved.getId();
        ActivityLog deleteLog = activityLogRepository.findAll().stream()
                .filter(log -> expectedTarget.equals(log.getTarget()) && "Xóa dịch vụ".equals(log.getDescription()))
                .findFirst()
                .orElse(null);
        assertNotNull(deleteLog, "Phải ghi ActivityLog khi xóa mềm dịch vụ");
        assertEquals("Dịch vụ không sẵn sàng", deleteLog.getAction());
        assertTrue(deleteLog.getAfterData().contains("status=INACTIVE"));
    }

    @Test
    @WithMockUser(roles = "MANAGER")
    void activityLogsEndpoint_includesTargetFieldInJson() throws Exception {
        ServiceEntity saved = createSampleService("Test ActivityLog Target");
        entityManager.flush();

        String json = mockMvc.perform(get("/api/manager/activityLogs"))
                .andReturn().getResponse().getContentAsString();
        assertTrue(json.contains("\"target\":\"Dịch vụ #" + saved.getId() + "\""),
                "JSON trả về từ /api/manager/activityLogs phải có trường target");
    }

    @Test
    @WithMockUser(roles = "MANAGER")
    void uploadServiceImage_returnsUrl_andRejectsUnsupportedType() throws Exception {
        MockMultipartFile validPng = new MockMultipartFile(
                "file", "spa.png", "image/png", new byte[]{1, 2, 3, 4}
        );
        String body = mockMvc.perform(multipart("/api/manager/services/upload-image").file(validPng))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.imgUrl").exists())
                .andReturn().getResponse().getContentAsString();

        String imgUrl = new com.fasterxml.jackson.databind.ObjectMapper().readTree(body).get("imgUrl").asText();
        assertTrue(imgUrl.startsWith("/uploads/services/service-"));
        // Dọn file test sau khi kiểm tra
        Files.deleteIfExists(Path.of("uploads", imgUrl.replaceFirst("^/uploads/", "")));

        MockMultipartFile invalidFile = new MockMultipartFile(
                "file", "bad.txt", "text/plain", "hello".getBytes()
        );
        mockMvc.perform(multipart("/api/manager/services/upload-image").file(invalidFile))
                .andExpect(status().isBadRequest());
    }
}
