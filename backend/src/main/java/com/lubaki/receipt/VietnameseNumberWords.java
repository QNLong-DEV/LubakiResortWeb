package com.lubaki.receipt;

import java.util.ArrayList;
import java.util.List;

/**
 * Đọc số tiền bằng chữ tiếng Việt cho dòng "Số tiền viết bằng chữ" trên phiếu.
 * Ví dụ 10_152_000 -> "Mười triệu một trăm năm mươi hai nghìn đồng".
 */
public final class VietnameseNumberWords {

    private static final String[] DIGITS = {"không", "một", "hai", "ba", "bốn", "năm", "sáu", "bảy", "tám", "chín"};
    private static final String[] UNITS = {"", " nghìn", " triệu"};
    private static final long BILLION = 1_000_000_000L;

    private VietnameseNumberWords() {
    }

    /** Số âm đọc theo giá trị tuyệt đối (dấu thể hiện ở nhãn: "hoàn lại", "trả thêm") */
    public static String toWords(long amount) {
        long n = Math.abs(amount);
        if (n == 0) {
            return "Không đồng";
        }
        String text = read(n, false) + " đồng";
        return Character.toUpperCase(text.charAt(0)) + text.substring(1);
    }

    /** full = phần đứng sau một đơn vị lớn hơn, phải đọc đủ "không trăm", "lẻ" */
    private static String read(long n, boolean full) {
        if (n >= BILLION) {
            String high = read(n / BILLION, full) + " tỷ";
            long low = n % BILLION;
            return low == 0 ? high : high + " " + read(low, true);
        }
        List<Integer> groups = new ArrayList<>(); // nhóm 3 chữ số, từ phải sang trái
        for (long x = n; x > 0; x /= 1000) {
            groups.add((int) (x % 1000));
        }
        List<String> parts = new ArrayList<>();
        for (int i = groups.size() - 1; i >= 0; i--) {
            int g = groups.get(i);
            if (g == 0) {
                continue;
            }
            parts.add(readGroup(g, full || i < groups.size() - 1) + UNITS[i]);
        }
        return String.join(" ", parts);
    }

    private static String readGroup(int n, boolean full) {
        int hundreds = n / 100, tens = n % 100 / 10, ones = n % 10;
        List<String> out = new ArrayList<>();
        if (full || hundreds > 0) {
            out.add(DIGITS[hundreds] + " trăm");
        }
        if (tens > 1) {
            out.add(DIGITS[tens] + " mươi");
            if (ones == 1) out.add("mốt");
            else if (ones == 5) out.add("lăm");
            else if (ones > 0) out.add(DIGITS[ones]);
        } else if (tens == 1) {
            out.add("mười");
            if (ones == 5) out.add("lăm");
            else if (ones > 0) out.add(DIGITS[ones]);
        } else if (ones > 0) {
            if (full || hundreds > 0) out.add("lẻ");
            out.add(DIGITS[ones]);
        }
        return String.join(" ", out);
    }
}
