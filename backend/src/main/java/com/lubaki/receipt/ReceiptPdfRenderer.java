package com.lubaki.receipt;

import com.openhtmltopdf.pdfboxout.PdfRendererBuilder;
import org.springframework.core.io.ClassPathResource;
import org.springframework.stereotype.Component;
import org.thymeleaf.ITemplateEngine;
import org.thymeleaf.context.Context;

import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.UncheckedIOException;
import java.util.Locale;

/**
 * Đổi ReceiptView thành file PDF: Thymeleaf dựng HTML từ templates/receipt/receipt.html,
 * OpenHTMLtoPDF vẽ HTML đó ra PDF A4.
 * Font Be Vietnam Pro (giấy phép OFL, resources/fonts) được nhúng vào PDF; không nhúng thì chữ có dấu bị lỗi.
 */
@Component
public class ReceiptPdfRenderer {

    static final String TEMPLATE = "receipt/receipt";
    private static final String FONT_FAMILY = "Be Vietnam Pro";

    private final ITemplateEngine templateEngine;

    public ReceiptPdfRenderer(ITemplateEngine templateEngine) {
        this.templateEngine = templateEngine;
    }

    public String renderHtml(ReceiptView view) {
        Context context = new Context(Locale.forLanguageTag("vi-VN"));
        context.setVariable("r", view);
        return templateEngine.process(TEMPLATE, context);
    }

    public byte[] renderPdf(ReceiptView view) {
        String html = renderHtml(view);
        try (ByteArrayOutputStream out = new ByteArrayOutputStream()) {
            PdfRendererBuilder builder = new PdfRendererBuilder();
            builder.useFastMode();
            addFont(builder, "fonts/BeVietnamPro-Regular.ttf", 400);
            addFont(builder, "fonts/BeVietnamPro-SemiBold.ttf", 600);
            addFont(builder, "fonts/BeVietnamPro-Bold.ttf", 700);
            builder.withHtmlContent(html, null);
            builder.toStream(out);
            builder.run();
            return out.toByteArray();
        } catch (IOException ex) {
            throw new UncheckedIOException("Không tạo được phiếu PDF cho đơn " + view.bookingCode(), ex);
        }
    }

    private static void addFont(PdfRendererBuilder builder, String path, int weight) {
        builder.useFont(() -> {
            try {
                return new ClassPathResource(path).getInputStream();
            } catch (IOException ex) {
                throw new UncheckedIOException("Thiếu font " + path, ex);
            }
        }, FONT_FAMILY, weight, PdfRendererBuilder.FontStyle.NORMAL, true);
    }
}
