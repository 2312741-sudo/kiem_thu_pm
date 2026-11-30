// Sinh docs/cuoi-ky/BAO_CAO_RUT_GON_R05-K15.docx: bản rút gọn của báo cáo cuối kỳ, cùng định dạng (mẫu đồ án Khoa CNTT – ĐH Đà Lạt).
// Số liệu lấy từ báo cáo đầy đủ, docs/DEFECTS.md, docs/DANH_GIA_RUI_RO.md, docs/QUY_TRINH_TEST.md và docs/cuoi-ky/phieu-danh-gia-cheo.json.
// Chạy: NODE_PATH=<nơi cài docx> node tools/build-docx-rut-gon.cjs
const fs = require("fs");
const path = require("path");
const {
  AlignmentType, BorderStyle, Document, Header, HeadingLevel, ImageRun, Packer, PageNumber, Paragraph,
  SequentialIdentifier, ShadingType, TabStopType, Table, TableCell, TableOfContents, TableRow, TextRun, WidthType, VerticalAlign,
} = require("docx");

const root = path.resolve(__dirname, "..");
const FIG = (n) => path.join(root, "docs", "figures", n);
const FONT = "Times New Roman";
const MONO = "Courier New";
const TEXT_W = 11906 - 1985 - 1134;

let REF = {}, COUNT = { Hình: 0, Bảng: 0 };
const resolveRefs = (t) => t.replace(/\[\[(fig|tbl):([\w-]+)\]\]/g, (_, k, id) => REF[`${k}:${id}`] ?? "?");
function runs(text, base = {}) {
  text = resolveRefs(text);
  const out = []; let last = 0;
  for (const m of text.matchAll(/(\*\*[^*]+\*\*|`[^`]+`)/g)) {
    if (m.index > last) out.push(new TextRun({ text: text.slice(last, m.index), font: FONT, ...base }));
    const t = m[0];
    if (t.startsWith("**")) out.push(new TextRun({ text: t.slice(2, -2), bold: true, font: FONT, ...base }));
    else out.push(new TextRun({ text: t.slice(1, -1), font: MONO, ...base, size: (base.size ?? 26) - 2 }));
    last = m.index + t.length;
  }
  if (last < text.length) out.push(new TextRun({ text: text.slice(last), font: FONT, ...base }));
  return out;
}
const P = (t) => new Paragraph({ alignment: AlignmentType.JUSTIFIED, indent: { firstLine: 720 }, children: runs(t) });
const B = (t) => new Paragraph({ alignment: AlignmentType.JUSTIFIED, indent: { left: 540, hanging: 270 }, children: runs(`-\t${t}`), tabStops: [{ type: TabStopType.LEFT, position: 540 }] });
const L = (n, t) => new Paragraph({ alignment: AlignmentType.JUSTIFIED, indent: { left: 540, hanging: 540 }, children: runs(`${n}\t${t}`), tabStops: [{ type: TabStopType.LEFT, position: 540 }] });
const H1 = (t, pb = true) => new Paragraph({ heading: HeadingLevel.HEADING_1, pageBreakBefore: pb, children: [new TextRun({ text: t, font: FONT })] });
const H2 = (t) => new Paragraph({ heading: HeadingLevel.HEADING_2, children: [new TextRun({ text: t, font: FONT })] });
const spacer = () => new Paragraph({ spacing: { after: 0, line: 240, lineRule: "auto" }, children: [] });
function caption(label, text, key) {
  COUNT[label] += 1;
  if (key) REF[`${label === "Hình" ? "fig" : "tbl"}:${key}`] = `${label} ${COUNT[label]}`;
  return new Paragraph({ style: "Caption", alignment: AlignmentType.CENTER, keepLines: true,
    children: [new TextRun({ text: `${label} `, font: FONT, italics: true }), new SequentialIdentifier(label), new TextRun({ text: `. ${text}`, font: FONT, italics: true })] });
}
function fig(file, text, widthCm, key) {
  const data = fs.readFileSync(FIG(file));
  const w = data.readUInt32BE(16), h = data.readUInt32BE(20);
  const px = Math.round((widthCm / 2.54) * 96);
  return [new Paragraph({ alignment: AlignmentType.CENTER, keepNext: true, spacing: { before: 120, after: 60, line: 240, lineRule: "auto" },
    children: [new ImageRun({ type: "png", data, transformation: { width: px, height: Math.round((px * h) / w) }, altText: { title: text, description: text, name: file } })] }),
    caption("Hình", text, key)];
}
const border = { style: BorderStyle.SINGLE, size: 4, color: "000000" };
const borders = { top: border, bottom: border, left: border, right: border };
function table(rows, widths, text, opts = {}) {
  const size = opts.size ?? 22;
  const total = widths.reduce((a, b) => a + b, 0);
  const ws = widths.map((w) => Math.floor((w / total) * TEXT_W));
  ws[ws.length - 1] += TEXT_W - ws.reduce((a, b) => a + b, 0);
  const t = new Table({ width: { size: TEXT_W, type: WidthType.DXA }, columnWidths: ws,
    rows: rows.map((r, ri) => new TableRow({ cantSplit: true, tableHeader: ri === 0,
      children: r.map((c, ci) => new TableCell({ borders, width: { size: ws[ci], type: WidthType.DXA }, verticalAlign: VerticalAlign.CENTER,
        margins: { top: 40, bottom: 40, left: 90, right: 90 }, shading: ri === 0 ? { type: ShadingType.CLEAR, fill: "D9D9D9" } : undefined,
        children: String(c).split("\n").map((line) => new Paragraph({ spacing: { after: 0, line: 252, lineRule: "auto" }, keepNext: ri === 0,
          alignment: opts.center?.includes(ci) ? AlignmentType.CENTER : AlignmentType.LEFT, children: runs(line, { size, bold: ri === 0 ? true : undefined }) })) })) })) });
  return [t, caption("Bảng", text, opts.key), spacer()];
}

// ---------- bìa ----------
const center = (text, o = {}) => new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: o.after ?? 120, line: 276, lineRule: "auto" }, children: [new TextRun({ text, font: FONT, bold: o.bold, italics: o.italics, size: o.size ?? 28 })] });
const cover = [
  center("TRƯỜNG ĐẠI HỌC ĐÀ LẠT", { bold: true, size: 30 }),
  center("KHOA CÔNG NGHỆ THÔNG TIN", { bold: true, size: 30, after: 1500 }),
  center("BÁO CÁO CUỐI KỲ (BẢN RÚT GỌN)", { bold: true, size: 34, after: 200 }),
  center("MÔN KIỂM THỬ PHẦN MỀM", { bold: true, size: 30, after: 600 }),
  center("KIỂM THỬ RACE CONDITION", { bold: true, size: 36, after: 60 }),
  center("CHO HỆ THỐNG ĐẶT LỊCH CAL.COM", { bold: true, size: 36, after: 120 }),
  center("Đề tài R05-K15 · Nhóm 14", { size: 28, after: 1500 }),
  new Paragraph({ indent: { left: 1400 }, spacing: { after: 120 }, children: [new TextRun({ text: "Giảng viên: ", font: FONT, size: 28 }), new TextRun({ text: "Nguyễn Thế Lâm", font: FONT, size: 28, bold: true })] }),
  new Paragraph({ indent: { left: 1400 }, spacing: { after: 60 }, children: [new TextRun({ text: "Sinh viên thực hiện:", font: FONT, size: 28 })] }),
  ...["2312741 – Nguyễn Thanh Tâm", "2312800 – Võ Công Vinh", "2312774 – Nguyễn Đức Tín", "2312796 – Ngô Quốc Trường Vĩ"].map((s) => new Paragraph({ indent: { left: 2000 }, spacing: { after: 60 }, children: [new TextRun({ text: s, font: FONT, size: 28 })] })),
  new Paragraph({ spacing: { before: 1300 }, alignment: AlignmentType.CENTER, children: [new TextRun({ text: "Đà Lạt, tháng 11 năm 2026", font: FONT, size: 28 })] }),
];

const pv = JSON.parse(fs.readFileSync(path.join(root, "docs", "cuoi-ky", "phieu-danh-gia-cheo.json"), "utf8"));
const avg = pv.phieu[0].danh_gia.map((_, i) => pv.phieu.reduce((s, p) => s + p.danh_gia[i].pct, 0) / pv.phieu.length);

function buildBody() {
  const b = [];
  b.push(new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 300 }, children: [new TextRun({ text: "MỤC LỤC", font: FONT, bold: true, size: 32 })] }));
  b.push(new TableOfContents("Mục lục", { hyperlink: true, headingStyleRange: "1-2" }));

  b.push(H1("MỞ ĐẦU"));
  b.push(P("Hệ thống đặt lịch hẹn cho phép chủ lịch công bố các khung giờ trống và để khách tự chọn giờ. Yêu cầu quan trọng nhất là một giờ chỉ được giao cho đúng một người. Yêu cầu này dễ đạt khi các lượt đặt đến lần lượt, nhưng khi nhiều khách bấm đặt lịch trong cùng một phần giây, hệ thống phải xử lý đồng thời nhiều yêu cầu cùng tranh một tài nguyên. Nếu xử lý không an toàn, hai khách có thể cùng giữ một giờ mà không ai được cảnh báo."));
  b.push(P("Nhóm thực hiện đề tài R05-K15: kiểm thử race condition cho Cal.com v6.2.0, một hệ thống đặt lịch mã nguồn mở. Nhóm dựng hệ thống trên máy cá nhân, thiết kế 20 test case quanh các tính chất dữ liệu phải luôn đúng, chạy đồng thời bằng k6 và kiểm tra trực tiếp trong cơ sở dữ liệu. Kết quả: 13 test case phát hiện lỗi, tìm được 11 lỗi, cả 11 đều tái hiện được bằng lệnh `curl` độc lập."));
  b.push(P("Đây là bản rút gọn của báo cáo cuối kỳ: giữ đủ các phần A đến H của đề bài nhưng chỉ nêu nội dung chính. Chi tiết từng test case, kết quả từng vòng và phân tích mã nguồn nằm trong báo cáo đầy đủ và kho mã nguồn https://github.com/2312741-sudo/kiem_thu_pm."));

  // ===== CHƯƠNG 1
  b.push(H1("CHƯƠNG 1. TỔNG QUAN VỀ ĐỀ TÀI"));
  b.push(H2("1.1. Giới thiệu và lý do chọn đề tài"));
  b.push(P("Cal.com là phần mềm đặt lịch hẹn mã nguồn mở, tương tự Calendly, viết bằng TypeScript trên Next.js, dùng Prisma và PostgreSQL. Giờ hẹn của chủ lịch là tài nguyên hữu hạn, đúng loại nghiệp vụ dễ bị đặt trùng (double booking) khi có nhiều yêu cầu đồng thời. Đề bài ghi chú R05 \"đặc biệt phù hợp kiểm thử stateful và concurrency\", và phụ lục 3 khuyên ghép kỹ thuật K15 với chức năng đặt chỗ."));
  b.push(H2("1.2. Mục tiêu"));
  b.push(L("1)", "Dựng Cal.com chạy trên máy cá nhân và chạy được ba luồng nghiệp vụ: đặt, đổi, hủy lịch."));
  b.push(L("2)", "Xác định các tính chất dữ liệu phải luôn đúng (invariant) và thiết kế test case kiểm tra chúng."));
  b.push(L("3)", "Viết bộ test tự động gửi yêu cầu đồng thời, kiểm tra dữ liệu trong cơ sở dữ liệu sau mỗi vòng."));
  b.push(L("4)", "Phát hiện lỗi, tái hiện độc lập và tìm nguyên nhân gốc tới từng hàm trong mã Cal.com."));
  b.push(H2("1.3. Phạm vi"));
  b.push(...table([
    ["Trong phạm vi", "Ngoài phạm vi"],
    ["Đặt lịch, đổi lịch, hủy lịch qua API web", "Giao diện người dùng"],
    ["Cuộc hẹn có ghế, cuộc hẹn cần xác nhận", "API v2 (NestJS), lịch nhóm, phân công vòng tròn"],
    ["Giới hạn số booking theo ngày, tuần; thời lượng; thời gian đệm; số booking mỗi người đặt", "Tích hợp Google/Outlook Calendar, thanh toán"],
  ], [6, 6], "Phạm vi kiểm thử"));

  // ===== CHƯƠNG 2
  b.push(H1("CHƯƠNG 2. CƠ SỞ LÝ THUYẾT"));
  b.push(H2("2.1. Race condition và lỗi TOCTOU"));
  b.push(P("Race condition xảy ra khi kết quả của hệ thống phụ thuộc vào thứ tự hoặc thời điểm các tác vụ song song truy cập cùng một tài nguyên. Dạng phổ biến trong ứng dụng web là TOCTOU (time-of-check to time-of-use): chương trình đọc dữ liệu để kiểm tra điều kiện, rồi mới ghi dựa trên kết quả đọc. Nếu một yêu cầu khác chen vào giữa hai bước, điều kiện đã thay đổi nhưng lệnh ghi vẫn chạy ([[fig:toctou]])."));
  b.push(...fig("hinh-toctou.png", "Hai yêu cầu cùng đọc \"còn trống\" trước khi yêu cầu kia kịp ghi", 14, "toctou"));
  b.push(P("Loại lỗi này khó phát hiện vì không tất định, cửa sổ thời gian rất hẹp, phản hồi HTTP vẫn báo thành công, và kiểm thử chức năng thông thường gửi yêu cầu lần lượt nên luôn cho kết quả đúng."));
  b.push(H2("2.2. Kiểm thử đồng thời (K15)"));
  b.push(P("Kỹ thuật K15 tạo nhiều yêu cầu đồng thời để tìm lỗi đặt trùng hoặc mất cập nhật. Đề bài yêu cầu xác định invariant, có ít nhất 3 kịch bản race và phải kiểm tra tính nhất quán dữ liệu ở cơ sở dữ liệu. Nhóm triển khai bốn thành phần:"));
  b.push(B("**Invariant:** tính chất dữ liệu luôn phải đúng bất kể thứ tự yêu cầu, ví dụ I1: một chủ lịch không có hai booking hiệu lực chồng giờ."));
  b.push(B("**Tạo tải đồng thời:** k6, mỗi người dùng ảo gửi đúng một yêu cầu, tất cả chờ đến cùng một mốc thời gian rồi mới gửi."));
  b.push(B("**Oracle là cơ sở dữ liệu:** sau mỗi vòng, truy vấn PostgreSQL để kiểm invariant, không dựa vào mã HTTP."));
  b.push(B("**Đối chứng tuần tự:** gửi lại đúng các yêu cầu đó lần lượt, để phân biệt lỗi race với lỗi logic."));
  b.push(H2("2.3. Cơ chế chống race trong cơ sở dữ liệu"));
  b.push(...table([
    ["Cơ chế", "Cách hoạt động", "Giới hạn"],
    ["Ràng buộc UNIQUE", "Cấm hai dòng trùng khóa", "Chỉ chặn trùng khít"],
    ["Ràng buộc loại trừ (exclusion constraint)", "Cấm hai khoảng thời gian giao nhau của cùng chủ lịch", "Cần ánh xạ mã lỗi 23P01"],
    ["`SELECT … FOR UPDATE`", "Khóa dòng đã đọc tới hết giao dịch", "Không khóa được giờ còn trống (chưa có dòng)"],
    ["Advisory lock", "Khóa theo khóa logic, ví dụ chủ lịch và ngày", "Phải tự chọn khóa đúng"],
    ["Mức cô lập SERIALIZABLE", "Cơ sở dữ liệu tự phát hiện xung đột", "Phải viết vòng thử lại"],
  ], [3.4, 5, 3.6], "Các cơ chế chống race condition", { size: 22 }));

  // ===== CHƯƠNG 3
  b.push(H1("CHƯƠNG 3. PHÂN TÍCH VÀ THIẾT KẾ KIỂM THỬ"));
  b.push(H2("3.1. Kiến trúc và luồng đặt lịch"));
  b.push(P("Một yêu cầu đặt lịch đi qua bốn lớp: route `POST /api/book/event` của Next.js, lớp nghiệp vụ `RegularBookingService`, Prisma và PostgreSQL ([[fig:kien-truc]]). Trong lớp nghiệp vụ, bước kiểm tra (`ensureAvailableUsers`, kiểm tra giới hạn) và bước ghi (`createBooking`) tách rời nhau, không có giao dịch hay khóa bao trùm. Đây là chỗ nhóm tập trung kiểm thử."));
  b.push(...fig("hinh-kien-truc.png", "Các module liên quan trực tiếp tới kiểm thử", 14.5, "kien-truc"));
  b.push(H2("3.2. Invariant"));
  b.push(...table([
    ["ID", "Tính chất luôn phải đúng"],
    ["I1", "Một chủ lịch không có hai booking hiệu lực chồng giờ"],
    ["I2 / I2b", "Không vượt số ghế; còn ghế thì người đặt không bị từ chối"],
    ["I3", "Một giờ có tối đa một booking chờ xác nhận"],
    ["I4", "Một booking gốc sinh tối đa một booking mới hiệu lực khi đổi lịch"],
    ["I5", "Hủy báo thành công thì không còn booking hiệu lực; mỗi booking chỉ hủy thành công một lần"],
    ["I6", "Số booking trong ngày hoặc tuần không vượt giới hạn"],
    ["I7", "Không có lỗi 5xx, hết thời gian chờ hay mất kết nối"],
    ["I8", "Hai booking liền kề cách nhau ít nhất bằng thời gian đệm"],
    ["I9", "Tổng thời lượng booking trong ngày không vượt giới hạn"],
    ["I10", "Một người đặt không vượt số booking đang hoạt động cho phép"],
    ["I11", "Một email chỉ chiếm tối đa một ghế trong một giờ"],
    ["I12", "Các giờ độc lập không ảnh hưởng nhau: mọi yêu cầu hợp lệ đều thành công"],
  ], [1.6, 10.4], "Các invariant được kiểm tra", { key: "invariant" }));
  b.push(H2("3.3. Test case"));
  b.push(P("Nhóm thiết kế 20 test case, mỗi test case chạy 10 vòng, mỗi vòng dùng một ngày riêng ([[tbl:tc]]). Dữ liệu test gồm chủ lịch `k15host` (rảnh 24/7) và 9 loại cuộc hẹn tạo bằng `fixtures.sql`."));
  b.push(...table([
    ["TC", "Tình huống (gửi đồng thời)", "Kết quả mong đợi", "Inv."],
    ["01", "10 người đặt cùng một giờ", "1 thành công, 9 bị từ chối", "I1"],
    ["02", "10 người đặt các giờ chồng nhau, lệch vài phút", "Chỉ 1 booking hiệu lực", "I1"],
    ["03", "6 người tranh 3 ghế của giờ còn trống", "3 thành công", "I2, I2b"],
    ["04", "6 người tranh 2 ghế còn lại", "2 thành công, không vượt 3 ghế", "I2"],
    ["05", "10 người đặt cuộc hẹn cần xác nhận", "Chỉ 1 booking chờ xác nhận", "I3"],
    ["06", "5 lệnh đổi lịch cùng một booking", "1 lệnh thành công", "I4"],
    ["07", "Hủy và đổi lịch cùng lúc", "Không thể cả hai cùng thành công", "I5"],
    ["08", "8 người đặt 8 giờ, giới hạn 1 booking/ngày", "Chỉ 1 thành công", "I6"],
    ["09", "Hai booking cùng đổi sang một giờ", "1 thành công, 1 bị từ chối", "I1"],
    ["10", "Đổi lịch tranh giờ với người đặt mới", "Chỉ 1 giữ được giờ", "I1"],
    ["11", "6 người đặt giờ sát nhau, đệm 30 phút", "Các booking cách nhau ≥ 30 phút", "I8"],
    ["12", "6 người đặt, giới hạn 30 phút/ngày", "Chỉ 1 thành công", "I9"],
    ["13", "6 người đặt 6 ngày, giới hạn 1 booking/tuần", "Chỉ 1 thành công", "I6"],
    ["14", "1 email đặt 6 giờ, giới hạn 1/người", "Chỉ 1 booking", "I10"],
    ["15", "6 lệnh hủy cùng một booking", "Đúng 1 lệnh thành công", "I5"],
    ["16", "1 email đặt 6 lần vào cuộc hẹn có ghế", "Email chiếm đúng 1 ghế", "I11"],
    ["17", "Cuộc hẹn 30 và 60 phút cùng giờ bắt đầu", "Chỉ 1 booking hiệu lực", "I1"],
    ["18", "30 người đặt cùng một giờ (tải cao)", "1 thành công, không có 5xx", "I1, I7"],
    ["19", "20 người đặt 20 giờ không chồng nhau", "Cả 20 thành công", "I12"],
    ["20", "Hủy booking cũ và đặt mới đúng giờ đó", "Không có 2 booking cùng giờ", "I1"],
  ], [0.9, 5.4, 4.3, 1.4], "Danh sách 20 test case", { key: "tc", size: 21, center: [0, 3] }));
  b.push(H2("3.4. Quy trình và tiêu chí đánh giá"));
  b.push(P("Quy trình gồm bảy bước: đọc mã tìm chỗ \"kiểm tra rồi mới ghi\", chọn invariant, thiết kế test case, chuẩn bị dữ liệu, chạy đồng thời và tuần tự đối chứng, kiểm invariant trong cơ sở dữ liệu, phân tích nguyên nhân gốc ([[fig:quy-trinh]])."));
  b.push(...fig("hinh-quy-trinh.png", "Quy trình kiểm thử", 15, "quy-trinh"));
  b.push(B("Một vòng **đạt** khi mọi invariant của test case đúng và không có lỗi 5xx; test case đạt khi cả 10 vòng đạt."));
  b.push(B("Là **lỗi race** khi chạy đồng thời sai nhưng chạy tuần tự đúng; sai ở cả hai chế độ là **lỗi logic**."));
  b.push(P("Trước khi viết test case, nhóm chấm rủi ro theo khu vực chức năng (khả năng × ảnh hưởng, mỗi thang 1–5) để quyết định chỗ cần nhiều test case; sau khi có kết quả thì chấm lại cho từng lỗi."));

  // ===== CHƯƠNG 4
  b.push(H1("CHƯƠNG 4. THỰC HIỆN KIỂM THỬ VÀ KẾT QUẢ"));
  b.push(H2("4.1. Môi trường"));
  b.push(...table([
    ["Thành phần", "Phiên bản"],
    ["Cal.com", "tag v6.2.0, commit `1c193cca8682b33b9866c792186033f7ef886682`"],
    ["Node.js, Yarn", "22.x, 4.12.0"],
    ["PostgreSQL", "16 (`max_connections=300`)"],
    ["k6, driver pg", "2.3.0, 8.x"],
    ["Máy chạy", "MacBook Apple Silicon (chính thức); Windows 11 (chạy lại)"],
  ], [3.4, 8.6], "Môi trường và phiên bản được cố định"));
  b.push(P("Bộ test nằm trong thư mục `race-tests/` (khoảng 1 600 dòng Node.js, k6, SQL, bash). Chạy lại toàn bộ 20 test case bằng `npm run race` và `npm run race -- --mode sequential`, mất khoảng 8 phút. Hướng dẫn cài đặt từ máy sạch nằm trong `README.md`."));
  b.push(H2("4.2. Kết quả"));
  b.push(P("Chạy đồng thời, 13 trên 20 test case phát hiện lỗi, mỗi test case vi phạm cả 10/10 vòng; chạy tuần tự thì 19/20 đạt ([[fig:ket-qua]]). Bảy test case đạt ở cả hai chế độ (TC-01, 04, 09, 10, 18, 19, 20) cho thấy bộ test không báo lỗi giả. Chạy lại trên máy Windows 11 cho kết quả khớp 20/20 với macOS."));
  b.push(...fig("hinh-ket-qua-20.png", "Số vòng vi phạm của 20 test case ở hai chế độ", 15, "ket-qua"));
  b.push(P("Chỉ cần 2 yêu cầu đồng thời là lỗi đã xảy ra (vẫn vi phạm 10/10 vòng). Đo độ trễ giữa hai yêu cầu cho thấy cửa sổ race khoảng 30–60 ms: lệch dưới 30 ms thì 100% vòng vi phạm, từ 60 ms trở lên thì không còn vi phạm."));
  b.push(H2("4.3. Lỗi tìm được và nguyên nhân gốc"));
  b.push(...table([
    ["Lỗi", "Hiện tượng", "Nguyên nhân gốc (mã Cal.com)", "Rủi ro"],
    ["D1", "Chủ lịch bị đặt chồng giờ khi các giờ lệch nhau hoặc khác độ dài (TC-02, 17)", "`ensureAvailableUsers` đọc lịch bận rồi mới ghi; `UNIQUE(idempotencyKey)` chỉ chặn giờ trùng khít", "25"],
    ["D6", "Vượt giới hạn 1 booking/ngày hoặc /tuần: 8 booking một ngày (TC-08, 13)", "`checkBookingLimits` đếm rồi mới ghi, không khóa", "20"],
    ["D4", "Booking đã đổi lịch vẫn đổi tiếp được (lỗi logic, TC-06)", "Trạng thái \"đã hủy + đã đổi lịch\" mang hai nghĩa", "16"],
    ["D8", "Tổng thời lượng 180 phút so với giới hạn 30 phút/ngày (TC-12)", "`checkDurationLimits` cộng thời lượng rồi mới ghi", "15"],
    ["D3", "Nhiều booking chờ xác nhận cho cùng một giờ (TC-05)", "Khóa chống trùng để rỗng với booking chờ xác nhận", "12"],
    ["D7", "Bỏ qua thời gian đệm 30 phút (TC-11)", "Đệm chỉ tính ở bước đọc lịch bận", "12"],
    ["D9", "Một người có 6 booking hoạt động, giới hạn 1 (TC-14)", "`checkActiveBookingsLimitForBooker` đếm rồi mới ghi", "12"],
    ["D10", "Hủy 6 lần đều thành công, gửi 12 email thay vì 2 (TC-15)", "Cập nhật chỉ theo `uid`, không điều kiện trạng thái", "12"],
    ["D2", "Còn ghế nhưng người đặt bị từ chối (TC-03)", "`handleSeats` kiểm tra trước khi khóa", "8"],
    ["D5", "Hủy và đổi lịch cùng lúc đều thành công (TC-07)", "Booking gốc cập nhật theo `id`, không kiểm tra lại", "8"],
    ["D11", "Một email chiếm 2 ghế (TC-16)", "Kiểm tra email trước `FOR UPDATE`, không kiểm tra lại", "6"],
  ], [1, 4.6, 5, 1.2], "Các lỗi tìm được, xếp theo điểm rủi ro", { key: "loi", size: 20, center: [0, 3] }));
  b.push(P("Ngoài ra có hai quan sát: vượt giới hạn trả mã 401 thay vì 403 (O1), và `uid` booking sinh từ tên, giờ và mili-giây nên có thể trùng (O2). Mấu chốt chung của 10 lỗi race là \"kiểm tra rồi mới ghi\" mà giữa hai bước không có khóa. Hệ thống không sập (30 yêu cầu đồng thời không có 5xx), nhưng dữ liệu sai âm thầm trong khi vẫn trả HTTP 200."));
  b.push(H2("4.4. Kiểm chứng"));
  b.push(B("**Tái hiện độc lập:** cả 11 lỗi tái hiện bằng `curl` thuần, không dùng k6 hay bộ test."));
  b.push(B("**Đối chiếu mã nguồn:** 13/13 mục (D1–D11, O1, O2) khớp đúng tệp và dòng mã trong Cal.com v6.2.0."));
  b.push(B("**Thí nghiệm khắc phục trên cơ sở dữ liệu test:** thêm ràng buộc loại trừ thì TC-02, 05, 17 hết chồng giờ nhưng bên thua nhận HTTP 500, vì Cal.com chưa ánh xạ mã lỗi `23P01`; thêm chỉ mục duy nhất theo người tham dự thì TC-16 chuyển từ sai 10/10 sang đạt 10/10. Ràng buộc loại trừ không sửa được D6, vì đây là bài toán đếm, cần advisory lock theo chủ lịch và ngày."));
  b.push(H2("4.5. Đánh giá rủi ro và chi phí"));
  b.push(P("Rủi ro được chấm bằng khả năng xảy ra × mức ảnh hưởng ([[fig:rui-ro]]). Hai lỗi nghiêm trọng nhất là D1 (25 điểm) và D6 (20 điểm). Ảnh hưởng tới hoàn tiền của D10 chưa được kiểm chứng vì cần tích hợp thanh toán."));
  b.push(...fig("hinh-ma-tran-rui-ro.png", "Ma trận rủi ro của các lỗi D1–D11", 12, "rui-ro"));
  b.push(P("Chi phí bằng tiền là 0 đồng: mọi công cụ đều miễn phí, chạy trên máy cá nhân. Tổng cộng mọi lần chạy gửi 8 940 yêu cầu, khoảng 33 phút máy."));
  b.push(H2("4.6. Phân công và đóng góp"));
  b.push(P(`Phân công dưới đây là việc thực tế, đã được các thành viên xác nhận qua phiếu đánh giá chéo ngày ${pv.ngay}; phần trăm đóng góp là trung bình của bốn phiếu ([[tbl:dong-gop]]). Nhóm quản lý công việc bằng GitHub Projects (18 thẻ) và lưu mã nguồn, kết quả trên GitHub.`));
  b.push(...table([
    ["Thành viên", "Công việc", "Đóng góp"],
    ["Nguyễn Thanh Tâm\n2312741", "Dựng Cal.com, CSDL, seed data; mở rộng và chạy 20 test case trên macOS; CI; viết báo cáo, đóng gói bài nộp", `${avg[0]}%`],
    ["Võ Công Vinh\n2312800", "Đọc mã, vẽ kiến trúc; phân tích và đối chiếu nguyên nhân gốc với mã nguồn; thí nghiệm khắc phục; slide bảo vệ", `${avg[1]}%`],
    ["Nguyễn Đức Tín\n2312774", "Rà soát 20 test case so với mã bộ test; đề xuất bổ sung assertion", `${avg[2]}%`],
    ["Ngô Quốc Trường Vĩ\n2312796", "Chạy lại 20 test case trên Windows 11 ở hai chế độ; ghi kết quả gốc", `${avg[3]}%`],
  ], [3.2, 7.2, 1.6], "Phân công và đóng góp của từng thành viên", { key: "dong-gop", center: [2] }));

  // ===== KẾT LUẬN
  b.push(H1("KẾT LUẬN"));
  b.push(P("Nhóm đã dựng Cal.com v6.2.0 trên hai máy, thiết kế 20 test case với 12 invariant và tìm được 11 lỗi (10 lỗi race, 1 lỗi logic), mỗi lỗi đều tái hiện được, có nguyên nhân gốc tới tên hàm và được kiểm chứng bằng thí nghiệm. Kết luận chính: Cal.com không sập khi bị gửi đồng thời nhưng dữ liệu sai âm thầm; muốn sửa phải làm ở cả cơ sở dữ liệu (ràng buộc, khóa) lẫn tầng xử lý lỗi."));
  b.push(B("**Hạn chế:** chưa sửa mã Cal.com và chưa báo lỗi cho nhà phát triển; chạy chế độ phát triển trên một máy; chưa kiểm qua giao diện; assertion trong bộ test có thể chặt hơn (theo bản rà soát test case)."));
  b.push(B("**Hướng phát triển:** viết bản sửa (ràng buộc loại trừ kèm ánh xạ lỗi, advisory lock theo chủ lịch) rồi chạy lại bộ test; minh họa D1 qua giao diện bằng Playwright; báo lỗi cho Cal.com kèm bộ tái hiện `curl`."));

  b.push(H1("TÀI LIỆU THAM KHẢO"));
  for (const r of [
    "[1] Cal.com. (n.d.). cal.com [Mã nguồn]. GitHub. https://github.com/calcom/cal.com",
    "[2] Grafana Labs. (n.d.). Grafana k6 documentation. https://grafana.com/docs/k6/latest/",
    "[3] The PostgreSQL Global Development Group. (n.d.). PostgreSQL 16 Documentation: Constraints. https://www.postgresql.org/docs/16/ddl-constraints.html",
    "[4] The PostgreSQL Global Development Group. (n.d.). PostgreSQL 16 Documentation: Explicit Locking. https://www.postgresql.org/docs/16/explicit-locking.html",
    "[5] MITRE. (n.d.). CWE-367: Time-of-check Time-of-use (TOCTOU) Race Condition. https://cwe.mitre.org/data/definitions/367.html",
    "[6] Nguyễn Thế Lâm. (2026). Hướng dẫn thực hiện đề tài môn Kiểm thử phần mềm [Tài liệu môn học]. Trường Đại học Đà Lạt.",
  ]) b.push(new Paragraph({ indent: { left: 540, hanging: 540 }, children: runs(r) }));
  return b;
}

buildBody(); COUNT = { Hình: 0, Bảng: 0 };
const body = buildBody();

const pageProps = () => ({ page: { size: { width: 11906, height: 16838 }, margin: { top: 1418, bottom: 1134, left: 1985, right: 1134, header: 700, footer: 500 } } });
const doc = new Document({
  creator: "Nhóm 14 – R05-K15",
  title: "Báo cáo cuối kỳ R05-K15 (bản rút gọn)",
  features: { updateFields: true },
  styles: {
    default: { document: { run: { font: FONT, size: 26 }, paragraph: { spacing: { line: 360, after: 120 } } } },
    paragraphStyles: [
      { id: "Heading1", name: "Heading 1", basedOn: "Normal", next: "Normal", quickFormat: true, run: { font: FONT, size: 32, bold: true, color: "000000" }, paragraph: { alignment: AlignmentType.CENTER, spacing: { before: 0, after: 300, line: 360, lineRule: "auto" }, outlineLevel: 0, keepNext: true } },
      { id: "Heading2", name: "Heading 2", basedOn: "Normal", next: "Normal", quickFormat: true, run: { font: FONT, size: 26, bold: true, color: "000000" }, paragraph: { spacing: { before: 240, after: 120, line: 360, lineRule: "auto" }, outlineLevel: 1, keepNext: true } },
      { id: "Caption", name: "caption", basedOn: "Normal", next: "Normal", quickFormat: true, run: { font: FONT, size: 24, italics: true }, paragraph: { alignment: AlignmentType.CENTER, spacing: { before: 60, after: 200, line: 276, lineRule: "auto" } } },
    ],
  },
  sections: [
    { properties: pageProps(), children: cover },
    { properties: pageProps(),
      headers: { default: new Header({ children: [new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 0 }, children: [new TextRun({ children: [PageNumber.CURRENT], font: FONT, size: 26 })] })] }) },
      children: body },
  ],
});
Packer.toBuffer(doc).then((buf) => {
  const out = path.join(root, "docs", "cuoi-ky", "BAO_CAO_RUT_GON_R05-K15.docx");
  fs.writeFileSync(out, buf);
  console.log("wrote", out, buf.length);
});
