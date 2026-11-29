# Thay Bảng 51 (trang 56) và đoạn văn sau nó (đầu trang 57) bằng số liệu Git hiện tại; giữ nguyên các trang khác.
# Chạy: python3 tools/patch-bang-git-bao-cao.py <pdf gốc từ Word> <pdf ra> <thư mục kho> [commit đo, mặc định HEAD] ["câu thêm vào cuối đoạn"]   (cần: pip install pymupdf)
import sys, subprocess, pymupdf
src_path, out_path, repo = sys.argv[1:4]
rev = sys.argv[4] if len(sys.argv) > 4 else "HEAD"
extra = sys.argv[5] if len(sys.argv) > 5 else ""
short = subprocess.check_output(["git","rev-parse","--short",rev], cwd=repo, text=True).strip()
lines = subprocess.check_output(["git","log","--format=%an%x09%ad","--date=short",rev], cwd=repo, text=True).strip().split("\n")
by = {}
for l in lines:
    a, d = l.split("\t"); e = by.setdefault(a, [0, d, d]); e[0] += 1; e[1] = min(e[1], d); e[2] = max(e[2], d)
rows = sorted(by.items(), key=lambda x: -x[1][0])
total = len(lines)
para = (f"Tại commit {short} của nhánh main, kho có {total} commit, thuộc {len(by)} tài khoản (Bảng 51). Giảng viên yêu cầu lịch sử Git thể hiện sự tham gia của các thành viên; "
        "vì lịch sử hiện chưa phản ánh đóng góp của từng người, nhóm ghi nhận đóng góp bằng bản phân chia công việc và đánh giá chéo (peer review) "
        "nộp kèm theo, và sẽ trình bày trong buổi bảo vệ. Báo cáo này không suy diễn đóng góp từ số commit." + (" " + extra if extra else ""))
SERIF = "/usr/share/fonts/truetype/liberation/LiberationSerif-Regular.ttf"
font = pymupdf.Font(fontfile=SERIF)
src = pymupdf.open(src_path); W, H = src[0].rect.width, src[0].rect.height
out = pymupdf.open(); out.insert_pdf(src, to_page=54)
# ---- trang 56
p = out.new_page(width=W, height=H)
p.show_pdf_page(pymupdf.Rect(0, 0, W, 648.2), src, 55, clip=pymupdf.Rect(0, 0, W, 648.2))
p.insert_font(fontname="tnr", fontfile=SERIF)
xs = [99.4, 238.8, 301.7, 357.4, 448.1, 538.8]; RH = 17.2; y = 648.2
for a, (n, first, last) in rows:
    cells = [a, str(n), f"{round(100*n/total)}%", first, last]
    for i, t in enumerate(cells):
        fs = 12
        while font.text_length(t, fs) > xs[i+1] - xs[i] - 8: fs -= 0.25
        w = font.text_length(t, fs)
        x = xs[0] + 4.5 if i == 0 else (xs[i] + xs[i+1]) / 2 - w / 2
        p.insert_text((x, y + 12.6), t, fontname="tnr", fontsize=fs)
    for x in xs: p.draw_line((x + 0.22, y), (x + 0.22, y + RH), width=0.45)
    p.draw_line((xs[0], y + RH), (xs[-1] + 0.45, y + RH), width=0.45)
    y += RH
shift = y - 667.4
p.show_pdf_page(pymupdf.Rect(0, 668 + shift, W, 690 + shift), src, 55, clip=pymupdf.Rect(0, 668, W, 690))
# ---- trang 57: đoạn văn đầy đủ, rồi phần còn lại của trang 57 cũ dời xuống
q = out.new_page(width=W, height=H)
q.show_pdf_page(pymupdf.Rect(0, 0, W, 60), src, 56, clip=pymupdf.Rect(0, 0, W, 60))  # số trang
q.insert_font(fontname="tnr", fontfile=SERIF)
words = para.split(" "); L, R, IND, FS, LH = 99.4, 542.0, 36.0, 13, 22.6
out_lines, cur = [], []
for w in words:
    width = (R - L - (IND if not out_lines else 0))
    if cur and font.text_length(" ".join(cur + [w]), FS) > width: out_lines.append(cur); cur = [w]
    else: cur.append(w)
out_lines.append(cur)
base = 83.1
for k, ws in enumerate(out_lines):
    x0 = L + (IND if k == 0 else 0); yb = base + k * LH
    if k == len(out_lines) - 1:
        q.insert_text((x0, yb), " ".join(ws), fontname="tnr", fontsize=FS); continue
    gap = (R - x0 - sum(font.text_length(w, FS) for w in ws)) / (len(ws) - 1)
    x = x0
    for w in ws:
        q.insert_text((x, yb), w, fontname="tnr", fontsize=FS); x += font.text_length(w, FS) + gap
dy = (len(out_lines) - 1) * LH - 22.6
q.show_pdf_page(pymupdf.Rect(0, 118 + dy, W, 665 + dy), src, 56, clip=pymupdf.Rect(0, 118, W, 665))
out.insert_pdf(src, from_page=57)
out.set_metadata(src.metadata)
toc = src.get_toc(simple=False)
if toc: out.set_toc(toc)
out.save(out_path, garbage=3, deflate=True)
print("trang:", out.page_count, "| dòng đoạn văn:", len(out_lines), "| rows:", rows)
