import type { Chapter } from '../types';

export const CHAPTER_08_OBS_TESTING: Chapter = {
  id: 'obs-testing',
  num: '08',
  color: '#6d28d9',
  title: { vi: 'Observability, Testing & Kiến Trúc Tiến Hóa', en: 'Observability, Testing & Evolutionary Architecture' },
  lessons: [
    {
      id: 'observability-cardinality',
      chapterId: 'obs-testing',
      title: { vi: 'Observability Thực Chiến: Metrics, Traces, Logs & Bẫy Cardinality', en: 'Production Observability: RED Metrics, Tracing & Cardinality Traps' },
      subtitle: {
        vi: 'Từ cảnh mò kim đáy bể lúc 2 giờ sáng → dùng bộ 3 Metrics/Trace/Logs định vị lỗi trong 30 giây và tránh sập Prometheus vì High Cardinality.',
        en: 'Stop debugging blindfolded at 2 AM — pinpoint outages in 30 seconds with RED Metrics, W3C Traces, and safe label cardinality.',
      },
      duration: '9 min',
      level: 'Intermediate',
      goals: [
        { vi: 'Hiểu đúng vai trò 3 trụ cột: Metrics (Báo động), Traces (Định vị), Structured Logs (Chi tiết)', en: 'Understand the 3 pillars: Metrics (Alert), Traces (Locate), Logs (Explain)' },
        { vi: 'Áp dụng khung RED Metrics (Rate, Errors, Duration) cho mọi dịch vụ', en: 'Instrument every service with RED Metrics (Rate, Errors, Duration)' },
        { vi: 'Tránh bẫy High-Cardinality (đặt `user_id` làm Prometheus label gây OOM)', en: 'Avoid High-Cardinality explosions that OOM Prometheus' },
      ],
      steps: [
        {
          shortLabel: { vi: 'Mò Kim 2h Sáng', en: '2 AM Blind' },
          badge: { text: { vi: 'Vấn đề', en: 'Problem' }, tone: 'problem' },
          title: { vi: '2 giờ sáng khách báo "Thanh toán quay vòng vòng!" — Bạn mở 12 server lên `grep` log!', en: '2 AM Alert: "Checkout is spinning!" — SSHing into 12 servers to `grep` plain text logs!' },
          analogy: {
            vi: 'Lái máy bay trong đêm mù mà **không có bảng đồng hồ tốc độ, không radar, không hộp đen**: nghe tiếng động cơ kêu lạ nhưng không biết hỏng cánh trái, hỏng nhiên liệu hay cảm biến!',
            en: 'Flying a jetliner at midnight with **no gauges, no radar, and no black box** — you hear alarms but have zero clue which engine is failing!',
          },
          paragraphs: [
            {
              vi: 'Những dòng `console.log("Error happened")` rời rạc không có `trace_id`, không đo `p99`, không biết lỗi xảy ra ở Gateway, Order hay Postgres khiến trung bình thời gian khắc phục (**MTTR**) kéo dài hàng giờ đồng hồ!',
              en: 'Unstructured `console.log("Error")` lines without `trace_id` or latency histograms turn a 2-minute fix into a 3-hour outage!',
            },
          ],
          metrics: [
            { label: { vi: 'MTTR (Sửa sự cố)', en: 'MTTR' }, value: '2.5 giờ!', level: 'bad' },
            { label: { vi: 'Độ rõ nguyên nhân', en: 'Visibility' }, value: 'Mù mờ', level: 'bad' },
          ],
          scene: {
            nodes: [
              { id: 'gw', kind: 'gateway', label: 'Gateway', sublabel: 'log rời rạc', gx: -2.2, gy: 0.6, state: 'warn' },
              { id: 's1', kind: 'app', label: 'Order Pod ×6', sublabel: 'lỗi ở đâu??', gx: 0, gy: 0.6, state: 'hot', pill: { text: 'MÙ THÔNG TIN!', tone: 'bad' } },
              { id: 'db', kind: 'db', label: 'DB / Payment', sublabel: 'chậm hay lỗi?', gx: 2.2, gy: 0.6, state: 'warn' },
            ],
            edges: [
              { id: 'e1', from: 'gw', to: 's1', tone: 'bad' },
              { id: 'e2', from: 's1', to: 'db', tone: 'bad' },
            ],
            flows: [{ edgeId: 'e1', kind: 'slow', count: 2, speed: 0.2 }],
          },
        },
        {
          shortLabel: { vi: '3 Trụ Cột', en: '3 Pillars' },
          badge: { text: { vi: 'Nguyên lý', en: 'Idea' }, tone: 'idea' },
          title: { vi: 'Phân công rõ 3 trụ cột: Metrics báo CHÁY → Trace chỉ PHÒNG CHÁY → Log chỉ NGUYÊN NHÂN!', en: 'The 3 Pillars Working Together: Metrics Alert → Traces Pinpoint → Logs Explain!' },
          paragraphs: [
            {
              vi: '1. **Metrics (Số liệu tổng hợp — Prometheus/Grafana)**: Siêu nhẹ, lưu theo chuỗi thời gian. Cho biết **ĐANG CÓ SỰ CỐ** ("p99 `/checkout` vừa vọt từ 80 ms lên 4.5s!").\n2. **Distributed Traces (OpenTelemetry)**: Gắn chung 1 mã **`trace_id`** (header W3C `traceparent`) xuyên suốt mọi service → vẽ biểu đồ Waterfall chỉ đích danh **Span nào chiếm 4.3s**!\n3. **Structured JSON Logs**: Lọc theo đúng `trace_id` đó để đọc chính xác câu lỗi & biến trạng thái!',
              en: '1. **Metrics** fire the alert (`checkout p99 = 4.5s`).\n2. **Distributed Traces** (`traceparent`) draw the exact Waterfall showing which span took 4.3s.\n3. **Structured JSON Logs** filtered by that `trace_id` reveal the exact error payload!',
            },
          ],
          metrics: [
            { label: { vi: 'MTTR (Sửa sự cố)', en: 'MTTR' }, value: '90 giây ✓', level: 'good' },
            { label: { vi: 'Tiêu chuẩn', en: 'Standard' }, value: 'OpenTelemetry', level: 'good' },
          ],
          scene: {
            nodes: [
              { id: 'm', kind: 'monitor', label: '1. Metrics (RED)', sublabel: 'báo p99 tăng!', gx: -2.2, gy: 0.6, state: 'active' },
              { id: 't', kind: 'gateway', label: '2. OTel Trace', sublabel: 'chỉ đúng Span DB!', gx: 0, gy: 0.6, state: 'active', badge: 'TRACE_ID' },
              { id: 'l', kind: 'db', label: '3. JSON Logs', sublabel: 'đọc lỗi theo trace_id', gx: 2.2, gy: 0.6, state: 'ok' },
            ],
            edges: [
              { id: 'e1', from: 'm', to: 't', tone: 'good', label: 'bấm Exemplar' },
              { id: 'e2', from: 't', to: 'l', tone: 'good', label: 'filter trace_id' },
            ],
            flows: [
              { edgeId: 'e1', kind: 'request', count: 1 },
              { edgeId: 'e2', kind: 'response', count: 1 },
            ],
          },
        },
        {
          shortLabel: { vi: 'RED & USE', en: 'RED & USE' },
          badge: { text: { vi: 'Khung đo lường', en: 'Technique' }, tone: 'technique' },
          title: { vi: 'Đo gì để Dashboard không biến thành rác? Chỉ cần đúng 2 công thức: RED & USE!', en: 'What Should You Actually Measure? Just Two Frameworks: RED & USE!' },
          paragraphs: [
            {
              vi: '• Cho **Services / APIs (RED)**: **R**ate (req/s), **E**rrors (% lỗi 5xx), **D**uration (p50, p95, p99 — nhớ đo bằng Histogram, không chỉ lấy trung bình!).\n• Cho **Hạ tầng / DB / CPU / Pool (USE)**: **U**tilization (% sử dụng), **S**aturation (độ dài hàng đợi đang bị nghẽn), **E**rrors (lỗi phần cứng/rớt gói).',
              en: '• For **APIs (RED)**: **R**ate, **E**rrors, **D**uration (p50/p95/p99 histograms).\n• For **Resources (USE)**: **U**tilization, **S**aturation (queue depth), **E**rrors.',
            },
          ],
          metrics: [
            { label: { vi: 'Service Dashboard', en: 'Service' }, value: 'Rate · Errors · p99', level: 'good' },
            { label: { vi: 'Infra Dashboard', en: 'Infra' }, value: 'Util · Sat · Err', level: 'good' },
          ],
          scene: {
            nodes: [
              { id: 'api', kind: 'app', label: 'API Services', sublabel: 'RED: R·E·p99', gx: -1.8, gy: 0.6, state: 'ok' },
              { id: 'db', kind: 'db', label: 'CPU / DB / Pool', sublabel: 'USE: U·S·E', gx: 1.6, gy: 0.6, state: 'ok' },
            ],
            edges: [{ id: 'e1', from: 'api', to: 'db', tone: 'good', label: 'SLI / SLO' }],
            flows: [{ edgeId: 'e1', kind: 'response', count: 2 }],
          },
        },
        {
          shortLabel: { vi: 'Bẫy Cardinality!', en: 'Cardinality OOM' },
          badge: { text: { vi: 'Cạm bẫy kinh điển', en: 'Problem' }, tone: 'problem' },
          title: { vi: 'Bẫy High-Cardinality: Gắn `user_id` hoặc `url` thô vào nhãn Metric → Sập sạch Prometheus!', en: 'High-Cardinality Explosion: Putting `user_id` in Metric Labels OOMs Prometheus!' },
          paragraphs: [
            {
              vi: 'Prometheus tạo **1 chuỗi thời gian (Time Series) riêng trong RAM** cho MỖI tổ hợp giá trị nhãn (`labels`). Nếu bạn viết `http_requests_total{path="/users/1042", user_id="u_991"}`: với 1,000,000 người dùng, số tổ hợp bùng nổ thành **50 triệu Time Series** → Máy chủ Monitoring bị **OOMKilled** và hóa đơn Datadog nhảy từ \$500 lên **\$45,000/tháng**!',
              en: 'Every unique label combination creates a separate in-memory Time Series! Putting raw `user_id` or un-templated URLs (`/users/1042`) explodes into **50M series** — OOMing Prometheus and skyrocketing Datadog bills 100×!',
            },
          ],
          codeCompare: {
            lang: 'ts',
            bad: `// ❌ HIGH CARDINALITY: 1 triệu user -> 50 triệu Time Series -> OOM Prometheus!\nhttpCounter.inc({ path: req.originalUrl, userId: req.user.id });`,
            good: `// ✅ LOW CARDINALITY (< 100 giá trị): Dùng route template! Cất userId vào Log/Trace!\nhttpCounter.inc({ route: '/users/:id', method: req.method, status: '2xx' });\nlogger.info({ traceId, userId: req.user.id, msg: 'fetched profile' });`,
          },
          metrics: [
            { label: { vi: 'Label user_id', en: 'Unbounded Label' }, value: '50M series (OOM!)', level: 'bad' },
            { label: { vi: 'Route template', en: 'Bounded Label' }, value: '120 series ✓', level: 'good' },
          ],
          scene: {
            nodes: [
              { id: 'app', kind: 'app', label: 'App Metrics', sublabel: 'path=/users/:id', gx: -2, gy: 0.6, state: 'ok' },
              { id: 'prom', kind: 'monitor', label: 'Prometheus', sublabel: '120 series (200MB RAM)', gx: 1.6, gy: 0.6, state: 'ok', badge: 'LOW CARDINALITY' },
            ],
            edges: [{ id: 'e1', from: 'app', to: 'prom', tone: 'good', label: 'nhãn hữu hạn' }],
            flows: [{ edgeId: 'e1', kind: 'cache', count: 2 }],
          },
        },
        {
          shortLabel: { vi: 'Tail Sampling', en: 'Tail Sampling' },
          badge: { text: { vi: 'Tối ưu chi phí', en: 'Fix' }, tone: 'fix' },
          title: { vi: 'Tail-Based Sampling: Giữ 100% Trace lỗi & chậm, chỉ lưu 1% Trace bình thường!', en: 'Tail-Based Sampling: Keep 100% of Slow/Error Traces, Sample Only 1% of Normal Ones!' },
          paragraphs: [
            {
              vi: 'Lưu 100% Trace cho 50,000 req/s rất đắt. Nhưng nếu lấy mẫu ngẫu nhiên từ đầu (Head Sampling 1%), bạn sẽ **vứt mất 99% các lỗi hiếm gặp**! **Tail-Based Sampling** (tại OpenTelemetry Collector) đợi request kết thúc rồi mới quyết định: nếu `status >= 500` hoặc `duration > 1s` → **lưu 100%**; nếu `200 OK` nhanh → chỉ lưu 1%!',
              en: 'Instead of blindly dropping 99% of rare errors with Head Sampling, **Tail-Based Sampling** keeps **100% of error and slow (>1s) traces** while sampling only 1% of fast 200 OK requests!',
            },
          ],
          metrics: [
            { label: { vi: 'Chi phí lưu Trace', en: 'Storage Cost' }, value: 'Giảm 95% ✓', level: 'good' },
            { label: { vi: 'Giữ lại lỗi 5xx', en: 'Error Capture' }, value: '100% không sót!', level: 'good' },
          ],
          scene: {
            nodes: [
              { id: 'app', kind: 'cluster', label: 'Microservices', sublabel: '50k req/s', gx: -2.2, gy: 0.6, state: 'ok' },
              { id: 'col', kind: 'gateway', label: 'OTel Collector', sublabel: 'Tail Sampler', gx: 0, gy: 0.6, state: 'active', badge: '100% ERR' },
              { id: 'sto', kind: 'monitor', label: 'Tempo / Jaeger', sublabel: 'rẻ hơn 95%', gx: 2.2, gy: 0.6, state: 'ok' },
            ],
            edges: [
              { id: 'e1', from: 'app', to: 'col', tone: 'good' },
              { id: 'e2', from: 'col', to: 'sto', tone: 'good', label: '100% lỗi + 1% OK' },
            ],
            flows: [{ edgeId: 'e2', kind: 'response', count: 1 }],
          },
        },
        {
          shortLabel: { vi: 'Tổng Kết', en: 'Recap' },
          badge: { text: { vi: 'Tư duy cốt lõi', en: 'Recap' }, tone: 'recap' },
          title: { vi: 'Cảnh báo theo triệu chứng người dùng (SLO), không cảnh báo CPU!', en: 'Alert on User Symptoms (SLO Burn Rate), Not Noisy CPU Spikes!' },
          paragraphs: [
            {
              vi: 'Đừng gọi kỹ sư dậy lúc 3 giờ sáng chỉ vì "CPU Pod 4 đạt 82%" trong khi người dùng vẫn vào web bình thường! Hãy chỉ bắn PagerDuty khi **SLO bị vi phạm** (ví dụ: Tỷ lệ lỗi Checkout > 0.5% hoặc p99 > 1s trong 5 phút liên tiếp) — diệt sạch **Alert Fatigue**!',
              en: 'Never wake an engineer at 3 AM for "CPU 82%" when users are unaffected! Page only on **user-facing SLO burn** (error rate or p99 latency) to kill Alert Fatigue!',
            },
          ],
          metrics: [
            { label: { vi: 'Alert Fatigue', en: 'Alert Noise' }, value: 'Giảm 90% ✓', level: 'good' },
          ],
          scene: {
            nodes: [
              { id: 'a', kind: 'monitor', label: 'SLO Burn Alert', sublabel: 'Metrics → Trace → Log', gx: -1.8, gy: 0.6, state: 'ok' },
              { id: 'b', kind: 'app', label: 'On-Call Engineer', sublabel: 'ngủ ngon & sửa 90s!', gx: 1.6, gy: 0.6, state: 'ok' },
            ],
            edges: [{ id: 'e1', from: 'a', to: 'b', tone: 'good' }],
            flows: [{ edgeId: 'e1', kind: 'response', count: 1 }],
          },
        },
      ],
    },

    // =========================================================================
    // LESSON 2: TESTING ARCHITECTURE, MODULAR MONOLITH & POSTMORTEMS
    // =========================================================================
    {
      id: 'testing-architecture',
      chapterId: 'obs-testing',
      title: { vi: 'Chiến Lược Testing, Modular Monolith & Blameless Postmortem', en: 'Testing Trophy, Modular Monolith & Blameless Postmortems' },
      subtitle: {
        vi: 'Vì sao 100% Unit Test toàn Mock vẫn vỡ Production, cách dùng Testcontainers, tránh Distributed Monolith và học hỏi sau sự cố.',
        en: 'Why 100% mocked unit tests still ship broken SQL, how Testcontainers fix confidence, Modular Monolith vs Microservices, and Blameless Postmortems.',
      },
      duration: '10 min',
      level: 'Intermediate',
      goals: [
        { vi: 'Hiểu hạn chế của Mock quá đà và mô hình Testing Trophy + Testcontainers', en: 'Escape over-mocked unit tests using the Testing Trophy + Testcontainers' },
        { vi: 'Diệt Flaky Tests (Clock cố định, cô lập DB, loại bỏ `sleep`)', en: 'Eliminate Flaky Tests by removing sleeps and isolating state/clocks' },
        { vi: 'Phân biệt Modular Monolith vs Distributed Monolith & văn hóa Blameless Postmortem', en: 'Choose Modular Monolith over Distributed Monolith & run Blameless Postmortems' },
      ],
      steps: [
        {
          shortLabel: { vi: 'Ảo Tưởng Mock', en: 'Mock Illusion' },
          badge: { text: { vi: 'Cạm bẫy 1', en: 'Problem' }, tone: 'problem' },
          title: { vi: 'CI xanh rờn 100% Code Coverage — Lên Production 5 phút là sập ngay!', en: '100% Green CI Coverage — Crashes 5 Minutes After Production Deploy!' },
          analogy: {
            vi: 'Bạn tập lái xe bằng cách **nhắm mắt ngồi ghế sofa xoay vô-lăng giả (Mock)** và tự chấm mình 100 điểm — tới lúc ra đường thật thì đâm ngay cột đèn vì quên kiểm tra xem phanh có nối với bánh xe hay không!',
            en: 'Mocking every DB and HTTP call is like passing a driving exam by turning a cardboard steering wheel on your couch — you never verified the brakes actually connect to the wheels!',
          },
          paragraphs: [
            {
              vi: 'Khi bạn `jest.mock("./db")` để giả lập câu SQL trả về `{ balance: 100 }`, bài test chỉ chứng minh **hàm mock của chính bạn chạy đúng**! Nó hoàn toàn mù trước lỗi gõ sai tên cột SQL, sai ràng buộc `UNIQUE`, sai Serialization JSON hay sai Transaction Isolation!',
              en: 'Mocking the database only proves your mock returns what you hardcoded — it completely misses broken SQL syntax, missing indexes, constraint violations, and serialization bugs!',
            },
          ],
          metrics: [
            { label: { vi: 'Unit Coverage', en: 'Coverage' }, value: '100% (Ảo!)', level: 'warn' },
            { label: { vi: 'Bug lọt lên Prod', en: 'Escaped Bugs' }, value: 'Cao!', level: 'bad' },
          ],
          scene: {
            nodes: [
              { id: 't', kind: 'worker', label: 'Mocked Unit Tests', sublabel: '100% Xanh giả tạo', gx: -2.2, gy: 0.6, state: 'warn' },
              { id: 'pr', kind: 'app', label: 'Production App', sublabel: 'SQL column typo!', gx: 0.1, gy: 0.6, state: 'hot', pill: { text: 'CRASH TRÊN PROD!', tone: 'bad' } },
              { id: 'db', kind: 'db', label: 'Real Postgres', sublabel: 'chưa từng được test!', gx: 2.2, gy: 0.6, state: 'hot' },
            ],
            edges: [
              { id: 'e1', from: 't', to: 'pr', tone: 'warn', dashed: true, label: 'không chạm DB' },
              { id: 'e2', from: 'pr', to: 'db', tone: 'bad', label: '500 SQL Error!' },
            ],
            flows: [{ edgeId: 'e2', kind: 'fail', count: 3 }],
          },
        },
        {
          shortLabel: { vi: 'Testing Trophy', en: 'Testing Trophy' },
          badge: { text: { vi: 'Chiến lược chuẩn', en: 'Idea' }, tone: 'idea' },
          title: { vi: 'Testing Trophy + Testcontainers: Đầu tư mạnh nhất vào Integration Tests với DB thật!', en: 'The Testing Trophy + Testcontainers: Invest Most in Real-DB Integration Tests!' },
          paragraphs: [
            {
              vi: 'Mô hình **Testing Trophy** (Kent C. Dodds) cho tỷ lệ tự tin trên mỗi dòng code cao nhất:\n1. **Static Analysis (Chân đế)**: TypeScript Strict + ESLint bắt ngay lỗi kiểu dữ liệu trong 0 ms.\n2. **Unit Tests (Thuần logic)**: Chỉ test hàm tính toán thuần (thuế, giảm giá, parser) — KHÔNG mock lung tung.\n3. **Integration Tests (Phần phình to nhất!)**: Dùng **Testcontainers** dựng Postgres + Redis thật trong Docker chỉ mất 2 giây, bắn HTTP request thật từ Router → Service → Postgres thật!\n4. **E2E (Đỉnh nhỏ)**: Chỉ 5–10 luồng kiếm tiền sống còn (Đăng ký → Thanh toán).',
              en: '1. **Static Types** (TS/ESLint) catch type bugs at 0 ms.\n2. **Unit Tests** cover pure business math.\n3. **Integration Tests (The bulk!)** spin up real Postgres/Redis via **Testcontainers** and exercise full HTTP → DB flows.\n4. **E2E** verifies the top 5–10 revenue-critical journeys.',
            },
          ],
          changes: [
            { kind: 'add', text: { vi: 'Chạy Integration Tests trực tiếp trên Postgres + Redis thật bằng Testcontainers', en: 'Switched integration suite to real Postgres + Redis via Testcontainers' } },
          ],
          metrics: [
            { label: { vi: 'Độ tự tin Deploy', en: 'Confidence' }, value: 'Cực cao ✓', level: 'good' },
            { label: { vi: 'Tốc độ CI', en: 'CI Speed' }, value: '< 45 giây', level: 'good' },
          ],
          scene: {
            nodes: [
              { id: 'ts', kind: 'app', label: '1. Static + Unit', sublabel: 'TS Strict + Pure fn', gx: -2.2, gy: 0.6, state: 'ok' },
              { id: 'it', kind: 'gateway', label: '2. Integration', sublabel: 'Testcontainers (Chính!)', gx: 0, gy: 0.6, state: 'active', badge: 'CORE' },
              { id: 'db', kind: 'db', label: 'Real PG + Redis', sublabel: 'Docker tạm thời', gx: 2.2, gy: 0.6, state: 'ok' },
            ],
            edges: [
              { id: 'e1', from: 'ts', to: 'it', tone: 'good' },
              { id: 'e2', from: 'it', to: 'db', tone: 'good', label: 'SQL + Index thật ✓' },
            ],
            flows: [{ edgeId: 'e2', kind: 'response', count: 2 }],
          },
        },
        {
          shortLabel: { vi: 'Diệt Flaky Test', en: 'Flaky Tests' },
          badge: { text: { vi: 'Kỹ thuật', en: 'Fix' }, tone: 'fix' },
          title: { vi: 'Kẻ giết chết niềm tin CI: Flaky Tests (Lúc xanh lúc đỏ dù không sửa code!)', en: 'The CI Trust Killer: Flaky Tests (Randomly Red Without Any Code Changes!)' },
          paragraphs: [
            {
              vi: 'Một khi CI có 5 bài test hay đỏ ngẫu nhiên, cả team sẽ tập thói quen "bấm Re-run cho đến khi xanh" rồi **bỏ qua luôn bug thật**! 3 thủ phạm lớn nhất gây Flaky Test và cách diệt tận gốc:\n1. **`sleep(500)` chờ bất đồng bộ** → Đổi sang **Polling / Condition Wait** (`waitFor(() => expect(...))`).\n2. **Phụ thuộc đồng hồ `new Date()`** (lỗi mỗi lúc 23:59 hoặc năm nhuận!) → Truyền **Fake Clock** cố định.\n3. **Dùng chung 1 dòng DB giữa các test song song** → Mỗi test chạy trong 1 **Transaction tự Rollback** hoặc `tenant_id` ngẫu nhiên riêng biệt!',
              en: 'Kill the top 3 Flaky Test causes: (1) Replace `sleep(500)` with deterministic condition polling, (2) inject a fixed Clock instead of `new Date()`, and (3) isolate every test’s DB state with unique IDs or rolling back per-test transactions!',
            },
          ],
          metrics: [
            { label: { vi: 'Tỷ lệ Flaky', en: 'Flakiness' }, value: '0% Deterministic ✓', level: 'good' },
          ],
          scene: {
            nodes: [
              { id: 'a', kind: 'worker', label: 'Fixed Clock', sublabel: 'không lệ thuộc giờ', gx: -2.2, gy: 0.6, state: 'ok' },
              { id: 'b', kind: 'gateway', label: 'Condition Poll', sublabel: 'cấm sleep(500)', gx: 0, gy: 0.6, state: 'ok' },
              { id: 'c', kind: 'db', label: 'Isolated TX', sublabel: 'không đụng state', gx: 2.2, gy: 0.6, state: 'ok' },
            ],
            edges: [
              { id: 'e1', from: 'a', to: 'b', tone: 'good' },
              { id: 'e2', from: 'b', to: 'c', tone: 'good' },
            ],
            flows: [{ edgeId: 'e2', kind: 'response', count: 2 }],
          },
        },
        {
          shortLabel: { vi: 'Bẫy Microservice', en: 'Dist Monolith' },
          badge: { text: { vi: 'Kiến trúc', en: 'Problem' }, tone: 'problem' },
          title: { vi: 'Sai lầm kiến trúc đắt giá nhất: Team 6 người tách 18 Microservices!', en: 'Most Expensive Architecture Mistake: A 6-Person Team Splitting into 18 Microservices!' },
          paragraphs: [
            {
              vi: 'Microservices sinh ra để giải quyết bài toán **tổ chức nhân sự lớn (> 50–100 dev)** cần deploy độc lập, KHÔNG phải để "chạy nhanh hơn"! Khi team nhỏ tách sớm 18 service nhưng vẫn gọi nhau chằng chịt qua mạng và phải deploy cùng lúc, bạn tạo ra quái vật **Distributed Monolith**: vừa có mọi độ phức tạp của hệ phân tán (mạng lag, Saga, 18 repo CI), vừa mất khả năng sửa code nhanh của Monolith!',
              en: 'Microservices solve **organizational scaling (50+ devs)**, not raw speed! Splitting early creates a **Distributed Monolith**: all the network latency, Saga complexity, and DevOps tax with none of the independence!',
            },
          ],
          metrics: [
            { label: { vi: 'Tốc độ ra tính năng', en: 'Feature Velocity' }, value: 'Chậm đi 5×!', level: 'bad' },
            { label: { vi: 'Chi phí vận hành', en: 'Ops Tax' }, value: '18 CI + 18 DB!', level: 'bad' },
          ],
          scene: {
            nodes: [
              { id: 's1', kind: 'app', label: 'User Svc', sublabel: 'HTTP', gx: -2, gy: -0.6, state: 'hot' },
              { id: 's2', kind: 'app', label: 'Order Svc', sublabel: 'gRPC', gx: 0, gy: 0.8, state: 'hot', pill: { text: 'DISTRIBUTED MONOLITH!', tone: 'bad' } },
              { id: 's3', kind: 'app', label: 'Cart Svc', sublabel: 'deploy dính chùm', gx: 2, gy: -0.6, state: 'hot' },
            ],
            edges: [
              { id: 'e1', from: 's1', to: 's2', tone: 'bad', bidirectional: true },
              { id: 'e2', from: 's2', to: 's3', tone: 'bad', bidirectional: true },
              { id: 'e3', from: 's1', to: 's3', tone: 'bad', dashed: true },
            ],
            flows: [{ edgeId: 'e1', kind: 'fail', count: 2 }],
          },
        },
        {
          shortLabel: { vi: 'Modular Monolith', en: 'Mod Monolith' },
          badge: { text: { vi: 'Kiến trúc chuẩn', en: 'Fix' }, tone: 'fix' },
          title: { vi: 'Modular Monolith First: Gọn 1 Repo Deploy, ranh giới Module sắc như dao!', en: 'Modular Monolith First: 1 Fast Deployment, Razor-Sharp Module Boundaries!' },
          paragraphs: [
            {
              vi: 'Bắt đầu bằng **Modular Monolith** (cách Shopify, Linear, Basecamp vẫn dùng ở quy mô triệu user): 1 khối deploy duy nhất, gọi nhau qua hàm trực tiếp (0.001 ms), dùng chung 1 DB ACID nhưng **mỗi Module (`Billing`, `Orders`, `Auth`) chỉ được giao tiếp qua Public Interface** và cấm truy cập thẳng bảng DB của nhau! Sau này khi chỉ riêng `Billing` quá tải hoặc cần 1 team 20 người riêng, bạn nhấc đúng 1 module đó tách ra thành Microservice trong 1 tuần!',
              en: 'Build a **Modular Monolith** (like Shopify & Linear): 1 deployable unit with strict module boundaries (no cross-module DB table imports). Extract a single module into a microservice ONLY when team size or scale genuinely demands it!',
            },
          ],
          metrics: [
            { label: { vi: 'Gọi giữa Module', en: 'Inter-Module' }, value: '0.001 ms (In-Proc)', level: 'good' },
            { label: { vi: 'Sẵn sàng tách sau', en: 'Extractable' }, value: 'Ranh giới sạch ✓', level: 'good' },
          ],
          scene: {
            nodes: [
              { id: 'm1', kind: 'app', label: 'Module: Auth', sublabel: 'Public API only', gx: -2, gy: 0.6, state: 'ok' },
              { id: 'm2', kind: 'app', label: 'Module: Orders', sublabel: '1 Deploy · 0ms call', gx: 0.1, gy: 0.6, state: 'ok', badge: 'MODULAR' },
              { id: 'm3', kind: 'db', label: 'DB (Schemas riêng)', sublabel: 'ACID + Tách dễ', gx: 2.2, gy: 0.6, state: 'ok' },
            ],
            edges: [
              { id: 'e1', from: 'm1', to: 'm2', tone: 'good', label: 'Interface' },
              { id: 'e2', from: 'm2', to: 'm3', tone: 'good' },
            ],
            flows: [{ edgeId: 'e1', kind: 'response', count: 2 }],
          },
        },
        {
          shortLabel: { vi: 'Postmortem', en: 'Postmortem' },
          badge: { text: { vi: 'Văn hóa Senior', en: 'Recap' }, tone: 'recap' },
          title: { vi: 'Blameless Postmortem (5 Whys): Sau sự cố, hãy sửa HỆ THỐNG chứ đừng phạt con người!', en: 'Blameless Postmortems (5 Whys): Fix the System, Never Blame the Human!' },
          paragraphs: [
            {
              vi: 'Nếu một bạn Junior bấm nhầm 1 nút làm xóa bảng Production, câu hỏi của đội ngũ mạnh **KHÔNG PHẢI** là "Sao bạn bất cẩn thế?" (làm nhân viên giấu lỗi!), mà là **"5 Whys"**: *Tại sao hệ thống lại cho phép 1 cá nhân chạy `DROP TABLE` trực tiếp trên Production mà không có quyền hạn chế, không có Review và không có Backup tự động?*\n\nMỗi sự cố nghiêm trọng kết thúc bằng tài liệu Postmortem 1 trang gồm: **Timeline → Root Cause → 3 Action Items tự động hóa** để lỗi đó **vĩnh viễn không thể tái diễn**!',
              en: 'If a junior dev accidentally drops a prod table, ask **why the system allowed a single click to drop prod** without guardrails! End every incident with a 1-page Blameless Postmortem: Timeline → 5 Whys Root Cause → Automated Guardrails so the class of bug can never recur.',
            },
          ],
          metrics: [
            { label: { vi: 'Lặp lại lỗi cũ', en: 'Repeat Outages' }, value: '→ 0% ✓', level: 'good' },
            { label: { vi: 'Văn hóa team', en: 'Culture' }, value: 'Tin cậy & Minh bạch', level: 'good' },
          ],
          scene: {
            nodes: [
              { id: 'inc', kind: 'monitor', label: 'Sự cố Prod', sublabel: 'Timeline trung thực', gx: -2.2, gy: 0.6, state: 'warn' },
              { id: 'why', kind: 'gateway', label: '5 Whys', sublabel: 'tìm lỗ hổng hệ thống', gx: 0, gy: 0.6, state: 'active' },
              { id: 'grd', kind: 'cluster', label: 'Auto Guardrail', sublabel: 'CI / Policy chặn vĩnh viễn', gx: 2.2, gy: 0.6, state: 'ok', badge: 'STRONGER' },
            ],
            edges: [
              { id: 'e1', from: 'inc', to: 'why', tone: 'good' },
              { id: 'e2', from: 'why', to: 'grd', tone: 'good' },
            ],
            flows: [{ edgeId: 'e2', kind: 'response', count: 2 }],
          },
        },
      ],
    },
  ],
};
