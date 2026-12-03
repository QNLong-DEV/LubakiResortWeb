package com.lubaki.booking.service;

import com.lubaki.booking.entity.BookingDetail;
import com.lubaki.booking.entity.BookingServiceEntity;
import com.lubaki.voucher.entity.Voucher;
import com.lubaki.booking.enums.BookingStatus;
import com.lubaki.booking.dto.BookingDTO;
import com.lubaki.booking.dto.CustomerOrderResponse;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.Map;

public interface BookingService {
    List<BookingDTO> getAll();
    default void updateStatus(Integer bookingId, BookingStatus status) {
        updateStatus(bookingId, status, null);
    }
    void updateStatus(Integer bookingId, BookingStatus status, String reason);
    // Mọi hóa đơn của đơn: BOOKING (có thuế) và EXTRA_FEE (phụ thu)
    List<CustomerOrderResponse.InvoiceLine> getInvoices(Integer bookingId);
    List<Map<String, Object>> getBookingServices(Integer bookingId);
    void settleAdjustmentInvoice(Integer bookingId, Integer invoiceId);
    List<Map<String, Object>> getTypeOfFees();
    List<Map<String, Object>> getExtraFeesByBookingId(Integer bookingId);
    default void addExtraFee(Integer bookingId, Integer typeOfFeeId, BigDecimal amount, String note) {
        addExtraFee(bookingId, typeOfFeeId, amount, note, null);
    }
    void addExtraFee(Integer bookingId, Integer typeOfFeeId, BigDecimal amount, String note, String evidenceImgUrl);
    void settleExtraFees(Integer bookingId);
    Integer createBooking(
        String nameOfCustomer,
        String phone,
        String email,
        Integer roomId,
        LocalDate checkInDate,
        LocalDate checkOutDate,
        Integer amountOfPeople,
        Integer accountID
    );
    List<Map<String, Object>> getRooms();

    List<BookingDTO> getBookingsByCreatedAtDESC();

}
