import type { Chapter } from '../types';

export const CHAPTER_01_FOUNDATIONS: Chapter = {
  id: 'foundations',
  num: '01',
  color: '#68b861',
  title: { vi: 'Tư Duy Kỹ Sư & Nền Tảng Cốt Lõi', en: 'Engineering Mindset & Core Foundations' },
  lessons: [
    {
      id: 'mental-model-debugging',
      chapterId: 'foundations',
      title: { vi: 'Tư Duy Gỡ Lỗi & Giải Quyết Vấn Đề', en: 'Systematic Debugging & Mental Models' },
      subtitle: {
        vi: 'Vì sao sửa mò tốn cả ngày còn làm phát sinh bug mới — và quy trình 5 bước tư duy khoa học của kỹ sư giỏi.',
        en: 'Why shotgun debugging wastes hours and adds bugs — and the 5-step scientific debugging workflow.',
      },
      duration: '8 min',
      level: 'Beginner',
      goals: [
        { vi: 'Hiểu bản chất bug là khoảng lệch giữa "Mô hình trong đầu bạn" và "Thực tế máy chạy"', en: 'A bug is a mismatch between your mental model and reality' },
        { vi: 'Dùng Binary Search (chia đôi phạm vi) khoanh vùng lỗi trong 3 bước thay vì đoán mò', en: 'Use Binary Search to isolate the failing boundary in 3 steps' },
        { vi: 'Kiểm chứng từng giả thuyết 1 biến duy nhất + hỏi 5 Whys tìm gốc rễ', en: 'Test one hypothesis at a time + 5 Whys for root cause' },
        { vi: 'Khóa bug vĩnh viễn bằng Regression Test & Blameless Postmortem', en: 'Lock bugs out forever with Regression Tests & Postmortems' },
      ],
      steps: [
        {
          shortLabel: { vi: 'Sửa Mò!', en: 'Shotgun' },
          badge: { text: { vi: 'Thói quen xấu', en: 'Problem' }, tone: 'problem' },
          title: { vi: 'Cái bẫy "Sửa Mò" (Shotgun Debugging): Đổi 5 chỗ cùng lúc!', en: 'The Shotgun Debugging Trap: Changing 5 things at once' },
          analogy: {
            vi: 'Xe máy không nổ máy — thay vì kiểm tra từng khâu (xăng → bugi → ắc quy), bạn tháo tung cả động cơ, đổ thêm nhớt, thay lốp rồi bấm đề. Dù nó nổ lại, bạn vẫn chẳng biết vì sao nó hỏng!',
            en: 'When a car won’t start, replacing the battery, tires, and oil all at once leaves you clueless about what actually broke.',
          },
          paragraphs: [
            {
              vi: 'Khách báo: **"Bấm Lưu hồ sơ không có tác dụng!"**. Phản xạ bản năng của nhiều dev là hoảng lên, sửa bừa dòng code nghi ngờ, thêm `setTimeout`, restart server, rồi dán đoạn code từ mạng vào.',
              en: 'A user reports "Save does nothing!" Panicking and randomly editing 5 files or adding `setTimeout` creates new bugs and wastes hours.',
            },
            {
              vi: 'Hãy nhớ: **Một con bug chỉ là bằng chứng cho thấy những gì bạn TƯỞNG máy đang làm KHÁC với những gì máy THỰC SỰ làm.**',
              en: 'Remember: **Every bug is simply a mismatch between your mental model and what the machine actually executed.**',
            },
          ],
          metrics: [
            { label: { vi: 'Giả định kiểm tra', en: 'Verified' }, value: '0%', level: 'bad' },
            { label: { vi: 'Thời gian sửa', en: 'Time Lost' }, value: '4 giờ!', level: 'bad' },
            { label: { vi: 'Bug phát sinh', en: 'Regressions' }, value: '+2 bugs', level: 'bad' },
          ],
          scene: {
            nodes: [
              { id: 'fe', kind: 'laptop', label: 'Browser UI', sublabel: 'không lưu được!', gx: -2.2, gy: 0.7, state: 'warn' },
              { id: 'api', kind: 'app', label: 'Backend API', sublabel: 'đoán mò?', gx: 0.0, gy: 0.7, state: 'hot', pill: { text: 'SỬA BỪA 5 CHỖ!', tone: 'bad' } },
              { id: 'db', kind: 'db', label: 'Database', sublabel: 'chưa kiểm tra', gx: 2.2, gy: 0.7, state: 'dim' },
            ],
            edges: [
              { id: 'e1', from: 'fe', to: 'api', tone: 'bad', dashed: true },
              { id: 'e2', from: 'api', to: 'db', tone: 'dim', dashed: true },
            ],
            flows: [{ edgeId: 'e1', kind: 'fail', count: 2 }],
          },
        },
        {
          shortLabel: { vi: 'Tái Hiện', en: 'Reproduce' },
          badge: { text: { vi: 'Bước 1', en: 'Step 1' }, tone: 'technique' },
          title: { vi: 'Bước 1: Xác nhận & Tái hiện lỗi ổn định 100%', en: 'Step 1: Verify & Reproduce the symptom reliably' },
          paragraphs: [
            {
              vi: 'Trước khi chạm vào 1 dòng code nào, hãy tự hỏi: **Lỗi có lặp lại được không? Với đầu vào cụ thể nào?** Đừng sửa lỗi mà bạn không nhìn thấy tận mắt!',
              en: 'Before editing a single line, reproduce the failure deterministically with minimal input. If you cannot reproduce it, you cannot prove you fixed it.',
            },
            {
              vi: 'Bạn thử lại với tài khoản tên có dấu tiếng Việt `"Nguyễn An"` → Lỗi xảy ra 100% lần bấm! Với tên không dấu `"An"` → Lưu bình thường. Ta vừa thu hẹp phạm vi đi 90%!',
              en: 'Testing `"Nguyễn An"` fails 100% of the time while `"An"` succeeds — instantly cutting the search space by 90%!',
            },
          ],
          changes: [
            { kind: 'add', text: { vi: 'Tìm được đầu vào tái hiện lỗi 100%: tên chứa ký tự UTF-8', en: 'Found deterministic repro input: UTF-8 characters' } },
          ],
          metrics: [
            { label: { vi: 'Tái hiện', en: 'Reproducible' }, value: '100% ✓', level: 'good' },
            { label: { vi: 'Phạm vi nghi ngờ', en: 'Search Space' }, value: '100%', level: 'warn' },
          ],
          scene: {
            nodes: [
              { id: 'fe', kind: 'laptop', label: 'Input: "Nguyễn"', gx: -2.2, gy: 0.7, state: 'active', pill: { text: 'TÁI HIỆN 100% ✓', tone: 'good' } },
              { id: 'api', kind: 'app', label: 'Backend API', gx: 0.0, gy: 0.7 },
              { id: 'db', kind: 'db', label: 'Database', gx: 2.2, gy: 0.7 },
            ],
            edges: [
              { id: 'e1', from: 'fe', to: 'api', tone: 'warn' },
              { id: 'e2', from: 'api', to: 'db', tone: 'warn' },
            ],
            flows: [{ edgeId: 'e1', kind: 'request', count: 2 }],
          },
        },
        {
          shortLabel: { vi: 'Chia Đôi', en: 'Bisect' },
          badge: { text: { vi: 'Bước 2', en: 'Step 2' }, tone: 'technique' },
          title: { vi: 'Bước 2: Chia đôi ranh giới (Binary Search Debugging)', en: 'Step 2: Binary Search the boundary (Network tab first!)' },
          analogy: {
            vi: 'Tìm 1 trang rách trong cuốn sách 1.000 trang: mở ngay trang 500 giữa sách! Biết nó nằm nửa sau → mở trang 750. Chỉ cần 10 lần lật thay vì 1.000 lần!',
            en: 'To find a torn page in a 1,000-page book, check page 500 first — cutting the problem in half every single step.',
          },
          paragraphs: [
            {
              vi: 'Chia đôi ngay điểm giữa hệ thống: mở **DevTools Network** xem Browser gửi đi cái gì và Backend trả về mã gì! Nếu thấy `POST /profile` trả `400 Bad Request` kèm payload chuẩn → **Loại bỏ 100% Frontend**, lỗi chắc chắn nằm ở Backend/DB!',
              en: 'Inspect the midpoint (**DevTools Network**): seeing a clean JSON payload return `400 Bad Request` eliminates 100% of Frontend code in 5 seconds!',
            },
          ],
          changes: [
            { kind: 'mod', text: { vi: 'Kiểm tra điểm giữa (HTTP Network) -> loại sạch Frontend!', en: 'Checked HTTP boundary → eliminated Frontend!' } },
          ],
          think: {
            question: { vi: 'Nếu lỗi chỉ mới xuất hiện sau 30 commit trong tuần, lệnh Git nào giúp chia đôi tìm đúng commit gây lỗi trong 5 bước?', en: 'If a bug appeared somewhere in the last 30 commits, which Git command finds the exact commit in 5 steps?' },
            answer: { vi: 'Dùng `git bisect start` → đánh dấu `git bisect bad` (hiện tại) và `git bisect good <hash cũ>`. Git tự động chia đôi 30 → 15 → 7 → 3 → 1 commit cực nhanh!', en: 'Use `git bisect`! Marking good/bad commits binary-searches 30 commits in just ~5 steps.' },
          },
          metrics: [
            { label: { vi: 'Frontend', en: 'Frontend' }, value: 'Vô tội ✓', level: 'good' },
            { label: { vi: 'Phạm vi nghi ngờ', en: 'Search Space' }, value: '50% (BE/DB)', level: 'warn' },
          ],
          scene: {
            nodes: [
              { id: 'fe', kind: 'laptop', label: 'Browser UI', sublabel: 'gửi JSON đúng ✓', gx: -2.4, gy: 0.7, state: 'dim' },
              { id: 'api', kind: 'app', label: 'Backend API', sublabel: 'trả 400!', gx: 0.2, gy: 0.7, state: 'hot', pill: { text: 'KHOANH VÙNG Ở ĐÂY!', tone: 'warn' } },
              { id: 'db', kind: 'db', label: 'Database', gx: 2.5, gy: 0.7 },
            ],
            edges: [
              { id: 'e1', from: 'fe', to: 'api', tone: 'good', curve: 26, label: 'JSON OK ✓' },
              { id: 'e2', from: 'api', to: 'db', tone: 'bad', dashed: true },
            ],
            flows: [{ edgeId: 'e1', kind: 'request', count: 2 }],
          },
        },
        {
          shortLabel: { vi: 'Giả Thuyết', en: 'Hypothesis' },
          badge: { text: { vi: 'Bước 3', en: 'Step 3' }, tone: 'idea' },
          title: { vi: 'Bước 3: Đặt đúng 1 giả thuyết & Kiểm chứng bằng dữ liệu thật', en: 'Step 3: Formulate ONE hypothesis and test it' },
          paragraphs: [
            {
              vi: 'Đọc log Backend thấy Regex kiểm tra tên đang viết `/^[a-zA-Z ]+$/` — chỉ cho phép chữ ASCII không dấu! Giả thuyết: "Regex này đang từ chối mọi chữ tiếng Việt có dấu".',
              en: 'Backend logs show name validation uses `/^[a-zA-Z ]+$/` — rejecting all Unicode accents! Hypothesis: the validator rejects valid Vietnamese characters.',
            },
            {
              vi: 'Kiểm chứng giả thuyết trên 1 dòng test duy nhất với `\p{L}` (Unicode letters) thay vì sửa lan man sang các hàm khác.',
              en: 'Prove the hypothesis with a targeted unit test using Unicode `\p{L}` before touching anything else.',
            },
          ],
          codeCompare: {
            lang: 'ts',
            bad: `// ❌ Giả định sai: tên chỉ có chữ ASCII A-Z\nconst nameOk = /^[a-zA-Z ]+$/.test(name);\n// "Nguyễn An" -> false (400 Bad Request!)`,
            good: `// ✅ Hỗ trợ mọi chữ cái Unicode (Việt, Nhật, Đức...)\nconst nameOk = /^[\\p{L}\\p{M} '-]{1,80}$/u.test(name.trim());\n// "Nguyễn An" -> true ✓`,
          },
          metrics: [
            { label: { vi: 'Giả thuyết', en: 'Hypothesis' }, value: 'Đã chứng minh ✓', level: 'good' },
            { label: { vi: 'Root Cause', en: 'Root Cause' }, value: 'Regex ASCII', level: 'good' },
          ],
          scene: {
            nodes: [
              { id: 'fe', kind: 'laptop', label: 'Browser UI', gx: -2.2, gy: 0.7 },
              { id: 'api', kind: 'shield', label: 'Validator', sublabel: 'Unicode \\p{L}', gx: 0.0, gy: 0.7, state: 'active', pill: { text: 'TÌM RA GỐC LỖI ✓', tone: 'good' } },
              { id: 'db', kind: 'db', label: 'Database', sublabel: 'lưu UTF-8 ✓', gx: 2.2, gy: 0.7, state: 'active' },
            ],
            edges: [
              { id: 'e1', from: 'fe', to: 'api', tone: 'good' },
              { id: 'e2', from: 'api', to: 'db', tone: 'good' },
            ],
            flows: [
              { edgeId: 'e1', kind: 'request', count: 2 },
              { edgeId: 'e2', kind: 'response', count: 2, reverse: true },
            ],
          },
        },
        {
          shortLabel: { vi: '5 Whys & Test', en: '5 Whys' },
          badge: { text: { vi: 'Hoàn tất', en: 'Fix' }, tone: 'fix' },
          title: { vi: 'Bước 4: Khóa bug vĩnh viễn bằng Regression Test & 5 Whys', en: 'Step 4: Lock it out with a Regression Test & 5 Whys' },
          paragraphs: [
            {
              vi: 'Kỹ sư mới sửa xong bug là đóng ticket. Kỹ sư giỏi hỏi thêm **"Tại sao lỗi này lọt qua CI lên được Production?"** → Vì bộ test chỉ toàn dữ liệu giả `"John Doe"` không có test Unicode!',
              en: 'Juniors patch the symptom and close the ticket. Strong engineers ask "Why did this slip past CI?" — and add a Unicode Regression Test so it can NEVER return.',
            },
          ],
          changes: [
            { kind: 'add', text: { vi: 'Thêm Regression Test bảo vệ trong CI/CD tự động', en: 'Added automated CI Regression Test' } },
            { kind: 'mod', text: { vi: 'Thời gian sửa rút từ 4 giờ sửa mò -> 15 phút khoa học!', en: 'Fix time drops from 4h guessing → 15m scientific!' } },
          ],
          metrics: [
            { label: { vi: 'Thời gian gỡ lỗi', en: 'Debug Time' }, value: '15 phút ✓', level: 'good' },
            { label: { vi: 'Tái phát tương lai', en: 'Recurrence' }, value: '0% (CI Guard)', level: 'good' },
          ],
          scene: {
            nodes: [
              { id: 'fe', kind: 'laptop', label: 'CI Test Suite', sublabel: 'UTF-8 cases ✓', gx: -2.2, gy: 0.7, state: 'active' },
              { id: 'api', kind: 'shield', label: 'Backend API', sublabel: '200 OK', gx: 0.0, gy: 0.7, state: 'active' },
              { id: 'db', kind: 'db', label: 'Database', gx: 2.2, gy: 0.7, state: 'active', pill: { text: 'KHÓA BUG VĨNH VIỄN ✓', tone: 'good' } },
            ],
            edges: [
              { id: 'e1', from: 'fe', to: 'api', tone: 'good' },
              { id: 'e2', from: 'api', to: 'db', tone: 'good' },
            ],
            flows: [
              { edgeId: 'e1', kind: 'request', count: 2 },
              { edgeId: 'e2', kind: 'response', count: 2, reverse: true },
            ],
          },
        },
      ],
    },
    {
      id: 'request-lifecycle',
      chapterId: 'foundations',
      title: { vi: 'Một Request Đi Qua Những Đâu?', en: 'How a Web Request Travels' },
      subtitle: {
        vi: 'Theo chân 1 cú bấm Enter trên trình duyệt qua từng trạm — để hiểu thời gian tải trang thực sự biến đi đâu.',
        en: 'Follow one single page load hop by hop — and see where every millisecond really goes.',
      },
      duration: '8 min',
      level: 'Beginner',
      goals: [
        { vi: 'DNS giống cuốn danh bạ đổi tên miền sang IP (và vì sao nó được cache)', en: 'What DNS does and why answers are cached' },
        { vi: 'Bắt tay TCP + TLS tốn nhiều vòng đi-về trước khi gửi dữ liệu thật', en: 'Why opening a TCP + TLS connection costs round trips' },
        { vi: 'Đường đi chuẩn: Trình duyệt → Web Server → Database → Trả về', en: 'The core path: browser → server → database → back' },
        { vi: 'Khoảng cách địa lý và 1 câu SQL chậm phá hỏng tốc độ trang ra sao', en: 'How physical distance and slow queries dominate total latency' },
      ],
      steps: [
        {
          shortLabel: { vi: 'Gõ URL', en: 'Hit Enter' },
          badge: { text: { vi: 'Khởi đầu', en: 'Problem' }, tone: 'problem' },
          title: { vi: 'Khách hàng bảo: "Web bán hàng hôm nay chậm quá!"', en: 'Users say the shop feels slow' },
          analogy: {
            vi: 'Đặt đồ ăn giao tận nhà: thời gian chờ không chỉ là lúc đầu bếp nấu, mà còn gồm thời gian tìm địa chỉ quán, tài xế đi tới quán và mang đồ về nhà bạn!',
            en: 'Food delivery time isn’t just cooking — it’s finding the restaurant, driving there, cooking, and driving back!',
          },
          paragraphs: [
            {
              vi: 'Trước khi tối ưu bất kỳ hệ thống nào, bạn phải nhìn thấy thời gian thực sự tiêu tốn ở đâu. Hãy theo chân đúng 1 lần tải trang từ chiếc laptop của bạn.',
              en: 'Before optimizing any system, you must see where time goes. Let us follow one page load from your laptop.',
            },
            {
              vi: 'Bạn gõ `shop.vn` rồi nhấn Enter. Khoảng một phần sáu giây sau trang web hiện ra — nhưng đằng sau hậu trường đã diễn ra cả một cuộc trò chuyện bận rộn giữa 4 cỗ máy!',
              en: 'You type `shop.vn` and hit Enter. A fraction of a second later the page appears after 4 machines talk to each other.',
            },
          ],
          metrics: [
            { label: { vi: 'Tìm IP (DNS)', en: 'DNS Lookup' }, value: '—', level: 'neutral' },
            { label: { vi: 'Kết nối', en: 'Connect' }, value: '—', level: 'neutral' },
            { label: { vi: 'Server + DB', en: 'Server + DB' }, value: '—', level: 'neutral' },
            { label: { vi: 'Tổng cộng', en: 'Total' }, value: '0 ms', level: 'neutral' },
          ],
          scene: {
            nodes: [
              { id: 'you', kind: 'laptop', label: 'Bạn (shop.vn)', gx: -1.8, gy: 0.9, state: 'active', pill: { text: 'https://shop.vn', tone: 'info' } },
            ],
            edges: [],
            flows: [],
          },
        },
        {
          shortLabel: { vi: 'Hỏi DNS', en: 'Find IP' },
          badge: { text: { vi: 'Bước đi', en: 'Step' }, tone: 'technique' },
          title: { vi: 'Trạm 1: Hỏi danh bạ Internet (DNS) tìm địa chỉ IP', en: 'Hop 1: Find the server address (DNS)' },
          paragraphs: [
            {
              vi: 'Máy tính không hiểu chữ `shop.vn` — nó chỉ biết gửi gói tin đến địa chỉ số (IP). Vì vậy trình duyệt hỏi máy chủ DNS gần nhất: "Nhà của `shop.vn` ở số mấy?"',
              en: 'Computers route by numeric IP, not domain names. Your browser asks the nearest DNS resolver for the IP.',
            },
            {
              vi: 'DNS trả lời ngay: `203.0.113.7`. Chuyến hỏi-đáp này tốn **20 ms** và trình duyệt ghi nhớ lại (cache) trong 5 phút (TTL) để lần bấm tiếp theo tốn **0 ms**!',
              en: 'DNS replies `203.0.113.7` in **20 ms**, cached for 5 minutes (TTL) so future clicks take **0 ms**!',
            },
          ],
          changes: [
            { kind: 'add', text: { vi: 'Xuất hiện DNS Resolver (danh bạ tên miền)', en: 'Added DNS Resolver' } },
            { kind: 'add', text: { vi: 'Tốn +20 ms cho lần tra cứu đầu tiên', en: '+20 ms for first lookup' } },
          ],
          metrics: [
            { label: { vi: 'Tìm IP (DNS)', en: 'DNS Lookup' }, value: '20 ms', level: 'good' },
            { label: { vi: 'Kết nối', en: 'Connect' }, value: '—', level: 'neutral' },
            { label: { vi: 'Server + DB', en: 'Server + DB' }, value: '—', level: 'neutral' },
            { label: { vi: 'Tổng cộng', en: 'Total' }, value: '20 ms', level: 'good' },
          ],
          scene: {
            nodes: [
              { id: 'you', kind: 'laptop', label: 'Bạn (shop.vn)', gx: -1.8, gy: 0.9 },
              { id: 'dns', kind: 'search', label: 'DNS Resolver', sublabel: '→ 203.0.113.7', gx: -0.3, gy: -0.9, color: 'yellow', state: 'new', pill: { text: '20 ms · TTL 5m', tone: 'good' } },
            ],
            edges: [{ id: 'e-dns', from: 'you', to: 'dns', tone: 'good', bidirectional: true, label: 'shop.vn?' }],
            flows: [
              { edgeId: 'e-dns', kind: 'request', count: 1, speed: 0.45 },
              { edgeId: 'e-dns', kind: 'response', count: 1, speed: 0.45, reverse: true },
            ],
          },
        },
        {
          shortLabel: { vi: 'Bắt tay', en: 'Connect' },
          badge: { text: { vi: 'Bước đi', en: 'Step' }, tone: 'technique' },
          title: { vi: 'Trạm 2: Bắt tay mở đường ống bảo mật (TCP + TLS)', en: 'Hop 2: Open a secure tunnel (TCP + TLS)' },
          paragraphs: [
            {
              vi: 'Có IP rồi (đường DNS chuyển mờ vì đã cache!), trình duyệt gọi đến Web Server. Hai bên bắt tay **TCP** đảm bảo đường dây thông và bắt tay **TLS** thỏa thuận khóa mã hóa HTTPS.',
              en: 'With IP cached, your browser performs a **TCP** handshake for reliability and a **TLS** handshake for HTTPS encryption.',
            },
            {
              vi: 'Hai vòng đi-về tốn **60 ms** (30 ms mỗi vòng). Nhờ **HTTP Keep-Alive**, đường ống này được giữ mở để tái sử dụng cho hàng chục request sau đó.',
              en: 'Two round trips cost **60 ms**. **HTTP Keep-Alive** keeps this tunnel warm for subsequent requests.',
            },
          ],
          changes: [
            { kind: 'mod', text: { vi: 'DNS chuyển sang trạng thái đã cache (0 ms)', en: 'DNS answer now cached (0 ms)' } },
            { kind: 'add', text: { vi: 'Xuất hiện Web Server · Bắt tay TCP+TLS tốn +60 ms', en: 'Added Web Server · TCP+TLS +60 ms' } },
          ],
          metrics: [
            { label: { vi: 'Tìm IP (DNS)', en: 'DNS Lookup' }, value: '20 ms', level: 'good' },
            { label: { vi: 'Kết nối', en: 'Connect' }, value: '60 ms', level: 'good' },
            { label: { vi: 'Server + DB', en: 'Server + DB' }, value: '—', level: 'neutral' },
            { label: { vi: 'Tổng cộng', en: 'Total' }, value: '80 ms', level: 'good' },
          ],
          scene: {
            nodes: [
              { id: 'you', kind: 'laptop', label: 'Bạn (shop.vn)', gx: -1.8, gy: 0.9 },
              { id: 'dns', kind: 'search', label: 'DNS Resolver', sublabel: 'cached 5m', gx: -0.3, gy: -0.9, color: 'yellow', state: 'dim' },
              { id: 'web', kind: 'app', label: 'Web Server', sublabel: '203.0.113.7', gx: 0.5, gy: 0.9, state: 'new', pill: { text: 'TCP + TLS · 60ms', tone: 'info' } },
            ],
            edges: [
              { id: 'e-dns', from: 'you', to: 'dns', tone: 'dim', dashed: true, label: 'cached' },
              { id: 'e-web', from: 'you', to: 'web', tone: 'good', bidirectional: true },
            ],
            flows: [
              { edgeId: 'e-web', kind: 'event', count: 2, speed: 0.45 },
              { edgeId: 'e-web', kind: 'response', count: 1, speed: 0.45, reverse: true },
            ],
          },
        },
        {
          shortLabel: { vi: 'Gửi HTTP', en: 'Request' },
          badge: { text: { vi: 'Bước đi', en: 'Step' }, tone: 'technique' },
          title: { vi: 'Trạm 3: Gửi yêu cầu thật `GET /products`', en: 'Hop 3: Send the actual HTTP request' },
          paragraphs: [
            {
              vi: 'Đường ống đã mã hóa! Trình duyệt gửi lá thư HTTP `GET /products` kèm cookie. Web Server kiểm tra quyền và chạy code backend mất **10 ms** (+15 ms đi trên dây).',
              en: 'Browser sends `GET /products` over the encrypted pipe. The server validates auth and runs route code in 10 ms (+15 ms wire).',
            },
          ],
          changes: [{ kind: 'mod', text: { vi: 'Gửi GET /products (+25 ms mạng + xử lý)', en: 'Sent GET /products (+25 ms)' } }],
          metrics: [
            { label: { vi: 'Tìm IP (DNS)', en: 'DNS Lookup' }, value: '20 ms', level: 'good' },
            { label: { vi: 'Kết nối', en: 'Connect' }, value: '60 ms', level: 'good' },
            { label: { vi: 'Server + DB', en: 'Server + DB' }, value: '25 ms', level: 'good' },
            { label: { vi: 'Tổng cộng', en: 'Total' }, value: '105 ms', level: 'good' },
          ],
          scene: {
            nodes: [
              { id: 'you', kind: 'laptop', label: 'Bạn (shop.vn)', gx: -1.8, gy: 0.9 },
              { id: 'dns', kind: 'search', label: 'DNS Resolver', sublabel: 'cached 5m', gx: -0.3, gy: -0.9, color: 'yellow', state: 'dim' },
              { id: 'web', kind: 'app', label: 'Web Server', sublabel: 'chạy logic', gx: 0.5, gy: 0.9, loadPct: 28, state: 'active' },
            ],
            edges: [
              { id: 'e-dns', from: 'you', to: 'dns', tone: 'dim', dashed: true },
              { id: 'e-web', from: 'you', to: 'web', tone: 'good', label: 'GET /products' },
            ],
            flows: [{ edgeId: 'e-web', kind: 'request', count: 2, speed: 0.5 }],
          },
        },
        {
          shortLabel: { vi: 'Hỏi DB', en: 'Fetch DB' },
          badge: { text: { vi: 'Bước đi', en: 'Step' }, tone: 'technique' },
          title: { vi: 'Trạm 4: Web Server hỏi kho dữ liệu (Database)', en: 'Hop 4: The server asks the Database' },
          paragraphs: [
            {
              vi: 'Web Server không lưu 50.000 sản phẩm trong mình. Nó gửi câu SQL sang Database nằm cùng trung tâm dữ liệu (mạng LAN < 1 ms) và nhờ có Index nên lấy xong trong **15 ms**!',
              en: 'The Web Server queries Postgres over <1 ms datacenter LAN; with a healthy index it finishes in **15 ms**.',
            },
          ],
          changes: [
            { kind: 'add', text: { vi: 'Xuất hiện Database (tách kho lưu trữ để dễ nhân bản Server)', en: 'Added Database' } },
            { kind: 'add', text: { vi: 'Truy vấn SQL tốn +15 ms', en: '+15 ms SQL query' } },
          ],
          metrics: [
            { label: { vi: 'Tìm IP (DNS)', en: 'DNS Lookup' }, value: '20 ms', level: 'good' },
            { label: { vi: 'Kết nối', en: 'Connect' }, value: '60 ms', level: 'good' },
            { label: { vi: 'Server + DB', en: 'Server + DB' }, value: '40 ms', level: 'good' },
            { label: { vi: 'Tổng cộng', en: 'Total' }, value: '120 ms', level: 'good' },
          ],
          scene: {
            nodes: [
              { id: 'you', kind: 'laptop', label: 'Bạn (shop.vn)', gx: -1.8, gy: 0.9 },
              { id: 'dns', kind: 'search', label: 'DNS Resolver', sublabel: 'cached', gx: -0.3, gy: -0.9, color: 'yellow', state: 'dim' },
              { id: 'web', kind: 'app', label: 'Web Server', gx: 0.5, gy: 0.9, loadPct: 32, state: 'active' },
              { id: 'db', kind: 'db', label: 'Database', sublabel: 'SELECT 15ms', gx: 2.3, gy: 0.3, loadPct: 24, state: 'new', pill: { text: 'INDEX SCAN 15ms', tone: 'good' } },
            ],
            edges: [
              { id: 'e-dns', from: 'you', to: 'dns', tone: 'dim', dashed: true },
              { id: 'e-web', from: 'you', to: 'web', tone: 'good', label: 'GET /products' },
              { id: 'e-db', from: 'web', to: 'db', tone: 'good', bidirectional: true, label: 'SELECT ...' },
            ],
            flows: [
              { edgeId: 'e-web', kind: 'request', count: 1, speed: 0.45 },
              { edgeId: 'e-db', kind: 'request', count: 1, speed: 0.55 },
              { edgeId: 'e-db', kind: 'response', count: 1, speed: 0.55, reverse: true },
            ],
          },
        },
        {
          shortLabel: { vi: 'Trả trang', en: 'Response' },
          badge: { text: { vi: 'Hoàn tất', en: 'Fix' }, tone: 'fix' },
          title: { vi: 'Trạm 5: Gói HTML bay về nhà — Tổng 155 ms!', en: 'Hop 5: Response returns home — 155 ms total!' },
          paragraphs: [
            {
              vi: 'Web Server đóng gói HTML (120 KB) bắn ngược về laptop (+35 ms tải và vẽ). Mọi thứ dưới **200 ms** đều mang lại cảm giác "tức thì" với mắt người!',
              en: 'Server streams 120 KB HTML back (+35 ms). Under **200 ms** feels instantaneous to humans!',
            },
          ],
          changes: [{ kind: 'mod', text: { vi: 'Trang hoàn tất trong 155 ms (dưới ngưỡng 200 ms!)', en: 'Page ready in 155 ms!' } }],
          metrics: [
            { label: { vi: 'Tìm IP (DNS)', en: 'DNS Lookup' }, value: '20 ms', level: 'good' },
            { label: { vi: 'Kết nối', en: 'Connect' }, value: '60 ms', level: 'good' },
            { label: { vi: 'Server + DB', en: 'Server + DB' }, value: '40 ms', level: 'good' },
            { label: { vi: 'Tổng cộng', en: 'Total' }, value: '155 ms', level: 'good' },
          ],
          scene: {
            nodes: [
              { id: 'you', kind: 'laptop', label: 'Bạn (shop.vn)', gx: -1.8, gy: 0.9, state: 'active', pill: { text: '✓ XONG · 155 ms', tone: 'good' } },
              { id: 'dns', kind: 'search', label: 'DNS Resolver', sublabel: 'cached', gx: -0.3, gy: -0.9, color: 'yellow', state: 'dim' },
              { id: 'web', kind: 'app', label: 'Web Server', gx: 0.5, gy: 0.9, loadPct: 26 },
              { id: 'db', kind: 'db', label: 'Database', gx: 2.3, gy: 0.3, loadPct: 20 },
            ],
            edges: [
              { id: 'e-dns', from: 'you', to: 'dns', tone: 'dim', dashed: true },
              { id: 'e-web', from: 'you', to: 'web', tone: 'good', label: 'HTML 120 KB' },
              { id: 'e-db', from: 'web', to: 'db', tone: 'dim', dashed: true },
            ],
            flows: [{ edgeId: 'e-web', kind: 'response', count: 3, speed: 0.55, reverse: true }],
          },
        },
        {
          shortLabel: { vi: 'Khi Chậm', en: 'Slow Case' },
          badge: { text: { vi: 'Tư duy', en: 'Recap' }, tone: 'recap' },
          title: { vi: 'Khi web chậm 1.04 giây — nhìn đúng 4 cột sẽ bắt ngay thủ phạm!', en: 'When a page takes 1.04s — splitting the 4 stages exposes the culprit!' },
          paragraphs: [
            {
              vi: 'Chỉ cần 1 câu SQL thiếu Index tốn **900 ms** (hoặc đặt server bên Mỹ tốn **220 ms × 3 vòng**), toàn bộ trải nghiệm lập tức sụp đổ! Mở DevTools Timing tách đúng 4 chặng sẽ thấy thủ phạm trong 10 giây.',
              en: 'One unindexed 900 ms query (or an across-ocean server) ruins the entire load. Always break down DNS · Connect · Server/DB · Download!',
            },
          ],
          changes: [{ kind: 'warn', text: { vi: 'SQL thiếu Index nhảy 15 ms -> 900 ms · Tổng vọt 1,040 ms!', en: 'Unindexed SQL jumps to 900 ms · Total 1,040 ms!' } }],
          metrics: [
            { label: { vi: 'Tìm IP (DNS)', en: 'DNS Lookup' }, value: '20 ms', level: 'good' },
            { label: { vi: 'Kết nối', en: 'Connect' }, value: '60 ms', level: 'good' },
            { label: { vi: 'Server + DB', en: 'Server + DB' }, value: '925 ms!', level: 'bad' },
            { label: { vi: 'Tổng cộng', en: 'Total' }, value: '1,040 ms', level: 'bad' },
          ],
          scene: {
            nodes: [
              { id: 'you', kind: 'laptop', label: 'Bạn (shop.vn)', gx: -1.8, gy: 0.9, pill: { text: 'CHẬM 1.04s!', tone: 'bad' } },
              { id: 'dns', kind: 'search', label: 'DNS Resolver', gx: -0.3, gy: -0.9, color: 'yellow', state: 'dim' },
              { id: 'web', kind: 'app', label: 'Web Server', sublabel: 'chờ DB...', gx: 0.5, gy: 0.9, loadPct: 68, state: 'warn' },
              { id: 'db', kind: 'db', label: 'Database', sublabel: 'SEQ SCAN 900ms', gx: 2.3, gy: 0.3, loadPct: 96, state: 'hot', pill: { text: 'NÚT THẮT Ở ĐÂY!', tone: 'bad' } },
            ],
            edges: [
              { id: 'e-dns', from: 'you', to: 'dns', tone: 'dim', dashed: true },
              { id: 'e-web', from: 'you', to: 'web', tone: 'warn' },
              { id: 'e-db', from: 'web', to: 'db', tone: 'bad', label: '900 ms!' },
            ],
            flows: [
              { edgeId: 'e-web', kind: 'slow', count: 2, speed: 0.2 },
              { edgeId: 'e-db', kind: 'slow', count: 3, speed: 0.18 },
            ],
          },
        },
      ],
    },
    {
      id: 'latency-throughput',
      chapterId: 'foundations',
      title: { vi: 'Độ Trễ (Latency), Thông Lượng & P99', en: 'Latency, Throughput & Why P99 Matters' },
      subtitle: {
        vi: 'Ẩn dụ quán cà phê: vì sao số Trung Bình luôn nói dối, hiệu ứng Fan-out P99 và điểm gãy CPU 80%.',
        en: 'The coffee shop analogy: why averages lie, P99 fan-out amplification, and the 80% CPU cliff.',
      },
      duration: '7 min',
      level: 'Beginner',
      goals: [
        { vi: 'Phân biệt Latency (thời gian 1 ly) vs Throughput (số ly/giây)', en: 'Latency (one drink) vs Throughput (drinks/sec)' },
        { vi: 'Tại sao Average che giấu khách hàng chậm nhất còn P99 phơi bày sự thật', en: 'Why Average hides angry users while P99 exposes tail latency' },
        { vi: 'Quy luật hàng đợi bùng nổ khi CPU > 80% và cách Scale Ngang triệt tiêu hàng đợi', en: 'Queueing explosion above 80% utilization and horizontal scaling fix' },
      ],
      steps: [
        {
          shortLabel: { vi: '1 Khách', en: '1 User' },
          badge: { text: { vi: 'Cơ bản', en: 'Idea' }, tone: 'idea' },
          title: { vi: 'Quán cà phê vắng: 1 ly mất đúng 30 ms (Latency)', en: 'Empty shop: 1 cup takes 30 ms (Latency)' },
          analogy: {
            vi: 'Độ trễ (**Latency**) = thời gian pha xong 1 ly cà phê (`30 ms`). Thông lượng (**Throughput**) = số ly cả quán ra được trong 1 giây (`33 ly/s`).',
            en: '**Latency** = time to make 1 cup (`30 ms`). **Throughput** = cups served per second (`33/s`).',
          },
          paragraphs: [
            {
              vi: 'Hai khái niệm này liên quan nhưng hoàn toàn khác nhau: mở thêm 10 quầy giúp tăng **Throughput** gấp 10 lần, nhưng 1 ly cà phê vẫn mất ít nhất 30 ms để pha!',
              en: 'Adding 10 baristas multiplies **Throughput** 10×, yet a single cup still takes at least 30 ms to brew!',
            },
          ],
          metrics: [
            { label: { vi: 'Thông lượng', en: 'Throughput' }, value: '30 req/s', level: 'good' },
            { label: { vi: 'Trung bình', en: 'Avg' }, value: '30 ms', level: 'good' },
            { label: { vi: 'P99 Latency', en: 'P99' }, value: '35 ms', level: 'good' },
          ],
          scene: {
            nodes: [
              { id: 'u', kind: 'laptop', label: '30 khách/s', gx: -1.7, gy: 0.8 },
              { id: 's1', kind: 'app', label: 'Quầy #1', sublabel: '30 ms / req', gx: 0.8, gy: 0.5, loadPct: 25, state: 'active' },
            ],
            edges: [{ id: 'e1', from: 'u', to: 's1', tone: 'good', bidirectional: true }],
            flows: [
              { edgeId: 'e1', kind: 'request', count: 1, speed: 0.45 },
              { edgeId: 'e1', kind: 'response', count: 1, speed: 0.45, reverse: true },
            ],
          },
        },
        {
          shortLabel: { vi: 'Điểm Gãy 80%', en: '80% Cliff' },
          badge: { text: { vi: 'Sự cố', en: 'Problem' }, tone: 'problem' },
          title: { vi: 'CPU chạm 94% → Hàng đợi bùng nổ kiểu "gậy khúc côn cầu"!', en: 'At 94% CPU, queueing wait times explode like a hockey stick!' },
          paragraphs: [
            {
              vi: 'Khách tăng lên `95 req/s` gần sát trần `100 req/s` của Quầy #1. Nhân viên vẫn pha 30 ms/ly, nhưng khách đến sau phải đứng xếp hàng chờ tới lượt suốt **1.200 ms**!',
              en: 'At 95% utilization, the barista isn’t slower — customers spend 97% of the time standing in line!',
            },
          ],
          changes: [{ kind: 'warn', text: { vi: 'CPU vượt ngưỡng 80% -> P99 nhảy từ 35 ms -> 1,240 ms!', en: 'Past 80% CPU → P99 explodes 35 ms → 1,240 ms!' } }],
          metrics: [
            { label: { vi: 'Thông lượng', en: 'Throughput' }, value: '95 req/s', level: 'warn' },
            { label: { vi: 'Trung bình', en: 'Avg' }, value: '180 ms', level: 'warn' },
            { label: { vi: 'P99 Latency', en: 'P99' }, value: '1,240 ms!', level: 'bad' },
          ],
          scene: {
            nodes: [
              { id: 'u', kind: 'users', label: '95 khách/s (xếp hàng)', gx: -1.8, gy: 0.9, state: 'warn' },
              { id: 's1', kind: 'app', label: 'Quầy #1', sublabel: 'QUÁ TẢI 94%', gx: 0.9, gy: 0.5, loadPct: 94, state: 'hot', pill: { text: 'HÀNG ĐỢI DÀI!', tone: 'bad' } },
            ],
            edges: [{ id: 'e1', from: 'u', to: 's1', tone: 'bad', label: 'chờ 1.2s' }],
            flows: [{ edgeId: 'e1', kind: 'slow', count: 4, speed: 0.2 }],
          },
        },
        {
          shortLabel: { vi: 'Bẫy Average', en: 'Avg Lies' },
          badge: { text: { vi: 'Cạm bẫy', en: 'Idea' }, tone: 'idea' },
          title: { vi: 'Vì sao số Trung Bình (180 ms) đánh lừa cả đội ngũ?', en: 'Why Average (180 ms) hides your angriest VIP users' },
          paragraphs: [
            {
              vi: 'Nếu 99 khách chờ 50 ms và 1 khách VIP mua 50 món phải chờ 5.000 ms, trung bình vẫn chỉ ~99 ms! **P99** nói lên sự thật: 1% yêu cầu chậm nhất đang ở mức `1,240 ms`.',
              en: 'Averages get pulled down by fast cache hits. **P99** exposes the real pain experienced by heavy pages and power users.',
            },
          ],
          think: {
            question: { vi: 'Nếu 1 trang web gọi song song 10 API, và mỗi API có 1% xác suất chậm (P99), thì bao nhiêu % lượt mở trang sẽ bị chậm?', en: 'If a page calls 10 APIs in parallel and each has a 1% slow P99 chance, what % of page loads will be slow?' },
            answer: { vi: 'Xác suất cả 10 API đều nhanh là `0.99^10 = 90.4%` → tức gần **10% lượt mở trang** sẽ dính ít nhất 1 API chậm (Tail Latency Amplification)!', en: '`1 - 0.99^10 ≈ 9.6%` of all page loads will suffer slowness (Tail Latency Amplification)!' },
          },
          metrics: [
            { label: { vi: 'P50', en: 'P50' }, value: '50 ms', level: 'good' },
            { label: { vi: 'P95', en: 'P95' }, value: '420 ms', level: 'warn' },
            { label: { vi: 'P99', en: 'P99' }, value: '1,240 ms', level: 'bad' },
          ],
          scene: {
            nodes: [
              { id: 'u', kind: 'users', label: '100 khách', gx: -1.8, gy: 0.9 },
              { id: 's1', kind: 'app', label: 'Quầy #1', gx: 0.9, gy: 0.5, loadPct: 94, state: 'hot' },
            ],
            edges: [{ id: 'e1', from: 'u', to: 's1', tone: 'bad' }],
            flows: [{ edgeId: 'e1', kind: 'slow', count: 3, speed: 0.22 }],
            annotations: [
              {
                gx: 0,
                gy: 0,
                title: 'AVERAGE VS P99 (100 REQUESTS)',
                lines: [
                  { text: '95 khách nhanh :  40 - 60 ms', tone: 'good' },
                  { text: 'Average báo cáo:  180 ms (đánh lừa!)', tone: 'warn' },
                  { text: 'P99 thực tế    : 1,240 ms (khách thoát!)', tone: 'bad' },
                ],
              },
            ],
          },
        },
        {
          shortLabel: { vi: 'Mở 3 Quầy', en: 'Scale Out' },
          badge: { text: { vi: 'Giải pháp', en: 'Fix' }, tone: 'fix' },
          title: { vi: 'Mở 3 Quầy giữ CPU ~32% → P99 rơi thẳng từ 1,240 ms về 38 ms!', en: 'Open 3 Counters (~32% CPU) → P99 drops 1,240 ms → 38 ms!' },
          paragraphs: [
            {
              vi: 'Đặt Load Balancer san đều 95 req/s ra 3 quầy. Mỗi quầy chỉ chạy ở ~32% (rất xa điểm gãy 80%). Hàng đợi biến mất hoàn toàn — Thông lượng tăng 3× và P99 nhanh gấp **32 lần**!',
              en: 'Spreading load across 3 counters keeps every node at ~32% CPU, eliminating the queue and dropping P99 32×!',
            },
          ],
          changes: [
            { kind: 'add', text: { vi: 'Thêm Load Balancer + Quầy #2, #3 (mỗi máy chỉ 32% CPU)', en: 'Added LB + Counter #2 & #3 (32% CPU each)' } },
            { kind: 'mod', text: { vi: 'P99 rơi thẳng 1,240 ms -> 38 ms!', en: 'P99 drops 1,240 ms → 38 ms!' } },
          ],
          metrics: [
            { label: { vi: 'Thông lượng Max', en: 'Max TPS' }, value: '300 req/s', level: 'good' },
            { label: { vi: 'CPU / Máy', en: 'CPU' }, value: '32%', level: 'good' },
            { label: { vi: 'P99 Latency', en: 'P99' }, value: '38 ms ✓', level: 'good' },
          ],
          scene: {
            nodes: [
              { id: 'u', kind: 'users', label: '95 khách/s', gx: -2.2, gy: 1.0 },
              { id: 'lb', kind: 'lb', label: 'Load Balancer', gx: -0.6, gy: 0.7, state: 'new' },
              { id: 's1', kind: 'app', label: 'Quầy #1', gx: 1.2, gy: -0.7, loadPct: 32, state: 'active' },
              { id: 's2', kind: 'app', label: 'Quầy #2', gx: 1.2, gy: 0.7, color: 'green', loadPct: 31, state: 'new' },
              { id: 's3', kind: 'app', label: 'Quầy #3', gx: 1.2, gy: 2.0, color: 'green', loadPct: 33, state: 'new' },
            ],
            edges: [
              { id: 'e0', from: 'u', to: 'lb', tone: 'good' },
              { id: 'e1', from: 'lb', to: 's1', tone: 'good' },
              { id: 'e2', from: 'lb', to: 's2', tone: 'good' },
              { id: 'e3', from: 'lb', to: 's3', tone: 'good' },
            ],
            flows: [
              { edgeId: 'e0', kind: 'request', count: 3, speed: 0.55 },
              { edgeId: 'e1', kind: 'response', count: 1, speed: 0.5, reverse: true },
              { edgeId: 'e2', kind: 'response', count: 1, speed: 0.5, reverse: true },
              { edgeId: 'e3', kind: 'response', count: 1, speed: 0.5, reverse: true },
            ],
          },
        },
        {
          shortLabel: { vi: 'Quy Tắc Vàng', en: 'Rule' },
          badge: { text: { vi: 'Tổng kết', en: 'Recap' }, tone: 'recap' },
          title: { vi: 'Quy tắc 60–70% Headroom để chống sập khi tải giật', en: 'The 60–70% Headroom Rule for traffic spikes' },
          paragraphs: [
            {
              vi: 'Trong Production, **đừng chạy cụm server ở 85–90% CPU bình thường** để "tiết kiệm tiền". Hãy đặt Autoscaler kích hoạt ngay ở mức **60–65% CPU** để luôn còn khoảng thở chống hàng đợi bùng nổ khi có flash sale hoặc 1 máy chết đột ngột!',
              en: 'Never run steady-state clusters at 85% CPU. Trigger autoscaling around **60–65%** so sudden bursts or single-node failures never push you over the 80% cliff.',
            },
          ],
          metrics: [
            { label: { vi: 'Ngưỡng Autoscale', en: 'HPA Target' }, value: '60% CPU', level: 'good' },
            { label: { vi: 'Headroom Dự Phòng', en: 'Headroom' }, value: '40% ✓', level: 'good' },
          ],
          scene: {
            nodes: [
              { id: 'u', kind: 'users', label: 'Tải giật 2×', gx: -2.2, gy: 1.0 },
              { id: 'lb', kind: 'lb', label: 'Load Balancer', gx: -0.6, gy: 0.7, state: 'active' },
              { id: 's1', kind: 'app', label: 'Quầy #1', gx: 1.2, gy: -0.7, color: 'green', loadPct: 58, state: 'active' },
              { id: 's2', kind: 'app', label: 'Quầy #2', gx: 1.2, gy: 0.7, color: 'green', loadPct: 56, state: 'active' },
              { id: 's3', kind: 'app', label: 'Quầy #3', gx: 1.2, gy: 2.0, color: 'green', loadPct: 59, state: 'active' },
            ],
            edges: [
              { id: 'e0', from: 'u', to: 'lb', tone: 'good' },
              { id: 'e1', from: 'lb', to: 's1', tone: 'good' },
              { id: 'e2', from: 'lb', to: 's2', tone: 'good' },
              { id: 'e3', from: 'lb', to: 's3', tone: 'good' },
            ],
            flows: [
              { edgeId: 'e0', kind: 'request', count: 3 },
              { edgeId: 'e1', kind: 'response', count: 1, reverse: true },
              { edgeId: 'e2', kind: 'response', count: 1, reverse: true },
            ],
          },
        },
      ],
    },
    {
      id: 'hardware-numbers',
      chapterId: 'foundations',
      title: { vi: 'RAM, SSD & Mạng: Vì Sao Code Chạy Chậm?', en: 'RAM, SSD & Network: Why Code Feels Slow' },
      subtitle: {
        vi: 'Khoảng cách tốc độ gấp hàng triệu lần giữa RAM, ổ cứng và mạng — và cách Batching tăng tốc 44×.',
        en: 'The million-fold speed gap between RAM, SSD, and network hops — and 44× speedups with Batching.',
      },
      duration: '6 min',
      level: 'Beginner',
      goals: [
        { vi: 'Nhớ trực giác: RAM (100ns) vs SSD (100µs = 1.000×) vs Mạng (40ms = 400.000×)', en: 'Intuitive scale: RAM (100ns) vs SSD (100µs) vs Network (40ms)' },
        { vi: 'Nhận diện và loại bỏ vòng lặp gọi mạng/DB nối tiếp bằng Batching & Promise.all', en: 'Eliminate sequential network loops using Batching & concurrency' },
      ],
      steps: [
        {
          shortLabel: { vi: 'Bàn RAM', en: 'RAM Desk' },
          badge: { text: { vi: 'Cơ bản', en: 'Idea' }, tone: 'idea' },
          title: { vi: 'RAM nhanh như với tay lấy cây bút ngay trên bàn (100 ns)', en: 'RAM is reaching for a pen on your desk (100 ns)' },
          analogy: {
            vi: 'Nếu 1 phép tính CPU là **1 giây** đời thực, thì lấy dữ liệu trên **RAM** mất **1.5 phút**, chạy ra kho **SSD** mất **1 ngày**, còn gửi qua **Mạng** sang máy chủ khác mất **1 năm trời**!',
            en: 'If 1 CPU cycle = 1 second: RAM = 1.5 minutes, SSD = 1 day, and a cross-region Network call = 1 full year!',
          },
          paragraphs: [
            {
              vi: 'Hiểu tỷ lệ khổng lồ này là "siêu năng lực" giúp bạn chỉ cần liếc qua đoạn code là đoán được ngay chỗ nào sẽ chậm trên Production.',
              en: 'Internalizing these ratios lets you spot slow code in a code review before it ever runs.',
            },
          ],
          metrics: [
            { label: { vi: 'Đọc RAM', en: 'RAM' }, value: '0.0001 ms', level: 'good' },
            { label: { vi: 'Đọc SSD', en: 'SSD' }, value: '—', level: 'neutral' },
            { label: { vi: 'Gọi Mạng', en: 'Network' }, value: '—', level: 'neutral' },
          ],
          scene: {
            nodes: [
              { id: 'app', kind: 'app', label: 'CPU + App', gx: -1.3, gy: 0.6, state: 'active' },
              { id: 'ram', kind: 'cache', label: 'RAM (100 ns)', sublabel: '1× cơ sở', gx: 1.2, gy: 0.6, state: 'active', pill: { text: 'SIÊU NHANH', tone: 'good' } },
            ],
            edges: [{ id: 'e1', from: 'app', to: 'ram', tone: 'good', bidirectional: true }],
            flows: [{ edgeId: 'e1', kind: 'response', count: 3, speed: 0.9 }],
          },
        },
        {
          shortLabel: { vi: 'Kho SSD', en: 'SSD Disk' },
          badge: { text: { vi: 'So sánh', en: 'Technique' }, tone: 'technique' },
          title: { vi: 'Đọc ổ cứng SSD chậm gấp 1.000 lần RAM!', en: 'NVMe SSD reads are 1,000× slower than RAM' },
          paragraphs: [
            {
              vi: 'Dữ liệu lạnh không nằm trong bộ đệm RAM của Postgres mà phải đọc từ SSD tốn `100 µs`. Đó là lý do Postgres luôn cố giữ các trang Index nóng nằm gọn trong `shared_buffers` (RAM)!',
              en: 'Missing RAM forces a 100 µs SSD read — which is why databases cache hot index pages in `shared_buffers` RAM.',
            },
          ],
          changes: [{ kind: 'add', text: { vi: 'Thêm tầng SSD (chậm gấp 1.000× RAM)', en: 'Added SSD layer (1,000× slower than RAM)' } }],
          metrics: [
            { label: { vi: 'Đọc RAM', en: 'RAM' }, value: '0.0001 ms', level: 'good' },
            { label: { vi: 'Đọc SSD', en: 'SSD' }, value: '0.1 ms', level: 'warn' },
            { label: { vi: 'Gọi Mạng', en: 'Network' }, value: '—', level: 'neutral' },
          ],
          scene: {
            nodes: [
              { id: 'app', kind: 'app', label: 'CPU + App', gx: -1.6, gy: 0.6 },
              { id: 'ram', kind: 'cache', label: 'RAM (100 ns)', gx: 0.4, gy: -0.7, state: 'dim' },
              { id: 'ssd', kind: 'db', label: 'SSD (100 µs)', sublabel: '1,000× RAM', gx: 0.8, gy: 1.0, state: 'new', pill: { text: '1,000× RAM', tone: 'warn' } },
            ],
            edges: [
              { id: 'e1', from: 'app', to: 'ram', tone: 'dim', dashed: true },
              { id: 'e2', from: 'app', to: 'ssd', tone: 'warn', bidirectional: true },
            ],
            flows: [{ edgeId: 'e2', kind: 'request', count: 2, speed: 0.4 }],
          },
        },
        {
          shortLabel: { vi: 'Vòng For Chết', en: 'Loop Trap' },
          badge: { text: { vi: 'Sự cố', en: 'Problem' }, tone: 'problem' },
          title: { vi: 'Cái bẫy gọi mạng 50 chuyến nối tiếp trong vòng `for` → 2,000 ms!', en: '50 sequential network awaits in a loop → 2,000 ms stall!' },
          paragraphs: [
            {
              vi: 'Một chuyến đi-về qua mạng tốn `40 ms` (**400.000× RAM!**). Viết `for (const id of ids) await fetchUser(id)` khiến Server đứng im chờ mạng suốt 2 giây dù CPU ngồi chơi 0%!',
              en: 'A 40 ms network hop is 400,000× slower than RAM. Awaiting 50 calls sequentially burns 2 full seconds while CPU sits idle!',
            },
          ],
          codeCompare: {
            lang: 'ts',
            bad: `// ❌ Chờ nối tiếp 50 chuyến mạng = 2,000 ms!\nconst users = [];\nfor (const id of ids) {\n  users.push(await db.getUser(id));\n}`,
            good: `// ✅ Gộp thành ĐÚNG 1 chuyến Batch = 45 ms!\nconst users = await db.query(\n  'SELECT * FROM users WHERE id = ANY($1)',\n  [ids]\n);`,
          },
          changes: [{ kind: 'warn', text: { vi: '50 chuyến mạng nối tiếp đốt sạch 2,000 ms!', en: '50 sequential network trips burn 2,000 ms!' } }],
          metrics: [
            { label: { vi: 'Số chuyến mạng', en: 'Round Trips' }, value: '50 calls!', level: 'bad' },
            { label: { vi: 'Tổng thời gian', en: 'Total' }, value: '2,000 ms', level: 'bad' },
          ],
          scene: {
            nodes: [
              { id: 'app', kind: 'app', label: 'for (i=1..50)', sublabel: 'await nối tiếp', gx: -1.5, gy: 0.6, state: 'warn' },
              { id: 'svc', kind: 'db', label: 'Remote API/DB', sublabel: '40ms × 50', gx: 1.5, gy: 0.6, state: 'hot', pill: { text: '2,000 ms CHỜ MẠNG', tone: 'bad' } },
            ],
            edges: [{ id: 'e1', from: 'app', to: 'svc', tone: 'bad', label: '50 round trips!' }],
            flows: [{ edgeId: 'e1', kind: 'slow', count: 5, speed: 0.22 }],
          },
        },
        {
          shortLabel: { vi: 'Batching 44×', en: 'Batch 44×' },
          badge: { text: { vi: 'Giải pháp', en: 'Fix' }, tone: 'fix' },
          title: { vi: 'Gộp 50 chuyến thành 1 chuyến (Batching) → Còn 45 ms!', en: 'Batch 50 calls into 1 → Drops to 45 ms (44× faster)!' },
          paragraphs: [
            {
              vi: 'Gửi 1 câu `WHERE id = ANY($1)` hoặc `POST /batch` (hoặc dùng Redis Pipeline). Chỉ đi đúng 1 vòng mạng `40 ms` + `5 ms` lấy dữ liệu = **45 ms** — nhanh gấp **44 lần** mà không tốn 1 xu mua thêm máy!',
              en: 'Batching via `ANY($1)` or Redis pipelining cuts 50 round trips to 1 — a 44× speedup with zero extra hardware!',
            },
          ],
          changes: [{ kind: 'mod', text: { vi: '50 chuyến -> 1 chuyến Batch · 2,000 ms -> 45 ms!', en: '50 calls → 1 batch · 2,000 ms → 45 ms!' } }],
          metrics: [
            { label: { vi: 'Số chuyến mạng', en: 'Round Trips' }, value: '1 call ✓', level: 'good' },
            { label: { vi: 'Tổng thời gian', en: 'Total' }, value: '45 ms', level: 'good' },
          ],
          scene: {
            nodes: [
              { id: 'app', kind: 'app', label: 'Batch Request', sublabel: 'ANY($ids)', gx: -1.5, gy: 0.6, color: 'green', state: 'active' },
              { id: 'svc', kind: 'db', label: 'Remote API/DB', sublabel: 'trả gộp 50', gx: 1.5, gy: 0.6, state: 'active', pill: { text: '45 ms (44× NHANH HƠN)', tone: 'good' } },
            ],
            edges: [{ id: 'e1', from: 'app', to: 'svc', tone: 'good', bidirectional: true, label: '1 batch call' }],
            flows: [
              { edgeId: 'e1', kind: 'request', count: 1, speed: 0.55 },
              { edgeId: 'e1', kind: 'response', count: 1, speed: 0.55, reverse: true },
            ],
          },
        },
        {
          shortLabel: { vi: 'Gần Dữ Liệu', en: 'Locality' },
          badge: { text: { vi: 'Tư duy', en: 'Recap' }, tone: 'recap' },
          title: { vi: 'Tư duy tối ưu vàng: Giảm số chuyến mạng trước khi tối ưu vòng lặp!', en: 'Golden rule: Eliminate network hops before micro-optimizing CPU!' },
          paragraphs: [
            {
              vi: 'Nhiều lập trình viên tốn 3 ngày tối ưu 1 hàm sort giảm được `0.2 ms` CPU, trong khi ngay bên cạnh có 10 chuyến gọi mạng thừa đốt `400 ms`! Hãy luôn săn **Network Round Trips** và **Disk Scans** đầu tiên.',
              en: 'Saving 0.2 ms of CPU while ignoring 400 ms of chatty network hops is misplaced effort. Always hunt network round trips first!',
            },
          ],
          metrics: [
            { label: { vi: 'Ưu tiên #1', en: 'Priority #1' }, value: 'Giảm Network Hop', level: 'good' },
            { label: { vi: 'Ưu tiên #2', en: 'Priority #2' }, value: 'Giảm Disk Scan', level: 'good' },
          ],
          scene: {
            nodes: [
              { id: 'app', kind: 'app', label: 'App Server', gx: -2.0, gy: 0.6, color: 'green', state: 'active' },
              { id: 'c', kind: 'cache', label: 'Local / Redis', sublabel: '< 1 ms', gx: 0.0, gy: -0.6, state: 'active' },
              { id: 'svc', kind: 'db', label: 'Batched DB', sublabel: '1 LAN hop', gx: 1.9, gy: 0.6, state: 'active', pill: { text: 'TỐI ƯU TỪ GỐC ✓', tone: 'good' } },
            ],
            edges: [
              { id: 'e1', from: 'app', to: 'c', tone: 'good' },
              { id: 'e2', from: 'app', to: 'svc', tone: 'good' },
            ],
            flows: [
              { edgeId: 'e1', kind: 'response', count: 2, reverse: true },
              { edgeId: 'e2', kind: 'request', count: 1 },
            ],
          },
        },
      ],
    },
  ],
};
