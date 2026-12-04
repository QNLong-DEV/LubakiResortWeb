import ExcelJS from 'exceljs';
import type {
  AiReportInsightResponse,
  RoomRatingStatDTO,
  RoomTypeStatDTO,
  StaticsDTO,
  VoucherStatDTO,
} from '../types';

export interface ReportExcelParams {
  periodLabel: string;
  exportDateLabel?: string;
  data: StaticsDTO | null;
  roomTypeStats: RoomTypeStatDTO[];
  ratingStats: RoomRatingStatDTO[];
  voucherStats: VoucherStatDTO[];
  aiInsight?: AiReportInsightResponse | null;
}

const BRAND_GREEN = 'FF16382D';
const BRAND_GOLD = 'FFC5A46D';
const SOFT_SAGE = 'FFE1EAE2';
const HEADER_SAGE = 'FFEAF0EC';
const IVORY = 'FFF7F5EF';
const ZEBRA_BG = 'FFFAF9F5';
const WHITE = 'FFFFFFFF';
const BORDER_COLOR = 'FFD4DAD3';
const TEXT_DARK = 'FF1F2937';
const TEXT_MUTED = 'FF6B7280';

const CURRENCY_FMT = '#,##0 "₫"';
const INT_FMT = '#,##0';
const PCT_FMT = '0.0%';
const RATING_FMT = '0.0';

const thinBorder = (color = BORDER_COLOR): Partial<ExcelJS.Borders> => ({
  top: { style: 'thin', color: { argb: color } },
  left: { style: 'thin', color: { argb: color } },
  bottom: { style: 'thin', color: { argb: color } },
  right: { style: 'thin', color: { argb: color } },
});

function addSheetBanner(
  sheet: ExcelJS.Worksheet,
  colCount: number,
  sheetTitle: string,
  periodLabel: string,
  exportDateLabel: string,
) {
  sheet.views = [{ showGridLines: true }];
  sheet.pageSetup = {
    paperSize: 9, // A4
    orientation: colCount >= 6 ? 'landscape' : 'portrait',
    fitToPage: true,
    fitToWidth: 1,
    fitToHeight: 0,
  };

  // Row 1: Brand Title
  const titleRow = sheet.addRow([`LUBAKI RESORT & SPA — ${sheetTitle}`]);
  titleRow.height = 34;
  sheet.mergeCells(1, 1, 1, colCount);
  for (let c = 1; c <= colCount; c++) {
    const cell = titleRow.getCell(c);
    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: BRAND_GREEN } };
    cell.font = { name: 'Calibri', size: 13, bold: true, color: { argb: WHITE } };
    cell.alignment = { vertical: 'middle', horizontal: 'left', indent: 1 };
    cell.border = {
      bottom: { style: 'medium', color: { argb: BRAND_GOLD } },
    };
  }

  // Row 2: Period & Timestamp Subtitle
  const subRow = sheet.addRow([`Kỳ báo cáo: ${periodLabel}   •   Ngày xuất: ${exportDateLabel}`]);
  subRow.height = 22;
  sheet.mergeCells(2, 1, 2, colCount);
  for (let c = 1; c <= colCount; c++) {
    const cell = subRow.getCell(c);
    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: IVORY } };
    cell.font = { name: 'Calibri', size: 10, italic: true, color: { argb: TEXT_MUTED } };
    cell.alignment = { vertical: 'middle', horizontal: 'left', indent: 1 };
    cell.border = {
      bottom: { style: 'thin', color: { argb: BORDER_COLOR } },
    };
  }

  // Row 3: Blank spacer
  const spacer = sheet.addRow([]);
  spacer.height = 10;
}

function addSectionHeading(sheet: ExcelJS.Worksheet, colCount: number, title: string) {
  const row = sheet.addRow([title]);
  row.height = 24;
  sheet.mergeCells(row.number, 1, row.number, colCount);
  const cell = row.getCell(1);
  cell.font = { name: 'Calibri', size: 11, bold: true, color: { argb: BRAND_GREEN } };
  cell.alignment = { vertical: 'middle', horizontal: 'left' };
  return row;
}

function styleTableHeader(row: ExcelJS.Row, alignments: Array<'left' | 'center' | 'right'>) {
  row.height = 26;
  row.eachCell((cell, colNumber) => {
    const align = alignments[colNumber - 1] ?? 'left';
    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: HEADER_SAGE } };
    cell.font = { name: 'Calibri', size: 10.5, bold: true, color: { argb: BRAND_GREEN } };
    cell.alignment = { vertical: 'middle', horizontal: align, wrapText: true };
    cell.border = {
      ...thinBorder(),
      bottom: { style: 'medium', color: { argb: BRAND_GREEN } },
    };
  });
}

function styleDataRow(
  row: ExcelJS.Row,
  rowIndex: number,
  alignments: Array<'left' | 'center' | 'right'>,
  formats: Array<string | undefined> = [],
) {
  row.height = 22;
  const bg = rowIndex % 2 === 1 ? ZEBRA_BG : WHITE;
  row.eachCell((cell, colNumber) => {
    const idx = colNumber - 1;
    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: bg } };
    cell.font = { name: 'Calibri', size: 10.5, color: { argb: TEXT_DARK } };
    cell.alignment = { vertical: 'middle', horizontal: alignments[idx] ?? 'left', wrapText: true };
    cell.border = thinBorder();
    if (formats[idx]) {
      cell.numFmt = formats[idx]!;
    }
  });
}

function styleTotalRow(
  row: ExcelJS.Row,
  alignments: Array<'left' | 'center' | 'right'>,
  formats: Array<string | undefined> = [],
) {
  row.height = 25;
  row.eachCell((cell, colNumber) => {
    const idx = colNumber - 1;
    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: SOFT_SAGE } };
    cell.font = { name: 'Calibri', size: 10.5, bold: true, color: { argb: BRAND_GREEN } };
    cell.alignment = { vertical: 'middle', horizontal: alignments[idx] ?? 'left', wrapText: true };
    cell.border = {
      top: { style: 'thin', color: { argb: BRAND_GREEN } },
      left: { style: 'thin', color: { argb: BORDER_COLOR } },
      right: { style: 'thin', color: { argb: BORDER_COLOR } },
      bottom: { style: 'double', color: { argb: BRAND_GREEN } },
    };
    if (formats[idx]) {
      cell.numFmt = formats[idx]!;
    }
  });
}

function addEmptyRow(sheet: ExcelJS.Worksheet, colCount: number, message: string) {
  const row = sheet.addRow([message]);
  row.height = 24;
  sheet.mergeCells(row.number, 1, row.number, colCount);
  for (let c = 1; c <= colCount; c++) {
    const cell = row.getCell(c);
    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: WHITE } };
    cell.font = { name: 'Calibri', size: 10, italic: true, color: { argb: TEXT_MUTED } };
    cell.alignment = { vertical: 'middle', horizontal: 'center' };
    cell.border = thinBorder();
  }
}

function setColumnWidths(sheet: ExcelJS.Worksheet, widths: number[]) {
  widths.forEach((w, idx) => {
    sheet.getColumn(idx + 1).width = w;
  });
}

function formatRatingLevel(avg: number): string {
  if (avg >= 4.5) return 'Xuất sắc';
  if (avg >= 4.0) return 'Tốt';
  if (avg >= 3.0) return 'Khá';
  if (avg > 0) return 'Cần cải thiện';
  return 'Chưa đánh giá';
}

/**
 * Tạo workbook Excel (.xlsx) được định dạng chuẩn Lubaki Resort bằng ExcelJS.
 */
export async function buildReportExcelBuffer({
  periodLabel,
  exportDateLabel = new Date().toLocaleDateString('vi-VN'),
  data,
  roomTypeStats,
  ratingStats,
  voucherStats,
  aiInsight,
}: ReportExcelParams): Promise<ArrayBuffer> {
  const wb = new ExcelJS.Workbook();
  wb.creator = 'Lubaki Resort & Spa';
  wb.created = new Date();

  const totalRev = Number(data?.totalDoanhThu ?? 0);
  const bookingRev = Number(data?.doanhThuBooking ?? 0);
  const serviceRev = Number(data?.doanhThuPhuThu ?? 0);
  const penaltyRev = Number(data?.doanhThuPhiPhat ?? 0);
  const shareOf = (val: number, total: number) => (total > 0 ? val / total : 0);

  // ==================== SHEET 1: DOANH THU ====================
  const revSheet = wb.addWorksheet('Doanh thu');
  addSheetBanner(revSheet, 4, 'BÁO CÁO TỔNG HỢP DOANH THU', periodLabel, exportDateLabel);
  addSectionHeading(revSheet, 4, '1. Cơ cấu doanh thu trong kỳ');

  const revHeader = revSheet.addRow(['STT', 'Hạng mục doanh thu', 'Số tiền (VNĐ)', 'Tỷ trọng']);
  styleTableHeader(revHeader, ['center', 'left', 'right', 'right']);

  const revItems: Array<[number, string, number, number]> = [
    [1, 'Doanh thu lưu trú (Tiền phòng)', bookingRev, shareOf(bookingRev, totalRev)],
    [2, 'Dịch vụ bổ sung & phụ thu', serviceRev, shareOf(serviceRev, totalRev)],
    [3, 'Phí phạt hủy / khách không đến', penaltyRev, shareOf(penaltyRev, totalRev)],
  ];
  revItems.forEach((item, idx) => {
    const r = revSheet.addRow(item);
    styleDataRow(r, idx, ['center', 'left', 'right', 'right'], [INT_FMT, undefined, CURRENCY_FMT, PCT_FMT]);
  });

  const revTotal = revSheet.addRow(['', 'TỔNG DOANH THU GHI NHẬN', totalRev, totalRev > 0 ? 1 : 0]);
  styleTotalRow(revTotal, ['center', 'left', 'right', 'right'], [undefined, undefined, CURRENCY_FMT, PCT_FMT]);

  if (aiInsight) {
    revSheet.addRow([]).height = 12;
    addSectionHeading(revSheet, 4, '2. Nhận xét & đề xuất từ AI');

    const aiHeader = revSheet.addRow(['Hạng mục', 'Nội dung phân tích chi tiết']);
    revSheet.mergeCells(aiHeader.number, 2, aiHeader.number, 4);
    aiHeader.height = 25;
    for (let c = 1; c <= 4; c++) {
      const cell = aiHeader.getCell(c);
      cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: HEADER_SAGE } };
      cell.font = { name: 'Calibri', size: 10.5, bold: true, color: { argb: BRAND_GREEN } };
      cell.alignment = { vertical: 'middle', horizontal: 'left' };
      cell.border = { ...thinBorder(), bottom: { style: 'medium', color: { argb: BRAND_GREEN } } };
    }

    const aiRows: Array<[string, string]> = [
      ['Nhận định tổng quan', aiInsight.summary || 'Không có'],
      [
        'Điểm bất thường',
        aiInsight.anomalies.length > 0 ? aiInsight.anomalies.map((a) => `• ${a}`).join('\n') : 'Không ghi nhận bất thường.',
      ],
      [
        'Đề xuất hành động',
        aiInsight.recommendations.length > 0 ? aiInsight.recommendations.map((r) => `• ${r}`).join('\n') : 'Chưa có đề xuất thêm.',
      ],
    ];
    aiRows.forEach(([label, content], idx) => {
      const r = revSheet.addRow([label, content]);
      revSheet.mergeCells(r.number, 2, r.number, 4);
      const lineCount = Math.max(content.split('\n').length, Math.ceil(content.length / 72));
      r.height = Math.max(24, lineCount * 16 + 8);
      const bg = idx % 2 === 1 ? ZEBRA_BG : WHITE;
      for (let c = 1; c <= 4; c++) {
        const cell = r.getCell(c);
        cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: bg } };
        cell.font = { name: 'Calibri', size: 10, bold: c === 1, color: { argb: c === 1 ? BRAND_GREEN : TEXT_DARK } };
        cell.alignment = { vertical: 'top', horizontal: 'left', wrapText: true };
        cell.border = thinBorder();
      }
    });
  }
  setColumnWidths(revSheet, [8, 38, 24, 16]);

  // ==================== SHEET 2: LOẠI PHÒNG ====================
  const roomSheet = wb.addWorksheet('Loại phòng');
  addSheetBanner(roomSheet, 5, 'THỐNG KÊ ĐẶT PHÒNG THEO LOẠI', periodLabel, exportDateLabel);
  addSectionHeading(roomSheet, 5, 'Tần suất đặt phòng & doanh thu theo nhóm phòng');

  const roomHeader = roomSheet.addRow(['STT', 'Nhóm loại phòng', 'Số lượt đặt', 'Doanh thu phòng (VNĐ)', 'Tỷ trọng DT']);
  styleTableHeader(roomHeader, ['center', 'left', 'right', 'right', 'right']);

  const totalRoomBookings = roomTypeStats.reduce((s, r) => s + Number(r.soLuongRoom || 0), 0);
  const totalRoomRevenue = roomTypeStats.reduce((s, r) => s + Number(r.doanhThuRoom || 0), 0);

  if (roomTypeStats.length === 0) {
    addEmptyRow(roomSheet, 5, 'Chưa có dữ liệu đặt phòng trong kỳ báo cáo này.');
  } else {
    roomTypeStats.forEach((item, idx) => {
      const rev = Number(item.doanhThuRoom || 0);
      const row = roomSheet.addRow([
        idx + 1,
        item.nhomPhong,
        Number(item.soLuongRoom || 0),
        rev,
        shareOf(rev, totalRoomRevenue),
      ]);
      styleDataRow(
        row,
        idx,
        ['center', 'left', 'right', 'right', 'right'],
        [INT_FMT, undefined, INT_FMT, CURRENCY_FMT, PCT_FMT],
      );
    });
    const roomTotal = roomSheet.addRow([
      '',
      'TỔNG CỘNG',
      totalRoomBookings,
      totalRoomRevenue,
      totalRoomRevenue > 0 ? 1 : 0,
    ]);
    styleTotalRow(
      roomTotal,
      ['center', 'left', 'right', 'right', 'right'],
      [undefined, undefined, INT_FMT, CURRENCY_FMT, PCT_FMT],
    );
  }
  const maxRoomNameLen = Math.max(26, ...roomTypeStats.map((r) => (r.nhomPhong || '').length + 6));
  setColumnWidths(roomSheet, [8, Math.min(44, maxRoomNameLen), 16, 25, 16]);

  // ==================== SHEET 3: ĐÁNH GIÁ ====================
  const ratingSheet = wb.addWorksheet('Đánh giá');
  addSheetBanner(ratingSheet, 5, 'MỨC ĐỘ HÀI LÒNG THEO LOẠI PHÒNG', periodLabel, exportDateLabel);
  addSectionHeading(ratingSheet, 5, 'Điểm đánh giá trung bình từ khách hàng');

  const ratingHeader = ratingSheet.addRow(['STT', 'Loại phòng', 'Điểm TB (/5)', 'Số lượt đánh giá', 'Xếp loại']);
  styleTableHeader(ratingHeader, ['center', 'left', 'right', 'right', 'center']);

  if (ratingStats.length === 0) {
    addEmptyRow(ratingSheet, 5, 'Chưa có đánh giá nào trong kỳ báo cáo này.');
  } else {
    let totalReviews = 0;
    let weightedSum = 0;
    ratingStats.forEach((item, idx) => {
      const avg = Number(item.avgRating || 0);
      const count = Number(item.reviewCount || 0);
      totalReviews += count;
      weightedSum += avg * count;
      const row = ratingSheet.addRow([idx + 1, item.typeName, avg, count, formatRatingLevel(avg)]);
      styleDataRow(
        row,
        idx,
        ['center', 'left', 'right', 'right', 'center'],
        [INT_FMT, undefined, RATING_FMT, INT_FMT, undefined],
      );
    });
    const overallAvg = totalReviews > 0 ? weightedSum / totalReviews : 0;
    const ratingTotal = ratingSheet.addRow([
      '',
      'TRUNG BÌNH CHUNG',
      overallAvg,
      totalReviews,
      formatRatingLevel(overallAvg),
    ]);
    styleTotalRow(
      ratingTotal,
      ['center', 'left', 'right', 'right', 'center'],
      [undefined, undefined, RATING_FMT, INT_FMT, undefined],
    );
  }
  const maxRatingNameLen = Math.max(26, ...ratingStats.map((r) => (r.typeName || '').length + 6));
  setColumnWidths(ratingSheet, [8, Math.min(44, maxRatingNameLen), 16, 20, 18]);

  // ==================== SHEET 4: VOUCHER ====================
  const voucherSheet = wb.addWorksheet('Voucher');
  addSheetBanner(voucherSheet, 8, 'HIỆU QUẢ CHƯƠNG TRÌNH KHUYẾN MÃI (VOUCHER)', periodLabel, exportDateLabel);
  addSectionHeading(voucherSheet, 8, 'Chi tiết lượt sử dụng, doanh thu và chi phí giảm giá');

  const voucherHeader = voucherSheet.addRow([
    'STT',
    'Mã voucher',
    'Mức giảm',
    'Lượt dùng',
    'Giới hạn lượt',
    'Doanh thu (VNĐ)',
    'Đã giảm (VNĐ)',
    'Tỷ lệ giảm / DT',
  ]);
  styleTableHeader(voucherHeader, ['center', 'left', 'right', 'right', 'center', 'right', 'right', 'right']);

  if (voucherStats.length === 0) {
    addEmptyRow(voucherSheet, 8, 'Chưa có dữ liệu sử dụng voucher trong kỳ này.');
  } else {
    let sumUsed = 0;
    let sumRev = 0;
    let sumDisc = 0;
    voucherStats.forEach((v, idx) => {
      const pct = Number(v.discountPercent || 0) / 100;
      const used = Number(v.usedCount || 0);
      const rev = Number(v.totalRevenue || 0);
      const disc = Number(v.totalDiscount || 0);
      sumUsed += used;
      sumRev += rev;
      sumDisc += disc;
      const row = voucherSheet.addRow([
        idx + 1,
        v.voucherCode,
        pct,
        used,
        v.usageLimit != null ? Number(v.usageLimit) : 'Không giới hạn',
        rev,
        disc,
        shareOf(disc, rev),
      ]);
      styleDataRow(
        row,
        idx,
        ['center', 'left', 'right', 'right', 'center', 'right', 'right', 'right'],
        [
          INT_FMT,
          undefined,
          PCT_FMT,
          INT_FMT,
          v.usageLimit != null ? INT_FMT : undefined,
          CURRENCY_FMT,
          CURRENCY_FMT,
          PCT_FMT,
        ],
      );
    });
    const voucherTotal = voucherSheet.addRow([
      '',
      'TỔNG CỘNG',
      '',
      sumUsed,
      '',
      sumRev,
      sumDisc,
      shareOf(sumDisc, sumRev),
    ]);
    styleTotalRow(
      voucherTotal,
      ['center', 'left', 'right', 'right', 'center', 'right', 'right', 'right'],
      [undefined, undefined, undefined, INT_FMT, undefined, CURRENCY_FMT, CURRENCY_FMT, PCT_FMT],
    );
  }
  const maxVoucherCodeLen = Math.max(20, ...voucherStats.map((v) => (v.voucherCode || '').length + 6));
  setColumnWidths(voucherSheet, [8, Math.min(30, maxVoucherCodeLen), 13, 14, 18, 22, 22, 16]);

  return wb.xlsx.writeBuffer();
}
