import type { Chapter } from '../types';

export const CHAPTER_04_DATABASE: Chapter = {
  id: 'database',
  num: '04',
  color: '#0e7490',
  title: { vi: 'Database Từ Nguyên Lý Đến Chuyên Sâu', en: 'Database Engineering Deep Dive' },
  lessons: [
    {
      id: 'db-index-traps',
      chapterId: 'database',
      title: { vi: 'B-Tree Index & Những Cạm Bẫy Khiến Query Chậm 1000×', en: 'B-Tree Indexes & Traps That Slow Queries 1000×' },
      subtitle: {
        vi: 'Hiểu bản chất B-Tree như mục lục sách và 4 lỗi viết SQL khiến Index "tàng hình" trên production.',
        en: 'Understand B-Tree internals and 4 SQL mistakes that silently disable indexes in production.',
      },
      duration: '10 min',
      level: 'Beginner',
      goals: [
        { vi: 'Phân biệt Full Table Scan O(N) và B-Tree Index Lookup O(log N)', en: 'Compare Full Table Scan O(N) vs B-Tree Lookup O(log N)' },
        { vi: 'Quy tắc Tiền Tố Trái (Leftmost Prefix) cho Composite Index', en: 'Apply the Leftmost Prefix rule to composite indexes' },
        { vi: 'Tránh bọc hàm quanh cột index và dùng Covering Index (Index-Only Scan)', en: 'Avoid wrapping indexed columns in functions & use Covering Indexes' },
      ],
      steps: [
        {
          shortLabel: { vi: 'Quét Toàn Bảng', en: 'Seq Scan' },
          badge: { text: { vi: 'Cơ bản', en: 'Problem' }, tone: 'problem' },
          title: { vi: '10 triệu đơn hàng không có Index: DB phải lật từng trang đĩa!', en: '10M orders without an Index: DB reads every disk page!' },
          analogy: {
            vi: 'Tìm tên "Nguyễn Văn A" trong cuốn danh bạ dày 10,000 trang **không xếp thứ tự và không có mục lục**: bạn buộc phải đọc từ trang 1 đến trang 10,000!',
            en: 'Finding a name in an **unsorted 10,000-page phonebook**: you have to scan every single page from cover to cover!',
          },
          paragraphs: [
            {
              vi: 'Ở môi trường dev chỉ có 50 dòng, câu `SELECT * FROM orders WHERE user_id = 42` chạy 1 ms nên ai cũng tưởng nhanh. Nhưng lên production có **10 triệu dòng** (~2 GB đĩa), Postgres phải làm **Sequential Scan (Full Table Scan)** đọc sạch hàng trăm nghìn trang đĩa (8KB/trang) → mỗi query mất **1,800 ms** và đẩy CPU DB lên 100%!',
              en: 'On 50 dev rows, a missing index looks instant. On **10M production rows** (~2 GB), Postgres performs a **Sequential Scan** across hundreds of thousands of 8KB disk pages — taking **1,800 ms** and pegging CPU at 100%!',
            },
          ],
          metrics: [
            { label: { vi: 'Kiểu quét', en: 'Scan Type' }, value: 'Seq Scan', level: 'bad' },
            { label: { vi: 'Số dòng đọc', en: 'Rows Read' }, value: '10,000,000', level: 'bad' },
            { label: { vi: 'Độ trễ Query', en: 'Latency' }, value: '1,820 ms', level: 'bad' },
          ],
          scene: {
            nodes: [
              { id: 'api', kind: 'app', label: 'Order API', sublabel: 'user_id=42', gx: -2, gy: 0.6, state: 'active' },
              { id: 'db', kind: 'db', label: 'Orders Table', sublabel: '10M rows (Heap)', gx: 1.4, gy: 0.6, state: 'hot', loadPct: 98, pill: { text: 'FULL TABLE SCAN!', tone: 'bad' } },
            ],
            edges: [{ id: 'e1', from: 'api', to: 'db', tone: 'bad', label: 'quét 2 GB đĩa' }],
            flows: [{ edgeId: 'e1', kind: 'slow', count: 3, speed: 0.28 }],
            annotations: [
              {
                gx: -1,
                gy: -1,
                tone: 'bad',
                title: 'EXPLAIN ANALYZE báo động đỏ',
                lines: ['Seq Scan on orders (cost=0..248000)', 'Rows Removed by Filter: 9,999,988'],
              },
            ],
          },
        },
        {
          shortLabel: { vi: 'B-Tree Index', en: 'B-Tree' },
          badge: { text: { vi: 'Nguyên lý', en: 'Idea' }, tone: 'idea' },
          title: { vi: 'B-Tree Index: Nhảy đúng 3 bước là tìm thấy 1 trong 10 triệu dòng!', en: 'B-Tree Index: Only 3 hops to locate 1 row out of 10 million!' },
          analogy: {
            vi: 'Giống **mục lục cuối sách xếp theo A→Z**: nhìn chữ "N" (Root) → nhảy thẳng tới trang "Nguyễn" (Branch) → thấy ngay số trang chính xác (Leaf) trong 3 giây!',
            en: 'Like a **sorted book index**: jump to "N" (Root) → "Nguyen" (Branch) → exact page number (Leaf) in 3 hops!',
          },
          paragraphs: [
            {
              vi: 'Cây **B-Tree** lưu các khóa đã sắp xếp theo cấu trúc phân nhánh rộng (mỗi node chứa hàng trăm khóa). Với 10 triệu dòng, cây chỉ cao đúng **3 tầng** (Root → Internal → Leaf). Từ 10,000,000 lần so sánh giảm xuống chỉ **3 lần đọc trang**, độ trễ rơi từ 1,820 ms xuống **1.4 ms** (nhanh hơn **1,300×**)!',
              en: 'A **B-Tree** keeps sorted keys in a wide balanced tree. For 10M rows, tree height is only **3 levels** (Root → Internal → Leaf), slashing latency from 1,820 ms down to **1.4 ms** (**1,300×** faster)!',
            },
          ],
          changes: [
            { kind: 'add', text: { vi: 'Tạo `CREATE INDEX idx_orders_user ON orders(user_id)`', en: 'Added B-Tree index on `orders(user_id)`' } },
            { kind: 'mod', text: { vi: 'Độ trễ tụt từ 1,820 ms xuống 1.4 ms (chỉ đọc 3 page)', en: 'Query time dropped 1,820 ms → 1.4 ms (3 page reads)' } },
          ],
          metrics: [
            { label: { vi: 'Kiểu quét', en: 'Scan Type' }, value: 'Index Scan', level: 'good' },
            { label: { vi: 'Số tầng cây', en: 'Tree Hops' }, value: '3 hops', level: 'good' },
            { label: { vi: 'Độ trễ Query', en: 'Latency' }, value: '1.4 ms', level: 'good' },
          ],
          scene: {
            nodes: [
              { id: 'api', kind: 'app', label: 'Order API', sublabel: 'user_id=42', gx: -2.2, gy: 0.6, state: 'active' },
              { id: 'idx', kind: 'cache', label: 'B-Tree Index', sublabel: '3 tầng (RAM)', gx: -0.2, gy: 0.6, state: 'active', badge: 'O(log N)' },
              { id: 'db', kind: 'db', label: 'Orders Heap', sublabel: 'lấy đúng 12 dòng', gx: 1.9, gy: 0.6, state: 'ok', loadPct: 12 },
            ],
            edges: [
              { id: 'e1', from: 'api', to: 'idx', tone: 'good', label: '3 hops' },
              { id: 'e2', from: 'idx', to: 'db', tone: 'good', label: 'TID pointer' },
            ],
            flows: [
              { edgeId: 'e1', kind: 'request', count: 1, speed: 1.1 },
              { edgeId: 'e2', kind: 'cache', count: 1, speed: 1.1 },
            ],
          },
        },
        {
          shortLabel: { vi: 'Bẫy Thứ Tự Cột', en: 'Leftmost Trap' },
          badge: { text: { vi: 'Cạm bẫy 1', en: 'Trap 1' }, tone: 'problem' },
          title: { vi: 'Composite Index `(tenant_id, status, created_at)` — Sai thứ tự là vứt đi!', en: 'Composite Index `(tenant_id, status, created_at)` — Wrong order breaks it!' },
          analogy: {
            vi: 'Danh bạ xếp theo **(Họ, Tên)**. Nếu bạn chỉ biết **Họ = "Trần"**, tìm cực nhanh. Nhưng nếu bạn chỉ biết **Tên = "Minh"** mà không biết Họ, bạn lại phải lật từ trang đầu đến trang cuối!',
            en: 'A directory sorted by **(Last, First)** lets you find Last="Tran" instantly, but searching only First="Minh" forces a full scan!',
          },
          paragraphs: [
            {
              vi: 'Đây là **Quy tắc Tiền Tố Trái (Leftmost Prefix)**: Index `(A, B, C)` chỉ phục vụ được các điều kiện tìm theo `(A)`, `(A, B)` hoặc `(A, B, C)`. Nếu bạn lọc `WHERE status = "PAID"` mà **bỏ qua `tenant_id`**, DB không thể dùng cây B-Tree và quay về Seq Scan!',
              en: 'By the **Leftmost Prefix Rule**, an index on `(A, B, C)` supports `(A)`, `(A, B)`, and `(A, B, C)`. Querying `WHERE status = "PAID"` without `tenant_id` bypasses the index completely!',
            },
            {
              vi: 'Ngoài ra, hãy đặt cột so sánh **bằng (`=`) trước**, rồi mới đến cột **khoảng (`>`, `<`, `BETWEEN`)** ở cuối (quy tắc **ESR: Equality → Sort → Range**).',
              en: 'Follow the **ESR rule (Equality → Sort → Range)**: place `=` columns first, range (`>`, `BETWEEN`) columns last.',
            },
          ],
          codeCompare: {
            lang: 'sql',
            bad: `-- ❌ Index là (tenant_id, created_at, status) — cột Range nằm giữa!\n-- Khi lọc created_at > '2026-01-01' AND status = 'PAID',\n-- DB không dùng được phần status trong index!\nCREATE INDEX idx_bad ON orders(tenant_id, created_at, status);`,
            good: `-- ✅ Quy tắc ESR: Cột '=' (tenant_id, status) đứng trước, Range (created_at) đứng cuối!\nCREATE INDEX idx_good ON orders(tenant_id, status, created_at DESC);`,
          },
          metrics: [
            { label: { vi: 'Query thiếu cột đầu', en: 'Missing Prefix' }, value: 'Seq Scan!', level: 'bad' },
            { label: { vi: 'Quy tắc vàng', en: 'Rule of Thumb' }, value: 'E → S → R', level: 'good' },
          ],
          scene: {
            nodes: [
              { id: 'api', kind: 'app', label: 'Dashboard API', sublabel: 'WHERE status=PAID', gx: -2.2, gy: 0.6, state: 'active' },
              { id: 'idx', kind: 'cache', label: 'Index (tenant,status)', sublabel: 'BỊ BỎ QUA!', gx: -0.2, gy: -0.9, state: 'dim' },
              { id: 'db', kind: 'db', label: 'Orders Heap', sublabel: 'quét 10M dòng!', gx: 1.8, gy: 0.6, state: 'hot', loadPct: 92, pill: { text: 'MẤT INDEX!', tone: 'bad' } },
            ],
            edges: [
              { id: 'e1', from: 'api', to: 'idx', tone: 'dim', dashed: true, label: 'thiếu tenant_id' },
              { id: 'e2', from: 'api', to: 'db', tone: 'bad', label: 'fallback Seq Scan' },
            ],
            flows: [{ edgeId: 'e2', kind: 'slow', count: 3, speed: 0.3 }],
          },
        },
        {
          shortLabel: { vi: 'Bẫy Bọc Hàm', en: 'Function Trap' },
          badge: { text: { vi: 'Cạm bẫy 2', en: 'Trap 2' }, tone: 'problem' },
          title: { vi: 'Bọc hàm `YEAR(created_at)` hay `LOWER(email)` giết chết Index ngay lập tức!', en: 'Wrapping `YEAR(created_at)` or `LOWER(email)` silently kills your Index!' },
          paragraphs: [
            {
              vi: 'B-Tree lưu **giá trị gốc** của cột `created_at` (ví dụ `2026-05-14 09:20:00`). Khi bạn viết `WHERE EXTRACT(YEAR FROM created_at) = 2026` hoặc `WHERE LOWER(email) = ...`, DB buộc phải chạy hàm đó trên **từng dòng một** → không thể tra B-Tree (Non-SARGable query)!',
              en: 'The B-Tree stores raw column values. Calling a function on the indexed column makes the predicate **non-SARGable** — forcing a full scan over every row!',
            },
            {
              vi: 'Tương tự với `LIKE "%gmail.com"` (dấu `%` đứng đầu): cây B-Tree sắp xếp từ ký tự đầu tiên bên trái, nên tìm hậu tố không thể dùng B-Tree thường (phải dùng Trigram GIN Index `pg_trgm`).',
              en: 'Likewise, leading wildcard `LIKE "%gmail.com"` cannot use a B-Tree (use a `pg_trgm` GIN index instead).',
            },
          ],
          codeCompare: {
            lang: 'sql',
            bad: `-- ❌ Non-SARGable: Bọc hàm quanh cột -> Quét sạch 10M dòng!\nSELECT * FROM orders\nWHERE DATE_TRUNC('day', created_at) = '2026-05-14';`,
            good: `-- ✅ SARGable: Giữ nguyên cột trần, đẩy phép tính sang vế phải!\nSELECT * FROM orders\nWHERE created_at >= '2026-05-14 00:00:00'\n  AND created_at <  '2026-05-15 00:00:00';`,
          },
          think: {
            question: {
              vi: 'Nếu người dùng bắt buộc tìm email không phân biệt hoa thường (`LOWER(email)`), làm sao vẫn ăn Index?',
              en: 'If you MUST match case-insensitive email (`LOWER(email)`), how do you keep it indexed?',
            },
            answer: {
              vi: 'Tạo **Functional / Expression Index**: `CREATE INDEX idx_users_email_lower ON users (LOWER(email));` (hoặc chuẩn hóa `email.toLowerCase()` ngay khi lưu vào DB!).',
              en: 'Create an **Expression Index**: `CREATE INDEX idx_users_email_lower ON users (LOWER(email));` (or normalize emails to lowercase on write!).',
            },
          },
          metrics: [
            { label: { vi: 'Bọc hàm', en: 'Wrapped Col' }, value: '1,640 ms', level: 'bad' },
            { label: { vi: 'SARGable Range', en: 'Range Fix' }, value: '1.8 ms', level: 'good' },
          ],
          scene: {
            nodes: [
              { id: 'api', kind: 'app', label: 'Report API', sublabel: 'SARGable Range', gx: -2.2, gy: 0.6, state: 'active' },
              { id: 'idx', kind: 'cache', label: 'B-Tree Index', sublabel: 'created_at >=', gx: -0.1, gy: 0.6, state: 'active', badge: 'HIT!' },
              { id: 'db', kind: 'db', label: 'Orders Heap', sublabel: 'đọc đúng ngày', gx: 1.9, gy: 0.6, state: 'ok', loadPct: 16 },
            ],
            edges: [
              { id: 'e1', from: 'api', to: 'idx', tone: 'good' },
              { id: 'e2', from: 'idx', to: 'db', tone: 'good' },
            ],
            flows: [
              { edgeId: 'e1', kind: 'request', count: 1 },
              { edgeId: 'e2', kind: 'response', count: 1 },
            ],
          },
        },
        {
          shortLabel: { vi: 'Covering Index', en: 'Covering' },
          badge: { text: { vi: 'Tối ưu', en: 'Technique' }, tone: 'technique' },
          title: { vi: 'Covering Index (`INCLUDE`): Trả dữ liệu ngay từ Index, không chạm bảng gốc!', en: 'Covering Index (`INCLUDE`): Return data straight from the Index!' },
          paragraphs: [
            {
              vi: 'Ở Index Scan thường, DB phải tra B-Tree lấy địa chỉ dòng (TID), rồi nhảy ngẫu nhiên sang bảng gốc (Heap) đọc cột `total_amount` (Random Disk I/O). Nếu query chỉ cần 2 cột nhỏ, hãy dùng `INCLUDE (total_amount)` để đính kèm ngay ở lá cây B-Tree → **Index-Only Scan**, bỏ hoàn toàn bước đọc bảng gốc!',
              en: 'Normal Index Scans jump back to the table heap for extra columns. Adding `INCLUDE (total_amount)` stores payload columns at the leaf, enabling an ultra-fast **Index-Only Scan**!',
            },
            {
              vi: '**Cảnh báo đánh đổi (Write Amplification)**: Đừng đánh 15 index trên 1 bảng! Mỗi lệnh `INSERT/UPDATE` phải cập nhật **tất cả** các cây B-Tree đó → ghi chậm đi 5× và phình ổ cứng. Hãy chỉ đánh index cho truy vấn thực sự tốn tài nguyên trên `pg_stat_statements`.',
              en: '**Write Amplification warning**: Every extra index slows down `INSERT`/`UPDATE` because all trees must be updated. Only index hot queries proven by `pg_stat_statements`.',
            },
          ],
          codeCompare: {
            lang: 'sql',
            bad: `-- ❌ SELECT * buộc DB luôn phải nhảy về Heap đọc 25 cột thừa!\nSELECT * FROM orders WHERE user_id = 42 ORDER BY created_at DESC LIMIT 10;`,
            good: `-- ✅ Covering Index + chỉ SELECT đúng cột cần hiển thị -> Index-Only Scan 0.4ms!\nCREATE INDEX idx_orders_cov ON orders(user_id, created_at DESC)\n  INCLUDE (status, total_cents);\n\nSELECT status, total_cents FROM orders\nWHERE user_id = 42 ORDER BY created_at DESC LIMIT 10;`,
          },
          changes: [
            { kind: 'add', text: { vi: 'Bổ sung `INCLUDE (status, total_cents)` vào B-Tree Leaf', en: 'Added `INCLUDE (status, total_cents)` to index leaf' } },
            { kind: 'mod', text: { vi: 'Bỏ hoàn toàn bước nhảy Heap → 0.4 ms Index-Only Scan', en: 'Eliminated Heap fetch → 0.4 ms Index-Only Scan' } },
          ],
          metrics: [
            { label: { vi: 'Kiểu quét', en: 'Scan Type' }, value: 'Index-Only', level: 'good' },
            { label: { vi: 'Đọc Heap', en: 'Heap Fetches' }, value: '0', level: 'good' },
            { label: { vi: 'Độ trễ Query', en: 'Latency' }, value: '0.4 ms', level: 'good' },
          ],
          scene: {
            nodes: [
              { id: 'api', kind: 'app', label: 'Order API', sublabel: 'chỉ lấy 2 cột', gx: -2, gy: 0.6, state: 'active' },
              { id: 'idx', kind: 'cache', label: 'Covering Index', sublabel: 'trả ngay 0.4ms!', gx: 0.2, gy: 0.6, state: 'ok', badge: 'INDEX-ONLY' },
              { id: 'db', kind: 'db', label: 'Orders Heap', sublabel: 'không cần chạm!', gx: 2.2, gy: 0.6, state: 'dim' },
            ],
            edges: [
              { id: 'e1', from: 'api', to: 'idx', tone: 'good', bidirectional: true, label: '0.4 ms' },
              { id: 'e2', from: 'idx', to: 'db', tone: 'dim', dashed: true, label: '0 heap fetch' },
            ],
            flows: [{ edgeId: 'e1', kind: 'cache', count: 2, speed: 1.3 }],
          },
        },
        {
          shortLabel: { vi: 'Tổng Kết', en: 'Recap' },
          badge: { text: { vi: 'Tư duy cốt lõi', en: 'Recap' }, tone: 'recap' },
          title: { vi: 'Checklist 5 giây trước khi merge mọi câu SQL lên Production', en: '5-Second SQL Checklist Before Every Production Merge' },
          paragraphs: [
            {
              vi: '1. Luôn chạy `EXPLAIN (ANALYZE, BUFFERS)` với dữ liệu thật (đừng đoán bằng mắt).\n2. Thứ tự Composite Index theo **ESR** (`=` trước, `ORDER BY` giữa, `>`, `<` cuối).\n3. Không bao giờ bọc hàm quanh cột đã index (`WHERE col >= ...` thay vì `WHERE YEAR(col) = ...`).\n4. Chọn lọc cột thay vì `SELECT *`, và cân nhắc **Partial Index** (`WHERE deleted_at IS NULL`) cho bảng có nhiều dữ liệu rác.',
              en: '1. Always inspect `EXPLAIN (ANALYZE, BUFFERS)`.\n2. Order composite indexes by **ESR**.\n3. Keep indexed columns unwrapped (SARGable).\n4. Avoid `SELECT *` and use **Partial Indexes** (`WHERE status = "PENDING"`) to keep trees tiny.',
            },
          ],
          callout: {
            kind: 'takeaway',
            title: { vi: 'Bí kíp Partial Index siêu tiết kiệm RAM', en: 'Pro Tip: Partial Indexes Save Huge RAM' },
            body: {
              vi: 'Nếu bảng có 50 triệu đơn nhưng bạn chỉ hay query 50,000 đơn `status = "PENDING"`, hãy tạo `CREATE INDEX ... WHERE status = "PENDING"`. Kích thước Index nhỏ hơn **1,000 lần** và nằm gọn trong RAM!',
              en: 'If 50M orders exist but you mostly query 50K `PENDING` ones, a Partial Index (`WHERE status = "PENDING"`) is **1,000× smaller** and stays hot in RAM!',
            },
          },
          metrics: [
            { label: { vi: 'Tốc độ tăng', en: 'Speedup' }, value: '4,500×', level: 'good' },
            { label: { vi: 'Công cụ đo', en: 'Verify With' }, value: 'EXPLAIN BUFFERS', level: 'good' },
          ],
          scene: {
            nodes: [
              { id: 'api', kind: 'app', label: 'App SQL', sublabel: 'SARGable + ESR', gx: -2, gy: 0.6, state: 'ok' },
              { id: 'idx', kind: 'cache', label: 'Partial + Covering', sublabel: 'gọn trong RAM', gx: 0.2, gy: 0.6, state: 'ok', badge: '0.4 ms' },
              { id: 'db', kind: 'db', label: 'Postgres DB', sublabel: 'CPU 12%', gx: 2.2, gy: 0.6, state: 'ok', loadPct: 12 },
            ],
            edges: [
              { id: 'e1', from: 'api', to: 'idx', tone: 'good' },
              { id: 'e2', from: 'idx', to: 'db', tone: 'good' },
            ],
            flows: [{ edgeId: 'e1', kind: 'cache', count: 2, speed: 1.2 }],
          },
        },
      ],
    },

    // =========================================================================
    // LESSON 2: ISOLATION LEVELS, MVCC & DEADLOCKS
    // =========================================================================
    {
      id: 'db-isolation-deadlocks',
      chapterId: 'database',
      title: { vi: 'Isolation Levels, MVCC & Hóa Giải Deadlock', en: 'Isolation Levels, MVCC & Deadlock Resolution' },
      subtitle: {
        vi: 'Tại sao 2 transaction chạy đồng thời sinh ra dữ liệu ma, cách MVCC chụp ảnh không khóa đọc, và cách trị dứt điểm Deadlock.',
        en: 'Why concurrent transactions produce phantom bugs, how MVCC snapshots work without read locks, and how to eliminate deadlocks.',
      },
      duration: '11 min',
      level: 'Intermediate',
      goals: [
        { vi: 'Hiểu 3 lỗi đọc đồng thời: Dirty Read, Non-Repeatable Read, Phantom Read', en: 'Understand Dirty Read, Non-Repeatable Read & Phantom Read' },
        { vi: 'Phân biệt 4 cấp độ Isolation (Read Committed vs Repeatable Read vs Serializable) & MVCC', en: 'Compare Read Committed, Repeatable Read & Serializable + MVCC' },
        { vi: 'Phát hiện và dập tắt Deadlock (vòng khóa chéo) bằng Consistent Lock Ordering', en: 'Eliminate Deadlocks using Consistent Lock Ordering & Optimistic Locking' },
      ],
      steps: [
        {
          shortLabel: { vi: 'Transaction ACID', en: 'ACID Basics' },
          badge: { text: { vi: 'Cơ bản', en: 'Idea' }, tone: 'idea' },
          title: { vi: 'Khi 2 người cùng đọc-ghi 1 tài khoản: Tại sao cần Transaction?', en: 'When 2 users read & write the same account: Why Transactions?' },
          analogy: {
            vi: 'Chuyển tiền từ ví A sang ví B gồm 2 dòng ghi sổ: **Trừ A 500k** và **Cộng B 500k**. Nếu mất điện ngay giữa 2 dòng, 500k bốc hơi vào hư không! **Transaction** bó 2 lệnh lại: hoặc cả 2 cùng thành công (`COMMIT`), hoặc hủy sạch (`ROLLBACK`).',
            en: 'Transferring \$500 is two ledger writes: **Debit A** and **Credit B**. A crash in between destroys money! A **Transaction** guarantees all-or-nothing (`COMMIT` or `ROLLBACK`).',
          },
          paragraphs: [
            {
              vi: 'Chữ **I (Isolation — Cô lập)** trong ACID là phần gây nhiều bug production tinh vi nhất: khi hàng trăm Transaction chạy song song trên cùng 1 bảng, mức độ "nhìn thấy dữ liệu đang sửa dở của nhau" quyết định sự đúng đắn và tốc độ hệ thống.',
              en: '**I (Isolation)** in ACID causes the sneakiest production bugs: when hundreds of transactions run concurrently, what they see of each other trades off correctness against throughput.',
            },
          ],
          metrics: [
            { label: { vi: 'ACID', en: 'Guarantee' }, value: 'All or Nothing', level: 'good' },
            { label: { vi: 'Tâm điểm', en: 'Hardest Part' }, value: 'Isolation (I)', level: 'warn' },
          ],
          scene: {
            nodes: [
              { id: 't1', kind: 'app', label: 'TX 1: Chuyển tiền', sublabel: 'A -500, B +500', gx: -2, gy: -0.4, state: 'active' },
              { id: 't2', kind: 'app', label: 'TX 2: Báo cáo', sublabel: 'SUM(A + B)', gx: -2, gy: 1.4, state: 'active' },
              { id: 'db', kind: 'db', label: 'Accounts DB', sublabel: 'A=1000, B=1000', gx: 1.4, gy: 0.5, state: 'ok' },
            ],
            edges: [
              { id: 'e1', from: 't1', to: 'db', tone: 'good', label: 'BEGIN ... COMMIT' },
              { id: 'e2', from: 't2', to: 'db', tone: 'warn', label: 'đọc song song' },
            ],
            flows: [
              { edgeId: 'e1', kind: 'request', count: 1 },
              { edgeId: 'e2', kind: 'request', count: 1 },
            ],
          },
        },
        {
          shortLabel: { vi: '3 Lỗi Cô Lập', en: '3 Anomalies' },
          badge: { text: { vi: 'Cạm bẫy', en: 'Problem' }, tone: 'problem' },
          title: { vi: '3 con ma dữ liệu: Dirty Read, Non-Repeatable Read & Phantom Read!', en: '3 Concurrency Ghosts: Dirty, Non-Repeatable & Phantom Reads!' },
          paragraphs: [
            {
              vi: '• **Dirty Read**: TX2 đọc phải dữ liệu TX1 **chưa COMMIT** (sau đó TX1 rollback → TX2 đã gửi hóa đơn cho số tiền không tồn tại!).\n• **Non-Repeatable Read**: Trong cùng 1 TX2, đọc `balance` lúc 0ms ra 1,000, đọc lại lúc 50ms ra 500 vì TX1 vừa commit xen ngang → tổng báo cáo lệch!\n• **Phantom Read**: TX2 đếm `COUNT(*) WHERE status="OPEN"` ra 5 dòng, 50ms sau đếm lại ra 6 dòng vì TX1 vừa `INSERT` dòng "bóng ma" mới!',
              en: '• **Dirty Read**: Reading uncommitted data that later rolls back.\n• **Non-Repeatable Read**: Reading the same row twice inside one TX yields two different values.\n• **Phantom Read**: Re-running a range query returns newly inserted rows.',
            },
          ],
          metrics: [
            { label: { vi: 'Báo cáo tổng', en: 'Report Sum' }, value: '1,500 ≠ 2,000!', level: 'bad' },
            { label: { vi: 'Mức mặc định PG', en: 'PG Default' }, value: 'Read Committed', level: 'warn' },
          ],
          scene: {
            nodes: [
              { id: 't1', kind: 'app', label: 'TX 1 (Write)', sublabel: 'A=500 (COMMIT)', gx: -2, gy: -0.5, state: 'warn' },
              { id: 't2', kind: 'app', label: 'TX 2 (Report)', sublabel: 'Đọc A=500, B=1000', gx: -2, gy: 1.5, state: 'hot', pill: { text: 'MẤT 500 TRÊN BÁO CÁO!', tone: 'bad' } },
              { id: 'db', kind: 'db', label: 'Accounts DB', sublabel: 'Read Committed', gx: 1.4, gy: 0.5, state: 'warn' },
            ],
            edges: [
              { id: 'e1', from: 't1', to: 'db', tone: 'warn', label: 'xen ngang giữa TX2' },
              { id: 'e2', from: 't2', to: 'db', tone: 'bad', label: '2 lần đọc lệch nhau!' },
            ],
            flows: [
              { edgeId: 'e1', kind: 'request', count: 1 },
              { edgeId: 'e2', kind: 'fail', count: 2 },
            ],
          },
        },
        {
          shortLabel: { vi: 'MVCC Snapshot', en: 'MVCC' },
          badge: { text: { vi: 'Cơ chế lõi', en: 'Idea' }, tone: 'idea' },
          title: { vi: 'MVCC: Làm sao 1,000 người ĐỌC mà không bao giờ bị người GHI khóa cứng?', en: 'MVCC: How 1,000 readers NEVER block writers (and vice versa)!' },
          analogy: {
            vi: 'Thay vì khóa chặt cuốn sổ kế toán khi đang sửa, Postgres **photo ra một bản chụp (Snapshot)** đúng vào giây TX2 bắt đầu (`Repeatable Read`). TX1 cứ viết lên trang mới, còn TX2 vẫn đọc bản chụp cũ nhất quán 100%!',
            en: 'Instead of locking the ledger while editing, Postgres gives each transaction a **consistent time-stamped Snapshot**. Writers create a new row version; readers keep reading their snapshot lock-free!',
          },
          paragraphs: [
            {
              vi: 'Cơ chế **MVCC (Multi-Version Concurrency Control)** lưu nhiều phiên bản (`xmin`, `xmax`) của cùng 1 dòng. Nhờ đó: **Readers don’t block Writers, Writers don’t block Readers**. Dùng `SET TRANSACTION ISOLATION LEVEL REPEATABLE READ` cho mọi job báo cáo tài chính để tổng luôn khớp tuyệt đối!',
              en: '**MVCC** keeps multiple row versions (`xmin`, `xmax`) so **readers never block writers and writers never block readers**. Use `REPEATABLE READ` for financial reports so every query sees one frozen snapshot!',
            },
          ],
          changes: [
            { kind: 'add', text: { vi: 'MVCC tạo phiên bản dòng mới (`v2`) thay vì ghi đè tại chỗ (`v1`)', en: 'MVCC creates row `v2` instead of overwriting `v1` in-place' } },
            { kind: 'mod', text: { vi: 'TX2 chạy `REPEATABLE READ` nhìn thấy đúng tổng 2,000 nhất quán', en: 'TX2 under `REPEATABLE READ` reads consistent 2,000 total' } },
          ],
          metrics: [
            { label: { vi: 'Chặn Read/Write', en: 'R/W Blocking' }, value: '0 ms (MVCC)', level: 'good' },
            { label: { vi: 'Báo cáo tổng', en: 'Report Sum' }, value: '2,000 ✓', level: 'good' },
          ],
          scene: {
            nodes: [
              { id: 't1', kind: 'app', label: 'TX 1 (Write)', sublabel: 'tạo row v2', gx: -2.2, gy: -0.5, state: 'active' },
              { id: 't2', kind: 'app', label: 'TX 2 (Report)', sublabel: 'Snapshot t=0', gx: -2.2, gy: 1.5, state: 'ok' },
              { id: 'db', kind: 'db', label: 'Postgres MVCC', sublabel: 'v1 (cũ) + v2 (mới)', gx: 1.4, gy: 0.5, state: 'ok', badge: 'SNAPSHOT' },
            ],
            edges: [
              { id: 'e1', from: 't1', to: 'db', tone: 'good', label: 'ghi v2 không chờ' },
              { id: 'e2', from: 't2', to: 'db', tone: 'good', label: 'đọc v1 nhất quán' },
            ],
            flows: [
              { edgeId: 'e1', kind: 'request', count: 1 },
              { edgeId: 'e2', kind: 'cache', count: 1 },
            ],
          },
        },
        {
          shortLabel: { vi: 'Deadlock!', en: 'Deadlock!' },
          badge: { text: { vi: 'Sự cố', en: 'Problem' }, tone: 'problem' },
          title: { vi: 'Deadlock: TX1 khóa Ví A chờ Ví B, TX2 khóa Ví B chờ Ví A!', en: 'Deadlock: TX1 locks Wallet A waiting for B; TX2 locks B waiting for A!' },
          analogy: {
            vi: '2 chiếc xe đi ngược chiều trong con hẻm chỉ vừa 1 xe, không ai chịu lùi → đứng im mãi mãi cho đến khi cảnh sát (Deadlock Detector của DB) buộc phải **đạp 1 xe ra khỏi hẻm** (`ERROR 40P01: deadlock detected`)!',
            en: 'Two cars meet head-on in a one-lane alley and neither backs up — frozen forever until the DB Deadlock Detector aborts one with `ERROR 40P01`!',
          },
          paragraphs: [
            {
              vi: 'MVCC chỉ giúp Read không chặn Write, nhưng **2 lệnh Write trên cùng dòng vẫn phải dùng Row Lock**! Khi Alice chuyển tiền cho Bob (`LOCK A → LOCK B`) đúng mili-giây Bob chuyển cho Alice (`LOCK B → LOCK A`), vòng khóa chéo xảy ra. Postgres đợi `deadlock_timeout` (1 giây mặc định) rồi mới hủy 1 TX — làm tăng p99 đột biến và rớt giao dịch!',
              en: 'Two concurrent writes on overlapping rows still take **Row Locks**. If Alice→Bob locks `(A then B)` while Bob→Alice locks `(B then A)`, they deadlock for 1,000 ms until Postgres kills one transaction!',
            },
          ],
          metrics: [
            { label: { vi: 'Trạng thái', en: 'State' }, value: '40P01 DEADLOCK', level: 'bad' },
            { label: { vi: 'Đứng hình chờ', en: 'Wait Stall' }, value: '1,000 ms+', level: 'bad' },
          ],
          scene: {
            nodes: [
              { id: 't1', kind: 'app', label: 'TX 1: A → B', sublabel: 'giữ A, chờ B!', gx: -2, gy: -0.6, state: 'hot', pill: { text: 'CHỜ B...', tone: 'bad' } },
              { id: 't2', kind: 'app', label: 'TX 2: B → A', sublabel: 'giữ B, chờ A!', gx: -2, gy: 1.5, state: 'hot', pill: { text: 'CHỜ A...', tone: 'bad' } },
              { id: 'ra', kind: 'db', label: 'Row Ví A', sublabel: '🔒 bởi TX1', gx: 1.6, gy: -0.6, state: 'warn' },
              { id: 'rb', kind: 'db', label: 'Row Ví B', sublabel: '🔒 bởi TX2', gx: 1.6, gy: 1.5, state: 'warn' },
            ],
            edges: [
              { id: 'e1', from: 't1', to: 'ra', tone: 'good', label: 'đã khóa' },
              { id: 'e2', from: 't2', to: 'rb', tone: 'good', label: 'đã khóa' },
              { id: 'e3', from: 't1', to: 'rb', tone: 'bad', dashed: true, label: 'bị chặn!' },
              { id: 'e4', from: 't2', to: 'ra', tone: 'bad', dashed: true, label: 'bị chặn!' },
            ],
            flows: [
              { edgeId: 'e3', kind: 'fail', count: 2 },
              { edgeId: 'e4', kind: 'fail', count: 2 },
            ],
          },
        },
        {
          shortLabel: { vi: 'Sắp Thứ Tự Lock', en: 'Lock Order' },
          badge: { text: { vi: 'Giải pháp', en: 'Fix' }, tone: 'fix' },
          title: { vi: 'Cách trị dứt điểm Deadlock: Luôn khóa theo thứ tự ID tăng dần!', en: 'Deadlock Killer: Always acquire locks in ascending ID order!' },
          paragraphs: [
            {
              vi: 'Bí quyết toán học đơn giản nhưng diệt **100% Deadlock**: Mọi giao dịch trước khi chạy `SELECT ... FOR UPDATE` đều sắp xếp `[firstId, secondId] = [from, to].sort()` rồi **luôn khóa ID nhỏ trước, ID lớn sau**! Khi cả TX1 và TX2 đều xin khóa A trước, TX2 chờ đúng 2 ms sau TX1 xong rồi chạy tiếp mượt mà — **vòng tròn phụ thuộc không bao giờ hình thành được!**',
              en: 'Sort `[firstId, secondId] = [from, to].sort()` before acquiring `SELECT ... FOR UPDATE`. Because every TX locks the smaller ID first, a circular wait becomes **mathematically impossible**!',
            },
          ],
          codeCompare: {
            lang: 'sql',
            bad: `-- ❌ Khóa theo thứ tự tham số truyền vào -> Chắc chắn Deadlock!\nBEGIN;\nSELECT balance FROM wallets WHERE id = $from FOR UPDATE;\nSELECT balance FROM wallets WHERE id = $to   FOR UPDATE;\n-- TX1(1->2) và TX2(2->1) đâm đầu vào nhau!`,
            good: `-- ✅ Luôn khóa 1 lần duy nhất theo ORDER BY id ASC -> 0% Deadlock!\nBEGIN;\nSELECT id, balance FROM wallets\nWHERE id IN ($from, $to)\nORDER BY id ASC\nFOR UPDATE;\n-- Cả 2 TX đều xếp hàng sau ID nhỏ hơn, xong trong 2 ms!`,
          },
          changes: [
            { kind: 'add', text: { vi: 'Bổ sung `ORDER BY id ASC FOR UPDATE` để khóa theo thứ tự cố định', en: 'Added `ORDER BY id ASC FOR UPDATE` deterministic lock ordering' } },
            { kind: 'mod', text: { vi: 'Deadlock giảm từ 40 lỗi/phút xuống đúng 0', en: 'Deadlocks dropped from 40/min to 0' } },
          ],
          metrics: [
            { label: { vi: 'Deadlock', en: 'Deadlocks' }, value: '0 / giờ', level: 'good' },
            { label: { vi: 'Thời gian chờ', en: 'Lock Wait' }, value: '2 ms', level: 'good' },
          ],
          scene: {
            nodes: [
              { id: 't1', kind: 'app', label: 'TX 1: 1→2', sublabel: 'ORDER BY id ASC', gx: -2, gy: -0.6, state: 'ok' },
              { id: 't2', kind: 'app', label: 'TX 2: 2→1', sublabel: 'ORDER BY id ASC', gx: -2, gy: 1.5, state: 'active' },
              { id: 'ra', kind: 'db', label: 'Row ID=1', sublabel: 'khóa trước', gx: 1.6, gy: -0.6, state: 'ok', badge: '1st' },
              { id: 'rb', kind: 'db', label: 'Row ID=2', sublabel: 'khóa sau', gx: 1.6, gy: 1.5, state: 'ok', badge: '2nd' },
            ],
            edges: [
              { id: 'e1', from: 't1', to: 'ra', tone: 'good' },
              { id: 'e2', from: 'ra', to: 'rb', tone: 'good', label: '1 chiều duy nhất' },
              { id: 'e3', from: 't2', to: 'ra', tone: 'good', label: 'xếp hàng 2ms' },
            ],
            flows: [
              { edgeId: 'e1', kind: 'request', count: 1 },
              { edgeId: 'e2', kind: 'response', count: 1 },
            ],
          },
        },
        {
          shortLabel: { vi: 'Tổng Kết', en: 'Recap' },
          badge: { text: { vi: 'Tư duy cốt lõi', en: 'Recap' }, tone: 'recap' },
          title: { vi: 'Bảng chọn nhanh Isolation Level & Khóa cho từng bài toán', en: 'Quick Decision Guide: Isolation Levels & Locking' },
          paragraphs: [
            {
              vi: '• **CRUD thường**: Dùng mặc định `READ COMMITTED` + **Optimistic Lock** (`UPDATE ... SET version = version + 1 WHERE id = $1 AND version = $v`) để không phải giữ lock lâu.\n• **Báo cáo tài chính / Export nhất quán**: Dùng `REPEATABLE READ` tận dụng MVCC Snapshot.\n• **Chuyển tiền / Trừ kho cạnh tranh cao**: `ORDER BY id ASC FOR UPDATE` (Pessimistic Lock) + giữ Transaction ngắn nhất có thể (< 20 ms) + Retry tự động khi gặp mã lỗi `40001` / `40P01`.',
              en: '• **Normal CRUD**: `READ COMMITTED` + Optimistic Locking (`version`).\n• **Financial reports**: `REPEATABLE READ` snapshot.\n• **High-contention debits**: `ORDER BY id ASC FOR UPDATE` + ultra-short transactions (< 20 ms) + auto-retry on `40001`/`40P01`.',
            },
          ],
          think: {
            question: {
              vi: 'Vì sao MVCC trên Postgres cần tiến trình `AUTOVACUUM` chạy ngầm?',
              en: 'Why does Postgres MVCC require background `AUTOVACUUM`?',
            },
            answer: {
              vi: 'Vì mỗi lệnh `UPDATE` tạo ra 1 phiên bản dòng mới và để lại dòng cũ thành "rác chết" (**Dead Tuples**). Nếu tắt `AUTOVACUUM`, bảng sẽ phình to gấp 10× (Table Bloat) và query chậm dần đều!',
              en: 'Every `UPDATE` leaves behind old row versions (**Dead Tuples**). Without `AUTOVACUUM` reclaiming them, tables bloat 10× and queries crawl!',
            },
          },
          metrics: [
            { label: { vi: 'Độ an toàn', en: 'Correctness' }, value: '100% ACID', level: 'good' },
            { label: { vi: 'Tắc nghẽn', en: 'Deadlocks' }, value: '0', level: 'good' },
          ],
          scene: {
            nodes: [
              { id: 't1', kind: 'app', label: 'App TX', sublabel: 'Short + Sorted', gx: -1.8, gy: 0.6, state: 'ok' },
              { id: 'db', kind: 'db', label: 'Postgres MVCC', sublabel: 'AUTOVACUUM ON', gx: 1.6, gy: 0.6, state: 'ok', badge: 'CLEAN' },
            ],
            edges: [{ id: 'e1', from: 't1', to: 'db', tone: 'good', bidirectional: true, label: '2 ms' }],
            flows: [{ edgeId: 'e1', kind: 'response', count: 2 }],
          },
        },
      ],
    },

    // =========================================================================
    // LESSON 3: CONNECTION POOL EXHAUSTION
    // =========================================================================
    {
      id: 'db-pool-exhaustion',
      chapterId: 'database',
      title: { vi: 'Cạn Kiệt Connection Pool (Lỗi Sập Web Phổ Biến Nhất)', en: 'Connection Pool Exhaustion (The #1 Silent Outage)' },
      subtitle: {
        vi: 'Tại sao CPU Database mới 15% mà toàn bộ hệ thống treo trắng trả lỗi 504 Timeout, và cách cấu hình Pool + PgBouncer chuẩn.',
        en: 'Why your entire site throws 504 Timeouts even when DB CPU is only 15%, and how to fix pools with PgBouncer.',
      },
      duration: '8 min',
      level: 'Intermediate',
      goals: [
        { vi: 'Chi phí RAM/CPU của từng kết nối Postgres & công thức chọn kích thước Pool', en: 'Per-connection Postgres memory cost & pool sizing formula' },
        { vi: 'Tại sao gọi API ngoài (Stripe/Email) bên trong DB Transaction là "án tử"', en: 'Why calling external HTTP APIs inside a DB transaction kills your pool' },
        { vi: 'Dùng PgBouncer (Transaction Pooling) và `statement_timeout` để tự vệ', en: 'Use PgBouncer Transaction Pooling and `statement_timeout` to stay resilient' },
      ],
      steps: [
        {
          shortLabel: { vi: 'Kết Nối Đắt Đỏ', en: 'Expensive Conn' },
          badge: { text: { vi: 'Cơ bản', en: 'Idea' }, tone: 'idea' },
          title: { vi: 'Vì sao không mở 10,000 kết nối thẳng vào Postgres?', en: 'Why you cannot open 10,000 direct connections to Postgres' },
          analogy: {
            vi: 'Mỗi kết nối tới Postgres không phải là cái ghế nhựa nhẹ tênh — mà là **1 nhân viên riêng** chiếm ~8 MB RAM và 1 OS process. Thuê 2,000 nhân viên trong căn phòng chỉ có 8 CPU core khiến họ giẫm chân lên nhau (Context Switch) đến chết!',
            en: 'Each Postgres connection spawns an OS process consuming ~8 MB RAM. Opening 2,000 connections on an 8-core DB causes catastrophic RAM exhaustion and CPU context-switch thrashing!',
          },
          paragraphs: [
            {
              vi: 'Do đó, mỗi App Server chỉ giữ một **Connection Pool** nhỏ (thường 10–20 kết nối mở sẵn) và cho các request **mượn rồi trả ngay** sau vài mili-giây. Một pool chỉ cần 20 kết nối đã phục vụ được **4,000 req/s** nếu mỗi query chạy 5 ms!',
              en: 'Apps therefore keep a small **Connection Pool** (10–20 reusable connections). Just 20 connections can serve **4,000 req/s** when each query takes 5 ms!',
            },
          ],
          metrics: [
            { label: { vi: 'Pool Size', en: 'Pool Size' }, value: '20 conns', level: 'good' },
            { label: { vi: 'Query Time', en: 'Avg Query' }, value: '5 ms', level: 'good' },
            { label: { vi: 'Thông lượng', en: 'Throughput' }, value: '4,000 req/s', level: 'good' },
          ],
          scene: {
            nodes: [
              { id: 'app', kind: 'app', label: 'App Server', sublabel: 'Pool: 20 conns', gx: -2, gy: 0.6, state: 'ok', loadPct: 25 },
              { id: 'db', kind: 'db', label: 'Postgres (8 core)', sublabel: '20/100 conns', gx: 1.6, gy: 0.6, state: 'ok', loadPct: 18 },
            ],
            edges: [{ id: 'e1', from: 'app', to: 'db', tone: 'good', label: 'mượn 5ms rồi trả' }],
            flows: [{ edgeId: 'e1', kind: 'request', count: 2, speed: 1.2 }],
          },
        },
        {
          shortLabel: { vi: 'Ôm Lock Gọi API', en: 'External Call' },
          badge: { text: { vi: 'Cạm bẫy', en: 'Problem' }, tone: 'problem' },
          title: { vi: 'Án tử số 1: Mở `BEGIN` transaction rồi gọi Stripe/SendGrid bên trong!', en: 'Silent Killer #1: Calling Stripe/HTTP inside an open DB Transaction!' },
          paragraphs: [
            {
              vi: 'Một lập trình viên viết: mở Transaction DB → trừ kho → gọi API Stripe thanh toán (mất **4 giây** vì Stripe đang lag) → `COMMIT`. Trong suốt 4 giây ngồi chờ mạng Stripe, kết nối DB bị **ôm chết không làm gì** (trạng thái `idle in transaction`)!',
              en: 'A dev wraps DB update + a Stripe HTTP call inside one `BEGIN...COMMIT`. When Stripe slows to **4 seconds**, the DB connection sits `idle in transaction` doing nothing for 4,000 ms!',
            },
            {
              vi: 'Theo định luật Little (`L = λ × W`): chỉ cần **5 request/giây** đến API thanh toán đó là toàn bộ 20 kết nối của Pool bị ôm kín 100%! Các API khác (Đăng nhập, Xem trang chủ) phải đứng xếp hàng chờ mượn kết nối rồi chết `504 Gateway Timeout` dù **CPU Database mới có 12%**!',
              en: 'By Little’s Law (`L = λ × W`), just **5 checkout req/s × 4s = 20 connections** saturates the entire pool! Even `/login` and `/` hang and 504 — while DB CPU sits calmly at 12%!',
            },
          ],
          codeCompare: {
            lang: 'ts',
            bad: `// ❌ THẢM HỌA: Ôm kết nối DB suốt 4 giây chờ mạng Stripe!\nawait db.transaction(async (tx) => {\n  await tx.insert(orders).values(order);\n  await stripe.charges.create(payload); // 4,000 ms giữ chết conn!\n  await tx.update(orders).set({ status: 'PAID' });\n});`,
            good: `// ✅ Tách External HTTP ra ngoài Transaction -> Giữ conn chỉ 4 ms!\nconst order = await db.insert(orders).values({ ...data, status: 'PENDING' });\nconst charge = await stripe.charges.create(payload); // Không ôm DB conn!\nawait db.update(orders).set({ status: 'PAID', chargeId: charge.id }).where(eq(id, order.id));`,
          },
          metrics: [
            { label: { vi: 'Pool Sử Dụng', en: 'Pool Active' }, value: '20 / 20 (100%)', level: 'bad' },
            { label: { vi: 'CPU Database', en: 'DB CPU' }, value: '12% (rảnh!)', level: 'warn' },
            { label: { vi: 'Lỗi API toàn site', en: 'Site Errors' }, value: '504 Timeout!', level: 'bad' },
          ],
          scene: {
            nodes: [
              { id: 'app', kind: 'app', label: 'App Server', sublabel: 'Pool: 20/20 KẸT!', gx: -2, gy: 0.6, state: 'hot', loadPct: 100, pill: { text: 'POOL EXHAUSTED!', tone: 'bad' } },
              { id: 'ext', kind: 'cloud', label: 'Stripe API', sublabel: 'lag 4,000 ms', gx: -0.1, gy: -1.1, state: 'warn' },
              { id: 'db', kind: 'db', label: 'Postgres DB', sublabel: 'idle in tx ×20', gx: 1.8, gy: 0.6, state: 'warn', loadPct: 12 },
            ],
            edges: [
              { id: 'e1', from: 'app', to: 'db', tone: 'bad', label: 'ôm 20 conn trống!' },
              { id: 'e2', from: 'app', to: 'ext', tone: 'bad', label: 'chờ 4s...' },
            ],
            flows: [
              { edgeId: 'e1', kind: 'slow', count: 3, speed: 0.12 },
              { edgeId: 'e2', kind: 'slow', count: 2, speed: 0.15 },
            ],
          },
        },
        {
          shortLabel: { vi: 'Bẫy Autoscale', en: 'Autoscale Trap' },
          badge: { text: { vi: 'Cạm bẫy 2', en: 'Trap 2' }, tone: 'problem' },
          title: { vi: 'Phép nhân chết người khi Kubernetes Autoscale từ 4 lên 40 Pod!', en: 'The Deadly Multiplication: K8s Autoscales from 4 to 40 Pods!' },
          paragraphs: [
            {
              vi: 'Bình thường bạn có 4 Pod × 20 kết nối = 80 kết nối (vừa đẹp cho `max_connections = 100`). Tới ngày Flash Sale, K8s tự nhân lên **40 Pod**: `40 × 20 = 800` kết nối đập thẳng vào Postgres → DB từ chối sạch: `FATAL: sorry, too many clients already`!',
              en: '4 Pods × 20 conns = 80 fits `max_connections = 100`. On Flash Sale day, K8s autoscales to **40 Pods**: `40 × 20 = 800` connections slam Postgres → `FATAL: sorry, too many clients already`!',
            },
          ],
          metrics: [
            { label: { vi: 'Số kết nối xin', en: 'Requested' }, value: '800 conns!', level: 'bad' },
            { label: { vi: 'Giới hạn DB', en: 'max_conns' }, value: '100', level: 'bad' },
          ],
          scene: {
            nodes: [
              { id: 'app', kind: 'cluster', label: '40 App Pods', sublabel: '40 × 20 = 800!', gx: -2, gy: 0.6, state: 'hot', loadPct: 95 },
              { id: 'db', kind: 'db', label: 'Postgres DB', sublabel: 'MAX 100 CONNS!', gx: 1.6, gy: 0.6, state: 'down', pill: { text: 'TOO MANY CLIENTS!', tone: 'bad' } },
            ],
            edges: [{ id: 'e1', from: 'app', to: 'db', tone: 'bad', label: '800 > 100' }],
            flows: [{ edgeId: 'e1', kind: 'fail', count: 5, speed: 0.9 }],
          },
        },
        {
          shortLabel: { vi: 'PgBouncer', en: 'PgBouncer' },
          badge: { text: { vi: 'Giải pháp', en: 'Fix' }, tone: 'fix' },
          title: { vi: 'PgBouncer Transaction Pooling: Gom 2,000 kết nối App vào đúng 30 kết nối DB!', en: 'PgBouncer Transaction Pooling: Multiplex 2,000 App Conns into 30 DB Conns!' },
          analogy: {
            vi: 'Giống **quầy lễ tân siêu tốc**: 2,000 khách hàng có thể đứng giữ máy điện thoại nói chuyện với PgBouncer, nhưng chỉ đúng 3 ms khi khách thực sự nộp phiếu SQL, lễ tân mới chuyển vào 1 trong 30 cửa Postgres phía sau!',
            en: 'Like a **fast switchboard**: 2,000 app sockets stay connected to lightweight PgBouncer, which only borrows one of 30 real Postgres slots for the 3 ms a transaction actually runs!',
          },
          paragraphs: [
            {
              vi: 'Đặt **PgBouncer** (hoặc RDS Proxy) ở chế độ **Transaction Pooling** ngay trước Postgres. Kết hợp 3 cầu chì bảo vệ bắt buộc:\n1. `acquireTimeout: 3000ms` (không chờ pool vô hạn)\n2. `statement_timeout: 5000ms` (tự giết query chạy lạc quá 5 giây)\n3. `idle_in_transaction_session_timeout: 10000ms` (giải cứu ngay kết nối bị quên `COMMIT`).',
              en: 'Place **PgBouncer** in **Transaction Pooling** mode in front of Postgres, paired with 3 circuit fuses: `acquireTimeout`, `statement_timeout`, and `idle_in_transaction_session_timeout`.',
            },
          ],
          changes: [
            { kind: 'add', text: { vi: 'Chèn PgBouncer (Transaction Mode) gom 800 → 30 kết nối thật', en: 'Inserted PgBouncer multiplexing 800 → 30 real DB conns' } },
            { kind: 'add', text: { vi: 'Bật `statement_timeout = 5s` & `idle_in_transaction_timeout = 10s`', en: 'Enabled `statement_timeout` & `idle_in_transaction_timeout`' } },
          ],
          metrics: [
            { label: { vi: 'App Conns', en: 'Client Conns' }, value: '800', level: 'good' },
            { label: { vi: 'DB Conns thật', en: 'Real DB Conns' }, value: '30 / 100', level: 'good' },
            { label: { vi: 'Lỗi 504', en: '504 Errors' }, value: '0%', level: 'good' },
          ],
          scene: {
            nodes: [
              { id: 'app', kind: 'cluster', label: '40 App Pods', sublabel: '800 client conns', gx: -2.3, gy: 0.6, state: 'ok' },
              { id: 'pgb', kind: 'gateway', label: 'PgBouncer', sublabel: 'TX Pooling', gx: -0.2, gy: 0.6, state: 'active', badge: '800→30' },
              { id: 'db', kind: 'db', label: 'Postgres DB', sublabel: '30 conns (khỏe!)', gx: 1.9, gy: 0.6, state: 'ok', loadPct: 32 },
            ],
            edges: [
              { id: 'e1', from: 'app', to: 'pgb', tone: 'good', label: '800 nhẹ' },
              { id: 'e2', from: 'pgb', to: 'db', tone: 'good', label: '30 thật' },
            ],
            flows: [
              { edgeId: 'e1', kind: 'request', count: 3 },
              { edgeId: 'e2', kind: 'response', count: 2 },
            ],
          },
        },
        {
          shortLabel: { vi: 'Tổng Kết', en: 'Recap' },
          badge: { text: { vi: 'Tư duy cốt lõi', en: 'Recap' }, tone: 'recap' },
          title: { vi: 'Công thức vàng quản trị Connection Pool', en: 'Golden Rules of Connection Pooling' },
          paragraphs: [
            {
              vi: '1. **Pool càng nhỏ càng nhanh**: Thường chỉ cần `(CPU_cores × 2) + disk_spindles` (~20–40 kết nối thật trên DB 8–16 core).\n2. **Tuyệt đối không gọi HTTP/AI/Email** bên trong `BEGIN ... COMMIT`.\n3. Luôn đặt **3 timeout**: Acquire Timeout, Statement Timeout, Idle-in-TX Timeout.\n4. Dùng **PgBouncer Transaction Mode** ngay khi có > 3 microservice hoặc autoscaling.',
              en: '1. Keep real DB connections small (`~2–4× CPU cores`).\n2. NEVER make external network calls inside a DB transaction.\n3. Always configure Acquire, Statement, and Idle-in-TX timeouts.\n4. Put PgBouncer in front of Postgres before autoscaling.',
            },
          ],
          metrics: [
            { label: { vi: 'Pool chuẩn', en: 'Real Pool' }, value: '2–4× Cores', level: 'good' },
            { label: { vi: 'Độ bền', en: 'Resilience' }, value: '99.99%', level: 'good' },
          ],
          scene: {
            nodes: [
              { id: 'app', kind: 'cluster', label: 'App Pods', sublabel: 'No HTTP in TX', gx: -2.2, gy: 0.6, state: 'ok' },
              { id: 'pgb', kind: 'gateway', label: 'PgBouncer', sublabel: '3 Timeouts ON', gx: -0.1, gy: 0.6, state: 'ok' },
              { id: 'db', kind: 'db', label: 'Postgres DB', sublabel: 'CPU 30% êm ru', gx: 1.9, gy: 0.6, state: 'ok', loadPct: 30 },
            ],
            edges: [
              { id: 'e1', from: 'app', to: 'pgb', tone: 'good' },
              { id: 'e2', from: 'pgb', to: 'db', tone: 'good' },
            ],
            flows: [{ edgeId: 'e2', kind: 'response', count: 2 }],
          },
        },
      ],
    },

    // =========================================================================
    // LESSON 4: ZERO-DOWNTIME MIGRATIONS
    // =========================================================================
    {
      id: 'db-zero-downtime-migration',
      chapterId: 'database',
      title: { vi: 'Schema Migration Không Downtime (Tránh Sập Web Khi Alter Table)', en: 'Zero-Downtime Migrations (Surviving ALTER TABLE)' },
      subtitle: {
        vi: 'Tại sao 1 câu lệnh ALTER TABLE tưởng vô hại lại khóa đứng toàn bộ bảng Users, và kỹ thuật Expand-and-Contract.',
        en: 'Why an innocent ALTER TABLE locks your entire production site via Lock Queues, and the Expand-and-Contract pattern.',
      },
      duration: '9 min',
      level: 'Senior',
      goals: [
        { vi: 'Hiểu cơ chế Lock Queue Domino của `AccessExclusiveLock` trên Postgres/MySQL', en: 'Understand the `AccessExclusiveLock` Lock Queue domino effect' },
        { vi: 'Dùng `lock_timeout` + `CREATE INDEX CONCURRENTLY` để không chặn đọc/ghi', en: 'Use `lock_timeout` + `CREATE INDEX CONCURRENTLY` safely' },
        { vi: 'Áp dụng quy trình 3 bước Expand-and-Contract để đổi tên hoặc tách cột 0% lỗi', en: 'Apply the 3-step Expand-and-Contract pattern for breaking column changes' },
      ],
      steps: [
        {
          shortLabel: { vi: 'Lệnh Alter Nhỏ', en: 'Innocent DDL' },
          badge: { text: { vi: 'Tình huống', en: 'Problem' }, tone: 'problem' },
          title: { vi: '2 giờ chiều thứ Ba: Dev chạy 1 câu `CREATE INDEX` — 10 giây sau sập toàn công ty!', en: '2 PM Tuesday: Dev runs one `CREATE INDEX` — 10 seconds later, total outage!' },
          analogy: {
            vi: 'Sửa lại giá sách trong siêu thị lúc giờ cao điểm bằng cách **đóng cửa đuổi hết khách ra ngoài** suốt 5 phút cho đến khi thợ đóng xong đinh cuối cùng!',
            en: 'Renovating a grocery aisle at rush hour by **locking the entire store doors** for 5 minutes until the carpenter finishes!',
          },
          paragraphs: [
            {
              vi: 'Nhiều lệnh DDL tưởng nhanh (`CREATE INDEX` không có `CONCURRENTLY`, `ALTER TABLE ... ADD CONSTRAINT`, `ALTER COLUMN TYPE`) đòi **Khóa Độc Quyền (`AccessExclusiveLock` hoặc `ShareLock`)** — chặn toàn bộ `INSERT/UPDATE/DELETE` (thậm chí cả `SELECT`) cho đến khi chạy xong trên 20 triệu dòng!',
              en: 'Standard `CREATE INDEX` blocks all writes for minutes, and `ALTER TABLE` takes an `AccessExclusiveLock` that blocks **every `SELECT`, `INSERT`, and `UPDATE`**!',
            },
          ],
          metrics: [
            { label: { vi: 'Loại khóa', en: 'Lock Level' }, value: 'AccessExclusive', level: 'bad' },
            { label: { vi: 'Thời gian khóa', en: 'Lock Time' }, value: '4 phút!', level: 'bad' },
          ],
          scene: {
            nodes: [
              { id: 'mig', kind: 'worker', label: 'Migration CLI', sublabel: 'ALTER TABLE...', gx: -2, gy: -0.6, state: 'hot' },
              { id: 'app', kind: 'cluster', label: 'Prod Traffic', sublabel: '3,000 req/s', gx: -2, gy: 1.4, state: 'hot', pill: { text: 'BỊ CHẶN SẠCH!', tone: 'bad' } },
              { id: 'db', kind: 'db', label: 'Users Table', sublabel: '🔒 KHÓA CỨNG', gx: 1.6, gy: 0.4, state: 'down', loadPct: 100 },
            ],
            edges: [
              { id: 'e1', from: 'mig', to: 'db', tone: 'bad', label: 'Exclusive Lock' },
              { id: 'e2', from: 'app', to: 'db', tone: 'bad', dashed: true, label: 'chờ 4 phút!' },
            ],
            flows: [{ edgeId: 'e2', kind: 'fail', count: 4 }],
          },
        },
        {
          shortLabel: { vi: 'Bẫy Lock Queue', en: 'Lock Queue' },
          badge: { text: { vi: 'Cạm bẫy ẩn', en: 'Trap' }, tone: 'problem' },
          title: { vi: 'Cạm bẫy tinh vi nhất: Ngay cả lệnh `ALTER` mất 1 ms cũng làm sập web!', en: 'The Sneakiest Trap: Even a 1 ms `ALTER TABLE` can crash your site!' },
          paragraphs: [
            {
              vi: 'Giả sử lệnh `ALTER TABLE ADD COLUMN` chỉ mất 1 ms, **nhưng** lúc đó đang có 1 query báo cáo chạy chậm 45 giây trên bảng đó.\n1. `ALTER TABLE` đứng vào hàng đợi xin `AccessExclusiveLock` và chờ query báo cáo xong.\n2. Hàng nghìn `SELECT/UPDATE` mới đến **phải xếp hàng phía sau `ALTER TABLE`** (chống đói khóa — Lock Queue FIFO) → Toàn bộ web đứng hình 45 giây liền và tràn sạch Connection Pool!',
              en: 'Even if `ALTER TABLE` itself takes 1 ms, if a 45-second analytics query is running, `ALTER` queues behind it — and **every new `SELECT`/`UPDATE` queues behind `ALTER`** in FIFO order, freezing the entire site for 45 seconds!',
            },
          ],
          metrics: [
            { label: { vi: 'Query xếp hàng', en: 'Queued Queries' }, value: '4,200!', level: 'bad' },
            { label: { vi: 'Nguyên nhân', en: 'Root Cause' }, value: 'FIFO Lock Queue', level: 'bad' },
          ],
          scene: {
            nodes: [
              { id: 'rpt', kind: 'app', label: 'Slow Report', sublabel: 'đang chạy 45s', gx: -2.2, gy: -0.9, state: 'warn' },
              { id: 'mig', kind: 'worker', label: 'ALTER (1ms)', sublabel: 'đợi Report xong', gx: -0.2, gy: 0.2, state: 'hot', pill: { text: 'CHẶN CẢ HÀNG ĐỢI!', tone: 'bad' } },
              { id: 'app', kind: 'cluster', label: '4,200 Requests', sublabel: 'xếp hàng sau ALTER', gx: -2.2, gy: 1.4, state: 'hot' },
              { id: 'db', kind: 'db', label: 'Users Table', sublabel: 'Lock Queue tắc', gx: 2, gy: 0.4, state: 'warn' },
            ],
            edges: [
              { id: 'e1', from: 'rpt', to: 'db', tone: 'warn', label: 'đang giữ ShareLock' },
              { id: 'e2', from: 'mig', to: 'db', tone: 'bad', dashed: true, label: 'đứng chặn cửa' },
              { id: 'e3', from: 'app', to: 'mig', tone: 'bad', dashed: true, label: 'chờ 45s → 504!' },
            ],
            flows: [{ edgeId: 'e3', kind: 'fail', count: 3 }],
          },
        },
        {
          shortLabel: { vi: 'Lock Timeout', en: 'Lock Timeout' },
          badge: { text: { vi: 'Phòng thủ', en: 'Fix' }, tone: 'fix' },
          title: { vi: '2 lá chắn bắt buộc: `SET lock_timeout` và `CREATE INDEX CONCURRENTLY`', en: '2 Mandatory Shields: `SET lock_timeout` & `CREATE INDEX CONCURRENTLY`' },
          paragraphs: [
            {
              vi: '• Luôn mở đầu mọi file migration bằng `SET lock_timeout = "2s";` — nếu sau 2 giây không lấy được khóa, **migration tự hủy nhẹ nhàng** để thử lại sau thay vì giết chết 4,200 request người dùng!\n• Luôn tạo index với `CREATE INDEX CONCURRENTLY` (xây ngầm 2 lượt không khóa ghi) và thêm ràng buộc bằng `NOT VALID` rồi mới `VALIDATE CONSTRAINT`!',
              en: '• Always start migrations with `SET lock_timeout = "2s";` so the migration aborts cleanly instead of building a deadly lock queue!\n• Always use `CREATE INDEX CONCURRENTLY` and `ADD CONSTRAINT ... NOT VALID` followed by `VALIDATE CONSTRAINT`.',
            },
          ],
          codeCompare: {
            lang: 'sql',
            bad: `-- ❌ Khóa toàn bộ lệnh GHI 4 phút & tạo Lock Queue sập web!\nCREATE INDEX idx_orders_email ON orders(email);\nALTER TABLE orders ADD CONSTRAINT chk_amt CHECK (amount > 0);`,
            good: `-- ✅ 0% Downtime: Không khóa ghi, tự bỏ nếu đợi khóa quá 2 giây!\nSET lock_timeout = '2s';\nCREATE INDEX CONCURRENTLY idx_orders_email ON orders(email);\n\n-- Thêm ràng buộc 2 bước không giữ AccessExclusiveLock lâu:\nALTER TABLE orders ADD CONSTRAINT chk_amt CHECK (amount > 0) NOT VALID;\nALTER TABLE orders VALIDATE CONSTRAINT chk_amt;`,
          },
          changes: [
            { kind: 'add', text: { vi: 'Đặt `SET lock_timeout = "2s"` chặn hoàn toàn thảm họa Lock Queue', en: 'Set `lock_timeout = "2s"` to prevent lock queues' } },
            { kind: 'mod', text: { vi: 'Đổi sang `CONCURRENTLY` & `NOT VALID` → 0 ms downtime', en: 'Switched to `CONCURRENTLY` & `NOT VALID` → 0 ms downtime' } },
          ],
          metrics: [
            { label: { vi: 'Chặn Traffic', en: 'Blocked Reqs' }, value: '0', level: 'good' },
            { label: { vi: 'An toàn tối đa', en: 'Lock Timeout' }, value: '2s guard', level: 'good' },
          ],
          scene: {
            nodes: [
              { id: 'mig', kind: 'worker', label: 'Safe Migration', sublabel: 'CONCURRENTLY', gx: -2, gy: -0.6, state: 'active' },
              { id: 'app', kind: 'cluster', label: 'Prod Traffic', sublabel: '3,000 req/s mượt', gx: -2, gy: 1.4, state: 'ok' },
              { id: 'db', kind: 'db', label: 'Users Table', sublabel: '0% Downtime!', gx: 1.6, gy: 0.4, state: 'ok', badge: 'SAFE' },
            ],
            edges: [
              { id: 'e1', from: 'mig', to: 'db', tone: 'good', label: 'xây ngầm online' },
              { id: 'e2', from: 'app', to: 'db', tone: 'good', label: 'đọc/ghi bình thường' },
            ],
            flows: [
              { edgeId: 'e1', kind: 'cache', count: 1 },
              { edgeId: 'e2', kind: 'request', count: 3 },
            ],
          },
        },
        {
          shortLabel: { vi: 'Expand-Contract', en: 'Expand-Contract' },
          badge: { text: { vi: 'Kỹ thuật chuẩn', en: 'Technique' }, tone: 'technique' },
          title: { vi: 'Đổi tên / xóa cột mà không chết code cũ: Mẫu Expand & Contract (3 giai đoạn)', en: 'Rename or Drop Columns Without Breaking Old Pods: Expand & Contract' },
          paragraphs: [
            {
              vi: 'Trong Rolling Deploy, **Code v1 (cũ) và Code v2 (mới) luôn chạy song song vài phút**! Nếu bạn chạy `ALTER TABLE RENAME COLUMN name TO full_name` ngay lập tức, toàn bộ Pod v1 đang chạy sẽ ném lỗi `column "name" does not exist`!\n\nQuy trình 3 nhịp chuẩn Senior:\n1. **Expand**: Thêm cột mới `full_name` (nullable), deploy code **Dual-Write** (ghi cả 2 cột `name` và `full_name`).\n2. **Backfill**: Chạy batch ngầm (1,000 dòng/lần) chép dữ liệu cũ sang `full_name`, chuyển code sang đọc từ `full_name`.\n3. **Contract**: Sau khi 100% Pod đã bỏ đọc cột cũ `name`, mới xóa cột `name` ở đợt deploy sau.',
              en: 'During rolling deploys, **v1 and v2 run side-by-side**! Renaming a column immediately crashes v1 pods. Use **Expand → Dual-Write & Backfill → Contract** across 3 safe deployments so old and new code stay compatible at every second!',
            },
          ],
          metrics: [
            { label: { vi: 'Tương thích v1+v2', en: 'Backward Compat' }, value: '100%', level: 'good' },
            { label: { vi: 'Lỗi Rolling Deploy', en: 'Deploy Errors' }, value: '0%', level: 'good' },
          ],
          scene: {
            nodes: [
              { id: 'v1', kind: 'app', label: 'Pod v1 (Cũ)', sublabel: 'đọc/ghi name', gx: -2.2, gy: -0.6, state: 'ok' },
              { id: 'v2', kind: 'app', label: 'Pod v2 (Mới)', sublabel: 'Dual-Write cả 2', gx: -2.2, gy: 1.4, state: 'active', badge: 'DUAL WRITE' },
              { id: 'db', kind: 'db', label: 'Users Table', sublabel: 'name + full_name', gx: 1.6, gy: 0.4, state: 'ok' },
            ],
            edges: [
              { id: 'e1', from: 'v1', to: 'db', tone: 'good' },
              { id: 'e2', from: 'v2', to: 'db', tone: 'good' },
            ],
            flows: [
              { edgeId: 'e1', kind: 'request', count: 1 },
              { edgeId: 'e2', kind: 'request', count: 2 },
            ],
          },
        },
        {
          shortLabel: { vi: 'Tổng Kết', en: 'Recap' },
          badge: { text: { vi: 'Tư duy cốt lõi', en: 'Recap' }, tone: 'recap' },
          title: { vi: 'Nguyên tắc bất biến: Schema phải tương thích ngược ít nhất 1 phiên bản code!', en: 'Golden Rule: Schema Must Stay Backward-Compatible for ≥1 Release!' },
          paragraphs: [
            {
              vi: '• Không bao giờ đổi tên / xóa / đổi kiểu cột trực tiếp trong 1 lần deploy.\n• Luôn đặt `lock_timeout` + `statement_timeout` trong script migration.\n• Backfill dữ liệu lớn theo lô nhỏ (1,000 dòng + nghỉ 50 ms) để không làm đầy WAL/Replication Lag.',
              en: '• Never rename, drop, or alter column types in a single deploy.\n• Always set `lock_timeout` in migrations.\n• Throttle large backfills in small batches (1K rows + sleep) to protect WAL and replicas.',
            },
          ],
          metrics: [
            { label: { vi: 'Downtime', en: 'Downtime' }, value: '0.0 s', level: 'good' },
            { label: { vi: 'Rollback an toàn', en: 'Safe Rollback' }, value: 'Có ✓', level: 'good' },
          ],
          scene: {
            nodes: [
              { id: 'p1', kind: 'worker', label: '1. Expand', sublabel: 'thêm cột mới', gx: -2.2, gy: 0.6, state: 'ok' },
              { id: 'p2', kind: 'gateway', label: '2. Backfill', sublabel: 'dual-write', gx: 0, gy: 0.6, state: 'ok' },
              { id: 'p3', kind: 'db', label: '3. Contract', sublabel: 'dọn cột cũ', gx: 2.2, gy: 0.6, state: 'ok', badge: '0% DOWN' },
            ],
            edges: [
              { id: 'e1', from: 'p1', to: 'p2', tone: 'good' },
              { id: 'e2', from: 'p2', to: 'p3', tone: 'good' },
            ],
            flows: [
              { edgeId: 'e1', kind: 'response', count: 1 },
              { edgeId: 'e2', kind: 'response', count: 1 },
            ],
          },
        },
      ],
    },
  ],
};
