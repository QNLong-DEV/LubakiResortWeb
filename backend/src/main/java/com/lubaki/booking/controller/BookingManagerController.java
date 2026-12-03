package com.lubaki.booking.controller;

import com.lubaki.booking.enums.BookingStatus;
import com.lubaki.booking.dto.BookingCancellationResponse;
import com.lubaki.booking.dto.BookingDTO;
import com.lubaki.booking.dto.CustomerOrderResponse;
import com.lubaki.booking.dto.NoShowRequest;
import com.lubaki.common.security.CustomUserDetails;
import com.lubaki.booking.service.BookingCancellationService;
import com.lubaki.booking.service.BookingService;
import com.lubaki.common.util.ImageUploadHelper;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/manager/bookings")
@CrossOrigin(origins = "http://localhost:5173")
@RequiredArgsConstructor
public class BookingManagerController {

    private final BookingService bookingService;
    private final BookingCancellationService cancellationService;

    @Value("${app.upload-dir:uploads}")
    private String uploadDir;

    @GetMapping
    public List<BookingDTO> getAll() {
        return bookingService.getAll();
    }

    @PostMapping("/{id}/no-show")
    public BookingCancellationResponse recordNoShow(
            @PathVariable("id") Integer id,
            @Valid @RequestBody NoShowRequest request,
            @AuthenticationPrincipal CustomUserDetails principal
    ) {
        // Ưu tiên lấy đúng ID của quản lý đang đăng nhập từ JWT
        Integer managerId = principal != null ? principal.getAccountId() : request.cancelledBy();
        return cancellationService.recordNoShow(id, new NoShowRequest(managerId, request.note()));
    }

    @GetMapping("/{id}/cancellation")
    public ResponseEntity<BookingCancellationResponse> getCancellation(@PathVariable("id") Integer id) {
        return ResponseEntity.of(cancellationService.getByBooking(id));
    }

    // Xác nhận đã hoàn tiền cho đơn đã hủy / từ chối có khoản hoàn
    @PutMapping("/{id}/cancellation/refunded")
    public BookingCancellationResponse markRefunded(@PathVariable("id") Integer id) {
        return cancellationService.markRefunded(id);
    }

    @GetMapping("/rooms")
    public List<Map<String, Object>> getRooms() {
        return bookingService.getRooms();
    }

    @PutMapping("/{id}/status")
    public ResponseEntity<Map<String, String>> updateStatus(
            @PathVariable("id") Integer id,
            @RequestParam("status") BookingStatus status,
            @RequestParam(value = "reason", required = false) String reason
    ) {
        bookingService.updateStatus(id, status, reason);
        return ResponseEntity.ok(Map.of("message", "Cập nhật trạng thái thành công"));
    }

    // Mọi hóa đơn của đơn (đặt phòng + phụ thu), dùng cho phần chi tiết đơn bên manager
    @GetMapping("/{id}/invoices")
    public List<CustomerOrderResponse.InvoiceLine> getInvoices(@PathVariable("id") Integer id) {
        return bookingService.getInvoices(id);
    }

    // Danh sách từng dịch vụ bổ sung trong đơn (UC31, UC36)
    @GetMapping("/{id}/services")
    public List<Map<String, Object>> getBookingServices(@PathVariable("id") Integer id) {
        return bookingService.getBookingServices(id);
    }

    // Xác nhận đã thu thêm hoặc đã hoàn tiền cho hóa đơn chênh lệch (ADJUSTMENT) tại quầy
    @PutMapping("/{id}/invoices/{invoiceId}/settle")
    public ResponseEntity<Map<String, String>> settleAdjustmentInvoice(
            @PathVariable("id") Integer id,
            @PathVariable("invoiceId") Integer invoiceId
    ) {
        bookingService.settleAdjustmentInvoice(id, invoiceId);
        return ResponseEntity.ok(Map.of("message", "Đã xác nhận xử lý hóa đơn chênh lệch"));
    }

    @GetMapping("/type-of-fees")
    public List<Map<String, Object>> getTypeOfFees() {
        return bookingService.getTypeOfFees();
    }

    @GetMapping("/{id}/extra-fees")
    public List<Map<String, Object>> getExtraFees(@PathVariable("id") Integer id) {
        return bookingService.getExtraFeesByBookingId(id);
    }

    @PostMapping("/{id}/extra-fees")
    public ResponseEntity<Map<String, String>> addExtraFee(
            @PathVariable("id") Integer id,
            @RequestBody Map<String, Object> body
    ) {
        if (body.get("typeOfFeeId") == null || body.get("amount") == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Vui lòng chọn loại phí và nhập số tiền.");
        }
        Integer typeOfFeeId;
        BigDecimal amount;
        try {
            typeOfFeeId = Integer.valueOf(body.get("typeOfFeeId").toString());
            amount = new BigDecimal(body.get("amount").toString());
        } catch (NumberFormatException ex) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Loại phí hoặc số tiền không hợp lệ.");
        }
        String note = body.get("note") != null ? body.get("note").toString() : "";
        Object rawImg = body.get("evidenceImgUrl");
        String evidenceImgUrl = rawImg != null ? rawImg.toString() : null;

        bookingService.addExtraFee(id, typeOfFeeId, amount, note, evidenceImgUrl);
        return ResponseEntity.status(HttpStatus.CREATED).body(Map.of("message", "Thêm chi phí phát sinh thành công"));
    }

    // Gom các phụ phí chưa lập hóa đơn ở trạng thái CHECKED_OUT thành 1 hóa đơn EXTRA_FEE đã thanh toán
    @PostMapping("/{id}/extra-fees/settle")
    public ResponseEntity<Map<String, String>> settleExtraFees(@PathVariable("id") Integer id) {
        bookingService.settleExtraFees(id);
        return ResponseEntity.ok(Map.of("message", "Đã xác nhận thu toàn bộ phụ phí phát sinh"));
    }

    /** Tải ảnh minh chứng phụ phí (JPG, PNG, WEBP <= 2MB), trả về /uploads/evidence/... */
    @PostMapping(value = "/extra-fees/evidence", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<Map<String, String>> uploadEvidence(@RequestParam("file") MultipartFile file) {
        String imgUrl = ImageUploadHelper.saveImage(uploadDir, "evidence", "fee", file);
        return ResponseEntity.status(HttpStatus.CREATED).body(Map.of("imgUrl", imgUrl));
    }

    @PostMapping
    public ResponseEntity<Map<String, Object>> createBooking(@RequestBody Map<String, Object> body) {
        Object rawName = body.get("nameOfCustomer");
        Object rawRoomId = body.get("roomId");
        Object rawCheckIn = body.get("checkInDate");
        Object rawCheckOut = body.get("checkOutDate");
        if (rawName == null || rawName.toString().isBlank() || rawRoomId == null || rawCheckIn == null || rawCheckOut == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Vui lòng nhập đầy đủ tên khách, phòng và ngày lưu trú.");
        }

        String name = rawName.toString().trim();
        String phone = body.get("phoneOfCustomer") != null ? body.get("phoneOfCustomer").toString() : "";
        String email = body.get("emailOfCustomer") != null ? body.get("emailOfCustomer").toString() : "";
        Integer roomId;
        LocalDate checkIn;
        LocalDate checkOut;
        Integer people;
        Integer accountId;
        try {
            roomId = Integer.valueOf(rawRoomId.toString());
            checkIn = LocalDate.parse(rawCheckIn.toString());
            checkOut = LocalDate.parse(rawCheckOut.toString());
            people = body.get("amountOfPeople") != null ? Integer.valueOf(body.get("amountOfPeople").toString()) : 2;
            accountId = body.get("accountId") != null ? Integer.valueOf(body.get("accountId").toString()) : null;
        } catch (RuntimeException ex) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Dữ liệu tạo đặt phòng không đúng định dạng.");
        }

        Integer bookingId = bookingService.createBooking(
                name, phone, email, roomId, checkIn, checkOut, people, accountId);

        return ResponseEntity.status(HttpStatus.CREATED).body(Map.of("bookingID", bookingId, "message", "Tạo đặt phòng thành công"));
    }

    @GetMapping("/createdAt")
    List<BookingDTO> getByCreatedAtDesc(){
        return bookingService.getBookingsByCreatedAtDESC();
    }
}
