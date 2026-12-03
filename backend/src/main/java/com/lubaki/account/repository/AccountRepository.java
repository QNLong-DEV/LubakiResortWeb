package com.lubaki.account.repository;

import com.lubaki.customer.dto.CustomerDTO;
import com.lubaki.account.entity.Account;
import com.lubaki.account.enums.AccountRole;
import com.lubaki.account.enums.AccountStatus;
import jakarta.transaction.Transactional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface AccountRepository extends JpaRepository<Account, Integer> {
    Optional<Account> findByUserName(String userName);

    // Tài khoản đầu tiên (theo ID) có vai trò và trạng thái cho trước, ví dụ quản lý đang hoạt động
    Optional<Account> findFirstByRoleAndStatusOrderByIdAsc(AccountRole role, AccountStatus status);
    Optional<Account> findByEmail(String email);
    boolean existsByUserName(String userName);
    boolean existsByEmail(String email);
    boolean existsByEmailIgnoreCaseAndIdNot(String email, Integer id);

    // 1. Lấy danh sách toàn bộ khách hàng kèm thống kê đặt phòng và chi tiêu
    @Query(value = """
        SELECT 
            a.accountID AS accountID,
            a.userName AS userName,
            a.firstName AS firstName,
            a.lastName AS lastName,
            TRIM(CONCAT(COALESCE(a.firstName, ''), ' ', COALESCE(a.lastName, ''))) AS customerName,
            a.phone AS phone,
            a.email AS email,
            a.dateBorn AS dateBorn,
            a.gender AS gender,
            a.status AS status,
            a.createdAt AS createdAt,
            (SELECT COUNT(*) FROM Bookings b WHERE b.accountID = a.accountID) AS totalBookings,
            (SELECT COALESCE(SUM(i.amount), 0) FROM Invoices i JOIN Bookings b ON i.bookingID = b.bookingID WHERE b.accountID = a.accountID AND i.status = 'PAID') AS totalSpent
        FROM Accounts a
        WHERE a.role = 'CUSTOMER'
        ORDER BY a.accountID DESC
        """, nativeQuery = true)
    List<CustomerDTO> getAllCustomers();

    // 2. Lấy thông tin chi tiết một khách hàng theo ID
    @Query(value = """
        SELECT 
            a.accountID AS accountID,
            a.userName AS userName,
            a.firstName AS firstName,
            a.lastName AS lastName,
            TRIM(CONCAT(COALESCE(a.firstName, ''), ' ', COALESCE(a.lastName, ''))) AS customerName,
            a.phone AS phone,
            a.email AS email,
            a.dateBorn AS dateBorn,
            a.gender AS gender,
            a.status AS status,
            a.createdAt AS createdAt,
            (SELECT COUNT(*) FROM Bookings b WHERE b.accountID = a.accountID) AS totalBookings,
            (SELECT COALESCE(SUM(i.amount), 0) FROM Invoices i JOIN Bookings b ON i.bookingID = b.bookingID WHERE b.accountID = a.accountID AND i.status = 'PAID') AS totalSpent
        FROM Accounts a
        WHERE a.accountID = :id
        """, nativeQuery = true)
    CustomerDTO findCustomerDetailById(@Param("id") Integer id);

    // 3. Khóa / Mở khóa tài khoản khách hàng
    @Modifying
    @Transactional
    @Query(value = "UPDATE Accounts SET status = :status WHERE accountID = :id", nativeQuery = true)
    int updateCustomerStatus(@Param("id") Integer id, @Param("status") String status);
}
