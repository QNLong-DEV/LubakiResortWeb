package com.lubaki;

import com.lubaki.account.enums.AccountRole;
import com.lubaki.room.enums.RoomStatus;
import com.lubaki.account.entity.Account;
import com.lubaki.room.entity.Room;
import com.lubaki.account.repository.AccountRepository;
import com.lubaki.room.repository.RoomRepository;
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

        Room room1 = rooms.stream().filter(r -> "101".equals(r.getRoomNumber())).findFirst().orElse(null);
        assertNotNull(room1);
        assertEquals("Standard Phòng đơn 101", room1.getRoomName());
        assertEquals(RoomStatus.ACTIVE, room1.getStatus());
        assertNotNull(room1.getBasePrice());
        assertNotNull(room1.getFloor());
        assertNotNull(room1.getRoomType());

        // Kiểm tra Account customer1 và mật khẩu đã băm (dữ liệu LubakiResort_Database_Template_Data.xlsx)
        Optional<Account> customerOpt = accountRepository.findByUserName("customer1");
        assertTrue(customerOpt.isPresent());
        Account customer = customerOpt.get();
        assertEquals(AccountRole.CUSTOMER, customer.getRole());
        assertTrue(passwordEncoder.matches("123456", customer.getPassWord()),
                "Mật khẩu của customer1 phải khớp với 123456");
    }
}
