package com.lubaki;

import com.lubaki.entity.Account;
import com.lubaki.entity.Room;
import com.lubaki.repository.AccountRepository;
import com.lubaki.repository.RoomRepository;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;

@SpringBootTest
public class LubakiContextAndJpaTest {

    @Autowired
    private RoomRepository roomRepository;

    @Autowired
    private AccountRepository accountRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Test
    void contextLoadsAndEntitiesMapProperly() {
        // Kiểm tra danh sách phòng đọc từ database (đối chiếu Room mapping: basePrice, floor, roomType)
        List<Room> rooms = roomRepository.findAll();
        assertNotNull(rooms);
        assertFalse(rooms.isEmpty(), "Bảng Rooms phải có dữ liệu sau khi seeder chạy");

        Room room1 = rooms.stream().filter(r -> "S101".equals(r.getRoomNumber())).findFirst().orElse(null);
        assertNotNull(room1);
        assertEquals("Standard Garden Oasis S101", room1.getRoomName());
        assertNotNull(room1.getBasePrice());
        assertNotNull(room1.getFloor());
        assertNotNull(room1.getRoomType());

        // Kiểm tra Account customer01 và mật khẩu đã băm
        Optional<Account> customerOpt = accountRepository.findByUserName("customer01");
        assertTrue(customerOpt.isPresent());
        Account customer = customerOpt.get();
        assertEquals("CUSTOMER", customer.getRole());
        assertTrue(passwordEncoder.matches("Customer01@123", customer.getPassWord()),
                "Mật khẩu của customer01 phải khớp với Customer01@123");
    }
}
