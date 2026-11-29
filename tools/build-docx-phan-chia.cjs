// Sinh docs/cuoi-ky/PHAN_CHIA_CONG_VIEC_VA_PEER_REVIEW.docx: bản phân chia công việc, đóng góp và mẫu đánh giá chéo.
// Không điền sẵn điểm đánh giá hay giờ làm: những mục đó do từng thành viên tự ghi.
// Chạy: NODE_PATH=<nơi cài docx> node tools/build-docx-phan-chia.cjs
const fs = require("fs");
const path = require("path");
const { execSync } = require("child_process");
const { AlignmentType, BorderStyle, Document, Packer, Paragraph, ShadingType, Table, TableCell, TableRow, TextRun, VerticalAlign, WidthType, PageBreak } = require("docx");

const root = path.resolve(__dirname, "..");
const FONT = "Times New Roman";
const TEXT_W = 11906 - 1985 - 1134;
const run = (t, o = {}) => new TextRun({ text: t, font: FONT, size: 26, ...o });
const P = (t, o = {}) => new Paragraph({ alignment: AlignmentType.JUSTIFIED, spacing: { after: 100 }, ...o, children: Array.isArray(t) ? t : [run(t)] });
const B = (t) => new Paragraph({ indent: { left: 540, hanging: 270 }, spacing: { after: 60 }, alignment: AlignmentType.JUSTIFIED, children: [run("-\t" + t)] });
const H = (t) => new Paragraph({ spacing: { before: 240, after: 120 }, keepNext: true, children: [run(t, { bold: true, size: 28 })] });
const center = (t, o = {}) => new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: o.after ?? 80 }, children: [run(t, { bold: o.bold, size: o.size ?? 26 })] });
const border = { style: BorderStyle.SINGLE, size: 4, color: "000000" };
const borders = { top: border, bottom: border, left: border, right: border };
function table(rows, widths, { size = 22, minH } = {}) {
  const total = widths.reduce((a, b) => a + b, 0);
  const ws = widths.map((w) => Math.floor((w / total) * TEXT_W));
  ws[ws.length - 1] += TEXT_W - ws.reduce((a, b) => a + b, 0);
  return new Table({
    width: { size: TEXT_W, type: WidthType.DXA },
    columnWidths: ws,
    rows: rows.map((r, ri) => new TableRow({
      cantSplit: true,
      height: ri > 0 && minH ? { value: minH, rule: "atLeast" } : undefined,
      children: r.map((c, ci) => new TableCell({
        borders, width: { size: ws[ci], type: WidthType.DXA }, verticalAlign: VerticalAlign.CENTER,
        margins: { top: 50, bottom: 50, left: 90, right: 90 },
        shading: ri === 0 ? { type: ShadingType.CLEAR, fill: "D9D9D9" } : undefined,
        children: String(c).split("\n").map((l) => new Paragraph({ spacing: { after: 0, line: 252 }, children: [run(l, { size, bold: ri === 0 })] })),
      })),
    })),
  });
}
const gap = () => new Paragraph({ spacing: { after: 60 }, children: [] });

// ----- dữ liệu thật từ Git (đo tại GIT_STAT_REV, mặc định HEAD)
const rev = process.env.GIT_STAT_REV || "HEAD";
const lines = execSync("git log --format=%an%x09%ad --date=short " + rev, { cwd: root, encoding: "utf8" }).trim().split("\n");
const by = new Map();
for (const l of lines) {
  const [a, d] = l.split("\t");
  const e = by.get(a) ?? { n: 0, first: d, last: d };
  e.n += 1; if (d < e.first) e.first = d; if (d > e.last) e.last = d;
  by.set(a, e);
}
const gitRows = [["Tài khoản Git", "Số commit", "Tỉ lệ", "Commit đầu", "Commit cuối"]];
for (const [a, e] of [...by.entries()].sort((x, y) => y[1].n - x[1].n)) gitRows.push([a, String(e.n), `${Math.round((100 * e.n) / lines.length)}%`, e.first, e.last]);
const sha = execSync("git rev-parse --short " + rev, { cwd: root, encoding: "utf8" }).trim();

// ----- phiếu đánh giá chéo (chép từ PHIEU_DANH_GIA_CHEO_Nhom14.xlsx)
const pv = JSON.parse(fs.readFileSync(path.join(root, "docs", "cuoi-ky", "phieu-danh-gia-cheo.json"), "utf8"));
const names = pv.phieu[0].danh_gia.map((d) => d.thanh_vien);
const short = (n) => n.split(" ").pop();
const avg = names.map((_, i) => pv.phieu.reduce((s, p) => s + p.danh_gia[i].pct, 0) / pv.phieu.length);
const fmt = (x) => (Number.isInteger(x) ? String(x) : x.toFixed(1).replace(".", ",")) + "%";

const c = [];
c.push(center("TRƯỜNG ĐẠI HỌC ĐÀ LẠT · KHOA CÔNG NGHỆ THÔNG TIN", { bold: true }));
c.push(center("MÔN KIỂM THỬ PHẦN MỀM · GIẢNG VIÊN NGUYỄN THẾ LÂM", { after: 160 }));
c.push(center("BẢN PHÂN CHIA CÔNG VIỆC VÀ ĐÓNG GÓP CỦA TỪNG THÀNH VIÊN", { bold: true, size: 30 }));
c.push(center("(qua đánh giá chéo – peer review)", { after: 60 }));
c.push(center("Nhóm 14 · Đề tài R05-K15: kiểm thử race condition cho Cal.com v6.2.0", { bold: true, after: 200 }));

c.push(H("1. Thông tin nhóm"));
c.push(table([["Họ tên", "MSSV", "Vai trò trong nhóm"],
  ["Nguyễn Thanh Tâm", "2312741", "Môi trường, bộ test, báo cáo"],
  ["Võ Công Vinh", "2312800", "Phân tích hệ thống"],
  ["Nguyễn Đức Tín", "2312774", "Rà soát test case"],
  ["Ngô Quốc Trường Vĩ", "2312796", "Chạy test trên Windows"]], [4, 2, 4]));
c.push(gap());
c.push(P("Kho mã nguồn: https://github.com/2312741-sudo/kiem_thu_pm. Hệ thống được kiểm thử: Cal.com v6.2.0, commit 1c193cca8682b33b9866c792186033f7ef886682. Kỹ thuật: kiểm thử đồng thời (race condition) bằng k6 và kiểm tra dữ liệu trong PostgreSQL."));

c.push(H("2. Phân chia công việc và sản phẩm"));
c.push(P("Phân công dưới đây là việc thực tế mỗi người đã làm, theo phần tự xác nhận trong phiếu đánh giá chéo ngày " + pv.ngay + ". Ba thành viên đã sửa lại phân công ban đầu của nhóm (cột cuối)."));
c.push(table([
  ["Thành viên", "Công việc thực tế", "Sản phẩm (trong kho)", "Phân công ban đầu"],
  ["Nguyễn Thanh Tâm", "Dựng Cal.com, CSDL, seed data; ghim phiên bản; mở rộng và chạy bộ 20 test case trên macOS; CI GitHub Actions; tổng hợp báo cáo cuối kỳ, merge PR, đóng gói bài nộp", "README.md, race-tests/, race-tests/results/giua-ky-20-*, .github/workflows/, docs/cuoi-ky/", "Đã sửa (bổ sung CI, báo cáo, đóng gói)"],
  ["Võ Công Vinh", "Đọc mã, vẽ kiến trúc và luồng dữ liệu; phân tích và đối chiếu nguyên nhân gốc D1–D11, O1–O2 với mã Cal.com v6.2.0, sửa 5 chi tiết trong DEFECTS.md; thí nghiệm khắc phục; bộ slide bảo vệ 21 trang", "docs/diagrams/kien-truc.md, docs/DEFECTS.md, docs/xac-nhan/doi-chieu-ma-nguon.md, docs/cuoi-ky/THUYET_TRINH_CUOI_KY_R05-K15.pptx", "Đúng"],
  ["Nguyễn Đức Tín", "Rà soát đối chiếu 20 test case với 20 scenario trong mã nguồn bộ test K15; đề xuất bổ sung assertion (chưa trực tiếp sửa mã test và chạy lại)", "docs/xac-nhan/ra-soat-testcase.md", "Đã sửa (không phải tác giả bộ test)"],
  ["Ngô Quốc Trường Vĩ", "Chạy lại toàn bộ 20 test case trên máy Windows 11 ở hai chế độ (khớp 20/20 với macOS); ghi REPORT.md; đưa 602 tệp kết quả gốc lên kho (không trực tiếp làm slide bảo vệ)", "race-tests/results/windows-20-race, windows-20-sequential", "Đã sửa (không làm slide, báo cáo)"],
], [2.4, 5, 3.6, 2], { size: 21 }));

c.push(H("3. Đóng góp qua đánh giá chéo (peer review)"));
c.push(P("Mỗi thành viên điền một phiếu: chia 100% đóng góp cho cả bốn người (tính cả mình) và nhận xét việc cụ thể từng người đã làm. Các phiếu được tổng hợp vào tệp " + pv.nguon + " (nộp kèm) ngày " + pv.ngay + "; số liệu dưới đây chép nguyên từ các phiếu."));
c.push(table([
  ["Người được đánh giá", ...pv.phieu.map((p) => "Phiếu " + short(p.nguoi_dien)), "Trung bình"],
  ...names.map((n, i) => [n, ...pv.phieu.map((p) => p.danh_gia[i].pct + "%"), fmt(avg[i])]),
  ["Tổng", ...pv.phieu.map((p) => p.danh_gia.reduce((s, d) => s + d.pct, 0) + "%"), fmt(avg.reduce((a, b) => a + b, 0))],
], [3.6, 1.6, 1.6, 1.6, 1.6, 2]));
c.push(gap());
c.push(P("Nhận xét của các thành viên về nhau (nguyên văn từ phiếu):"));
names.forEach((n, i) => {
  c.push(new Paragraph({ spacing: { before: 120, after: 60 }, keepNext: true, children: [run(n + " – trung bình " + fmt(avg[i]), { bold: true })] }));
  c.push(table([["Người nhận xét", "%", "Nhận xét"], ...pv.phieu.map((p) => [p.nguoi_dien + (p.nguoi_dien === n ? " (tự đánh giá)" : ""), p.danh_gia[i].pct + "%", p.danh_gia[i].nhan_xet])], [3, 1, 8.4], { size: 21 }));
});

c.push(H("4. Lịch sử Git (đo từ git log tại commit " + sha + " của nhánh main)"));
c.push(table(gitRows, [4, 1.8, 1.6, 2.6, 2.6], { size: 22 }));
c.push(gap());
c.push(P(`Tại commit ${sha}, kho có ${lines.length} commit, ${by.size === 1 ? "tất cả thuộc về một tài khoản" : "thuộc " + by.size + " tài khoản"}. Phần lớn commit thuộc tài khoản của Nguyễn Thanh Tâm (người dựng môi trường và giữ kho); số commit không phản ánh đầy đủ đóng góp của từng người nên nhóm không dùng làm căn cứ đánh giá. Đóng góp được thể hiện ở mục 2 và mục 3.`));

const doc = new Document({
  creator: "Nhóm 14 R05-K15", title: "Bản phân chia công việc và đánh giá chéo – R05-K15",
  sections: [{ properties: { page: { size: { width: 11906, height: 16838 }, margin: { top: 1134, bottom: 1134, left: 1985, right: 1134 } } }, children: c }],
});
Packer.toBuffer(doc).then((buf) => {
  const out = path.join(root, "docs", "cuoi-ky", "PHAN_CHIA_CONG_VIEC_VA_PEER_REVIEW.docx");
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, buf);
  console.log("wrote", out);
});
