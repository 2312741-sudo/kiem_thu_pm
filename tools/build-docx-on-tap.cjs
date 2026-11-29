// Tài liệu ôn tập bảo vệ cuối kỳ R05-K15: lý thuyết + câu hỏi và câu trả lời.
const fs = require("fs");
const {
  AlignmentType, BorderStyle, Document, Footer, HeadingLevel, LevelFormat, Packer, PageNumber, Paragraph,
  ShadingType, Table, TableCell, TableRow, TextRun, VerticalAlign, WidthType, TableOfContents, PageBreak,
} = require("docx");

const OUT = process.argv[2];
const FONT = "Times New Roman";
const MONO = "Courier New";
const PAGE_W = 11906, ML = 1418, MR = 1134; // A4, lề trái 2,5 cm, phải 2 cm
const TEXT_W = PAGE_W - ML - MR;

// **đậm**, `mã`
function runs(text, base = {}) {
  const out = [];
  const re = /(\*\*[^*]+\*\*|`[^`]+`)/g;
  let last = 0, m;
  while ((m = re.exec(text))) {
    if (m.index > last) out.push(new TextRun({ text: text.slice(last, m.index), ...base }));
    const t = m[0];
    if (t.startsWith("**")) out.push(new TextRun({ text: t.slice(2, -2), bold: true, ...base }));
    else out.push(new TextRun({ text: t.slice(1, -1), font: MONO, size: 22, ...base }));
    last = m.index + t.length;
  }
  if (last < text.length) out.push(new TextRun({ text: text.slice(last), ...base }));
  return out;
}
const P = (t, o = {}) => new Paragraph({ alignment: AlignmentType.JUSTIFIED, spacing: { after: 100, line: 300 }, ...o, children: runs(t) });
const B = (t, level = 0) => new Paragraph({ numbering: { reference: "bul", level }, alignment: AlignmentType.JUSTIFIED, spacing: { after: 60, line: 288 }, children: runs(t) });
const N = (t, ref) => new Paragraph({ numbering: { reference: ref, level: 0 }, alignment: AlignmentType.JUSTIFIED, spacing: { after: 60, line: 288 }, children: runs(t) });
const H1 = (t) => new Paragraph({ heading: HeadingLevel.HEADING_1, children: [new TextRun(t)] });
const H2 = (t) => new Paragraph({ heading: HeadingLevel.HEADING_2, children: [new TextRun(t)] });
const H3 = (t) => new Paragraph({ heading: HeadingLevel.HEADING_3, children: [new TextRun(t)] });
const code = (lines) => lines.map((l, i) => new Paragraph({
  shading: { type: ShadingType.CLEAR, fill: "F2F2F2" }, indent: { left: 284 },
  spacing: { after: i === lines.length - 1 ? 120 : 0, line: 240 },
  children: [new TextRun({ text: l || " ", font: MONO, size: 20 })],
}));
const note = (t) => new Paragraph({
  shading: { type: ShadingType.CLEAR, fill: "EAF1FB" }, alignment: AlignmentType.JUSTIFIED,
  border: { left: { style: BorderStyle.SINGLE, size: 18, color: "2E5C9A", space: 6 } },
  indent: { left: 170, right: 113 }, spacing: { before: 60, after: 140, line: 288 }, children: runs(t),
});

const border = { style: BorderStyle.SINGLE, size: 4, color: "808080" };
const borders = { top: border, bottom: border, left: border, right: border };
function table(rows, widths, { size = 22 } = {}) {
  const total = widths.reduce((a, b) => a + b, 0);
  const ws = widths.map((w) => Math.floor((w / total) * TEXT_W));
  ws[ws.length - 1] += TEXT_W - ws.reduce((a, b) => a + b, 0);
  return new Table({
    width: { size: TEXT_W, type: WidthType.DXA }, columnWidths: ws,
    rows: rows.map((r, ri) => new TableRow({
      tableHeader: ri === 0, cantSplit: true,
      children: r.map((c, ci) => new TableCell({
        borders, width: { size: ws[ci], type: WidthType.DXA }, verticalAlign: VerticalAlign.CENTER,
        margins: { top: 50, bottom: 50, left: 90, right: 90 },
        shading: ri === 0 ? { type: ShadingType.CLEAR, fill: "D9E2F3" } : undefined,
        children: String(c).split("\n").map((line) => new Paragraph({ spacing: { after: 0, line: 252 }, children: runs(line, { size, bold: ri === 0 ? true : undefined }) })),
      })),
    })),
  });
}
const gap = () => new Paragraph({ spacing: { after: 80 }, children: [] });

// Câu hỏi – trả lời
let qn = 0;
function QA(q, answers, tip) {
  qn += 1;
  const out = [new Paragraph({
    keepNext: true, spacing: { before: 180, after: 80 },
    shading: { type: ShadingType.CLEAR, fill: "FFF2CC" },
    children: [new TextRun({ text: `Câu ${qn}. `, bold: true, color: "7F4F00" }), ...runs(q, { bold: true })],
  })];
  for (const a of answers) out.push(a.startsWith("- ") ? B(a.slice(2)) : P(a));
  if (tip) out.push(note("Mẹo trả lời: " + tip));
  return out;
}

const c = [];
// ---------------- Trang bìa
c.push(new Paragraph({ alignment: AlignmentType.CENTER, spacing: { before: 600, after: 60 }, children: [new TextRun({ text: "TRƯỜNG ĐẠI HỌC ĐÀ LẠT · KHOA CÔNG NGHỆ THÔNG TIN", bold: true })] }));
c.push(new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 900 }, children: [new TextRun("Môn Kiểm thử phần mềm · Giảng viên Nguyễn Thế Lâm")] }));
c.push(new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 200 }, children: [new TextRun({ text: "TÀI LIỆU ÔN TẬP BẢO VỆ CUỐI KỲ", bold: true, size: 40, color: "1F3864" })] }));
c.push(new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 120 }, children: [new TextRun({ text: "Lý thuyết và câu hỏi – trả lời", size: 30 })] }));
c.push(new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 900 }, children: [new TextRun({ text: "Đề tài R05-K15: kiểm thử race condition cho Cal.com v6.2.0 · Nhóm 14", italics: true, size: 26 })] }));
c.push(table([
  ["Thành viên", "MSSV", "Vai trò"],
  ["Nguyễn Thanh Tâm", "2312741", "Môi trường và DevOps"],
  ["Võ Công Vinh", "2312800", "Phân tích hệ thống"],
  ["Nguyễn Đức Tín", "2312774", "Tác giả test"],
  ["Ngô Quốc Trường Vĩ", "2312796", "Chạy test và báo cáo"],
], [4, 2, 4]));
c.push(gap());
c.push(P("Tài liệu dùng nội bộ để nhóm ôn tập, không nộp kèm bài. Số liệu lấy từ báo cáo cuối kỳ, `docs/DEFECTS.md`, `docs/DANH_GIA_RUI_RO.md`, `docs/QUY_TRINH_TEST.md` và kết quả trong `race-tests/results/`. Khi trả lời thầy, nên nói theo số liệu thật và chỉ được nơi lưu bằng chứng.", { alignment: AlignmentType.CENTER }));
c.push(new Paragraph({ children: [new PageBreak()] }));

c.push(new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 200 }, children: [new TextRun({ text: "MỤC LỤC", bold: true, size: 28 })] }));
c.push(new TableOfContents("Mục lục", { hyperlink: true, headingStyleRange: "1-2" }));
c.push(new Paragraph({ children: [new PageBreak()] }));

// ---------------- Phần 0: số liệu cần thuộc
c.push(H1("Phần 1. Số liệu cần thuộc lòng"));
c.push(P("Thầy thường hỏi nhanh các con số. Mỗi người trong nhóm nên nói được bảng dưới đây mà không cần nhìn slide."));
c.push(table([
  ["Nội dung", "Số liệu", "Bằng chứng"],
  ["Hệ thống được kiểm thử", "Cal.com v6.2.0, commit `1c193cca…`", "README mục 1"],
  ["Kỹ thuật", "K15: Concurrency / Race testing", "Đề bài, phụ lục 2"],
  ["Số test case / invariant", "20 test case (TC-01…TC-20), 12 invariant (I1…I12)", "QUY_TRINH_TEST mục 2"],
  ["Số vòng mỗi test case", "10 vòng, mỗi vòng dùng ngày riêng", "results/giua-ky-20-race"],
  ["Kết quả chạy đồng thời", "13/20 FAIL (phát hiện lỗi), 7/20 PASS", "giua-ky-20-race/REPORT.md"],
  ["Kết quả chạy tuần tự (đối chứng)", "19/20 PASS; chỉ TC-06 (D4) FAIL vì là lỗi logic", "giua-ky-20-sequential"],
  ["Số lỗi", "11 lỗi D1–D11 (10 lỗi race + 1 lỗi logic D4) và 2 quan sát O1, O2", "DEFECTS.md"],
  ["Tái hiện độc lập", "Cả 11 lỗi tái hiện bằng curl thuần", "evidence/repro-curl*.txt"],
  ["Máy thứ hai", "Windows 11 chạy lại 20 test case: khớp 20/20 với macOS", "results/windows-20-*"],
  ["Cửa sổ race (TC-02)", "≈ 30–60 ms; lệch ≤ 30 ms: 100% vòng vi phạm; ≥ 60 ms: 0%", "results/window-S2"],
  ["Độ nhạy", "Chỉ 2 request đồng thời vẫn vi phạm 10/10 (20/20 vòng với S2)", "results/sensitivity-n2*"],
  ["Lỗi nghiêm trọng nhất", "D1 (đặt chồng giờ) điểm 25; D6 (vượt giới hạn ngày/tuần) điểm 20", "DANH_GIA_RUI_RO"],
  ["Chi phí", "0 đồng; ≈ 8 phút máy để chạy lại 20 test case cả hai chế độ; ≈ 1 600 dòng mã test", "QUY_TRINH_TEST mục 3"],
  ["Tải cao TC-18", "30 request vào một giờ: 1 × 200, 29 × 409, không có 5xx", "giua-ky-20-race"],
], [3.2, 5.2, 3]));

// ---------------- Phần 2: lý thuyết
c.push(H1("Phần 2. Lý thuyết nền tảng"));

c.push(H2("2.1. Race condition là gì"));
c.push(P("**Race condition** (điều kiện tranh chấp) xảy ra khi kết quả của hệ thống phụ thuộc vào **thứ tự hoặc thời điểm** mà các tác vụ chạy song song truy cập cùng một tài nguyên dùng chung. Với cùng một đầu vào, lúc đúng lúc sai tùy việc tác vụ nào chạy trước."));
c.push(P("Trong ứng dụng web, tài nguyên dùng chung thường là **dữ liệu trong CSDL**. Mỗi request HTTP được xử lý bởi một luồng hoặc tiến trình riêng, nên hai request đến gần như cùng lúc có thể đan xen nhau."));
c.push(P("Cần phân biệt hai khái niệm:"));
c.push(B("**Data race:** hai luồng cùng truy cập một ô nhớ, ít nhất một bên ghi, không có đồng bộ. Đây là khái niệm ở mức ngôn ngữ lập trình hoặc bộ nhớ."));
c.push(B("**Race condition ở mức nghiệp vụ:** từng câu lệnh SQL đều đúng và an toàn, nhưng **chuỗi** nhiều câu lệnh không được bảo vệ như một khối, nên luật nghiệp vụ bị phá. Đề tài của nhóm thuộc loại này."));

c.push(H2("2.2. Các dạng race condition thường gặp"));
c.push(table([
  ["Dạng", "Mô tả", "Ví dụ trong đề tài"],
  ["Check-then-act / TOCTOU (Time-Of-Check to Time-Of-Use)", "Đọc để kiểm tra điều kiện, rồi mới hành động dựa trên kết quả đọc. Giữa hai bước, request khác đã làm điều kiện thay đổi", "D1: kiểm tra giờ trống rồi mới INSERT booking; D6: đếm số booking rồi mới ghi"],
  ["Lost update (mất cập nhật)", "Hai giao dịch đọc cùng giá trị, mỗi bên tính rồi ghi đè lên nhau", "D10: 6 lệnh hủy cùng đọc trạng thái \"chưa hủy\", đều cập nhật và gửi email"],
  ["Double booking / overselling", "Cùng một tài nguyên hữu hạn (giờ, ghế, hàng tồn kho) bị cấp cho nhiều người", "D1, D3, D11"],
  ["Write skew", "Hai giao dịch đọc tập dữ liệu chung, mỗi bên ghi vào bản ghi khác nhau, mỗi bản ghi riêng thì hợp lệ nhưng tổng thể phá ràng buộc", "D6, D8: 8 booking ở 8 giờ khác nhau, không bản ghi nào trùng nhau, nhưng tổng vượt giới hạn 1 booking/ngày"],
], [3, 5, 4]));
c.push(gap());
c.push(P("Hình dung TOCTOU với hai request A và B đặt cùng một giờ:"));
c.push(...code([
  "Thời gian →",
  "A: [đọc lịch: còn trống] ............ [INSERT booking A]  → 200",
  "B:      [đọc lịch: còn trống] ............ [INSERT booking B] → 200",
  "                     ↑ cửa sổ race: B đọc trước khi A kịp ghi",
]));
c.push(P("Nếu request B đến **sau khi A đã ghi xong** thì B đọc thấy giờ đã bận và bị từ chối. Đây là lý do chạy tuần tự luôn đúng, chạy đồng thời mới sai."));

c.push(H2("2.3. Vì sao lỗi race khó phát hiện"));
c.push(B("**Không tất định (non-deterministic):** cùng một thao tác lúc lỗi lúc không, phụ thuộc vào lịch chạy của hệ điều hành, độ trễ mạng, tải CSDL. Còn gọi là heisenbug."));
c.push(B("**Cửa sổ thời gian hẹp:** với Cal.com, cửa sổ đo được khoảng 30–60 ms. Người thử bằng tay không thể bấm hai lần trong khoảng đó."));
c.push(B("**Kiểm thử chức năng thông thường không bắt được:** unit test, test tích hợp, test giao diện đều gửi request lần lượt. Nhóm đối chứng tuần tự của nhóm đạt 19/20."));
c.push(B("**Phản hồi HTTP trông bình thường:** mọi request đều trả 200, giao diện báo thành công. Lỗi chỉ lộ ra khi kiểm tra trạng thái dữ liệu."));

c.push(H2("2.4. Kiểm thử đồng thời (K15) gồm những gì"));
c.push(P("Theo phụ lục 2 của đề bài, K15 là kỹ thuật **tạo nhiều request đồng thời để tìm lỗi double booking, lost update**; đầu ra yêu cầu là **xác định invariant và ít nhất 3 race scenario**; quy tắc ghép ở phụ lục 3 yêu cầu **phải kiểm tra tính nhất quán dữ liệu ở CSDL, không chỉ gọi API mù**. Nhóm triển khai theo bốn thành phần:"));
c.push(N("**Invariant (bất biến):** tính chất của dữ liệu luôn phải đúng bất kể thứ tự request. Ví dụ I1: \"một chủ lịch không có hai booking hiệu lực chồng giờ\".", "k15"));
c.push(N("**Bộ tạo tải đồng thời:** k6 với executor `per-vu-iterations`, mỗi người dùng ảo (VU) gửi đúng 1 request. Có **rào chắn thời gian**: mọi VU chờ đến cùng một mốc `START_AT` rồi mới gửi, nên độ lệch gửi trung bình chỉ khoảng 0–1 ms.", "k15"));
c.push(N("**Oracle là CSDL:** sau mỗi vòng, truy vấn trực tiếp PostgreSQL để kiểm invariant. Không tin vào mã HTTP.", "k15"));
c.push(N("**Lặp và đối chứng:** mỗi test case chạy 10 vòng độc lập; chạy lại đúng các request đó theo kiểu tuần tự để phân biệt lỗi race với lỗi logic.", "k15"));

c.push(H2("2.5. Test oracle và oracle problem"));
c.push(P("**Test oracle** là cơ chế quyết định kết quả test đúng hay sai. Với race condition, khó định nghĩa \"kết quả đúng\" cho từng request, vì request nào thắng là ngẫu nhiên. Nhóm giải quyết bằng cách **không kiểm tra từng request mà kiểm tra tính chất của trạng thái cuối cùng** (invariant). Dù thứ tự thế nào, trạng thái cuối cùng vẫn phải thỏa invariant."));
c.push(P("Lý do không dùng mã HTTP làm oracle: hệ thống trả 200 cho cả 10 booking chồng giờ trong TC-02. Nếu chỉ nhìn HTTP thì không thấy lỗi. Ngược lại, có trường hợp HTTP báo lỗi nhưng dữ liệu vẫn đúng."));

c.push(H2("2.6. Nhóm đối chứng tuần tự: phân biệt lỗi race và lỗi logic"));
c.push(table([
  ["Đồng thời", "Tuần tự", "Kết luận"],
  ["PASS", "PASS", "Cơ chế bảo vệ hoạt động, test không báo lỗi giả"],
  ["FAIL", "PASS", "**Lỗi race**: chỉ sai khi request chồng nhau (10 lỗi: D1–D3, D5–D11)"],
  ["FAIL", "FAIL", "**Lỗi logic**: sai cả khi gửi lần lượt (D4)"],
], [2, 2, 8]));
c.push(gap());
c.push(P("Đối chứng tuần tự còn chứng minh **test case kiểm tra thật**: khi tuần tự, Cal.com từ chối bằng mã lỗi riêng của từng cơ chế (`no_available_users_found_error`, `booking_limit_reached`, `duration_limit_reached`, `booker_limit_exceeded_error`, …). Tức là test đã chạm đúng cơ chế cần kiểm, không phải PASS rỗng."));

c.push(H2("2.7. Các cơ chế chống race trong CSDL"));
c.push(P("Đây là phần lý thuyết thầy có thể hỏi sâu khi nhóm đề xuất cách sửa."));
c.push(table([
  ["Cơ chế", "Cách hoạt động", "Ưu / nhược", "Liên hệ đề tài"],
  ["Transaction + mức cô lập (isolation level)", "PostgreSQL mặc định READ COMMITTED: mỗi câu lệnh thấy dữ liệu đã commit tại thời điểm chạy, không chặn check-then-act. SERIALIZABLE phát hiện xung đột và hủy một giao dịch", "SERIALIZABLE an toàn nhưng phải viết vòng thử lại (retry), giảm thông lượng", "Đề xuất cho D6 (đếm rồi ghi)"],
  ["Khóa bi quan `SELECT … FOR UPDATE`", "Khóa dòng đã đọc đến hết giao dịch; giao dịch khác muốn đọc để khóa phải chờ", "Đơn giản; chỉ khóa được dòng **đã tồn tại**, không khóa được \"khoảng trống\"", "Cal.com dùng trong `addSeatToBooking` nên S4 PASS; nhưng D1 không có dòng nào để khóa"],
  ["Khóa lạc quan (optimistic) / cập nhật có điều kiện", "Ghi kèm điều kiện, ví dụ `UPDATE … WHERE uid = ? AND status <> 'cancelled'`, rồi kiểm số dòng bị ảnh hưởng", "Không chặn; bên thua biết ngay để báo lỗi", "Đề xuất cho D5, D10 (Cal.com chỉ cập nhật theo `uid`)"],
  ["Ràng buộc UNIQUE", "CSDL từ chối dòng trùng khóa", "Rất chắc chắn nhưng chỉ bắt **trùng khít**", "`UNIQUE(idempotencyKey)` chặn được TC-01 nhưng không chặn giờ lệch nhau (D1)"],
  ["Exclusion constraint (GiST)", "`EXCLUDE USING gist (userId WITH =, tsrange(start,end) WITH &&)`: cấm hai khoảng thời gian giao nhau của cùng chủ lịch", "Đúng bài toán chồng giờ; cần ánh xạ mã lỗi `23P01`", "Thí nghiệm: TC-02, 05, 17 hết vi phạm I1/I3 nhưng bên thua nhận 500"],
  ["Advisory lock", "`pg_advisory_xact_lock(key)`: khóa theo một khóa logic do ứng dụng tự chọn (ví dụ chủ lịch + ngày)", "Khóa được cả bài toán đếm; phải tự chọn khóa đúng", "Đề xuất cho D6, D8, D9"],
  ["Idempotency key", "Gán khóa duy nhất cho một thao tác để gửi lại không tạo bản ghi thứ hai", "Chỉ chống gửi lặp cùng nội dung", "Cal.com tạo từ `start.end.userId`, chỉ khi ACCEPTED, nên PENDING có khóa rỗng (D3)"],
], [2.6, 4.2, 3, 3.6], { size: 20 }));

c.push(H2("2.8. Đánh giá rủi ro"));
c.push(P("**Rủi ro = Khả năng xảy ra × Mức ảnh hưởng**, mỗi thang 1–5, điểm tối đa 25. Từ 20 là nghiêm trọng, 12–19 cao, 6–11 trung bình."));
c.push(B("**Khả năng** dựa trên số đo: tỉ lệ vòng vi phạm, số request tối thiểu cần để gây lỗi (chỉ 2), độ rộng cửa sổ race."));
c.push(B("**Ảnh hưởng** là đánh giá của nhóm theo hậu quả với người dùng. Dữ liệu sai âm thầm nặng hơn thông báo lỗi sai."));
c.push(P("Nhóm đánh giá rủi ro **hai lần**: trước khi viết test case (theo khu vực chức năng, để quyết định chỗ nào cần nhiều test) và sau khi có kết quả (chấm lại từng lỗi D1–D11, đặt lên ma trận rủi ro)."));

c.push(H2("2.9. Tiêu chí pass/fail của nhóm"));
c.push(B("Một **vòng** PASS khi mọi invariant của test case đúng **và** không có phản hồi 5xx hay lỗi kết nối (I7)."));
c.push(B("Một **test case** PASS khi cả 10 vòng PASS. Chỉ cần một vòng vi phạm là FAIL."));
c.push(B("Là **lỗi race** khi đồng thời FAIL và tuần tự PASS; là **lỗi logic** khi cả hai đều FAIL."));

c.push(H2("2.10. K15 khác các kỹ thuật gần giống thế nào"));
c.push(table([
  ["Kỹ thuật", "Mục tiêu", "Khác K15 ở đâu"],
  ["K07 Performance (load/stress)", "Đo độ trễ, thông lượng, tỉ lệ lỗi dưới tải", "K07 quan tâm \"nhanh hay chậm\"; K15 quan tâm \"dữ liệu đúng hay sai\". K15 chỉ cần 2 request là đủ gây lỗi"],
  ["K02 Model-based / stateful", "Mô hình hóa trạng thái, sinh chuỗi hành động", "K02 kiểm chuỗi tuần tự; K15 kiểm các hành động chồng lên nhau"],
  ["K16 Ephemeral integration", "Dựng dependency thật trong container cho test", "Bổ trợ: nhóm cũng dùng PostgreSQL thật, không mock, vì mock CSDL sẽ che mất race"],
  ["K12 Fault injection", "Gây trễ, ngắt mạng để kiểm khả năng chịu lỗi", "Có thể kết hợp: chèn trễ làm cửa sổ race rộng hơn"],
], [3, 4, 5]));

// ---------------- Phần 3: áp dụng
c.push(H1("Phần 3. Áp dụng vào Cal.com"));
c.push(H2("3.1. Hệ thống và phạm vi"));
c.push(P("Cal.com là phần mềm đặt lịch hẹn mã nguồn mở (tương tự Calendly): monorepo TypeScript, Next.js, Prisma, PostgreSQL. Nhóm giới hạn phạm vi vào **luồng đặt lịch, đổi lịch, hủy lịch**, event có ghế (seated), event cần xác nhận và các loại giới hạn (số booking, thời lượng, thời gian đệm, số booking mỗi người đặt). Không kiểm: giao diện, API v2, luồng team, tích hợp lịch ngoài và thanh toán."));
c.push(P("Lý do chọn: đề bài ghi chú R05 \"đặc biệt phù hợp kiểm thử stateful và concurrency\", và phụ lục 3 khuyên ghép K15 với chức năng đặt chỗ (booking). Giờ hẹn là tài nguyên hữu hạn, đúng loại dễ bị double booking."));
c.push(H2("3.2. Luồng một request đặt lịch"));
c.push(P("Request đi qua 4 lớp: route `POST /api/book/event` (Next.js) → `RegularBookingService.createBooking()` (nghiệp vụ trong `packages/features`) → Prisma (kèm extension `booking-idempotency-key`) → PostgreSQL. Trong lớp nghiệp vụ có hai bước tách rời:"));
c.push(N("**Kiểm tra:** `ensureAvailableUsers()` đọc lịch bận của chủ lịch; `checkBookingAndDurationLimits()` đếm số booking và tổng thời lượng; `checkActiveBookingsLimitForBooker()` đếm booking của người đặt.", "flow"));
c.push(N("**Ghi:** `createBooking()` INSERT booking (khoảng dòng 1939 của `RegularBookingService.ts`).", "flow"));
c.push(P("Giữa hai bước **không có transaction bao trùm, không có `FOR UPDATE`, không có advisory lock**. Đây là mấu chốt chung của 10 lỗi race."));
c.push(H2("3.3. Bảng lỗi tìm được"));
c.push(table([
  ["Lỗi", "Tóm tắt", "TC", "Loại", "Rủi ro"],
  ["D1", "Chủ lịch bị đặt chồng giờ khi các giờ lệch nhau hoặc khác độ dài cuộc hẹn (10 booking chồng nhau, 45 cặp)", "02, 17", "Race", "25"],
  ["D2", "Event có ghế còn trống nhưng chỉ 1 người được nhận, số còn lại bị 409", "03", "Race", "8"],
  ["D3", "Event cần xác nhận: nhiều booking PENDING cho cùng một giờ", "05", "Race", "12"],
  ["D4", "Booking đã đổi lịch vẫn đổi tiếp được: 1 booking gốc sinh nhiều booking mới", "06", "Logic", "16"],
  ["D5", "Hủy và đổi lịch cùng lúc: cả hai báo thành công", "07", "Race", "8"],
  ["D6", "Vượt giới hạn 1 booking/ngày hoặc /tuần (8 booking một ngày)", "08, 13", "Race", "20"],
  ["D7", "Bỏ qua thời gian đệm 30 phút", "11", "Race", "12"],
  ["D8", "Vượt giới hạn thời lượng: 180 phút so với 30 phút/ngày", "12", "Race", "15"],
  ["D9", "Một người đặt có 6 booking hoạt động, giới hạn là 1", "14", "Race", "12"],
  ["D10", "Hủy một booking 6 lần đều trả 200, gửi 12 email hủy thay vì 2", "15", "Race", "12"],
  ["D11", "Cùng một email chiếm 2 ghế dù có cơ chế chống đăng ký trùng", "16", "Race", "6"],
  ["O1", "Vượt giới hạn trả 401 Unauthorized thay vì 403", "08 tuần tự", "Sai mã lỗi", "Thấp"],
  ["O2", "`uid` sinh từ username + giờ + mili-giây nên có thể trùng", "03, 05", "Thiết kế", "Thấp"],
], [1, 7, 1.6, 1.4, 1.2], { size: 20 }));
c.push(gap());
c.push(P("**7 test case PASS ở cả hai chế độ:** TC-01 (nhờ `UNIQUE(idempotencyKey)`), TC-04 (nhờ `FOR UPDATE` trong `addSeatToBooking`), TC-09 và TC-10 (đổi lịch tranh giờ bị chặn đúng), TC-18 (tải cao, không 5xx), TC-19 (20 giờ độc lập đều được nhận), TC-20 (hủy và đặt lại cùng giờ)."));
c.push(H2("3.4. Thí nghiệm kiểm chứng nguyên nhân"));
c.push(P("Nhóm không sửa mã Cal.com mà thêm ràng buộc vào **CSDL test** để xem lỗi có biến mất như dự đoán không:"));
c.push(B("Thêm exclusion constraint: TC-02, TC-05, TC-17 hết vi phạm I1/I3, nhưng bên thua nhận **HTTP 500** vì Cal.com chỉ ánh xạ lỗi Prisma `P2002` sang 409, còn mã `23P01` rơi vào nhánh lỗi chung. Kết luận: sửa phải làm ở cả CSDL lẫn tầng xử lý lỗi."));
c.push(B("Exclusion constraint **không** sửa được TC-08 (D6), vì 8 booking ở 8 giờ khác nhau không chồng nhau. Đây là bài toán đếm, cần advisory lock theo chủ lịch và ngày, hoặc SERIALIZABLE có thử lại."));
c.push(B("Thêm chỉ mục duy nhất theo người tham dự: TC-16 (D11) từ FAIL 10/10 thành PASS 10/10; bên thua nhận 400, không có 500."));

// ---------------- Phần 4: Q&A
c.push(H1("Phần 4. Câu hỏi và câu trả lời"));
c.push(P("Các câu hỏi được nhóm theo chủ đề. Câu trả lời viết ở dạng nói, ngắn gọn, có số liệu. Nên tập trả lời trong khoảng 30–60 giây mỗi câu."));

c.push(H2("4.1. Chọn đề tài và phạm vi"));
c.push(...QA("Vì sao nhóm chọn Cal.com và kỹ thuật kiểm thử đồng thời?", [
  "Đặt lịch là bài toán cấp phát tài nguyên hữu hạn: một giờ của chủ lịch chỉ cho một người. Loại nghiệp vụ này dễ bị double booking khi nhiều người đặt cùng lúc. Đề bài cũng ghi R05 đặc biệt phù hợp kiểm thử stateful và concurrency, và phụ lục 3 khuyên ghép K15 với chức năng booking.",
  "Ngoài ra Cal.com là hệ thống thật, đang được dùng rộng rãi, có mã nguồn mở nên nhóm đọc được tới từng dòng để phân tích nguyên nhân gốc.",
]));
c.push(...QA("Phạm vi kiểm thử của nhóm gồm những gì, không gồm những gì?", [
  "Gồm: đặt lịch, đổi lịch, hủy lịch qua API web; event có ghế; event cần xác nhận; các giới hạn số booking theo ngày/tuần, thời lượng, thời gian đệm và số booking mỗi người đặt.",
  "Không gồm: giao diện người dùng, API v2 (NestJS), luồng team và round-robin, tích hợp Google/Outlook Calendar, thanh toán. Đề bài khuyên giới hạn phạm vi thay vì ôm toàn hệ thống.",
]));
c.push(...QA("Vì sao phải ghim phiên bản v6.2.0?", [
  "Nhánh main của Cal.com thay đổi liên tục. Nếu không ghim, lần chạy sau có thể khác lần trước và số dòng trong phân tích nguyên nhân sẽ sai. Nhóm ghim tag v6.2.0, commit `1c193cca8682b33b9866c792186033f7ef886682`, và ghi phiên bản Node.js 22, Yarn 4.12.0, PostgreSQL 16, k6 trong README (phần H của đề).",
]));

c.push(H2("4.2. Lý thuyết kỹ thuật"));
c.push(...QA("Race condition là gì? Cho ví dụ trong đề tài.", [
  "Race condition là khi kết quả phụ thuộc vào thứ tự hoặc thời điểm các tác vụ song song truy cập tài nguyên chung. Ví dụ D1: hai người đặt hai giờ chồng nhau gần như cùng lúc. Cả hai request cùng đọc thấy chủ lịch còn trống, rồi cả hai cùng ghi, nên chủ lịch có hai cuộc hẹn chồng giờ. Nếu gửi lần lượt thì request sau bị từ chối.",
]));
c.push(...QA("TOCTOU là gì? Vì sao gọi các lỗi của Cal.com là TOCTOU?", [
  "TOCTOU (time-of-check to time-of-use) là lỗi khi chương trình kiểm tra điều kiện ở một thời điểm nhưng dùng kết quả đó ở thời điểm sau, trong khi điều kiện đã bị thay đổi ở giữa. Trong Cal.com, `ensureAvailableUsers()` kiểm tra giờ trống, sau đó khá lâu `createBooking()` mới INSERT. Giữa hai bước không có khóa, nên request khác chen vào được.",
]));
c.push(...QA("Invariant là gì? Nhóm có những invariant nào?", [
  "Invariant là tính chất của dữ liệu luôn phải đúng, bất kể request đến theo thứ tự nào. Nhóm dùng 12 invariant, ví dụ:",
  "- I1: một chủ lịch không có hai booking hiệu lực chồng giờ.",
  "- I2: không vượt số ghế; I2b: còn ghế thì không được từ chối.",
  "- I6: số booking trong ngày/tuần không vượt giới hạn.",
  "- I7: không có lỗi 5xx, timeout hay mất kết nối.",
  "- I11: một email chỉ chiếm tối đa một ghế trong một giờ.",
  "- I12: các giờ độc lập không ảnh hưởng nhau, mọi request hợp lệ đều thành công.",
], "nhớ nói I7 và I12 là hai invariant giúp phát hiện \"sửa quá tay\" (từ chối nhầm, trả 500), không chỉ phát hiện double booking."));
c.push(...QA("Vì sao kiểm tra kết quả bằng CSDL mà không dựa vào mã HTTP?", [
  "Vì mã HTTP không đáng tin khi có race. Ở TC-02, cả 10 request đều trả 200 nhưng CSDL có 10 booking chồng nhau. Ở D10, cả 6 lệnh hủy trả 200 và trạng thái cuối vẫn là cancelled, chỉ khi đếm email mới thấy 12 thay vì 2. Đề bài phụ lục 3 cũng yêu cầu \"phải kiểm tra tính nhất quán dữ liệu ở CSDL, không chỉ gọi API mù\".",
]));
c.push(...QA("Làm sao biết các request thật sự đồng thời?", [
  "k6 dùng executor `per-vu-iterations`, mỗi người dùng ảo gửi đúng một request. Script có rào chắn thời gian: mọi VU chờ đến cùng mốc `START_AT` rồi mới gửi. k6 ghi lại thời điểm gửi của từng request; độ lệch gửi trung bình đo được 0–1 ms, nhỏ hơn rất nhiều so với cửa sổ race 30–60 ms. Số liệu nằm ở cột \"Độ lệch gửi TB\" trong REPORT.md.",
]));
c.push(...QA("Cửa sổ race là gì và nhóm đo nó thế nào?", [
  "Là khoảng thời gian mà nếu request thứ hai đến trong đó thì lỗi xảy ra. Nhóm gửi 2 request của TC-02, request thứ hai trễ Δ ms, mỗi mốc chạy nhiều vòng. Kết quả: Δ từ 0 đến 30 ms vi phạm 100%, 35–50 ms khoảng 20–40%, từ 60 ms trở lên 0%. Vậy cửa sổ khoảng 30–60 ms, xấp xỉ thời gian xử lý một request trên máy test.",
  "Ngoài thực tế cửa sổ còn rộng hơn, vì Cal.com phải gọi Google/Outlook Calendar để lấy lịch bận, mất hàng trăm ms.",
]));
c.push(...QA("Kiểm thử đồng thời khác kiểm thử hiệu năng (load test) thế nào?", [
  "Load test đo hệ thống nhanh hay chậm, chịu được bao nhiêu người. Kiểm thử đồng thời kiểm dữ liệu đúng hay sai khi các request chồng lên nhau. Nhóm chứng minh chỉ cần **2 request** là gây lỗi (độ nhạy N = 2: vi phạm 10/10 vòng), nên đây không phải vấn đề tải. Ngược lại, TC-18 với 30 request lại PASS, không có 5xx.",
]));
c.push(...QA("Trình bày các cách chống race condition trong CSDL.", [
  "- Transaction mức SERIALIZABLE: CSDL tự phát hiện xung đột và hủy một giao dịch; phải viết thử lại.",
  "- Khóa bi quan `SELECT … FOR UPDATE`: khóa dòng đã đọc; Cal.com dùng ở `addSeatToBooking` nên TC-04 PASS.",
  "- Cập nhật có điều kiện (khóa lạc quan): `UPDATE … WHERE status <> 'cancelled'` rồi kiểm số dòng bị ảnh hưởng.",
  "- Ràng buộc UNIQUE và exclusion constraint: để CSDL tự cấm dữ liệu vi phạm.",
  "- Advisory lock: khóa theo một khóa logic như (chủ lịch, ngày).",
]));
c.push(...QA("Vì sao `SELECT … FOR UPDATE` không giải quyết được D1?", [
  "`FOR UPDATE` chỉ khóa được những dòng đã tồn tại. Ở D1, giờ cần đặt đang trống, chưa có dòng booking nào để khóa. Hai request cùng thấy \"không có dòng nào\" rồi cùng INSERT. Muốn chặn phải khóa ở mức cao hơn (advisory lock theo chủ lịch) hoặc để CSDL cấm chồng giờ bằng exclusion constraint.",
]));
c.push(...QA("Mức cô lập mặc định của PostgreSQL là gì? Vì sao nó không chặn được lỗi?", [
  "Mặc định là READ COMMITTED: mỗi câu lệnh chỉ thấy dữ liệu đã commit tại thời điểm câu lệnh chạy. Nó chống đọc dữ liệu bẩn, nhưng không chống check-then-act: hai giao dịch cùng đọc \"còn trống\" (đúng tại lúc đọc) rồi cùng ghi. Hơn nữa, bước kiểm tra và bước ghi của Cal.com không nằm trong cùng một giao dịch.",
]));

c.push(H2("4.3. Thiết kế test case"));
c.push(...QA("Nhóm thiết kế test case theo cách nào?", [
  "Bảy bước: đọc mã tìm chỗ \"kiểm tra rồi mới ghi\" → chọn invariant → thiết kế test case → chuẩn bị dữ liệu bằng `fixtures.sql` → chạy đồng thời và chạy tuần tự đối chứng → kiểm invariant trong CSDL → phân tích nguyên nhân gốc.",
  "Mỗi test case có tiền điều kiện, input, kết quả mong đợi, invariant và dữ liệu test (báo cáo mục 3.3.6).",
]));
c.push(...QA("Giữa kỳ thầy nói 8 test case là ít. Nhóm đã làm gì?", [
  "Nhóm tăng lên 20 test case. 12 test case mới nhắm vào các cơ chế giới hạn khác của Cal.com: thời gian đệm, giới hạn tuần, giới hạn thời lượng, giới hạn mỗi người đặt, hủy lặp, một người chiếm nhiều ghế, hai độ dài cuộc hẹn cùng giờ, tải cao, giờ độc lập, hủy và đặt lại. Kết quả tìm thêm 5 lỗi mới D7–D11.",
]));
c.push(...QA("Chứng minh test case khả thi, tức là \"nếu không có test case này thì sót lỗi\"?", [
  "Nhóm có bảng vai trò từng test case: bỏ test case nào thì lỗi nào lọt. Ví dụ bỏ TC-02 và TC-17 thì không ai phát hiện D1, vì TC-01 (trùng khít giờ) vẫn PASS. Ngoài ra có 7 bằng chứng test chạy được và đúng:",
  "- chạy tự động, 3 180 request trên hai máy;",
  "- 7 test case PASS cả hai chế độ, tức không báo lỗi giả;",
  "- 13 test case vi phạm 10/10 vòng, vẫn vậy khi chỉ có 2 request;",
  "- curl thuần cho cùng kết quả với k6;",
  "- sửa CSDL thì test chuyển sang PASS (TC-16: FAIL 10/10 → PASS 10/10);",
  "- chạy lại trên Windows khớp 20/20.",
], "câu này là góp ý số 2 của thầy ở giữa kỳ; mở slide 14 và 15."));
c.push(...QA("Vì sao chạy 10 vòng? Một vòng không đủ sao?", [
  "Race không tất định nên một lần chạy không đủ kết luận. Nhóm chạy 10 vòng, mỗi vòng dùng một ngày riêng để các vòng không ảnh hưởng nhau. Tiêu chí: một vòng vi phạm là FAIL. Thực tế 13 test case lỗi đều vi phạm 10/10 vòng, nên kết luận ổn định. Nhóm cũng có workflow GitHub Actions (`.github/workflows/race-tests.yml`) để chạy nhiều lượt độc lập.",
]));
c.push(...QA("Vì sao có những test case biết trước là PASS (TC-01, TC-04, TC-19…)?", [
  "Đó là test đối chứng, để chứng minh bộ test không báo lỗi giả. Nếu bộ test viết sai, các test này cũng sẽ FAIL. TC-19 còn kiểm chiều ngược lại: khi sửa lỗi bằng khóa quá rộng, hệ thống có thể từ chối nhầm các giờ độc lập; I12 bắt được trường hợp đó.",
]));
c.push(...QA("Dữ liệu test được chuẩn bị thế nào? Làm sao các vòng không ảnh hưởng nhau?", [
  "`fixtures.sql` tạo lại từ đầu chủ lịch `k15host` (múi giờ UTC, rảnh 24/7) và 9 loại cuộc hẹn: `k15-30`, `k15-60`, `k15-seated` (3 ghế), `k15-confirm`, `k15-limit`, `k15-buffer`, `k15-duration`, `k15-week`, `k15-booker`. Mỗi lần chạy xóa booking của chủ lịch test; mỗi vòng dùng một ngày riêng; mỗi request dùng một email riêng (trừ test cố ý dùng chung email).",
]));

c.push(H2("4.4. Kết quả và nguyên nhân gốc"));
c.push(...QA("Kết quả tổng quát của nhóm là gì?", [
  "20 test case, mỗi test 10 vòng. Chạy đồng thời: 13 FAIL, 7 PASS. Chạy tuần tự: 19 PASS, chỉ TC-06 FAIL. Từ đó tìm được 11 lỗi: 10 lỗi race và 1 lỗi logic (D4), cộng 2 quan sát O1, O2. Cả 11 lỗi tái hiện được bằng curl, và chạy lại trên Windows khớp 20/20.",
]));
c.push(...QA("Lỗi nào nghiêm trọng nhất? Vì sao?", [
  "D1, điểm 25: chủ lịch bị đặt chồng 2 đến 10 khách cùng một giờ. Khả năng 5 vì tái hiện 10/10 vòng, chỉ cần 2 request; ảnh hưởng 5 vì hệ thống báo thành công cho tất cả, không có cảnh báo, chỉ biết khi các khách cùng đến. Thứ hai là D6, điểm 20: giới hạn 1 booking/ngày bị phá thành 8.",
]));
c.push(...QA("Mấu chốt của lỗi là gì? Nếu không kiểm tra thì xảy ra chuyện gì?", [
  "Mấu chốt chung: \"kiểm tra rồi mới ghi\" mà giữa hai bước không có khóa. Nếu không kiểm tra, hệ thống **không sập** (30 request đồng thời không có 5xx), nhưng **dữ liệu sai âm thầm** và vẫn trả HTTP 200: hai khách cùng đến một giờ, chủ lịch vượt giới hạn, một lần hủy gửi 12 email, một người chiếm 2/3 ghế.",
], "câu này là góp ý số 3 của thầy; mở slide 17 và 19."));
c.push(...QA("Vì sao TC-01 PASS mà TC-02 lại FAIL, trong khi cả hai đều là đặt trùng giờ?", [
  "TC-01 đặt **trùng khít** cùng giờ bắt đầu và kết thúc. Cal.com có `UNIQUE(idempotencyKey)` với khóa sinh từ `start.end.userId`, nên CSDL chặn được. TC-02 đặt các giờ **lệch nhau vài phút** hoặc khác độ dài (09:00–09:30 và 09:15–09:45): khóa khác nhau nên CSDL không chặn, trong khi hai khoảng vẫn giao nhau.",
]));
c.push(...QA("D4 khác các lỗi còn lại ở điểm nào?", [
  "D4 là lỗi logic, không phải race: chạy tuần tự vẫn FAIL 10/10. Một booking đã đổi lịch vẫn đổi tiếp được, vì `getOriginalRescheduledBooking` chỉ từ chối khi booking đã hủy và `rescheduled` là false. Trạng thái \"đã hủy + rescheduled = true\" mang hai nghĩa (đã đổi xong, hoặc chủ lịch yêu cầu đổi), nên hàm không phân biệt được.",
]));
c.push(...QA("D10 không làm sai dữ liệu booking, vậy tại sao vẫn là lỗi?", [
  "Booking cuối vẫn là cancelled, nhưng cả 6 lệnh hủy đều trả 200 và Cal.com chạy tác dụng phụ 6 lần: gửi 12 email hủy thay vì 2, gọi webhook, xóa sự kiện lịch ngoài và có thể xử lý hoàn tiền. Phần hoàn tiền nhóm **chưa kiểm chứng** vì cần tích hợp thanh toán. Đây là lỗi khó thấy nhất, vì không để lại dấu vết trong dữ liệu booking.",
]));
c.push(...QA("Nhóm làm sao chắc nguyên nhân gốc là đúng?", [
  "Bằng ba cách:",
  "- Đọc mã: Vinh đối chiếu từng file, số dòng của D1–D11, O1, O2 với mã Cal.com v6.2.0; 13/13 mục khớp (`docs/xac-nhan/doi-chieu-ma-nguon.md`).",
  "- Thí nghiệm: thêm ràng buộc CSDL đúng như nguyên nhân dự đoán thì lỗi biến mất (TC-02, 05, 17, 16).",
  "- Đối chứng: thí nghiệm cũng cho thấy giới hạn của cách sửa, ví dụ exclusion constraint không sửa được D6. Điều này khớp với phân tích D6 là bài toán đếm.",
]));
c.push(...QA("Nhóm đề xuất sửa lỗi thế nào?", [
  "- D1, D3: thêm exclusion constraint theo chủ lịch và khoảng thời gian; đồng thời ánh xạ mã lỗi `23P01` sang 409 `booking_conflict_error`.",
  "- D6, D8, D9: `pg_advisory_xact_lock` theo (chủ lịch hoặc người đặt, ngày) bao quanh bước đếm và INSERT, hoặc SERIALIZABLE có thử lại.",
  "- D5, D10: cập nhật có điều kiện `WHERE status <> 'cancelled'` và chỉ chạy tác dụng phụ khi cập nhật được đúng 1 dòng.",
  "- D11: chỉ mục duy nhất (booking, email); đã thử, TC-16 chuyển sang PASS.",
  "- O1: giữ nguyên mã 403 của lỗi gốc. O2: sinh `uid` bằng uuidv4.",
  "Đây là đề xuất, nhóm chưa sửa mã Cal.com.",
]));
c.push(...QA("Khi thêm ràng buộc, vì sao bên thua lại nhận HTTP 500? Điều đó nói lên gì?", [
  "Cal.com chỉ bắt lỗi Prisma `P2002` (vi phạm UNIQUE) để đổi thành 409. Exclusion constraint sinh mã `23P01`, rơi vào nhánh lỗi chung nên thành 500, vi phạm I7. Bài học: sửa race phải làm ở cả hai tầng, CSDL và xử lý lỗi. Sửa thiếu thì lỗi chỉ chuyển từ \"sai dữ liệu\" sang \"báo lỗi máy chủ\".",
]));

c.push(H2("4.5. Độ tin cậy của kết quả"));
c.push(...QA("Có thể lỗi là do bộ test hoặc do k6, không phải do Cal.com không?", [
  "Không. Nhóm tái hiện cả 11 lỗi bằng `curl` thuần, không dùng k6 và không dùng bộ test (`race-tests/repro/repro-curl.sh`, `repro-curl-2.sh`); D7–D11 chạy 2 lần liên tiếp cho kết quả y hệt. Ngoài ra 7 test case PASS chứng tỏ bộ test không báo lỗi bừa.",
]));
c.push(...QA("Chạy `yarn dev` trên máy cá nhân, kết quả có đại diện cho production không?", [
  "Đây là hạn chế nhóm đã nêu trong báo cáo. Tuy vậy, chế độ dev chậm hơn production nên nếu có khác thì chủ yếu làm cửa sổ race hẹp đi. Production lại phải gọi lịch ngoài mất hàng trăm ms, làm cửa sổ rộng hơn. Nguyên nhân gốc là thiếu khóa trong mã, không phụ thuộc môi trường. Lỗi cũng tái hiện được trên máy thứ hai (Windows 11).",
]));
c.push(...QA("Kết quả trên hai máy có giống nhau không?", [
  "Có. Vĩ chạy lại đủ 20 test case trên Windows 11, cả hai chế độ: khớp 20/20 với macOS về kết luận PASS/FAIL. Tỉ lệ vi phạm có thể lệch đôi chút giữa các máy, nhưng cửa sổ race (30–60 ms) rộng hơn nhiều so với độ lệch gửi (dưới 1 ms) nên kết luận ổn định.",
]));
c.push(...QA("Bản rà soát của Tín nói 17/20 test case chỉ \"khớp một phần\". Vậy kết quả có tin được không?", [
  "Bản rà soát chỉ ra rằng hàm `verify()` chủ yếu kiểm **invariant bị phá** (chồng giờ, vượt giới hạn) chứ chưa kiểm **đúng số lượng** từng mã HTTP, ví dụ chưa kiểm \"đúng 9 request 409\". Điều này không làm sai các lỗi đã tìm được: lỗi được xác định bằng trạng thái CSDL vi phạm invariant, và cả 11 lỗi đều tái hiện độc lập bằng curl.",
  "Điều bản rà soát đúng: assertion có thể chặt hơn để bắt thêm các trường hợp như \"không ai đặt được\" (cần kiểm ít nhất 1 request thành công). Đây là hướng cải tiến nhóm ghi nhận, chưa thực hiện.",
], "nói thẳng là nhóm tự rà soát và thấy điểm cần cải tiến; không né. Lưu ý TC-18 có kiểm I7: I7 áp dụng cho mọi test case trong `run.mjs`."));

c.push(H2("4.6. Chi phí, quy trình và làm việc nhóm"));
c.push(...QA("Chi phí cho việc kiểm thử là bao nhiêu?", [
  "Chi phí tiền 0 đồng: Cal.com, PostgreSQL, k6, Node.js đều miễn phí, chạy trên máy cá nhân. Chi phí máy: chạy lại 20 test case cả hai chế độ khoảng 8 phút; tổng cộng mọi lần chạy khoảng 8 940 request. Bộ test khoảng 1 600 dòng mã. Công sức nhóm ước lượng 34–46 người-giờ; nhóm nói rõ đây là ước lượng vì không theo dõi giờ thực tế.",
]));
c.push(...QA("Mỗi thành viên làm gì?", [
  "- Tâm: dựng Cal.com và CSDL, seed data, ghim phiên bản, chạy bộ test chính thức trên macOS (phần C, H).",
  "- Vinh: đọc mã, vẽ kiến trúc và luồng dữ liệu, phân tích nguyên nhân gốc, thí nghiệm khắc phục, đối chiếu nguyên nhân với mã nguồn, slide bảo vệ (phần A, B, G).",
  "- Tín: thiết kế invariant và 20 test case, viết bộ test, rà soát test case so với mã (phần D, E, F).",
  "- Vĩ: chạy lại trên Windows, ghi kết quả, báo cáo, slide, hướng dẫn (phần G).",
], "mỗi người tự nói phần của mình và sửa lại cho đúng việc thật nếu khác. Đừng đọc thuộc phần của người khác."));
c.push(...QA("Lịch sử commit cho thấy phần lớn commit của một tài khoản. Giải thích thế nào?", [
  "Nên trả lời đúng sự thật: tại commit `eb4fd35` của main, kho có 38 commit, trong đó tài khoản của Tâm có 34, Vinh 2, Tín 1, Vĩ 1. Lý do là trong giai đoạn đầu nhóm làm chung trên máy và tài khoản của Tâm (người dựng môi trường), sau đó mới tách mỗi người commit phần của mình. Đóng góp của từng người được ghi trong bản phân chia công việc và phiếu đánh giá chéo, có bằng chứng ngoài Git như kết quả chạy trên máy Windows của Vĩ.",
  "Một số commit có dòng `Co-Authored-By: Claude`. Nếu thầy hỏi, nhóm nên nói thẳng là có dùng trợ lý AI (Claude Code) hỗ trợ viết mã và tài liệu, và nêu rõ nhóm tự làm phần nào: chọn đề tài, chạy test, kiểm chứng kết quả, hiểu và giải thích được nguyên nhân. Không nên phủ nhận, vì thông tin này nằm ngay trong lịch sử commit.",
], "phần lý do \"làm chung trên tài khoản của Tâm\" chỉ nói nếu đúng với thực tế của nhóm; nhóm tự thống nhất câu trả lời trước buổi bảo vệ."));
c.push(...QA("Nhóm quản lý công việc bằng công cụ gì?", [
  "GitHub Projects với 18 thẻ (Todo, In Progress, Done), mã nguồn trên GitHub, workflow GitHub Actions để chạy race test nhiều lượt. Hạn chế: các thẻ chưa gán người phụ trách.",
]));

c.push(H2("4.7. Hạn chế và hướng phát triển"));
c.push(...QA("Hạn chế của đề tài là gì?", [
  "- Chưa báo lỗi cho Cal.com, chưa sửa mã Cal.com (chỉ thí nghiệm trên CSDL test).",
  "- Chạy `yarn dev`, một máy chủ, CSDL cục bộ.",
  "- Chưa kiểm qua giao diện bằng Playwright; chưa kiểm API v2, luồng team, giữ chỗ tạm.",
  "- Assertion trong `verify()` có thể chặt hơn (theo bản rà soát của Tín).",
  "- Công sức là ước lượng, chưa theo dõi giờ.",
]));
c.push(...QA("Nếu có thêm thời gian nhóm sẽ làm gì?", [
  "- Dùng Playwright mở nhiều trình duyệt song song để minh họa D1 trên giao diện.",
  "- Viết bản sửa thật cho Cal.com (exclusion constraint + ánh xạ lỗi; advisory lock theo chủ lịch), chạy lại bộ test để chứng minh hết lỗi.",
  "- Báo lỗi cho Cal.com kèm bộ tái hiện curl.",
  "- Đưa bộ test vào CI dựa trên mã thoát của lệnh chạy.",
  "- Làm chặt assertion theo bản rà soát.",
]));
c.push(...QA("Nếu thầy yêu cầu demo ngay, nhóm chạy lệnh gì?", [
  "Trong thư mục `race-tests`, sau khi Cal.com và PostgreSQL đã chạy:",
]));
c.push(...code([
  "npm run fixtures                                   # tạo lại dữ liệu test",
  "npm run race -- --scenarios S2 --rounds 3          # D1: chạy đồng thời → FAIL",
  "npm run race -- --scenarios S2 --rounds 3 --mode sequential   # đối chứng → PASS",
  "npm run demo:midterm                               # kịch bản demo có sẵn",
]));
c.push(note("Mẹo: tập chạy demo trước buổi bảo vệ (Cal.com khởi động lần đầu mất vài phút). Nếu demo trực tiếp lỗi, mở `race-tests/results/giua-ky-20-race/REPORT.md` và `docs/evidence/repro-curl.txt` làm bằng chứng thay thế."));

// ---------------- Phần 5: mẹo
c.push(H1("Phần 5. Lưu ý khi bảo vệ"));
c.push(B("Trả lời bằng số liệu và chỉ được nơi lưu bằng chứng (tên file, slide)."));
c.push(B("Phân biệt rõ điều đã đo với điều là ước lượng hay đề xuất: công sức là ước lượng, ảnh hưởng tới hoàn tiền của D10 chưa kiểm chứng, các cách sửa chưa áp vào mã Cal.com."));
c.push(B("Câu nào không chắc thì nói \"nhóm chưa kiểm chứng điều này\" thay vì đoán."));
c.push(B("Mỗi thành viên phải tự giải thích được phần mình làm và trả lời được các câu ở Phần 4.2 (lý thuyết), vì thầy có thể hỏi bất kỳ ai."));
c.push(B("Mang theo: slide `docs/cuoi-ky/THUYET_TRINH_CUOI_KY_R05-K15.pptx`, báo cáo PDF, máy đã dựng sẵn Cal.com để demo."));

const doc = new Document({
  creator: "Nhóm 14",
  title: "Tài liệu ôn tập bảo vệ cuối kỳ R05-K15",
  styles: {
    default: { document: { run: { font: FONT, size: 26 } } },
    paragraphStyles: [
      { id: "Heading1", name: "Heading 1", basedOn: "Normal", next: "Normal", quickFormat: true, run: { font: FONT, size: 32, bold: true, color: "1F3864" }, paragraph: { spacing: { before: 360, after: 160 }, keepNext: true, outlineLevel: 0 } },
      { id: "Heading2", name: "Heading 2", basedOn: "Normal", next: "Normal", quickFormat: true, run: { font: FONT, size: 28, bold: true, color: "2E5C9A" }, paragraph: { spacing: { before: 240, after: 120 }, keepNext: true, outlineLevel: 1 } },
      { id: "Heading3", name: "Heading 3", basedOn: "Normal", next: "Normal", quickFormat: true, run: { font: FONT, size: 26, bold: true }, paragraph: { spacing: { before: 160, after: 80 }, keepNext: true, outlineLevel: 2 } },
    ],
  },
  numbering: {
    config: [
      { reference: "bul", levels: [{ level: 0, format: LevelFormat.BULLET, text: "•", alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 567, hanging: 283 } } } }, { level: 1, format: LevelFormat.BULLET, text: "◦", alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 1134, hanging: 283 } } } }] },
      ...["k15", "flow"].map((r) => ({ reference: r, levels: [{ level: 0, format: LevelFormat.DECIMAL, text: "%1.", alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 567, hanging: 340 } } } }] })),
    ],
  },
  features: { updateFields: true },
  sections: [{
    properties: { page: { size: { width: PAGE_W, height: 16838 }, margin: { top: 1134, bottom: 1134, left: ML, right: MR } } },
    footers: { default: new Footer({ children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ children: [PageNumber.CURRENT], size: 22 })] })] }) },
    children: c,
  }],
});
Packer.toBuffer(doc).then((b) => { fs.writeFileSync(OUT, b); console.log("wrote", OUT, b.length, "câu hỏi:", qn); });
