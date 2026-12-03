package com.lubaki.notification.service.impl;

import org.junit.jupiter.api.Test;

import static org.assertj.core.api.Assertions.assertThat;

/** Bản chữ thường gửi kèm email HTML (giảm khả năng bị Gmail xếp vào thư rác). */
class EmailPlainTextTest {

    @Test
    void htmlToPlainText_keepsTextLinksAndLineBreaks() {
        String html = """
                <html><head><style>p { color: red; }</style></head>
                <body>
                  <h1>Xác nhận thanh toán</h1>
                  <p>Xin chào&nbsp;Nguyễn Văn A,</p>
                  <table><tr><td>Tổng</td><td>1.200.000đ</td></tr></table>
                  <a href="http://localhost:5173/bookings/110" style="x">Xem đơn</a>
                </body></html>
                """;

        String text = EmailServiceImpl.htmlToPlainText(html);

        assertThat(text).doesNotContain("<", "color: red", "&nbsp;");
        assertThat(text).contains("Xác nhận thanh toán", "Xin chào Nguyễn Văn A,", "Tổng", "1.200.000đ");
        assertThat(text).contains("Xem đơn (http://localhost:5173/bookings/110)");
        assertThat(text.lines().filter(String::isBlank).count()).isLessThanOrEqualTo(3);
    }
}
