/**
 * NS AI - KHO TỔ HỢP MÔN XÉT TUYỂN ĐẠI HỌC ĐẦY ĐỦ (BỘ GD&ĐT + GDPT 2018)
 * Bao phủ: Khối A (A00-A18), B (B00-B08), C (C00-C20), D (D01-D96, DD2),
 * Tổ hợp mới GDPT 2018 (Tin học, Công nghệ, GDKT&PL), Năng khiếu (H, V, M, N, R, S, T, K),
 * và Tùy chọn Tự chọn 3 môn bất kỳ + Searchable Selector Modal UI.
 */
(function (global) {
  'use strict';

  const CUSTOM_COMBO_STORAGE_KEY = 'ns_custom_combo_subjects';

  const ALL_SELECTABLE_SUBJECTS = [
    // 13 môn phổ thông GDPT 2018
    'Toán', 'Ngữ văn', 'Tiếng Anh', 'Vật lý', 'Hóa học', 'Sinh học',
    'Lịch sử', 'Địa lý', 'GDKT&PL', 'Tin học', 'Công nghệ công nghiệp',
    'Công nghệ nông nghiệp', 'Ngoại ngữ khác',
    // Môn năng khiếu
    'Vẽ mỹ thuật', 'Vẽ hình họa', 'Năng khiếu Âm nhạc', 'Năng khiếu Mầm non',
    'Năng khiếu Báo chí', 'Năng khiếu Sân khấu', 'Năng khiếu TDTT'
  ];

  const RAW_COMBINATIONS = [
    // ===== KHỐI A (A00 - A18) =====
    { code: 'A00', subjects: ['Toán', 'Vật lý', 'Hóa học'], group: 'A' },
    { code: 'A01', subjects: ['Toán', 'Vật lý', 'Tiếng Anh'], group: 'A' },
    { code: 'A02', subjects: ['Toán', 'Vật lý', 'Sinh học'], group: 'A' },
    { code: 'A03', subjects: ['Toán', 'Vật lý', 'Lịch sử'], group: 'A' },
    { code: 'A04', subjects: ['Toán', 'Vật lý', 'Địa lý'], group: 'A' },
    { code: 'A05', subjects: ['Toán', 'Hóa học', 'Lịch sử'], group: 'A' },
    { code: 'A06', subjects: ['Toán', 'Hóa học', 'Địa lý'], group: 'A' },
    { code: 'A07', subjects: ['Toán', 'Lịch sử', 'Địa lý'], group: 'A' },
    { code: 'A08', subjects: ['Toán', 'Lịch sử', 'GDKT&PL'], group: 'A' },
    { code: 'A09', subjects: ['Toán', 'Địa lý', 'GDKT&PL'], group: 'A' },
    { code: 'A10', subjects: ['Toán', 'Vật lý', 'GDKT&PL'], group: 'A' },
    { code: 'A11', subjects: ['Toán', 'Hóa học', 'GDKT&PL'], group: 'A' },
    { code: 'A12', subjects: ['Toán', 'KHTN', 'KHXH'], group: 'A' },
    { code: 'A14', subjects: ['Toán', 'KHTN', 'Địa lý'], group: 'A' },
    { code: 'A15', subjects: ['Toán', 'KHTN', 'GDKT&PL'], group: 'A' },
    { code: 'A16', subjects: ['Toán', 'KHTN', 'Ngữ văn'], group: 'A' },
    { code: 'A17', subjects: ['Toán', 'Vật lý', 'KHXH'], group: 'A' },
    { code: 'A18', subjects: ['Toán', 'Hóa học', 'KHXH'], group: 'A' },

    // ===== KHỐI B (B00 - B08) =====
    { code: 'B00', subjects: ['Toán', 'Hóa học', 'Sinh học'], group: 'B' },
    { code: 'B01', subjects: ['Toán', 'Sinh học', 'Lịch sử'], group: 'B' },
    { code: 'B02', subjects: ['Toán', 'Sinh học', 'Địa lý'], group: 'B' },
    { code: 'B03', subjects: ['Toán', 'Sinh học', 'Ngữ văn'], group: 'B' },
    { code: 'B04', subjects: ['Toán', 'Sinh học', 'GDKT&PL'], group: 'B' },
    { code: 'B05', subjects: ['Toán', 'Sinh học', 'KHXH'], group: 'B' },
    { code: 'B08', subjects: ['Toán', 'Sinh học', 'Tiếng Anh'], group: 'B' },

    // ===== KHỐI C (C00 - C20) =====
    { code: 'C00', subjects: ['Ngữ văn', 'Lịch sử', 'Địa lý'], group: 'C' },
    { code: 'C01', subjects: ['Ngữ văn', 'Toán', 'Vật lý'], group: 'C' },
    { code: 'C02', subjects: ['Ngữ văn', 'Toán', 'Hóa học'], group: 'C' },
    { code: 'C03', subjects: ['Ngữ văn', 'Toán', 'Lịch sử'], group: 'C' },
    { code: 'C04', subjects: ['Ngữ văn', 'Toán', 'Địa lý'], group: 'C' },
    { code: 'C05', subjects: ['Ngữ văn', 'Vật lý', 'Hóa học'], group: 'C' },
    { code: 'C06', subjects: ['Ngữ văn', 'Vật lý', 'Sinh học'], group: 'C' },
    { code: 'C07', subjects: ['Ngữ văn', 'Vật lý', 'Lịch sử'], group: 'C' },
    { code: 'C08', subjects: ['Ngữ văn', 'Hóa học', 'Sinh học'], group: 'C' },
    { code: 'C09', subjects: ['Ngữ văn', 'Vật lý', 'Địa lý'], group: 'C' },
    { code: 'C10', subjects: ['Ngữ văn', 'Hóa học', 'Lịch sử'], group: 'C' },
    { code: 'C12', subjects: ['Ngữ văn', 'Sinh học', 'Lịch sử'], group: 'C' },
    { code: 'C13', subjects: ['Ngữ văn', 'Sinh học', 'Địa lý'], group: 'C' },
    { code: 'C14', subjects: ['Ngữ văn', 'Toán', 'GDKT&PL'], group: 'C' },
    { code: 'C15', subjects: ['Ngữ văn', 'Toán', 'KHXH'], group: 'C' },
    { code: 'C16', subjects: ['Ngữ văn', 'Vật lý', 'GDKT&PL'], group: 'C' },
    { code: 'C17', subjects: ['Ngữ văn', 'Hóa học', 'GDKT&PL'], group: 'C' },
    { code: 'C18', subjects: ['Ngữ văn', 'Sinh học', 'GDKT&PL'], group: 'C' },
    { code: 'C19', subjects: ['Ngữ văn', 'Lịch sử', 'GDKT&PL'], group: 'C' },
    { code: 'C20', subjects: ['Ngữ văn', 'Địa lý', 'GDKT&PL'], group: 'C' },

    // ===== KHỐI D (D01 - D99 & NGOẠI NGỮ) =====
    { code: 'D01', subjects: ['Ngữ văn', 'Toán', 'Tiếng Anh'], group: 'D' },
    { code: 'D02', subjects: ['Ngữ văn', 'Toán', 'Tiếng Nga'], group: 'D' },
    { code: 'D03', subjects: ['Ngữ văn', 'Toán', 'Tiếng Pháp'], group: 'D' },
    { code: 'D04', subjects: ['Ngữ văn', 'Toán', 'Tiếng Trung'], group: 'D' },
    { code: 'D05', subjects: ['Ngữ văn', 'Toán', 'Tiếng Đức'], group: 'D' },
    { code: 'D06', subjects: ['Ngữ văn', 'Toán', 'Tiếng Nhật'], group: 'D' },
    { code: 'DD2', subjects: ['Ngữ văn', 'Toán', 'Tiếng Hàn'], group: 'D' },
    { code: 'D07', subjects: ['Toán', 'Hóa học', 'Tiếng Anh'], group: 'D' },
    { code: 'D08', subjects: ['Toán', 'Sinh học', 'Tiếng Anh'], group: 'D' },
    { code: 'D09', subjects: ['Toán', 'Lịch sử', 'Tiếng Anh'], group: 'D' },
    { code: 'D10', subjects: ['Toán', 'Địa lý', 'Tiếng Anh'], group: 'D' },
    { code: 'D11', subjects: ['Ngữ văn', 'Vật lý', 'Tiếng Anh'], group: 'D' },
    { code: 'D12', subjects: ['Ngữ văn', 'Hóa học', 'Tiếng Anh'], group: 'D' },
    { code: 'D13', subjects: ['Ngữ văn', 'Sinh học', 'Tiếng Anh'], group: 'D' },
    { code: 'D14', subjects: ['Ngữ văn', 'Lịch sử', 'Tiếng Anh'], group: 'D' },
    { code: 'D15', subjects: ['Ngữ văn', 'Địa lý', 'Tiếng Anh'], group: 'D' },
    { code: 'D20', subjects: ['Toán', 'Địa lý', 'Tiếng Trung'], group: 'D' },
    { code: 'D24', subjects: ['Toán', 'Hóa học', 'Tiếng Pháp'], group: 'D' },
    { code: 'D25', subjects: ['Toán', 'Hóa học', 'Tiếng Trung'], group: 'D' },
    { code: 'D30', subjects: ['Toán', 'Sinh học', 'Tiếng Đức'], group: 'D' },
    { code: 'D41', subjects: ['Ngữ văn', 'Địa lý', 'Tiếng Pháp'], group: 'D' },
    { code: 'D45', subjects: ['Ngữ văn', 'Địa lý', 'Tiếng Trung'], group: 'D' },
    { code: 'D55', subjects: ['Ngữ văn', 'Vật lý', 'Tiếng Trung'], group: 'D' },
    { code: 'D64', subjects: ['Ngữ văn', 'Lịch sử', 'Tiếng Pháp'], group: 'D' },
    { code: 'D65', subjects: ['Ngữ văn', 'Lịch sử', 'Tiếng Trung'], group: 'D' },
    { code: 'D66', subjects: ['Ngữ văn', 'GDKT&PL', 'Tiếng Anh'], group: 'D' },
    { code: 'D70', subjects: ['Ngữ văn', 'GDKT&PL', 'Tiếng Pháp'], group: 'D' },
    { code: 'D72', subjects: ['Ngữ văn', 'KHTN', 'Tiếng Anh'], group: 'D' },
    { code: 'D78', subjects: ['Ngữ văn', 'KHXH', 'Tiếng Anh'], group: 'D' },
    { code: 'D84', subjects: ['Toán', 'GDKT&PL', 'Tiếng Anh'], group: 'D' },
    { code: 'D90', subjects: ['Toán', 'KHTN', 'Tiếng Anh'], group: 'D' },
    { code: 'D96', subjects: ['Toán', 'KHXH', 'Tiếng Anh'], group: 'D' },
    { code: 'D99', subjects: ['Ngữ văn', 'KHXH', 'Ngoại ngữ khác'], group: 'D' },

    // ===== TỔ HỢP MỚI GDPT 2018 (TIN HỌC, CÔNG NGHỆ, GDKT&PL) =====
    { code: 'X01', subjects: ['Toán', 'Ngữ văn', 'Tin học'], group: '2018' },
    { code: 'X02', subjects: ['Toán', 'Ngữ văn', 'Công nghệ công nghiệp'], group: '2018' },
    { code: 'X06', subjects: ['Toán', 'Vật lý', 'Tin học'], group: '2018' },
    { code: 'X07', subjects: ['Toán', 'Vật lý', 'Công nghệ công nghiệp'], group: '2018' },
    { code: 'X10', subjects: ['Toán', 'Hóa học', 'Tin học'], group: '2018' },
    { code: 'X11', subjects: ['Toán', 'Hóa học', 'Công nghệ công nghiệp'], group: '2018' },
    { code: 'X14', subjects: ['Toán', 'Sinh học', 'Tin học'], group: '2018' },
    { code: 'X15', subjects: ['Toán', 'Sinh học', 'Công nghệ nông nghiệp'], group: '2018' },
    { code: 'X21', subjects: ['Toán', 'Lịch sử', 'Tin học'], group: '2018' },
    { code: 'X25', subjects: ['Toán', 'Địa lý', 'Tin học'], group: '2018' },
    { code: 'X26', subjects: ['Toán', 'Tin học', 'Tiếng Anh'], group: '2018' },
    { code: 'X27', subjects: ['Toán', 'Công nghệ công nghiệp', 'Tiếng Anh'], group: '2018' },
    { code: 'X31', subjects: ['Toán', 'GDKT&PL', 'Tin học'], group: '2018' },
    { code: 'X54', subjects: ['Ngữ văn', 'Lịch sử', 'Tin học'], group: '2018' },
    { code: 'X58', subjects: ['Ngữ văn', 'Địa lý', 'Tin học'], group: '2018' },
    { code: 'X62', subjects: ['Ngữ văn', 'Tin học', 'Tiếng Anh'], group: '2018' },
    { code: 'X70', subjects: ['Ngữ văn', 'GDKT&PL', 'Tin học'], group: '2018' },
    { code: 'T01', subjects: ['Toán', 'Tin học', 'Tiếng Anh'], group: '2018' },
    { code: 'T02', subjects: ['Toán', 'Vật lý', 'Tin học'], group: '2018' },
    { code: 'CN1', subjects: ['Toán', 'Vật lý', 'Công nghệ công nghiệp'], group: '2018' },
    { code: 'CN2', subjects: ['Toán', 'Tiếng Anh', 'Công nghệ công nghiệp'], group: '2018' },
    { code: 'CN3', subjects: ['Toán', 'Sinh học', 'Công nghệ nông nghiệp'], group: '2018' },

    // ===== NĂNG KHIẾU MỸ THUẬT (H00 - H08) =====
    { code: 'H00', subjects: ['Ngữ văn', 'Vẽ hình họa', 'Vẽ mỹ thuật'], group: 'NK' },
    { code: 'H01', subjects: ['Toán', 'Ngữ văn', 'Vẽ mỹ thuật'], group: 'NK' },
    { code: 'H02', subjects: ['Toán', 'Vẽ hình họa', 'Vẽ mỹ thuật'], group: 'NK' },
    { code: 'H03', subjects: ['Toán', 'KHTN', 'Vẽ mỹ thuật'], group: 'NK' },
    { code: 'H04', subjects: ['Toán', 'Tiếng Anh', 'Vẽ mỹ thuật'], group: 'NK' },
    { code: 'H05', subjects: ['Ngữ văn', 'KHXH', 'Vẽ mỹ thuật'], group: 'NK' },
    { code: 'H06', subjects: ['Ngữ văn', 'Tiếng Anh', 'Vẽ mỹ thuật'], group: 'NK' },
    { code: 'H07', subjects: ['Toán', 'Vẽ hình họa', 'Trang trí'], group: 'NK' },
    { code: 'H08', subjects: ['Ngữ văn', 'Lịch sử', 'Vẽ mỹ thuật'], group: 'NK' },

    // ===== NĂNG KHIẾU KIẾN TRÚC (V00 - V11) =====
    { code: 'V00', subjects: ['Toán', 'Vật lý', 'Vẽ mỹ thuật'], group: 'NK' },
    { code: 'V01', subjects: ['Toán', 'Ngữ văn', 'Vẽ mỹ thuật'], group: 'NK' },
    { code: 'V02', subjects: ['Toán', 'Tiếng Anh', 'Vẽ mỹ thuật'], group: 'NK' },
    { code: 'V03', subjects: ['Toán', 'Hóa học', 'Vẽ mỹ thuật'], group: 'NK' },
    { code: 'V05', subjects: ['Ngữ văn', 'Vật lý', 'Vẽ mỹ thuật'], group: 'NK' },
    { code: 'V06', subjects: ['Toán', 'Địa lý', 'Vẽ mỹ thuật'], group: 'NK' },
    { code: 'V07', subjects: ['Toán', 'Tiếng Đức', 'Vẽ mỹ thuật'], group: 'NK' },
    { code: 'V08', subjects: ['Toán', 'Tiếng Nga', 'Vẽ mỹ thuật'], group: 'NK' },
    { code: 'V09', subjects: ['Toán', 'Tiếng Nhật', 'Vẽ mỹ thuật'], group: 'NK' },
    { code: 'V10', subjects: ['Toán', 'Tiếng Pháp', 'Vẽ mỹ thuật'], group: 'NK' },
    { code: 'V11', subjects: ['Toán', 'Tiếng Trung', 'Vẽ mỹ thuật'], group: 'NK' },

    // ===== GIÁO DỤC MẦM NON (M00 - M25) =====
    { code: 'M00', subjects: ['Ngữ văn', 'Năng khiếu Mầm non', 'Năng khiếu Âm nhạc'], group: 'NK' },
    { code: 'M01', subjects: ['Ngữ văn', 'Lịch sử', 'Năng khiếu Mầm non'], group: 'NK' },
    { code: 'M02', subjects: ['Toán', 'Năng khiếu Mầm non', 'Năng khiếu Âm nhạc'], group: 'NK' },
    { code: 'M03', subjects: ['Ngữ văn', 'Năng khiếu Mầm non', 'GDKT&PL'], group: 'NK' },
    { code: 'M04', subjects: ['Toán', 'Sinh học', 'Năng khiếu Mầm non'], group: 'NK' },
    { code: 'M05', subjects: ['Ngữ văn', 'Tiếng Anh', 'Năng khiếu Mầm non'], group: 'NK' },
    { code: 'M09', subjects: ['Toán', 'Năng khiếu Mầm non', 'Tiếng Anh'], group: 'NK' },
    { code: 'M10', subjects: ['Toán', 'Ngữ văn', 'Năng khiếu Mầm non'], group: 'NK' },
    { code: 'M13', subjects: ['Toán', 'Sinh học', 'Năng khiếu Mầm non'], group: 'NK' },
    { code: 'M14', subjects: ['Ngữ văn', 'Lịch sử', 'Năng khiếu Mầm non'], group: 'NK' },
    { code: 'M21', subjects: ['Ngữ văn', 'Địa lý', 'Năng khiếu Mầm non'], group: 'NK' },
    { code: 'M25', subjects: ['Ngữ văn', 'GDKT&PL', 'Năng khiếu Mầm non'], group: 'NK' },

    // ===== ÂM NHẠC (N00 - N09) =====
    { code: 'N00', subjects: ['Ngữ văn', 'Năng khiếu Âm nhạc', 'Kiến thức Âm nhạc'], group: 'NK' },
    { code: 'N01', subjects: ['Ngữ văn', 'Xướng âm', 'Biểu diễn nghệ thuật'], group: 'NK' },
    { code: 'N02', subjects: ['Ngữ văn', 'Ký xướng âm', 'Hòa âm'], group: 'NK' },
    { code: 'N03', subjects: ['Ngữ văn', 'Ghi âm', 'Năng khiếu Âm nhạc'], group: 'NK' },
    { code: 'N04', subjects: ['Ngữ văn', 'Năng khiếu Âm nhạc', 'Tiếng Anh'], group: 'NK' },
    { code: 'N05', subjects: ['Ngữ văn', 'Kịch bản sự kiện', 'Năng khiếu Âm nhạc'], group: 'NK' },
    { code: 'N08', subjects: ['Ngữ văn', 'Lịch sử', 'Năng khiếu Âm nhạc'], group: 'NK' },
    { code: 'N09', subjects: ['Ngữ văn', 'GDKT&PL', 'Năng khiếu Âm nhạc'], group: 'NK' },

    // ===== BÁO CHÍ, TRUYỀN THÔNG, NGHỆ THUẬT (R00 - R26) =====
    { code: 'R00', subjects: ['Ngữ văn', 'Lịch sử', 'Năng khiếu Báo chí'], group: 'NK' },
    { code: 'R01', subjects: ['Ngữ văn', 'Địa lý', 'Năng khiếu Báo chí'], group: 'NK' },
    { code: 'R02', subjects: ['Ngữ văn', 'Toán', 'Năng khiếu Báo chí'], group: 'NK' },
    { code: 'R03', subjects: ['Ngữ văn', 'Tiếng Anh', 'Năng khiếu Báo chí'], group: 'NK' },
    { code: 'R04', subjects: ['Ngữ văn', 'Năng khiếu Báo chí', 'Năng khiếu Âm nhạc'], group: 'NK' },
    { code: 'R05', subjects: ['Ngữ văn', 'Tiếng Anh', 'Kiến thức truyền thông'], group: 'NK' },
    { code: 'R09', subjects: ['Ngữ văn', 'Lịch sử', 'Địa lý'], group: 'NK' },
    { code: 'R11', subjects: ['Ngữ văn', 'GDKT&PL', 'Năng khiếu Báo chí'], group: 'NK' },
    { code: 'R16', subjects: ['Ngữ văn', 'KHXH', 'Năng khiếu Báo chí'], group: 'NK' },
    { code: 'R22', subjects: ['Toán', 'Tiếng Anh', 'Năng khiếu Báo chí'], group: 'NK' },
    { code: 'R26', subjects: ['Ngữ văn', 'Lịch sử', 'Kiến thức văn hóa'], group: 'NK' },

    // ===== SÂN KHẤU ĐIỆN ẢNH (S00 - S01) =====
    { code: 'S00', subjects: ['Ngữ văn', 'Năng khiếu Sân khấu', 'Phân tích tác phẩm'], group: 'NK' },
    { code: 'S01', subjects: ['Toán', 'Năng khiếu Sân khấu', 'Tiếng Anh'], group: 'NK' },

    // ===== THỂ DỤC THỂ THAO (T00 - T08) =====
    { code: 'T00', subjects: ['Toán', 'Sinh học', 'Năng khiếu TDTT'], group: 'NK' },
    { code: 'T03', subjects: ['Ngữ văn', 'Sinh học', 'Năng khiếu TDTT'], group: 'NK' },
    { code: 'T04', subjects: ['Toán', 'Vật lý', 'Năng khiếu TDTT'], group: 'NK' },
    { code: 'T05', subjects: ['Ngữ văn', 'GDKT&PL', 'Năng khiếu TDTT'], group: 'NK' },
    { code: 'T06', subjects: ['Toán', 'Địa lý', 'Năng khiếu TDTT'], group: 'NK' },
    { code: 'T07', subjects: ['Ngữ văn', 'Địa lý', 'Năng khiếu TDTT'], group: 'NK' },
    { code: 'T08', subjects: ['Toán', 'Tiếng Anh', 'Năng khiếu TDTT'], group: 'NK' },

    // ===== LIÊN THÔNG / ĐÁNH GIÁ TƯ DUY (K00 - K01) =====
    { code: 'K00', subjects: ['Toán', 'Tiếng Anh', 'Đánh giá tư duy / ĐGNL'], group: 'NK' },
    { code: 'K01', subjects: ['Toán', 'Ngữ văn', 'Tin học / Tự chọn'], group: 'NK' }
  ];

  const NS_COMBINATIONS = RAW_COMBINATIONS.map(item => ({
    code: item.code,
    subjects: item.subjects.slice(),
    group: item.group,
    label: `${item.code} — ${item.subjects.join(', ')}`
  }));

  const COMBO_MAP = {};
  NS_COMBINATIONS.forEach(item => {
    COMBO_MAP[item.code] = item.subjects.slice();
  });

  function normalizeComboStr(str) {
    return String(str || '')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/đ/g, 'd')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function getSavedCustomSubjects() {
    try {
      const raw = localStorage.getItem(CUSTOM_COMBO_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch (e) {}
    return [];
  }

  function saveCustomSubjects(subs) {
    try {
      localStorage.setItem(CUSTOM_COMBO_STORAGE_KEY, JSON.stringify(subs));
    } catch (e) {}
  }

  function getCombinationDetails(code, customSubjectsOverride) {
    const cleanCode = String(code || '').trim().toUpperCase();
    if (!cleanCode) return null;
    if (cleanCode === 'CUSTOM') {
      const subs = Array.isArray(customSubjectsOverride) && customSubjectsOverride.length
        ? customSubjectsOverride
        : getSavedCustomSubjects();
      return {
        code: 'CUSTOM',
        subjects: subs,
        group: 'CUSTOM',
        label: subs.length ? `Tự chọn (${subs.join(', ')})` : 'Tự chọn 3 môn bất kỳ'
      };
    }
    const found = NS_COMBINATIONS.find(c => c.code === cleanCode);
    if (found) return found;
    return null;
  }

  // Inject CSS cho Searchable Selector Modal (Dark Mode Glassmorphism)
  function ensurePickerStyles() {
    if (typeof document === 'undefined' || document.getElementById('nsComboPickerStyles')) return;
    const style = document.createElement('style');
    style.id = 'nsComboPickerStyles';
    style.textContent = `
      .ns-combo-trigger {
        width: 100%;
        min-height: 46px;
        padding: 10px 14px;
        border-radius: 12px;
        background: rgba(15, 23, 42, 0.78);
        border: 1px solid rgba(129, 140, 248, 0.35);
        color: #f8fafc;
        font-family: inherit;
        font-size: 14px;
        font-weight: 600;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        cursor: pointer;
        text-align: left;
        transition: border-color 0.2s ease, box-shadow 0.2s ease;
      }
      .ns-combo-trigger:hover, .ns-combo-trigger:focus-visible {
        border-color: #7c3aed;
        box-shadow: 0 0 0 3px rgba(124, 58, 237, 0.25);
        outline: none;
      }
      .ns-combo-trigger-text {
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .ns-combo-modal-backdrop {
        position: fixed;
        inset: 0;
        background: rgba(5, 7, 27, 0.78);
        backdrop-filter: blur(8px);
        -webkit-backdrop-filter: blur(8px);
        z-index: 9999;
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 12px;
      }
      .ns-combo-modal {
        width: 100%;
        max-width: 660px;
        max-height: 88dvh;
        background: #0f172a;
        border: 1px solid rgba(167, 139, 250, 0.35);
        border-radius: 18px;
        box-shadow: 0 20px 60px rgba(0, 0, 0, 0.65);
        display: flex;
        flex-direction: column;
        overflow: hidden;
        color: #f1f5f9;
      }
      .ns-combo-modal-head {
        padding: 14px 16px;
        border-bottom: 1px solid rgba(255, 255, 255, 0.1);
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
      }
      .ns-combo-search-wrap {
        padding: 10px 16px 6px;
      }
      .ns-combo-search-input {
        width: 100%;
        padding: 10px 14px;
        border-radius: 10px;
        background: rgba(30, 41, 59, 0.9);
        border: 1px solid rgba(255, 255, 255, 0.15);
        color: #ffffff;
        font-size: 14px;
        box-sizing: border-box;
      }
      .ns-combo-tabs {
        display: flex;
        gap: 6px;
        padding: 8px 16px;
        overflow-x: auto;
        scrollbar-width: none;
        border-bottom: 1px solid rgba(255, 255, 255, 0.08);
      }
      .ns-combo-tab {
        padding: 5px 11px;
        border-radius: 9999px;
        background: rgba(255, 255, 255, 0.06);
        border: 1px solid rgba(255, 255, 255, 0.12);
        color: #cbd5e1;
        font-size: 12px;
        font-weight: 600;
        white-space: nowrap;
        cursor: pointer;
      }
      .ns-combo-tab.active {
        background: linear-gradient(135deg, #7c3aed, #4f46e5);
        border-color: #8b5cf6;
        color: #ffffff;
      }
      .ns-combo-list {
        flex: 1;
        overflow-y: auto;
        padding: 10px 16px 16px;
        display: flex;
        flex-direction: column;
        gap: 7px;
      }
      .ns-combo-item {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        padding: 10px 12px;
        border-radius: 11px;
        background: rgba(255, 255, 255, 0.04);
        border: 1px solid rgba(255, 255, 255, 0.08);
        color: #f1f5f9;
        cursor: pointer;
        text-align: left;
        transition: all 0.15s ease;
      }
      .ns-combo-item:hover, .ns-combo-item.is-selected {
        background: rgba(124, 58, 237, 0.22);
        border-color: rgba(167, 139, 250, 0.55);
      }
      .ns-combo-code-badge {
        font-weight: 800;
        font-size: 13px;
        color: #c4b5fd;
        background: rgba(124, 58, 237, 0.22);
        border: 1px solid rgba(167, 139, 250, 0.4);
        padding: 3px 9px;
        border-radius: 8px;
        flex-shrink: 0;
      }
      .ns-custom-grid {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
        gap: 8px;
        margin-top: 8px;
      }
      .ns-custom-subj-btn {
        padding: 8px 10px;
        border-radius: 9px;
        background: rgba(255, 255, 255, 0.05);
        border: 1px solid rgba(255, 255, 255, 0.12);
        color: #e2e8f0;
        font-size: 12.5px;
        font-weight: 600;
        text-align: left;
        cursor: pointer;
      }
      .ns-custom-subj-btn.active {
        background: rgba(16, 185, 129, 0.22);
        border-color: #34d399;
        color: #6ee7b7;
      }
    `;
    document.head.appendChild(style);
  }

  function createCombinationPicker(options) {
    if (typeof document === 'undefined') return null;
    ensurePickerStyles();

    const targetInput = typeof options.inputEl === 'string'
      ? document.getElementById(options.inputEl)
      : options.inputEl;
    if (!targetInput) return null;

    // Ẩn <select> gốc hoặc dùng hidden input đồng bộ 2 chiều
    targetInput.style.display = 'none';

    const existingWrap = document.getElementById(targetInput.id + '_pickerWrap');
    if (existingWrap) existingWrap.remove();

    const wrap = document.createElement('div');
    wrap.id = targetInput.id + '_pickerWrap';
    wrap.className = 'ns-combo-picker-wrap';

    const trigger = document.createElement('button');
    trigger.type = 'button';
    trigger.className = 'ns-combo-trigger';

    function updateTriggerLabel() {
      const val = String(targetInput.value || '').trim().toUpperCase();
      const details = getCombinationDetails(val);
      if (details) {
        trigger.innerHTML = `<span class="ns-combo-trigger-text">🎯 <strong>${details.code}</strong> — ${details.subjects.join(', ')}</span><span style="opacity:0.7;font-size:12px;">Tìm / Đổi ▾</span>`;
      } else {
        trigger.innerHTML = `<span class="ns-combo-trigger-text" style="color:#94a3b8;">-- Chọn khối xét tuyển (150+ tổ hợp &amp; tự chọn 3 môn) --</span><span style="opacity:0.7;font-size:12px;">Mở danh sách ▾</span>`;
      }
    }

    updateTriggerLabel();
    targetInput.addEventListener('change', updateTriggerLabel);
    wrap.appendChild(trigger);
    targetInput.parentNode.insertBefore(wrap, targetInput.nextSibling);

    function openModal() {
      const backdrop = document.createElement('div');
      backdrop.className = 'ns-combo-modal-backdrop';

      let activeTab = 'ALL';
      let searchTerm = '';
      let customSelected = getSavedCustomSubjects().slice(0, 3);

      backdrop.innerHTML = `
        <div class="ns-combo-modal" role="dialog" aria-modal="true" aria-label="Chọn tổ hợp môn xét tuyển">
          <div class="ns-combo-modal-head">
            <div>
              <strong style="font-size:15.5px;color:#fff;">Chọn Tổ hợp Môn Xét Tuyển (${NS_COMBINATIONS.length}+ tổ hợp)</strong>
              <div style="font-size:12px;color:#94a3b8;">Tìm theo mã (A01, D07, V00...) hoặc theo tên môn (Tin học, Hóa, Sử...)</div>
            </div>
            <button type="button" id="nsComboCloseBtn" style="background:rgba(255,255,255,0.08);border:1px solid rgba(255,255,255,0.15);color:#fff;border-radius:8px;padding:6px 11px;cursor:pointer;font-weight:700;">✕</button>
          </div>
          <div class="ns-combo-search-wrap">
            <input type="text" id="nsComboSearchInput" class="ns-combo-search-input" placeholder="Gõ mã tổ hợp hoặc tên môn (VD: D07, Tin học, Công nghệ)..." autocomplete="off">
          </div>
          <div class="ns-combo-tabs" id="nsComboTabs">
            <button type="button" class="ns-combo-tab active" data-grp="ALL">Tất cả</button>
            <button type="button" class="ns-combo-tab" data-grp="A">Khối A</button>
            <button type="button" class="ns-combo-tab" data-grp="B">Khối B</button>
            <button type="button" class="ns-combo-tab" data-grp="C">Khối C</button>
            <button type="button" class="ns-combo-tab" data-grp="D">Khối D</button>
            <button type="button" class="ns-combo-tab" data-grp="2018">Tổ hợp mới 2018</button>
            <button type="button" class="ns-combo-tab" data-grp="NK">Năng khiếu (H, V, M, R, T...)</button>
            <button type="button" class="ns-combo-tab" data-grp="CUSTOM">Tự chọn 3 môn</button>
          </div>
          <div class="ns-combo-list" id="nsComboList"></div>
        </div>
      `;

      document.body.appendChild(backdrop);

      const searchEl = backdrop.querySelector('#nsComboSearchInput');
      const listEl = backdrop.querySelector('#nsComboList');
      const tabsEl = backdrop.querySelector('#nsComboTabs');
      const closeBtn = backdrop.querySelector('#nsComboCloseBtn');

      function selectCombo(code, subjectsArr) {
        if (targetInput.tagName === 'SELECT') {
          let opt = Array.from(targetInput.options).find(o => o.value.toUpperCase() === code);
          if (!opt) {
            opt = document.createElement('option');
            opt.value = code;
            opt.textContent = `${code} — ${subjectsArr.join(', ')}`;
            targetInput.appendChild(opt);
          }
        }
        targetInput.value = code;
        try {
          localStorage.setItem('ns_maToHop', code);
          localStorage.setItem('ns_cacMon', JSON.stringify(subjectsArr));
        } catch (e) {}
        updateTriggerLabel();
        targetInput.dispatchEvent(new Event('change', { bubbles: true }));
        if (typeof options.onSelect === 'function') {
          options.onSelect({ code, subjects: subjectsArr });
        }
        backdrop.remove();
      }

      function renderList() {
        if (activeTab === 'CUSTOM') {
          listEl.innerHTML = `
            <div style="padding:4px 0;">
              <div style="font-size:13px;color:#cbd5e1;margin-bottom:6px;">
                Chọn đúng <strong>3 môn bất kỳ</strong> (${customSelected.length}/3 đã chọn):
                <strong style="color:#6ee7b7;">${customSelected.join(', ') || 'Chưa chọn'}</strong>
              </div>
              <div class="ns-custom-grid">
                ${ALL_SELECTABLE_SUBJECTS.map(subj => {
                  const active = customSelected.includes(subj);
                  return `<button type="button" class="ns-custom-subj-btn ${active ? 'active' : ''}" data-subj="${subj}">${active ? '✓ ' : ''}${subj}</button>`;
                }).join('')}
              </div>
              <div style="margin-top:14px;display:flex;justify-content:flex-end;gap:10px;">
                <button type="button" id="nsCustomSaveBtn" class="btn-primary" style="padding:9px 18px;border-radius:10px;font-weight:700;cursor:pointer;opacity:${customSelected.length === 3 ? '1' : '0.5'};" ${customSelected.length === 3 ? '' : 'disabled'}>
                  ✓ Xác nhận tổ hợp 3 môn
                </button>
              </div>
            </div>
          `;
          listEl.querySelectorAll('.ns-custom-subj-btn').forEach(btn => {
            btn.addEventListener('click', () => {
              const s = btn.getAttribute('data-subj');
              if (customSelected.includes(s)) {
                customSelected = customSelected.filter(x => x !== s);
              } else if (customSelected.length < 3) {
                customSelected.push(s);
              }
              renderList();
            });
          });
          const saveBtn = listEl.querySelector('#nsCustomSaveBtn');
          if (saveBtn) {
            saveBtn.addEventListener('click', () => {
              if (customSelected.length === 3) {
                saveCustomSubjects(customSelected);
                selectCombo('CUSTOM', customSelected.slice());
              }
            });
          }
          return;
        }

        const normQ = normalizeComboStr(searchTerm);
        const currentVal = String(targetInput.value || '').trim().toUpperCase();
        const filtered = NS_COMBINATIONS.filter(item => {
          if (activeTab !== 'ALL' && item.group !== activeTab) return false;
          if (!normQ) return true;
          return normalizeComboStr(item.code + ' ' + item.subjects.join(' ')).includes(normQ);
        });

        if (!filtered.length) {
          listEl.innerHTML = `<div style="padding:20px;text-align:center;color:#94a3b8;font-size:13.5px;">Không tìm thấy tổ hợp khớp "${searchTerm}". Hãy thử tab <strong>Tự chọn 3 môn</strong>!</div>`;
          return;
        }

        listEl.innerHTML = filtered.map(item => `
          <button type="button" class="ns-combo-item ${currentVal === item.code ? 'is-selected' : ''}" data-code="${item.code}">
            <span style="display:flex;align-items:center;gap:10px;min-width:0;">
              <span class="ns-combo-code-badge">${item.code}</span>
              <span style="font-size:13.5px;color:#e2e8f0;">${item.subjects.join(', ')}</span>
            </span>
            <span style="font-size:11.5px;color:#94a3b8;flex-shrink:0;">${currentVal === item.code ? '✓ Đang chọn' : 'Chọn'}</span>
          </button>
        `).join('');

        listEl.querySelectorAll('.ns-combo-item').forEach(btn => {
          btn.addEventListener('click', () => {
            const code = btn.getAttribute('data-code');
            const found = getCombinationDetails(code);
            if (found) selectCombo(found.code, found.subjects);
          });
        });
      }

      searchEl.addEventListener('input', (e) => {
        searchTerm = e.target.value || '';
        if (activeTab === 'CUSTOM') activeTab = 'ALL';
        renderList();
      });

      tabsEl.querySelectorAll('.ns-combo-tab').forEach(tabBtn => {
        tabBtn.addEventListener('click', () => {
          activeTab = tabBtn.getAttribute('data-grp');
          tabsEl.querySelectorAll('.ns-combo-tab').forEach(b => b.classList.remove('active'));
          tabBtn.classList.add('active');
          renderList();
        });
      });

      closeBtn.addEventListener('click', () => backdrop.remove());
      backdrop.addEventListener('click', (e) => {
        if (e.target === backdrop) backdrop.remove();
      });

      renderList();
      setTimeout(() => { try { searchEl.focus(); } catch (e) {} }, 50);
    }

    trigger.addEventListener('click', openModal);
    return { refreshLabel: updateTriggerLabel, openModal };
  }

  global.NS_COMBINATIONS = NS_COMBINATIONS;
  global.COMBO_SUBJECTS = Object.assign(global.COMBO_SUBJECTS || {}, COMBO_MAP);
  global.getCombinationDetails = getCombinationDetails;
  global.createCombinationPicker = createCombinationPicker;
})(typeof window !== 'undefined' ? window : globalThis);
