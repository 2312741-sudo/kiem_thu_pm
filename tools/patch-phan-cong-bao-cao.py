# Thay nội dung các ô phân công (Bảng 45, 50, 53) và câu dẫn Bảng 50 trong PDF báo cáo cuối kỳ,
# theo phiếu đánh giá chéo ngày 29/11/2026. Giữ nguyên đường kẻ bảng, số trang và mục lục.
# Chạy: python3 tools/patch-phan-cong-bao-cao.py <pdf vào> <pdf ra>   (cần: pip install pymupdf)
import sys, pymupdf
src, out = sys.argv[1:3]
SERIF = "/usr/share/fonts/truetype/liberation/LiberationSerif-Regular.ttf"
FONT = pymupdf.Font(fontfile=SERIF)
doc = pymupdf.open(src)

def wrap(text, width, fs):
    lines, cur = [], ""
    for w in text.split(" "):
        t = (cur + " " + w).strip()
        if cur and FONT.text_length(t, fs) > width: lines.append(cur); cur = w
        else: cur = t
    lines.append(cur); return lines

def cell(page, x0, y0, x1, y1, paras, fs, pitch, maxlines, valign="center", pad=4.5):
    """Xóa chữ trong ô (giữ đường kẻ) rồi viết lại; paras: danh sách đoạn, mỗi đoạn tự xuống dòng."""
    while True:
        lines = [l for p in paras for l in wrap(p, x1 - x0 - 2 * pad, fs)]
        if len(lines) <= maxlines or fs <= 9: break
        fs -= 0.5; pitch = fs * 1.13
    page.add_redact_annot(pymupdf.Rect(x0 + 1, y0 + 1, x1 - 1, y1 - 1), fill=(1, 1, 1))
    page.apply_redactions(images=pymupdf.PDF_REDACT_IMAGE_NONE, graphics=pymupdf.PDF_REDACT_LINE_ART_NONE)
    page.insert_font(fontname="tnr", fontfile=SERIF)
    h = len(lines) * pitch
    top = y0 + ((y1 - y0) - h) / 2 if valign == "center" else y0 + 2.4
    for i, l in enumerate(lines):
        page.insert_text((x0 + pad, top + i * pitch + fs * 0.93), l, fontname="tnr", fontsize=fs)
    return len(lines)

def para(page, x_left, x_right, indent, top_first, text, fs, pitch, y_clear):
    """Viết lại một đoạn văn căn đều hai bên (thay đoạn cũ nằm trong y_clear)."""
    page.add_redact_annot(pymupdf.Rect(x_left - 1, y_clear[0], x_right + 4, y_clear[1]), fill=(1, 1, 1))
    page.apply_redactions(images=pymupdf.PDF_REDACT_IMAGE_NONE, graphics=pymupdf.PDF_REDACT_LINE_ART_NONE)
    page.insert_font(fontname="tnr", fontfile=SERIF)
    words, lines, cur = text.split(" "), [], []
    for w in words:
        width = x_right - x_left - (indent if not lines else 0)
        if cur and FONT.text_length(" ".join(cur + [w]), fs) > width: lines.append(cur); cur = [w]
        else: cur.append(w)
    lines.append(cur)
    for k, ws in enumerate(lines):
        x0 = x_left + (indent if k == 0 else 0); yb = top_first + k * pitch
        if k == len(lines) - 1: page.insert_text((x0, yb), " ".join(ws), fontname="tnr", fontsize=fs); continue
        gap = (x_right - x0 - sum(FONT.text_length(w, fs) for w in ws)) / (len(ws) - 1); x = x0
        for w in ws: page.insert_text((x, yb), w, fontname="tnr", fontsize=fs); x += FONT.text_length(w, fs) + gap
    return len(lines)

# --- Trang 48, Bảng 45 (ước lượng nhân lực): cột người phụ trách
p = doc[47]
cell(p, 312.0, 481.2, 432.5, 500.2, ["Nguyễn Thanh Tâm"], 12, 14.4, 1)
cell(p, 312.0, 500.2, 432.5, 519.1, ["Vĩ, Tâm, Vinh"], 12, 14.4, 1)

# --- Trang 56, câu dẫn và Bảng 50
p = doc[55]
n = para(p, 99.4, 541.8, 36.0, 319.7, "Bảng 50 ghi nhiệm vụ và đóng góp thực tế của từng thành viên, đã được các thành viên xác nhận qua phiếu đánh giá chéo ngày 29/11/2026.", 13, 22.6, (306, 347))
assert n <= 2, n
X = [99.4, 191.3, 263.3, 427.2, 538.8]
ROWS = {
    "tam": (376.1, 420.5, 3, ["Môi trường, bộ test, báo cáo"], ["Dựng Cal.com, CSDL, seed data; mở rộng và chạy 20 test case trên macOS; CI; viết báo cáo, đóng gói"], ["README, race-tests/, kết quả chính thức, báo cáo"]),
    "vinh": (420.5, 464.9, 3, ["Phân tích hệ thống"], ["Đọc mã, vẽ kiến trúc; phân tích và đối chiếu nguyên nhân gốc với mã nguồn; slide bảo vệ"], ["Sơ đồ, DEFECTS.md, đối chiếu mã nguồn, slide"]),
    "tin": (464.9, 496.6, 2, ["Rà soát test case"], ["Rà soát 20 test case so với mã bộ test; đề xuất bổ sung assertion"], ["ra-soat-testcase.md"]),
    "vi": (496.6, 541.0, 3, ["Chạy test trên Windows"], ["Chạy lại 20 test case trên Windows 11 ở hai chế độ; ghi REPORT.md và kết quả gốc"], ["windows-20-race, windows-20-sequential"]),
}
for key, (y0, y1, ml, role, task, prod) in ROWS.items():
    cell(p, X[1], y0, X[2], y1, role, 11, 12.4, ml)
    cell(p, X[2], y0, X[3], y1, task, 11, 12.4, ml)
    cell(p, X[3], y0, X[4], y1, prod, 11, 12.4, ml)

# --- Trang 61, Bảng 53 (phụ lục): cột công việc
p = doc[60]
APP = [
    (160.8, 194.4, ["- Dựng Cal.com, CSDL, seed data; chạy test trên macOS", "- Mở rộng bộ test lên 20 test case; CI; báo cáo, đóng gói"]),
    (194.4, 227.8, ["- Đọc mã, vẽ kiến trúc; phân tích và đối chiếu nguyên nhân gốc", "- Thí nghiệm khắc phục; slide bảo vệ cuối kỳ"]),
    (227.8, 261.4, ["- Rà soát 20 test case so với mã nguồn bộ test", "- Đề xuất bổ sung assertion (ra-soat-testcase.md)"]),
    (261.4, 294.7, ["- Chạy lại 20 test case trên máy Windows 11, hai chế độ", "- Ghi kết quả (REPORT.md), đưa kết quả gốc lên kho"]),
]
for y0, y1, paras in APP:
    cell(p, 209.3, y0, 538.8, y1, paras, 12, 14.4, 2)

doc.save(out, garbage=3, deflate=True)
print("đã sửa trang 48, 56, 61 ->", out)
