package com.lubaki.controller.manager;

import com.lubaki.enums.BookingStatus;
import com.lubaki.dto.BookingCancellationResponse;
import com.lubaki.dto.BookingDTO;
import com.lubaki.dto.CustomerOrderResponse;
import com.lubaki.dto.NoShowRequest;
import com.lubaki.security.CustomUserDetails;
import com.lubaki.service.BookingCancellationService;
import com.lubaki.service.BookingService;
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

import java.io.IOException;
import java.io.InputStream;
import java.math.BigDecimal;
import java.nio.file.Files;
import java.nio.file.Path;
import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import java.util.UUID;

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
        Integer managerId = request.cancelledBy() != null
                ? request.cancelledBy()
                : (principal != null ? principal.getAccountId() : null);
        return cancellationService.recordNoShow(id, new NoShowRequest(managerId, request.note()));
    }

    @GetMapping("/{id}/cancellation")
    public ResponseEntity<BookingCancellationResponse> getCancellation(@PathVariable("id") Integer id) {
        return ResponseEntity.of(cancellationService.getByBooking(id));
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
        Integer typeOfFeeId = Integer.valueOf(body.get("typeOfFeeId").toString());
        BigDecimal amount = new BigDecimal(body.get("amount").toString());
        String note = body.getOrDefault("note", "").toString();
        Object rawImg = body.get("evidenceImgUrl");
        String evidenceImgUrl = rawImg != null ? rawImg.toString() : null;

        bookingService.addExtraFee(id, typeOfFeeId, amount, note, evidenceImgUrl);
        return ResponseEntity.status(HttpStatus.CREATED).body(Map.of("message", "Thêm chi phí phát sinh thành công"));
    }

    /** Tải ảnh minh chứng phụ phí (JPG, PNG, WEBP <= 2MB), trả về /uploads/evidence/... */
    @PostMapping(value = "/extra-fees/evidence", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<Map<String, String>> uploadEvidence(@RequestParam("file") MultipartFile file) {
        if (file == null || file.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Vui lòng chọn ảnh minh chứng.");
        }
        String ext = detectImageExtension(file);
        if (ext == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Ảnh minh chứng chỉ nhận JPG, PNG hoặc WEBP.");
        }
        Path dir = Path.of(uploadDir, "evidence").toAbsolutePath().normalize();
        String fileName = "fee-" + UUID.randomUUID() + "." + ext;
        try {
            Files.createDirectories(dir);
            try (InputStream in = file.getInputStream()) {
                Files.copy(in, dir.resolve(fileName));
            }
        } catch (IOException e) {
            throw new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR, "Không lưu được ảnh minh chứng.");
        }
        return ResponseEntity.status(HttpStatus.CREATED).body(Map.of("imgUrl", "/uploads/evidence/" + fileName));
    }

    private static String detectImageExtension(MultipartFile file) {
        String type = file.getContentType();
        if ("image/jpeg".equalsIgnoreCase(type)) return "jpg";
        if ("image/png".equalsIgnoreCase(type)) return "png";
        if ("image/webp".equalsIgnoreCase(type)) return "webp";
        return null;
    }

    @PostMapping
    public ResponseEntity<Map<String, Object>> createBooking(@RequestBody Map<String, Object> body) {
        String name = body.get("nameOfCustomer").toString();
        String phone = body.getOrDefault("phoneOfCustomer", "").toString();
        String email = body.getOrDefault("emailOfCustomer", "").toString();
        Integer roomId = Integer.valueOf(body.get("roomId").toString());
        LocalDate checkIn = LocalDate.parse(body.get("checkInDate").toString());
        LocalDate checkOut = LocalDate.parse(body.get("checkOutDate").toString());
        Integer people = body.containsKey("amountOfPeople") ? Integer.valueOf(body.get("amountOfPeople").toString()) : 2;
        Integer accountId = body.get("accountId") != null
                ? Integer.valueOf(body.get("accountId").toString())
                : null;

        Integer bookingId = bookingService.createBooking(
                name, phone, email, roomId, checkIn, checkOut, people, accountId);

        return ResponseEntity.status(HttpStatus.CREATED).body(Map.of("bookingID", bookingId, "message", "Tạo đặt phòng thành công"));
    }

    @GetMapping("/createdAt")
    List<BookingDTO> getByCreatedAtDesc(){
        return bookingService.getBookingsByCreatedAtDESC();
    }
}
