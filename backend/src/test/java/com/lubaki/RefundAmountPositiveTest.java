package com.lubaki;

import com.lubaki.receipt.ReceiptBuilder;
import com.lubaki.receipt.ReceiptKind;
import com.lubaki.receipt.ReceiptView;
import com.lubaki.receipt.ReceiptView.SumRow;
import jakarta.persistence.EntityManager;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;
import static org.junit.jupiter.api.Assumptions.assumeTrue;

/** Sửa đơn làm giảm tiền: phiếu và email ghi số tiền hoàn lại là số dương, chiều tiền thể hiện ở nhãn. */
@SpringBootTest
@Transactional
class RefundAmountPositiveTest {

    @Autowired ReceiptBuilder receiptBuilder;
    @Autowired EntityManager em;

    @Test
    void modificationRefundIsShownAsPositiveAmount() {
        @SuppressWarnings("unchecked")
        List<Integer> ids = em.createNativeQuery(
                        "SELECT bookingID FROM Invoices WHERE invoiceType = 'ADJUSTMENT' AND amount < 0 ORDER BY invoiceID DESC")
                .setMaxResults(1).getResultList().stream().map(o -> ((Number) o).intValue()).toList();
        assumeTrue(!ids.isEmpty(), "Database chưa có đơn sửa làm giảm tiền");

        ReceiptView receipt = receiptBuilder.build(ids.get(0), ReceiptKind.MODIFICATION).orElseThrow();
        SumRow refund = receipt.sums().get(receipt.sums().size() - 1);

        assertThat(refund.label()).isEqualTo("Số tiền hoàn lại cho khách");
        assertThat(refund.value()).doesNotContain("−", "-", "+").matches("[0-9.]+");
        assertThat(receipt.wordsLabel()).isEqualTo("Số tiền hoàn lại viết bằng chữ:");
        assertThat(receipt.words()).doesNotContainIgnoringCase("âm");
    }
}
