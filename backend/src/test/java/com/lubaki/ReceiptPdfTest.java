package com.lubaki;

import com.lubaki.booking.entity.BookingDetail;
import com.lubaki.room.entity.Room;
import com.lubaki.receipt.ReceiptKind;
import com.lubaki.receipt.ReceiptPdfRenderer;
import com.lubaki.receipt.ReceiptView;
import com.lubaki.receipt.ReceiptView.PriceCell;
import com.lubaki.receipt.ReceiptView.RoomRow;
import com.lubaki.receipt.ReceiptView.Row;
import com.lubaki.receipt.ReceiptView.SumRow;
import com.lubaki.receipt.VietnameseNumberWords;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.text.PDFTextStripper;
import org.junit.jupiter.api.Test;
import org.thymeleaf.spring6.SpringTemplateEngine;
import org.thymeleaf.templatemode.TemplateMode;
import org.thymeleaf.templateresolver.ClassLoaderTemplateResolver;

import java.lang.reflect.Method;
import java.math.BigDecimal;
import java.nio.file.Files;
import java.nio.file.Path;
import java.time.LocalDate;
import java.util.Arrays;
import java.util.List;

import static org.junit.jupiter.api.Assertions.*;

/** Phiếu PDF gửi kèm email (Đợt 2): đọc số bằng chữ, tách giá từng đêm, và tạo PDF thật có chữ tiếng Việt */
class ReceiptPdfTest {

    @Test
    void readsVietnameseMoneyWords() {
        assertEquals("Mười triệu một trăm năm mươi hai nghìn đồng", VietnameseNumberWords.toWords(10_152_000));
        assertEquals("Năm triệu một trăm tám mươi tư nghìn đồng".replace("tư", "bốn"), VietnameseNumberWords.toWords(5_184_000));
        assertEquals("Một triệu không trăm lẻ năm nghìn đồng", VietnameseNumberWords.toWords(1_005_000));
        assertEquals("Hai mươi mốt nghìn đồng", VietnameseNumberWords.toWords(21_000));
        assertEquals("Mười lăm nghìn đồng", VietnameseNumberWords.toWords(15_000));
        assertEquals("Một tỷ không trăm lẻ năm triệu đồng", VietnameseNumberWords.toWords(1_005_000_000));
        assertEquals("Không đồng", VietnameseNumberWords.toWords(0));
        assertEquals("Năm trăm nghìn đồng", VietnameseNumberWords.toWords(-500_000), "số âm đọc theo giá trị tuyệt đối");
    }

    @Test
    void splitsRoomPriceIntoWeekdayAndWeekendNights() throws Exception {
        // 03/12/2026 thứ Năm (ngày thường), 04/12 thứ Sáu (cuối tuần 120%); giá gốc 1.500.000
        RoomRow row = roomRow(detail("2026-12-03", "2026-12-05", "1650000.00"), false);
        assertEquals("3.300.000", row.amount());
        assertEquals(2, row.nights());
        assertEquals(new PriceCell("1.500.000", "× 1 đêm"), row.priceCells().get(0));
        assertEquals(new PriceCell("1.800.000", "× 1 đêm"), row.priceCells().get(1));
        assertEquals(2, row.priceCells().size());
    }

    @Test
    void holidayColumnUsesHolidayRateEvenOnFriday() throws Exception {
        // 29/4 thứ Tư: thường; 30/4 và 1/5 (thứ Sáu): lễ 150% (ưu tiên giá lễ)
        RoomRow row = roomRow(detail("2026-04-29", "2026-05-02", "2000000.00"), true);
        assertEquals("6.000.000", row.amount());
        assertEquals(new PriceCell("1.500.000", "× 1 đêm"), row.priceCells().get(0));
        assertNull(row.priceCells().get(1), "không có đêm cuối tuần nào được tính giá cuối tuần");
        assertEquals(new PriceCell("2.250.000", "× 2 đêm"), row.priceCells().get(2));
    }

    @Test
    void oldFlatPricedBookingShowsAveragePriceInsteadOfOddSplit() throws Exception {
        // Đơn đặt trước khi có QTA-05: 2 đêm (thường + cuối tuần) đều tính 5.250.000 -> không tách ra số lẻ 4.772.727
        BookingDetail d = detail("2026-11-15", "2026-11-17", "5250000.00");
        d.getRoom().setBasePrice(new BigDecimal("5250000"));
        RoomRow row = roomRow(d, false);
        assertEquals("10.500.000", row.amount());
        assertEquals(new PriceCell("5.250.000", "× 2 đêm"), row.priceCells().get(0));
        assertNull(row.priceCells().get(1));
        assertTrue(row.note().contains("giá trung bình"));
    }

    @Test
    void usesCurrentRoomBasePriceWhenItStillMatches() throws Exception {
        BookingDetail d = detail("2026-12-03", "2026-12-05", "1650000.00");
        d.getRoom().setBasePrice(new BigDecimal("1500000"));
        RoomRow row = roomRow(d, false);
        assertEquals(new PriceCell("1.800.000", "× 1 đêm"), row.priceCells().get(1));
    }

    @Test
    void rendersPdfWithVietnameseText() throws Exception {
        ReceiptView view = sampleView();
        byte[] pdf = renderer().renderPdf(view);

        assertTrue(pdf.length > 1000);
        assertEquals("%PDF", new String(Arrays.copyOf(pdf, 4)));
        Path out = Path.of("target", "receipt-sample.pdf");
        Files.write(out, pdf); // để mở xem tay khi cần

        try (PDDocument doc = PDDocument.load(pdf)) {
            // PDF xuống dòng giữa chữ dài: gộp mọi khoảng trắng lại trước khi so
            String text = new PDFTextStripper().getText(doc).replaceAll("\\s+", " ");
            assertEquals(1, doc.getNumberOfPages(), "phiếu mẫu vừa một trang A4");
            assertTrue(text.contains("PHIẾU THANH TOÁN"), text);
            assertTrue(text.contains("Phòng 101 · Deluxe Hướng Biển"));
            assertTrue(text.contains("1.800.000"));
            assertTrue(text.contains("Đơn giá cuối tuần (120%)"));
            assertTrue(text.contains("10.152.000"));
            assertTrue(text.contains("Mười triệu một trăm năm mươi hai nghìn đồng"));
            assertTrue(text.contains("ĐÃ THANH TOÁN"));
        }
    }

    // ------------------------------------------------------------------ dữ liệu mẫu

    private static ReceiptPdfRenderer renderer() {
        ClassLoaderTemplateResolver resolver = new ClassLoaderTemplateResolver();
        resolver.setPrefix("templates/");
        resolver.setSuffix(".html");
        resolver.setTemplateMode(TemplateMode.HTML);
        resolver.setCharacterEncoding("UTF-8");
        SpringTemplateEngine engine = new SpringTemplateEngine(); // giống Spring Boot: biểu thức SpEL
        engine.setTemplateResolver(resolver);
        return new ReceiptPdfRenderer(engine);
    }

    private static BookingDetail detail(String in, String out, String pricePerNight) {
        Room room = new Room();
        room.setRoomNumber("101");
        room.setRoomName("Phòng 101 · Deluxe Hướng Biển");
        BookingDetail d = new BookingDetail();
        d.setRoom(room);
        d.setCheckInDate(LocalDate.parse(in));
        d.setCheckOutDate(LocalDate.parse(out));
        d.setPricePerNight(new BigDecimal(pricePerNight));
        return d;
    }

    // roomRow là hàm static nội bộ của ReceiptBuilder (package com.lubaki.receipt)
    private static RoomRow roomRow(BookingDetail d, boolean showHoliday) throws Exception {
        Method m = Class.forName("com.lubaki.receipt.ReceiptBuilder")
                .getDeclaredMethod("roomRow", BookingDetail.class, boolean.class, String.class);
        m.setAccessible(true);
        return (RoomRow) m.invoke(null, d, showHoliday, "8%");
    }

    private static ReceiptView sampleView() {
        List<RoomRow> rooms = List.of(
                new RoomRow("Phòng 101 · Deluxe Hướng Biển", "2 đêm (03/12/2026 – 05/12/2026): 1 ngày thường, 1 cuối tuần", 2,
                        List.of(new PriceCell("1.500.000", "× 1 đêm"), new PriceCell("1.800.000", "× 1 đêm")), "3.300.000", "8%"),
                new RoomRow("Phòng 203 · Suite Gia Đình", "2 đêm (03/12/2026 – 05/12/2026): 1 ngày thường, 1 cuối tuần", 2,
                        Arrays.asList(new PriceCell("2.500.000", "× 1 đêm"), new PriceCell("3.000.000", "× 1 đêm")), "5.500.000", "8%"));
        return new ReceiptView(ReceiptKind.PAYMENT, "00000024", "#24", "03/12/2026 – 05/12/2026", "09:42 28/11/2026",
                "CÔNG TY TNHH LUBAKI RESORT", "0109 999 999", "Bãi Dài, xã Gành Dầu, TP. Phú Quốc", "0297 555 0199",
                "Nguyễn Minh Anh", "0911222333", "minhanh@example.com", 4,
                List.of("Đơn giá ngày thường", "Đơn giá cuối tuần (120%)"), rooms,
                List.of(new Row("Buffet sáng", "", "lượt", "4", "250.000", "1.000.000", "8%"),
                        new Row("Xe đưa đón sân bay", "", "lượt", "1", "600.000", "600.000", "8%")),
                new Row("Giảm giá voucher WELCOME10", "10%, tối đa 1.000.000đ", "lần", "1", "−1.000.000", "−1.000.000", "8%"),
                List.of(),
                List.of(new SumRow("Cộng tiền chịu thuế 8%", "9.400.000", ""), new SumRow("Tiền thuế GTGT (8%)", "752.000", ""),
                        new SumRow("Tổng cộng tiền thanh toán", "10.152.000", "total")),
                "Số tiền viết bằng chữ:", VietnameseNumberWords.toWords(10_152_000) + ".",
                "ĐÃ THANH TOÁN", "qua VNPay", List.of("VNPay · mã GD 14710203 · 09:42 28/11/2026 · 10.152.000đ"));
    }
}
