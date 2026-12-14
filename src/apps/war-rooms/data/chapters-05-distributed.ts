import type { Chapter } from '../types';

export const CHAPTER_05_DISTRIBUTED: Chapter = {
  id: 'distributed',
  num: '05',
  color: '#d97706',
  title: { vi: 'Mở Rộng Dữ Liệu, Caching & Phân Tán', en: 'Scaling Data, Caching & Distributed Systems' },
  lessons: [
    {
      id: 'replication-sharding',
      chapterId: 'distributed',
      title: { vi: 'Read Replica, Replication Lag & Sharding Dữ Liệu', en: 'Read Replicas, Replication Lag & Sharding' },
      subtitle: {
        vi: 'Từ 1 DB quá tải đọc → tách Read Replica → xử lý lỗi "vừa lưu xong F5 biến mất" → chia mảnh Sharding & tránh Hot Shard.',
        en: 'Scale reads with Replicas, fix "I saved it and it vanished!" Replication Lag, and partition writes via Sharding.',
      },
      duration: '10 min',
      level: 'Intermediate',
      goals: [
        { vi: 'Tách tải 90% Read sang Read Replicas mà không làm nghẽn Primary', en: 'Offload 90% read traffic to Read Replicas' },
        { vi: 'Nhận diện và khắc phục Replication Lag (Read-Your-Own-Writes)', en: 'Fix Replication Lag bugs with Read-Your-Own-Writes routing' },
        { vi: 'Hiểu Sharding theo Shard Key, cạm bẫy Hot Shard (Celebrity) & Consistent Hashing', en: 'Design Shard Keys, avoid Hot Shards & understand Consistent Hashing' },
      ],
      steps: [
        {
          shortLabel: { vi: '1 DB Quá Tải', en: 'Single DB' },
          badge: { text: { vi: 'Vấn đề', en: 'Problem' }, tone: 'problem' },
          title: { vi: '90% lưu lượng web là ĐỌC — Nhưng tất cả đang đè lên 1 máy DB duy nhất!', en: '90% of traffic is READS — all hammering one single DB machine!' },
          analogy: {
            vi: 'Một cuốn sổ thực đơn duy nhất đặt ở quầy thu ngân: 1 người đang sửa giá món ăn (Write), còn **90 khách hàng** chen nhau xúm lại đòi đọc cùng lúc!',
            en: 'One single menu at the cashier: 1 manager editing prices while **90 customers** crowd around trying to read it at once!',
          },
          paragraphs: [
            {
              vi: 'Với hầu hết ứng dụng web (Mạng xã hội, E-commerce, SaaS), tỷ lệ Đọc:Ghi là **9:1 hoặc 50:1**. Dù bạn đã tối ưu hết Index, 1 máy Primary DB vẫn sẽ chạm trần IOPS/CPU khi lượng người xem tăng 10×.',
              en: 'Most web apps have a **9:1 to 50:1 Read:Write ratio**. Even with perfect indexes, a single Primary DB hits its CPU/IOPS ceiling under heavy read load.',
            },
          ],
          metrics: [
            { label: { vi: 'Tỷ lệ Đọc/Ghi', en: 'Read/Write' }, value: '92% / 8%', level: 'warn' },
            { label: { vi: 'CPU Primary', en: 'Primary CPU' }, value: '96%!', level: 'bad' },
          ],
          scene: {
            nodes: [
              { id: 'app', kind: 'cluster', label: 'App Servers', sublabel: '12,000 read/s', gx: -2, gy: 0.6, state: 'active' },
              { id: 'pri', kind: 'db', label: 'Primary DB', sublabel: 'gánh cả Read+Write', gx: 1.5, gy: 0.6, state: 'hot', loadPct: 96, pill: { text: 'QUÁ TẢI ĐỌC!', tone: 'bad' } },
            ],
            edges: [{ id: 'e1', from: 'app', to: 'pri', tone: 'bad', label: '92% SELECT' }],
            flows: [{ edgeId: 'e1', kind: 'slow', count: 4, speed: 0.35 }],
          },
        },
        {
          shortLabel: { vi: 'Read Replica', en: 'Read Replica' },
          badge: { text: { vi: 'Mở rộng Đọc', en: 'Idea' }, tone: 'idea' },
          title: { vi: 'Thêm Read Replicas: Ghi vào Primary, Đọc chia sang bản sao!', en: 'Add Read Replicas: Writes hit Primary, Reads fan out to Replicas!' },
          paragraphs: [
            {
              vi: 'Primary DB liên tục phát luồng nhật ký thay đổi (**WAL — Write-Ahead Log**) sang 2 máy **Read Replica**. App tách 2 kết nối: mọi lệnh `INSERT/UPDATE/DELETE` đi vào Primary, còn các lệnh `SELECT` nặng chia đều sang 2 Replica → CPU Primary giảm ngay từ 96% xuống **18%**!',
              en: 'Primary streams its **WAL (Write-Ahead Log)** to 2 **Read Replicas**. Routing writes to Primary and reads to Replicas drops Primary CPU from 96% down to **18%**!',
            },
          ],
          changes: [
            { kind: 'add', text: { vi: 'Thêm 2 Read Replicas nhận WAL Stream bất đồng bộ', en: 'Added 2 Read Replicas fed by async WAL streaming' } },
            { kind: 'mod', text: { vi: 'CPU Primary giảm từ 96% xuống 18%', en: 'Primary CPU dropped from 96% to 18%' } },
          ],
          metrics: [
            { label: { vi: 'CPU Primary', en: 'Primary CPU' }, value: '18%', level: 'good' },
            { label: { vi: 'Tải Đọc tối đa', en: 'Read Capacity' }, value: '3× ngay lập tức', level: 'good' },
          ],
          scene: {
            nodes: [
              { id: 'app', kind: 'cluster', label: 'App Servers', sublabel: 'tách Read / Write', gx: -2.3, gy: 0.6, state: 'ok' },
              { id: 'pri', kind: 'db', label: 'Primary DB', sublabel: 'Write (18% CPU)', gx: 0.2, gy: -0.7, state: 'ok', loadPct: 18, badge: 'WRITE' },
              { id: 'rep1', kind: 'db', label: 'Read Replica 1', sublabel: 'Read (35%)', gx: 2.2, gy: 0.3, state: 'ok', loadPct: 35 },
              { id: 'rep2', kind: 'db', label: 'Read Replica 2', sublabel: 'Read (35%)', gx: 2.2, gy: 1.7, state: 'ok', loadPct: 35 },
            ],
            edges: [
              { id: 'e1', from: 'app', to: 'pri', tone: 'good', label: '8% Write' },
              { id: 'e2', from: 'app', to: 'rep1', tone: 'good', label: 'Read' },
              { id: 'e3', from: 'app', to: 'rep2', tone: 'good', label: 'Read' },
              { id: 'w1', from: 'pri', to: 'rep1', tone: 'neutral', dashed: true, label: 'WAL' },
              { id: 'w2', from: 'pri', to: 'rep2', tone: 'neutral', dashed: true },
            ],
            flows: [
              { edgeId: 'e1', kind: 'request', count: 1 },
              { edgeId: 'e2', kind: 'cache', count: 2 },
              { edgeId: 'e3', kind: 'cache', count: 2 },
            ],
          },
        },
        {
          shortLabel: { vi: 'Replication Lag!', en: 'Rep Lag!' },
          badge: { text: { vi: 'Cạm bẫy', en: 'Problem' }, tone: 'problem' },
          title: { vi: 'Bug ma ám kinh điển: "Tôi vừa bấm Lưu hồ sơ, F5 lại thấy dữ liệu cũ!"', en: 'Classic Ghost Bug: "I just clicked Save, refreshed, and my edit vanished!"' },
          paragraphs: [
            {
              vi: 'Vì sao? Do **Async Replication Lag**! Khi mạng bận hoặc có job backfill, luồng WAL từ Primary sang Replica bị trễ **400 ms – 3 giây**.\n1. Lúc `t=0ms`: User bấm Lưu → ghi thành công vào **Primary**.\n2. Lúc `t=40ms`: Trình duyệt tự chuyển sang trang Profile → đọc từ **Replica** (lúc này WAL chưa kịp chảy tới!) → User thấy tên cũ, tưởng web bị lỗi và bấm Lưu thêm 5 lần!',
              en: 'Because of **Async Replication Lag** (400 ms – 3s): at `t=0ms` the edit commits on **Primary**; at `t=40ms` the redirect reads from **Replica** before WAL arrives — showing stale data!',
            },
          ],
          metrics: [
            { label: { vi: 'Độ trễ WAL', en: 'Replication Lag' }, value: '1,200 ms!', level: 'bad' },
            { label: { vi: 'Trải nghiệm User', en: 'UX Bug' }, value: 'Lưu rồi mất!', level: 'bad' },
          ],
          scene: {
            nodes: [
              { id: 'app', kind: 'cluster', label: 'User vừa Lưu', sublabel: 't=40ms F5 trang', gx: -2.2, gy: 0.6, state: 'hot', pill: { text: 'THẤY DỮ LIỆU CŨ!', tone: 'bad' } },
              { id: 'pri', kind: 'db', label: 'Primary DB', sublabel: 'đã có tên MỚI', gx: 0.8, gy: -0.7, state: 'ok', badge: 'NEW' },
              { id: 'rep1', kind: 'db', label: 'Read Replica', sublabel: 'trễ 1.2s (CŨ!)', gx: 0.8, gy: 1.5, state: 'warn', badge: 'STALE' },
            ],
            edges: [
              { id: 'e1', from: 'app', to: 'pri', tone: 'good', label: '1. Save (0ms)' },
              { id: 'w1', from: 'pri', to: 'rep1', tone: 'bad', dashed: true, label: 'WAL chậm 1.2s' },
              { id: 'e2', from: 'app', to: 'rep1', tone: 'bad', label: '2. Read (40ms)' },
            ],
            flows: [
              { edgeId: 'w1', kind: 'slow', count: 2, speed: 0.15 },
              { edgeId: 'e2', kind: 'fail', count: 2 },
            ],
          },
        },
        {
          shortLabel: { vi: 'Read-Your-Writes', en: 'RYOW Fix' },
          badge: { text: { vi: 'Giải pháp', en: 'Fix' }, tone: 'fix' },
          title: { vi: 'Khắc phục Replication Lag: Chính sách Read-Your-Own-Writes (RYOW)!', en: 'Fixing Lag: Read-Your-Own-Writes (RYOW) Routing!' },
          paragraphs: [
            {
              vi: 'Có 3 cách đơn giản hiệu quả:\n1. **Ghim Primary ngắn hạn (Sticky Primary Window)**: Sau khi `user_42` vừa ghi dữ liệu, đặt cờ Redis `just_wrote:42` sống **5 giây** — trong 5 giây đó mọi lệnh đọc của chính `user_42` đi thẳng Primary (còn người khác vẫn đọc Replica).\n2. **Trả về dữ liệu ngay trong response của `POST/PATCH`** thay vì gọi thêm `GET`.\n3. **LSN Token**: Gắn vị trí WAL (`pg_current_wal_lsn()`) vào cookie; Replica chỉ phục vụ nếu đã bắt kịp LSN đó.',
              en: '1. **Sticky Primary Window**: After `user_42` writes, route only `user_42`’s reads to Primary for 5 seconds (other users keep hitting Replicas).\n2. Return updated data directly in the `POST/PATCH` response.\n3. Check WAL **LSN** watermark before reading a Replica.',
            },
          ],
          codeCompare: {
            lang: 'ts',
            bad: `// ❌ Luôn đẩy mọi GET sang Replica -> User vừa sửa xong thấy dữ liệu cũ!\nconst profile = await replicaDb.query('SELECT * FROM users WHERE id = $1', [uid]);`,
            good: `// ✅ Read-Your-Own-Writes: Vừa ghi trong 5s gần nhất -> đọc Primary!\nconst recentlyWrote = await redis.get(\`ryow:\${uid}\`);\nconst reader = recentlyWrote ? primaryDb : replicaDb;\nconst profile = await reader.query('SELECT * FROM users WHERE id = $1', [uid]);`,
          },
          metrics: [
            { label: { vi: 'User tự đọc lại', en: 'Self-Read' }, value: '100% Mới nhất', level: 'good' },
            { label: { vi: 'Tải lên Replica', en: 'Replica Offload' }, value: '89% giữ nguyên', level: 'good' },
          ],
          scene: {
            nodes: [
              { id: 'app', kind: 'cluster', label: 'Smart Router', sublabel: 'check ryow:uid', gx: -2.2, gy: 0.6, state: 'active' },
              { id: 'pri', kind: 'db', label: 'Primary DB', sublabel: 'User vừa sửa (5s)', gx: 1.4, gy: -0.6, state: 'ok', badge: 'FRESH' },
              { id: 'rep1', kind: 'db', label: 'Read Replicas', sublabel: '99% khách khác', gx: 1.4, gy: 1.4, state: 'ok', badge: 'SCALE' },
            ],
            edges: [
              { id: 'e1', from: 'app', to: 'pri', tone: 'good', label: 'RYOW (5s)' },
              { id: 'e2', from: 'app', to: 'rep1', tone: 'good', label: 'khách khác' },
            ],
            flows: [
              { edgeId: 'e1', kind: 'request', count: 1 },
              { edgeId: 'e2', kind: 'cache', count: 3 },
            ],
          },
        },
        {
          shortLabel: { vi: 'Sharding & Hot Key', en: 'Sharding' },
          badge: { text: { vi: 'Mở rộng Ghi', en: 'Technique' }, tone: 'technique' },
          title: { vi: 'Khi Lệnh GHI & Ổ Cứng vượt 1 máy: Sharding & Cạm bẫy Hot Shard!', en: 'When WRITES & Storage Exceed 1 Machine: Sharding & The Hot Shard Trap!' },
          analogy: {
            vi: 'Read Replica chỉ giúp mở rộng **ĐỌC**, không tăng được **GHI** (vì mọi lệnh Ghi vẫn phải đổ vào 1 Primary). Khi ổ đĩa chạm 10 TB hoặc 50,000 Write/s, bạn phải xẻ dữ liệu ra nhiều tủ riêng (**Shards**): Khách hàng A–H vào Tủ 1, I–P vào Tủ 2, Q–Z vào Tủ 3!',
            en: 'Replicas only scale reads, not writes. At 10 TB or 50K writes/s, you split rows across independent **Shards** by a Shard Key (e.g., `tenant_id` or `user_id`)!',
          },
          paragraphs: [
            {
              vi: '**Cạm bẫy chọn sai Shard Key (Hot Shard / Celebrity Problem)**: Nếu bạn chia shard theo `created_date` (ngày), toàn bộ đơn hàng hôm nay đổ dồn vào **đúng 1 Shard mới nhất** (99% tải), còn 7 Shard cũ ngồi chơi! Hoặc nếu chia theo `shop_id`, ngày Flash Sale của 1 shop siêu lớn làm nổ riêng Shard 2.',
              en: '**Hot Shard Trap**: Sharding by `created_date` sends 100% of today’s writes to one single shard! Even sharding by `shop_id` breaks if one celebrity mega-shop generates 40% of traffic.',
            },
            {
              vi: 'Giải pháp: Dùng **Consistent Hashing** (vòng băm đồng nhất — thêm/bớt shard chỉ di chuyển `1/N` dữ liệu thay vì băm lại toàn bộ `id % N`), và tách riêng "ông lớn" (Tenant Isolation / Salted Key `shop_99#0..7`).',
              en: 'Use **Consistent Hashing** (adding a shard only moves `1/N` keys instead of remapping everything via `id % N`), and isolate mega-tenants or salt hot keys.',
            },
          ],
          metrics: [
            { label: { vi: 'Mở rộng Ghi', en: 'Write Scale' }, value: 'N× Shards', level: 'good' },
            { label: { vi: 'Cảnh báo', en: 'Warning' }, value: 'Tránh Cross-Shard JOIN', level: 'warn' },
          ],
          scene: {
            nodes: [
              { id: 'rt', kind: 'gateway', label: 'Shard Router', sublabel: 'Consistent Hash', gx: -2.2, gy: 0.6, state: 'active' },
              { id: 's1', kind: 'db', label: 'Shard 1', sublabel: 'Tenant 0–33%', gx: 1.4, gy: -0.9, state: 'ok', loadPct: 34 },
              { id: 's2', kind: 'db', label: 'Shard 2 (Hot!)', sublabel: 'Mega-Shop 92%', gx: 1.4, gy: 0.5, state: 'hot', loadPct: 92, pill: { text: 'HOT SHARD!', tone: 'bad' } },
              { id: 's3', kind: 'db', label: 'Shard 3', sublabel: 'Tenant 67–100%', gx: 1.4, gy: 1.9, state: 'ok', loadPct: 30 },
            ],
            edges: [
              { id: 'e1', from: 'rt', to: 's1', tone: 'good' },
              { id: 'e2', from: 'rt', to: 's2', tone: 'bad', label: 'lệch tải!' },
              { id: 'e3', from: 'rt', to: 's3', tone: 'good' },
            ],
            flows: [
              { edgeId: 'e1', kind: 'request', count: 1 },
              { edgeId: 'e2', kind: 'slow', count: 4 },
              { edgeId: 'e3', kind: 'request', count: 1 },
            ],
          },
        },
        {
          shortLabel: { vi: 'Tổng Kết', en: 'Recap' },
          badge: { text: { vi: 'Tư duy cốt lõi', en: 'Recap' }, tone: 'recap' },
          title: { vi: 'Thang cấp mở rộng Database: Đừng Shard quá sớm!', en: 'The DB Scaling Ladder: Don’t Shard Prematurely!' },
          paragraphs: [
            {
              vi: 'Sharding làm mất `JOIN` xuyên shard, mất transaction ACID đơn giản và tăng độ phức tạp vận hành lên 5×. Hãy đi đúng nấc thang:\n**1. Tối ưu Index & Query** → **2. Thêm Redis Cache** → **3. Scale dọc (Vertical Scale RAM/NVMe)** → **4. Read Replicas + RYOW** → **5. Table Partitioning (theo tháng)** → **6. Sharding** (chỉ khi thực sự vượt giới hạn 1 máy Primary!).',
              en: 'Sharding kills simple cross-shard `JOIN`s and ACID transactions. Climb in order:\n**1. Indexes** → **2. Redis Cache** → **3. Vertical Scale** → **4. Read Replicas + RYOW** → **5. Partitioning** → **6. Sharding** (last resort!).',
            },
          ],
          metrics: [
            { label: { vi: 'Thứ tự ưu tiên', en: 'Priority' }, value: 'Index → Cache → Rep → Shard', level: 'good' },
          ],
          scene: {
            nodes: [
              { id: 'c', kind: 'cache', label: '1. Cache + Index', sublabel: '90% vấn đề xong', gx: -2.2, gy: 0.6, state: 'ok' },
              { id: 'r', kind: 'db', label: '2. Read Replicas', sublabel: 'RYOW routing', gx: 0, gy: 0.6, state: 'ok' },
              { id: 's', kind: 'cluster', label: '3. Shards', sublabel: 'chỉ khi > 5TB/50kW', gx: 2.2, gy: 0.6, state: 'ok' },
            ],
            edges: [
              { id: 'e1', from: 'c', to: 'r', tone: 'good' },
              { id: 'e2', from: 'r', to: 's', tone: 'good' },
            ],
            flows: [{ edgeId: 'e1', kind: 'cache', count: 2 }],
          },
        },
      ],
    },

    // =========================================================================
    // LESSON 2: CACHE STAMPEDE & PENETRATION
    // =========================================================================
    {
      id: 'cache-stampede',
      chapterId: 'distributed',
      title: { vi: 'Cache Stampede, Penetration & Chiến Lược Invalidation', en: 'Cache Stampede, Penetration & Invalidation' },
      subtitle: {
        vi: 'Khoảnh khắc 1 key hot hết hạn khiến 10,000 request cùng xuyên thủng xuống DB, và cách chặn đứng bằng Singleflight + Jitter.',
        en: 'The exact second a hot TTL expires and 10,000 requests slam your DB — solved with Singleflight & TTL Jitter.',
      },
      duration: '9 min',
      level: 'Intermediate',
      goals: [
        { vi: 'Phân biệt Cache Stampede (hết hạn đồng loạt) vs Cache Penetration (tấn công ID rác)', en: 'Distinguish Cache Stampede vs Cache Penetration' },
        { vi: 'Áp dụng Singleflight (Request Coalescing) để gom 10,000 miss thành 1 query DB', en: 'Apply Singleflight to coalesce 10,000 misses into 1 DB query' },
        { vi: 'Phòng tránh Cache Avalanche bằng TTL Jitter và Null Caching / Bloom Filter', en: 'Prevent Cache Avalanche with TTL Jitter & Null Caching / Bloom Filters' },
      ],
      steps: [
        {
          shortLabel: { vi: 'Cache-Aside', en: 'Cache-Aside' },
          badge: { text: { vi: 'Cơ bản', en: 'Idea' }, tone: 'idea' },
          title: { vi: 'Mẫu Cache-Aside: Hấp thụ 99% lưu lượng ở tốc độ RAM 1 ms', en: 'Cache-Aside Pattern: Absorbing 99% of Reads at 1 ms RAM Speed' },
          analogy: {
            vi: 'Thay vì mỗi lần khách hỏi "giá iPhone bao nhiêu?" nhân viên lại chạy vào kho tra sổ (80 ms), anh ta **dán tờ giấy nhớ trên bàn (Redis)** để trả lời ngay trong 1 ms và hẹn 5 phút nữa cập nhật lại (TTL = 300s).',
            en: 'Instead of walking to the warehouse ledger (80 ms) every time someone asks the iPhone price, tape a sticky note on the desk (Redis) for 1 ms answers with a 300s expiry (TTL)!',
          },
          paragraphs: [
            {
              vi: 'Bình thường hệ thống chạy cực kỳ êm: 99% request trúng Cache (`Cache Hit` 1 ms), chỉ 1% rơi xuống Postgres. Mọi thứ trông hoàn hảo — **cho đến đúng giây thứ 300 khi tờ giấy nhớ hết hạn!**',
              en: 'Under normal traffic, 99% of requests hit Redis in 1 ms and Postgres rests at 10% CPU — **until second 300 when the TTL expires!**',
            },
          ],
          metrics: [
            { label: { vi: 'Cache Hit Rate', en: 'Hit Rate' }, value: '99.2%', level: 'good' },
            { label: { vi: 'Độ trễ p99', en: 'p99 Latency' }, value: '2 ms', level: 'good' },
          ],
          scene: {
            nodes: [
              { id: 'app', kind: 'cluster', label: 'App Servers', sublabel: '10,000 req/s', gx: -2.2, gy: 0.6, state: 'ok' },
              { id: 'rd', kind: 'cache', label: 'Redis Cache', sublabel: 'TTL: 42s left', gx: 0, gy: 0.6, state: 'ok', badge: '99% HIT' },
              { id: 'db', kind: 'db', label: 'Postgres DB', sublabel: 'CPU 10%', gx: 2.2, gy: 0.6, state: 'ok', loadPct: 10 },
            ],
            edges: [
              { id: 'e1', from: 'app', to: 'rd', tone: 'good', label: '1 ms' },
              { id: 'e2', from: 'rd', to: 'db', tone: 'dim', dashed: true, label: 'ít chạm' },
            ],
            flows: [{ edgeId: 'e1', kind: 'cache', count: 3, speed: 1.3 }],
          },
        },
        {
          shortLabel: { vi: 'Stampede!', en: 'Stampede!' },
          badge: { text: { vi: 'Thảm họa', en: 'Problem' }, tone: 'problem' },
          title: { vi: 'Giây 300.000: Key trang chủ hết hạn → 10,000 request cùng đập sập DB!', en: 'Second 300.000: Hot Key Expires → 10,000 Concurrent Misses Slam DB!' },
          paragraphs: [
            {
              vi: 'Đúng tích tắc key `homepage:featured` hết hạn, trước khi request đầu tiên kịp query xong DB (80 ms) để ghi lại vào Redis, đã có **800 request khác** cùng thấy `Cache MISS` và **đồng loạt chạy đúng 1 câu SQL nặng y hệt nhau xuống Postgres**! DB đứng tim 100% CPU → không ai kịp nạp lại Cache → hiệu ứng **Thundering Herd (Đàn trâu dẫm đạp)** kéo sập toàn site!',
              en: 'In the 80 ms gap before request #1 finishes refilling Redis, **800 concurrent requests** all see `Cache MISS` and fire the exact same heavy SQL query at Postgres — triggering a **Thundering Herd** meltdown!',
            },
          ],
          metrics: [
            { label: { vi: 'DB Queries giống nhau', en: 'Duplicate SQL' }, value: '800× cùng lúc!', level: 'bad' },
            { label: { vi: 'CPU Database', en: 'DB CPU' }, value: '100% SẬP!', level: 'bad' },
          ],
          scene: {
            nodes: [
              { id: 'app', kind: 'cluster', label: 'App Servers', sublabel: '800 MISS cùng lúc!', gx: -2.2, gy: 0.6, state: 'hot' },
              { id: 'rd', kind: 'cache', label: 'Redis Cache', sublabel: 'KEY EXPIRED!', gx: 0, gy: 0.6, state: 'warn', badge: '0% HIT' },
              { id: 'db', kind: 'db', label: 'Postgres DB', sublabel: '800× SQL trùng!', gx: 2.2, gy: 0.6, state: 'down', loadPct: 100, pill: { text: 'CACHE STAMPEDE!', tone: 'bad' } },
            ],
            edges: [
              { id: 'e1', from: 'app', to: 'rd', tone: 'bad', label: 'MISS ×800' },
              { id: 'e2', from: 'app', to: 'db', tone: 'bad', label: 'đạp sập DB!' },
            ],
            flows: [
              { edgeId: 'e1', kind: 'fail', count: 3 },
              { edgeId: 'e2', kind: 'fail', count: 5, speed: 1.0 },
            ],
          },
        },
        {
          shortLabel: { vi: 'Penetration!', en: 'Penetration!' },
          badge: { text: { vi: 'Cạm bẫy 2', en: 'Trap 2' }, tone: 'problem' },
          title: { vi: 'Cache Penetration: Hacker bắn 5,000 req/s tìm `product_id = -9999` không tồn tại!', en: 'Cache Penetration: Attacker floods `product_id = -9999` that never exists!' },
          paragraphs: [
            {
              vi: 'Nếu code bạn chỉ ghi Cache khi DB trả về dữ liệu (`if (product) redis.set(...)`), thì khi hacker hoặc bot bắn 5,000 ID ngẫu nhiên **không tồn tại**, Redis luôn trả `MISS`, còn DB luôn trả `NULL` và không bao giờ được cache → **100% lưu lượng tấn công xuyên thẳng xuống DB**!',
              en: 'If you only cache non-null rows, an attacker requesting random non-existent IDs bypasses Redis 100% of the time — hammering Postgres directly!',
            },
          ],
          metrics: [
            { label: { vi: 'Tỷ lệ xuyên Cache', en: 'Bypass Rate' }, value: '100%!', level: 'bad' },
            { label: { vi: 'Giải pháp', en: 'Defense' }, value: 'Null Cache + Bloom', level: 'good' },
          ],
          scene: {
            nodes: [
              { id: 'app', kind: 'client', label: 'Bot Attack', sublabel: 'id=-1, -2, -9999', gx: -2.2, gy: 0.6, state: 'hot' },
              { id: 'rd', kind: 'cache', label: 'Redis Cache', sublabel: 'không lưu NULL!', gx: 0, gy: 0.6, state: 'warn', badge: 'BYPASSED' },
              { id: 'db', kind: 'db', label: 'Postgres DB', sublabel: 'nhận 5,000 req/s!', gx: 2.2, gy: 0.6, state: 'hot', loadPct: 95 },
            ],
            edges: [
              { id: 'e1', from: 'app', to: 'rd', tone: 'bad', label: 'MISS mãi mãi' },
              { id: 'e2', from: 'rd', to: 'db', tone: 'bad', label: 'xuyên thẳng!' },
            ],
            flows: [{ edgeId: 'e2', kind: 'fail', count: 4 }],
          },
        },
        {
          shortLabel: { vi: 'Singleflight', en: 'Singleflight' },
          badge: { text: { vi: 'Giải pháp', en: 'Fix' }, tone: 'fix' },
          title: { vi: '3 lớp giáp: Singleflight + TTL Jitter + Null Caching!', en: '3-Layer Armor: Singleflight + TTL Jitter + Null Caching!' },
          analogy: {
            vi: '**Singleflight** giống 800 người cùng hỏi một câu: thay vì 800 người chạy vào kho, **chỉ cử đúng 1 đại diện đi hỏi DB**, 799 người còn lại đứng chờ 80 ms nhận chung đúng kết quả đó!',
            en: '**Singleflight** elects **1 single leader** to fetch from DB while the other 799 duplicate callers share that exact same in-flight promise!',
          },
          paragraphs: [
            {
              vi: '1. **Singleflight (Request Coalescing)**: Gom hàng trăm miss trùng key thành đúng **1 query DB**.\n2. **TTL Jitter**: Thay vì gán cứng `TTL = 300s` (khiến 10,000 key hết hạn cùng một giây — *Cache Avalanche*), hãy cộng ngẫu nhiên `300 + random(0..60)s`.\n3. **Null Caching (30s)** / **Bloom Filter**: Cache cả giá trị `"__NOT_FOUND__"` trong 30 giây để chặn sạch tấn công ID rác!',
              en: '1. **Singleflight**: Coalesce duplicate misses into 1 DB query.\n2. **TTL Jitter**: Add `random(0..60s)` to prevent synchronized Cache Avalanche.\n3. **Null Caching (30s)** or **Bloom Filter**: Stop non-existent ID attacks cold!',
            },
          ],
          codeCompare: {
            lang: 'ts',
            bad: `// ❌ 800 request cùng miss -> 800 câu SQL y hệt + không cache NULL!\nlet data = await redis.get(key);\nif (!data) {\n  data = await db.findProduct(id);\n  if (data) await redis.set(key, JSON.stringify(data), 'EX', 300);\n}`,
            good: `// ✅ Singleflight + TTL Jitter + Null Caching (chỉ 1 DB query duy nhất!)\nconst inflight = new Map<string, Promise<any>>();\nasync function getProduct(id: string) {\n  const cached = await redis.get(\`prod:\${id}\`);\n  if (cached) return cached === '__NULL__' ? null : JSON.parse(cached);\n  if (!inflight.has(id)) {\n    inflight.set(id, fetchAndCache(id).finally(() => inflight.delete(id)));\n  }\n  return inflight.get(id)!; // 799 req còn lại dùng chung Promise!\n}`,
          },
          changes: [
            { kind: 'add', text: { vi: 'Bật Singleflight map gom 800 miss → 1 query DB duy nhất', en: 'Added Singleflight coalescing (800 misses → 1 DB query)' } },
            { kind: 'add', text: { vi: 'Thêm TTL Jitter (+0..60s) & Null Caching (30s)', en: 'Added TTL Jitter & 30s Null Caching' } },
          ],
          metrics: [
            { label: { vi: 'Query DB khi Miss', en: 'DB Queries' }, value: '1 (thay vì 800!)', level: 'good' },
            { label: { vi: 'CPU Database', en: 'DB CPU' }, value: '11%', level: 'good' },
          ],
          scene: {
            nodes: [
              { id: 'app', kind: 'cluster', label: 'Singleflight', sublabel: 'gom 800 → 1!', gx: -2.2, gy: 0.6, state: 'active', badge: 'COALESCE' },
              { id: 'rd', kind: 'cache', label: 'Redis + Jitter', sublabel: 'Null Cache ON', gx: 0, gy: 0.6, state: 'ok' },
              { id: 'db', kind: 'db', label: 'Postgres DB', sublabel: 'chỉ 1 query (11%)', gx: 2.2, gy: 0.6, state: 'ok', loadPct: 11 },
            ],
            edges: [
              { id: 'e1', from: 'app', to: 'rd', tone: 'good', label: 'TTL + Jitter' },
              { id: 'e2', from: 'rd', to: 'db', tone: 'good', label: '1 query duy nhất' },
            ],
            flows: [
              { edgeId: 'e1', kind: 'cache', count: 3 },
              { edgeId: 'e2', kind: 'request', count: 1 },
            ],
          },
        },
        {
          shortLabel: { vi: 'Tổng Kết', en: 'Recap' },
          badge: { text: { vi: 'Tư duy cốt lõi', en: 'Recap' }, tone: 'recap' },
          title: { vi: 'Bài toán khó thứ 2 Khoa học Máy tính: Cache Invalidation!', en: 'The 2nd Hardest Problem in CS: Cache Invalidation!' },
          paragraphs: [
            {
              vi: 'Khi cập nhật dữ liệu trong DB, hãy **Update DB trước → rồi `DEL` (xóa) key trong Redis sau** (thay vì Update Redis trước, dễ bị race condition ghi đè dữ liệu cũ!). Luôn đặt TTL hữu hạn làm lưới an toàn cuối cùng phòng khi lệnh `DEL` bị rớt mạng.',
              en: 'On writes, **Update DB first → then `DEL` the Redis key** (never update cache before DB commit). Always keep a finite TTL as an ultimate safety net.',
            },
          ],
          metrics: [
            { label: { vi: 'Mẫu chuẩn', en: 'Write Order' }, value: 'Update DB → DEL Key', level: 'good' },
            { label: { vi: 'Chống sập', en: 'Protection' }, value: 'Singleflight + Jitter', level: 'good' },
          ],
          scene: {
            nodes: [
              { id: 'app', kind: 'app', label: 'Write Flow', sublabel: '1. DB  2. DEL', gx: -2, gy: 0.6, state: 'ok' },
              { id: 'db', kind: 'db', label: 'Postgres DB', sublabel: 'Source of Truth', gx: 0.2, gy: 0.6, state: 'ok' },
              { id: 'rd', kind: 'cache', label: 'Redis Cache', sublabel: 'DEL + TTL Jitter', gx: 2.2, gy: 0.6, state: 'ok' },
            ],
            edges: [
              { id: 'e1', from: 'app', to: 'db', tone: 'good', label: '1. Commit' },
              { id: 'e2', from: 'db', to: 'rd', tone: 'good', label: '2. DEL key' },
            ],
            flows: [{ edgeId: 'e1', kind: 'response', count: 2 }],
          },
        },
      ],
    },

    // =========================================================================
    // LESSON 3: RACE CONDITIONS, DOUBLE SPEND & IDEMPOTENCY
    // =========================================================================
    {
      id: 'race-double-spend',
      chapterId: 'distributed',
      title: { vi: 'Race Condition, Bán Lố Hàng & Idempotency Chống Trừ Tiền 2 Lần', en: 'Race Conditions, Overselling & Idempotency Keys' },
      subtitle: {
        vi: 'Vì sao ví có 100k mà rút được 200k? Tại sao Mutex trong RAM vô dụng khi chạy nhiều server, và cách khóa chuẩn bằng Atomic DB + Fencing Token.',
        en: 'How a \$100 wallet gets withdrawn twice, why in-memory locks fail across servers, and bullet-proof Atomic DB + Idempotency fixes.',
      },
      duration: '10 min',
      level: 'Intermediate',
      goals: [
        { vi: 'Hiểu lỗ hổng TOCTOU (Check-Then-Act) gây âm kho / rút tiền 2 lần', en: 'Spot TOCTOU (Check-Then-Act) bugs that cause double-spend & overselling' },
        { vi: 'Biết tại sao Redis Distributed Lock có thể gãy khi GC Pause (cần Fencing Token)', en: 'Understand why Redis locks can break under GC pauses (Fencing Tokens)' },
        { vi: 'Cài đặt Atomic Conditional Update + `Idempotency-Key` chống bấm đúp & retry mạng', en: 'Implement Atomic Conditional Updates + `Idempotency-Key` for safe retries' },
      ],
      steps: [
        {
          shortLabel: { vi: 'Đọc-Rồi-Ghi', en: 'Check-Then-Act' },
          badge: { text: { vi: 'Cơ bản', en: 'Problem' }, tone: 'problem' },
          title: { vi: 'Ví còn 100k — Hacker gửi 2 request rút 100k cùng 1 mili-giây!', en: 'Wallet has \$100 — Attacker fires 2 concurrent \$100 withdrawals!' },
          analogy: {
            vi: 'Hai nhân viên ngân hàng đứng ở 2 quầy riêng cùng kiểm tra sổ thấy bạn còn 100k, cả hai cùng gật đầu "Đủ tiền!" và **cùng đếm đưa cho bạn 100k** → bạn cầm về 200k!',
            en: 'Two bank tellers both check your \$100 balance at the exact same moment, both nod "Sufficient funds!" and hand you \$100 each → you walk out with \$200!',
          },
          paragraphs: [
            {
              vi: 'Đây là lỗi **TOCTOU (Time-of-Check to Time-of-Use)**: Request 1 và Request 2 cùng chạy `SELECT balance` (đều thấy `100`), cả hai cùng vượt qua câu lệnh `if (balance >= 100)` trong code Node.js/Java, rồi cả hai cùng trừ tiền và chuyển khoản ra ngoài → **Công ty mất trắng tiền (Double Spend) hoặc bán lố 50 chiếc iPhone Flash Sale!**',
              en: 'In a **TOCTOU race**, Req 1 and Req 2 both `SELECT balance = 100`, both pass `if (balance >= 100)` in app code, and both execute the payout — causing **Double Spend** or Flash Sale overselling!',
            },
          ],
          metrics: [
            { label: { vi: 'Số dư ban đầu', en: 'Initial Balance' }, value: '100k', level: 'neutral' },
            { label: { vi: 'Đã chi ra', en: 'Paid Out' }, value: '200k! (-100k lỗ)', level: 'bad' },
          ],
          scene: {
            nodes: [
              { id: 'c', kind: 'client', label: '2 Reqs song song', sublabel: 't=0ms & t=1ms', gx: -2.2, gy: 0.6, state: 'hot' },
              { id: 'a1', kind: 'app', label: 'App Pod 1', sublabel: 'thấy 100k → OK!', gx: -0.1, gy: -0.5, state: 'warn' },
              { id: 'a2', kind: 'app', label: 'App Pod 2', sublabel: 'thấy 100k → OK!', gx: -0.1, gy: 1.5, state: 'warn' },
              { id: 'db', kind: 'db', label: 'Wallet DB', sublabel: 'chi 200k!', gx: 2.1, gy: 0.5, state: 'hot', pill: { text: 'DOUBLE SPEND!', tone: 'bad' } },
            ],
            edges: [
              { id: 'e1', from: 'c', to: 'a1', tone: 'bad' },
              { id: 'e2', from: 'c', to: 'a2', tone: 'bad' },
              { id: 'e3', from: 'a1', to: 'db', tone: 'bad', label: 'trừ 100k' },
              { id: 'e4', from: 'a2', to: 'db', tone: 'bad', label: 'trừ 100k nữa!' },
            ],
            flows: [
              { edgeId: 'e3', kind: 'fail', count: 2 },
              { edgeId: 'e4', kind: 'fail', count: 2 },
            ],
          },
        },
        {
          shortLabel: { vi: 'Bẫy RAM Mutex', en: 'RAM Mutex Trap' },
          badge: { text: { vi: 'Cạm bẫy 1', en: 'Trap 1' }, tone: 'problem' },
          title: { vi: 'Fix ngây thơ: Dùng `Mutex` / `synchronized` trong code — Chết ngay khi chạy 2 Pod!', en: 'Naive Fix: In-memory `Mutex` — Instantly Breaks Across 2 Pods!' },
          paragraphs: [
            {
              vi: 'Khóa `Mutex` trong RAM chỉ có tác dụng trong **1 tiến trình duy nhất**. Khi Load Balancer đẩy Request 1 vào **Pod 1** và Request 2 vào **Pod 2**, mỗi Pod giữ một cái khóa riêng trong bộ nhớ riêng → cả 2 vẫn vượt qua dễ dàng!',
              en: 'An in-process mutex only coordinates threads inside **one server**. When the Load Balancer routes Req 1 to Pod 1 and Req 2 to Pod 2, each holds its own isolated lock and both still double-spend!',
            },
          ],
          metrics: [
            { label: { vi: 'Chạy 1 server', en: '1 Server' }, value: 'Tưởng chạy đúng', level: 'warn' },
            { label: { vi: 'Chạy ≥2 Pods', en: '≥2 Pods' }, value: 'VẪN LỖI!', level: 'bad' },
          ],
          scene: {
            nodes: [
              { id: 'a1', kind: 'app', label: 'Pod 1 (Mutex A)', sublabel: 'không biết Pod 2', gx: -1.6, gy: -0.5, state: 'warn' },
              { id: 'a2', kind: 'app', label: 'Pod 2 (Mutex B)', sublabel: 'không biết Pod 1', gx: -1.6, gy: 1.5, state: 'warn' },
              { id: 'db', kind: 'db', label: 'Wallet DB', sublabel: 'vẫn bị trừ 2 lần!', gx: 1.8, gy: 0.5, state: 'hot' },
            ],
            edges: [
              { id: 'e1', from: 'a1', to: 'db', tone: 'bad' },
              { id: 'e2', from: 'a2', to: 'db', tone: 'bad' },
            ],
            flows: [
              { edgeId: 'e1', kind: 'fail', count: 2 },
              { edgeId: 'e2', kind: 'fail', count: 2 },
            ],
          },
        },
        {
          shortLabel: { vi: 'Bẫy Redis Lock', en: 'GC Pause Trap' },
          badge: { text: { vi: 'Cạm bẫy 2', en: 'Trap 2' }, tone: 'problem' },
          title: { vi: 'Khóa phân tán Redis (`SET NX PX`): Chết ngầm khi Pod 1 bị GC Pause!', en: 'Redis Distributed Lock (`SET NX`): Silent Failure Under GC Pause!' },
          paragraphs: [
            {
              vi: 'Nhiều team lắp Redis Lock với TTL 5 giây. Nhưng nếu **Pod 1 lấy được Lock**, rồi bị **GC Pause / mạng khựng 6 giây**:\n1. Giây 5: Lock Redis hết hạn → **Pod 2 lấy được Lock mới** và ghi vào DB.\n2. Giây 6: Pod 1 tỉnh dậy (tưởng mình vẫn đang giữ Lock!) và **ghi đè lên DB**!\n→ Muốn Redis Lock an toàn tuyệt đối cho dữ liệu tiền bạc, DB bắt buộc phải kiểm tra **Fencing Token** tăng dần (`WHERE fence_token < $token`).',
              en: 'If Pod 1 acquires a 5s Redis lock and stalls for 6s in a GC pause, the lock expires and Pod 2 grabs it. When Pod 1 wakes up, it still writes to the DB — unless the DB enforces a monotonic **Fencing Token**!',
            },
          ],
          metrics: [
            { label: { vi: 'Rủi ro', en: 'Hidden Risk' }, value: 'GC Pause > TTL', level: 'bad' },
            { label: { vi: 'Khắc tinh', en: 'Required Guard' }, value: 'Fencing Token', level: 'good' },
          ],
          scene: {
            nodes: [
              { id: 'a1', kind: 'app', label: 'Pod 1 (Token #33)', sublabel: 'GC Pause 6s!', gx: -2, gy: -0.6, state: 'hot', pill: { text: 'TỈNH DẬY GHI ĐÈ!', tone: 'bad' } },
              { id: 'a2', kind: 'app', label: 'Pod 2 (Token #34)', sublabel: 'lấy lock mới', gx: -2, gy: 1.4, state: 'active' },
              { id: 'rd', kind: 'cache', label: 'Redis Lock', sublabel: 'TTL 5s hết hạn', gx: 0, gy: 0.4, state: 'warn' },
              { id: 'db', kind: 'db', label: 'Wallet DB', sublabel: 'từ chối #33 < #34!', gx: 2.1, gy: 0.4, state: 'ok', badge: 'FENCE >= 34' },
            ],
            edges: [
              { id: 'e1', from: 'a2', to: 'db', tone: 'good', label: 'token #34 OK' },
              { id: 'e2', from: 'a1', to: 'db', tone: 'bad', dashed: true, label: '#33 bị chặn!' },
            ],
            flows: [
              { edgeId: 'e1', kind: 'response', count: 1 },
              { edgeId: 'e2', kind: 'fail', count: 2 },
            ],
          },
        },
        {
          shortLabel: { vi: 'Atomic DB', en: 'Atomic SQL' },
          badge: { text: { vi: 'Giải pháp 1', en: 'Fix 1' }, tone: 'fix' },
          title: { vi: 'Giải pháp sạch và mạnh nhất: Gộp Check + Update thành 1 lệnh SQL nguyên tử!', en: 'Cleanest Fix: Merge Check + Update into One Atomic SQL Statement!' },
          paragraphs: [
            {
              vi: 'Thay vì kéo `balance` về Node.js để `if`, hãy đẩy điều kiện `AND balance >= $amount` thẳng vào câu `UPDATE` của Postgres (kèm ràng buộc `CHECK (balance >= 0)`). Database sẽ tự khóa đúng 1 dòng đó trong 0.5 ms: Request 1 trừ còn `0` (`rowCount = 1`), Request 2 thấy `balance < 100` nên trả về `rowCount = 0` → **Không cần Redis Lock, 0% sai sót!**',
              en: 'Push `AND balance >= $amount` directly into a single `UPDATE` (backed by a DB `CHECK (balance >= 0)` constraint). Postgres serializes row updates atomically: Req 1 gets `rowCount = 1`; Req 2 gets `rowCount = 0`!',
            },
          ],
          codeCompare: {
            lang: 'sql',
            bad: `-- ❌ TOCTOU Race Condition: Kiểm tra ở App, cập nhật sau!\nSELECT balance FROM wallets WHERE id = $1;\n-- (App check if balance >= 100)\nUPDATE wallets SET balance = balance - 100 WHERE id = $1;`,
            good: `-- ✅ 1 lệnh Atomic duy nhất + DB Constraint bảo vệ tầng cuối!\nUPDATE wallets\nSET balance = balance - $amount\nWHERE id = $1 AND balance >= $amount\nRETURNING balance;\n-- Nếu rowCount === 0 => Từ chối: Không đủ số dư!`,
          },
          metrics: [
            { label: { vi: 'Double Spend', en: 'Double Spend' }, value: '0% (Bất khả thi)', level: 'good' },
            { label: { vi: 'Số vòng mạng', en: 'Round Trips' }, value: '1 SQL duy nhất', level: 'good' },
          ],
          scene: {
            nodes: [
              { id: 'a1', kind: 'app', label: 'Pod 1', sublabel: 'rowCount = 1 ✓', gx: -2, gy: -0.5, state: 'ok' },
              { id: 'a2', kind: 'app', label: 'Pod 2', sublabel: 'rowCount = 0 ✕', gx: -2, gy: 1.5, state: 'active' },
              { id: 'db', kind: 'db', label: 'Wallet DB', sublabel: 'Atomic WHERE >= 100', gx: 1.6, gy: 0.5, state: 'ok', badge: 'ATOMIC' },
            ],
            edges: [
              { id: 'e1', from: 'a1', to: 'db', tone: 'good', label: 'thành công (0đ)' },
              { id: 'e2', from: 'a2', to: 'db', tone: 'warn', label: 'từ chối sạch' },
            ],
            flows: [{ edgeId: 'e1', kind: 'response', count: 2 }],
          },
        },
        {
          shortLabel: { vi: 'Idempotency Key', en: 'Idempotency' },
          badge: { text: { vi: 'Giải pháp 2', en: 'Fix 2' }, tone: 'fix' },
          title: { vi: 'Chống khách bấm nút Thanh Toán 2 lần (hoặc mạng lag Retry): `Idempotency-Key`!', en: 'Defeating Double-Clicks & Network Retries: `Idempotency-Key`!' },
          analogy: {
            vi: 'Khách có 500k, mua món 100k. Mạng 4G chập chờn khiến máy gửi lại lệnh thanh toán 2 lần — Atomic SQL vẫn thấy đủ tiền và trừ **200k**! Giải pháp là gắn **Mã hóa đơn duy nhất (`UUID`)** lên mỗi lần bấm nút: server thấy mã đã xử lý rồi thì **trả lại đúng biên lai cũ, không trừ thêm đồng nào**!',
            en: 'Even Atomic SQL will charge \$100 twice if a flaky mobile client retries on a \$500 balance! Attaching a client-generated `Idempotency-Key` UUID makes retries return the exact cached receipt without charging again!',
          },
          paragraphs: [
            {
              vi: 'Tạo bảng `idempotency_keys (key PRIMARY KEY, response_json)` trong **cùng 1 Transaction** với lệnh trừ tiền. Lần 1 `INSERT` thành công và trừ tiền; Lần 2 đụng `UNIQUE VIOLATION` → đọc ngay `response_json` cũ trả về HTTP 200. Đây là chuẩn vàng của Stripe, PayPal và mọi hệ thống thanh toán!',
              en: 'Insert the `Idempotency-Key` into a `UNIQUE` DB table inside the **same transaction** as the debit. Any duplicate retry hits the unique key and replays the saved response!',
            },
          ],
          changes: [
            { kind: 'add', text: { vi: 'Client gửi header `Idempotency-Key: uuid-v4` cho mỗi hành động', en: 'Client sends unique `Idempotency-Key` header per action' } },
            { kind: 'add', text: { vi: 'DB `UNIQUE (key)` nằm chung Transaction trừ tiền → 0% trừ đúp', en: 'DB `UNIQUE (key)` inside debit TX → 0% duplicate charges' } },
          ],
          metrics: [
            { label: { vi: 'Retry 5 lần', en: '5× Retries' }, value: 'Chỉ trừ 1 lần ✓', level: 'good' },
            { label: { vi: 'Chuẩn áp dụng', en: 'Standard' }, value: 'Stripe / Fintech', level: 'good' },
          ],
          scene: {
            nodes: [
              { id: 'c', kind: 'client', label: 'Mobile (4G lag)', sublabel: 'Key: pay_8f3a (×2)', gx: -2.2, gy: 0.6, state: 'active' },
              { id: 'api', kind: 'gateway', label: 'Payment API', sublabel: 'check UNIQUE key', gx: 0, gy: 0.6, state: 'ok', badge: 'IDEMPOTENT' },
              { id: 'db', kind: 'db', label: 'Ledger + Keys', sublabel: 'trừ đúng 1 lần!', gx: 2.2, gy: 0.6, state: 'ok' },
            ],
            edges: [
              { id: 'e1', from: 'c', to: 'api', tone: 'good', label: 'Retry cùng Key' },
              { id: 'e2', from: 'api', to: 'db', tone: 'good', label: 'Replay biên lai' },
            ],
            flows: [
              { edgeId: 'e1', kind: 'request', count: 2 },
              { edgeId: 'e2', kind: 'cache', count: 1 },
            ],
          },
        },
        {
          shortLabel: { vi: 'Tổng Kết', en: 'Recap' },
          badge: { text: { vi: 'Tư duy cốt lõi', en: 'Recap' }, tone: 'recap' },
          title: { vi: 'Bộ đôi bất bại cho mọi API thay đổi tiền & kho hàng', en: 'The Unbeatable Duo for Money & Inventory APIs' },
          paragraphs: [
            {
              vi: '1. **Atomic SQL (`WHERE stock >= qty`)** + DB `CHECK` constraint bảo vệ trước race condition từ 2 người khác nhau.\n2. **`Idempotency-Key` + `UNIQUE` table** bảo vệ trước retry mạng & bấm đúp từ cùng 1 người.\n3. Khi buộc phải dùng Distributed Lock (Redis/Etcd), luôn đi kèm **Fencing Token**.',
              en: '1. **Atomic SQL + DB Constraints** stop multi-user race conditions.\n2. **`Idempotency-Key` + UNIQUE table** stop double-clicks & network retries.\n3. Distributed locks for correctness must pair with **Fencing Tokens**.',
            },
          ],
          metrics: [
            { label: { vi: 'Bán lố / Trừ đúp', en: 'Oversell / Dup' }, value: '0%', level: 'good' },
          ],
          scene: {
            nodes: [
              { id: 'a', kind: 'gateway', label: 'Idempotency Key', sublabel: 'chống retry', gx: -1.8, gy: 0.6, state: 'ok' },
              { id: 'b', kind: 'db', label: 'Atomic SQL + CHECK', sublabel: 'chống race', gx: 1.6, gy: 0.6, state: 'ok', badge: 'SAFE' },
            ],
            edges: [{ id: 'e1', from: 'a', to: 'b', tone: 'good', label: '1 Transaction' }],
            flows: [{ edgeId: 'e1', kind: 'response', count: 2 }],
          },
        },
      ],
    },

    // =========================================================================
    // LESSON 4: MESSAGE QUEUES, DLQ, OUTBOX & SAGA
    // =========================================================================
    {
      id: 'queue-outbox-saga',
      chapterId: 'distributed',
      title: { vi: 'Message Queue, Poison Pill, Outbox & Saga Pattern', en: 'Message Queues, Poison Pills, Outbox & Sagas' },
      subtitle: {
        vi: 'Tách việc nặng chạy ngầm, cứu Worker khỏi gói tin "thuốc độc", sửa lỗi Dual-Write bằng Outbox và hoàn tác phân tán bằng Saga.',
        en: 'Decouple slow work with queues, tame Poison Pills with DLQs, fix Dual-Write via Outbox, and roll back distributed flows with Sagas.',
      },
      duration: '11 min',
      level: 'Senior',
      goals: [
        { vi: 'Tách tác vụ nặng (Email, PDF, Webhook) ra Message Queue để hạ p99 từ 4s xuống 80ms', en: 'Offload slow tasks to Message Queues to slash p99 latency' },
        { vi: 'Chặn Poison Pill bằng Retry + Exponential Backoff + Dead Letter Queue (DLQ)', en: 'Handle Poison Pills with Backoff Retries + Dead Letter Queue (DLQ)' },
        { vi: 'Giải quyết Dual-Write bằng Transactional Outbox và xử lý lỗi liên dịch vụ bằng Saga', en: 'Solve Dual-Write via Transactional Outbox & rollbacks via Sagas' },
      ],
      steps: [
        {
          shortLabel: { vi: 'Đồng Bộ Chậm', en: 'Sync Chain' },
          badge: { text: { vi: 'Vấn đề', en: 'Problem' }, tone: 'problem' },
          title: { vi: 'API Đặt Hàng đang bắt khách đợi tạo PDF + gửi Email + đẩy CRM!', en: 'Checkout API makes users wait for PDF generation + Email + CRM!' },
          analogy: {
            vi: 'Đứng ở quầy trà sữa gọi 1 ly, nhưng thu ngân bắt bạn **đứng chặn cả hàng đợi** chờ pha xong trà, rửa máy, in hóa đơn đỏ rồi mới cho người kế tiếp gọi món!',
            en: 'Ordering a boba tea, and the cashier freezes the entire line while brewing, printing a tax invoice, and mailing a receipt before serving the next customer!',
          },
          paragraphs: [
            {
              vi: 'Nếu 1 trong 3 dịch vụ phụ (ví dụ Mailgun) bị lỗi hoặc chậm 4 giây, **khách không đặt được hàng** dù Database đơn hàng hoàn toàn khỏe! Độ tin cậy hệ thống bị nhân dồn: `0.99 × 0.99 × 0.99 = 97%`.',
              en: 'If Mailgun hiccups for 4s, **checkout fails** even though your Order DB is healthy! Serial dependencies multiply outage risk.',
            },
          ],
          metrics: [
            { label: { vi: 'Checkout p99', en: 'Checkout p99' }, value: '4,200 ms!', level: 'bad' },
            { label: { vi: 'Điểm dễ gãy', en: 'Failure Coupling' }, value: '4 dịch vụ dính nhau', level: 'bad' },
          ],
          scene: {
            nodes: [
              { id: 'api', kind: 'app', label: 'Checkout API', sublabel: 'chờ 4.2s!', gx: -2.2, gy: 0.6, state: 'hot', pill: { text: 'CHẶN KHÁCH HÀNG!', tone: 'bad' } },
              { id: 'db', kind: 'db', label: 'Order DB', sublabel: '15 ms', gx: 0.2, gy: -0.7, state: 'ok' },
              { id: 'mail', kind: 'cloud', label: 'Email + PDF', sublabel: 'chậm 4,000 ms!', gx: 1.8, gy: 1.2, state: 'hot' },
            ],
            edges: [
              { id: 'e1', from: 'api', to: 'db', tone: 'good' },
              { id: 'e2', from: 'api', to: 'mail', tone: 'bad', label: 'đợi đồng bộ 4s' },
            ],
            flows: [{ edgeId: 'e2', kind: 'slow', count: 3, speed: 0.2 }],
          },
        },
        {
          shortLabel: { vi: 'Message Queue', en: 'Async Queue' },
          badge: { text: { vi: 'Tách tải', en: 'Idea' }, tone: 'idea' },
          title: { vi: 'Đưa Message Queue (Kafka / SQS) vào giữa: Phản hồi khách trong 60 ms!', en: 'Insert a Message Queue: Reply to the User in 60 ms!' },
          paragraphs: [
            {
              vi: 'Checkout API chỉ lưu đơn hàng, đẩy 1 sự kiện `OrderCreated` vào **Message Queue** rồi trả `201 Created` ngay lập tức (60 ms)! Phía sau, nhóm **Workers** bình tĩnh kéo từng tin nhắn đi tạo PDF & gửi Email. Nếu Mailgun sập 10 phút, tin nhắn nằm an toàn trong Queue chờ Mailgun sống lại — **0 đơn hàng bị mất**!',
              en: 'Checkout persists the order, enqueues `OrderCreated`, and returns `201 Created` in 60 ms! Background **Workers** process PDF/Email asynchronously — buffering traffic spikes and surviving downstream outages.',
            },
          ],
          changes: [
            { kind: 'add', text: { vi: 'Thêm Message Queue + Async Workers tách khỏi đường nóng Checkout', en: 'Added Queue + Workers decoupling slow downstream jobs' } },
            { kind: 'mod', text: { vi: 'Checkout p99 giảm 70× từ 4,200 ms xuống 60 ms', en: 'Checkout p99 dropped 70× (4,200 ms → 60 ms)' } },
          ],
          metrics: [
            { label: { vi: 'Checkout p99', en: 'Checkout p99' }, value: '60 ms ✓', level: 'good' },
            { label: { vi: 'Giảm sốc tải', en: 'Spike Buffer' }, value: 'Queue gánh hết', level: 'good' },
          ],
          scene: {
            nodes: [
              { id: 'api', kind: 'app', label: 'Checkout API', sublabel: '60 ms trả ngay!', gx: -2.3, gy: 0.6, state: 'ok' },
              { id: 'q', kind: 'queue', label: 'Order Queue', sublabel: 'Kafka / SQS', gx: -0.2, gy: 0.6, state: 'active' },
              { id: 'wk', kind: 'worker', label: 'Email Workers', sublabel: 'chạy ngầm', gx: 1.9, gy: 0.6, state: 'ok' },
            ],
            edges: [
              { id: 'e1', from: 'api', to: 'q', tone: 'good', label: 'OrderCreated' },
              { id: 'e2', from: 'q', to: 'wk', tone: 'good', label: 'xử lý bất đồng bộ' },
            ],
            flows: [
              { edgeId: 'e1', kind: 'request', count: 2 },
              { edgeId: 'e2', kind: 'response', count: 2 },
            ],
          },
        },
        {
          shortLabel: { vi: 'Poison Pill & DLQ', en: 'Poison Pill' },
          badge: { text: { vi: 'Cạm bẫy 1', en: 'Trap 1' }, tone: 'problem' },
          title: { vi: 'Gói tin "Thuốc Độc" (Poison Pill): 1 JSON lỗi làm tắc nghẽn 100,000 đơn phía sau!', en: 'The Poison Pill: 1 Malformed Message Freezes 100,000 Orders Behind It!' },
          paragraphs: [
            {
              vi: 'Một tin nhắn có `email: null` làm Worker văng lỗi `TypeError` và không `ACK`. Queue lập tức đẩy lại tin nhắn đó ra đầu hàng → Worker lại crash → lặp lại **vô hạn lần**! Trên Kafka (vốn đọc tuần tự theo Partition), 1 gói tin độc chặn đứng toàn bộ 100,000 đơn hàng hợp lệ đứng sau!',
              en: 'One bad message (`email: null`) crashes the Worker before `ACK`. The Queue redelivers it in an infinite crash loop — blocking every healthy order behind it!',
            },
            {
              vi: '**Cách hóa giải**: Chỉ cho phép thử lại tối đa **3–5 lần** với **Exponential Backoff** (`1s → 4s → 16s`). Quá số lần, đẩy sang **Dead Letter Queue (DLQ)** + bắn cảnh báo Slack cho kỹ sư kiểm tra, để luồng chính tiếp tục trôi mượt!',
              en: '**The Fix**: Cap retries at **3–5 attempts** with Exponential Backoff, then route failing messages to a **Dead Letter Queue (DLQ)** + alert engineers so healthy traffic keeps flowing!',
            },
          ],
          changes: [
            { kind: 'add', text: { vi: 'Bổ sung **Dead Letter Queue (DLQ)** cách ly gói tin độc sau 5 lần thử', en: 'Added **DLQ** to quarantine poison pills after 5 retries' } },
          ],
          metrics: [
            { label: { vi: 'Retry tối đa', en: 'Max Retries' }, value: '5× Backoff', level: 'good' },
            { label: { vi: 'Đơn hợp lệ bị chặn', en: 'Blocked Orders' }, value: '0', level: 'good' },
          ],
          scene: {
            nodes: [
              { id: 'q', kind: 'queue', label: 'Main Queue', sublabel: '100k đơn trôi đều', gx: -2, gy: 0.6, state: 'ok' },
              { id: 'wk', kind: 'worker', label: 'Worker Pool', sublabel: 'Max 5 retries', gx: 0.2, gy: 0.6, state: 'active' },
              { id: 'dlq', kind: 'queue', label: 'Dead Letter Q', sublabel: 'cách ly Poison Pill', gx: 2.2, gy: -0.7, state: 'warn', badge: 'DLQ' },
              { id: 'ok', kind: 'cloud', label: 'Email Sent', sublabel: '99.99% thành công', gx: 2.2, gy: 1.5, state: 'ok' },
            ],
            edges: [
              { id: 'e1', from: 'q', to: 'wk', tone: 'good' },
              { id: 'e2', from: 'wk', to: 'dlq', tone: 'warn', dashed: true, label: 'lỗi > 5 lần' },
              { id: 'e3', from: 'wk', to: 'ok', tone: 'good', label: 'ACK' },
            ],
            flows: [
              { edgeId: 'e1', kind: 'request', count: 2 },
              { edgeId: 'e3', kind: 'response', count: 2 },
              { edgeId: 'e2', kind: 'fail', count: 1 },
            ],
          },
        },
        {
          shortLabel: { vi: 'Bẫy Dual-Write', en: 'Dual-Write' },
          badge: { text: { vi: 'Cạm bẫy 2', en: 'Trap 2' }, tone: 'problem' },
          title: { vi: 'Bài toán Dual-Write: DB đã lưu đơn, nhưng App chết trước khi kịp đẩy Queue!', en: 'The Dual-Write Trap: DB Committed, App Crashed Before Enqueuing!' },
          paragraphs: [
            {
              vi: 'Nhìn 2 dòng code tưởng cực kỳ bình thường này:\n`1. await db.insert(order);`\n`2. await kafka.publish("OrderCreated");`\nNếu server bị OOM hoặc Kafka chập chờn đúng giữa dòng 1 và dòng 2: **Đơn đã thu tiền trong DB, nhưng kho hàng không bao giờ nhận được tin nhắn để giao hàng**! Đảo ngược thứ tự (gửi Kafka trước) thì lại sinh đơn ma chưa có trong DB!',
              en: 'Between `db.insert(order)` and `kafka.publish(...)`, a crash or broker blip leaves the system split-brained: **money taken in DB, warehouse never notified**! Reversing the order creates phantom events for rolled-back orders.',
            },
          ],
          metrics: [
            { label: { vi: 'Đơn bị "bỏ quên"', en: 'Lost Events' }, value: '0.1% (~100/ngày!)', level: 'bad' },
          ],
          scene: {
            nodes: [
              { id: 'api', kind: 'app', label: 'Checkout API', sublabel: 'CRASH GIỮA CHỪNG!', gx: -1.8, gy: 0.6, state: 'down', pill: { text: 'DUAL-WRITE FAIL!', tone: 'bad' } },
              { id: 'db', kind: 'db', label: 'Order DB', sublabel: 'Đã COMMIT ✓', gx: 1.4, gy: -0.6, state: 'ok' },
              { id: 'q', kind: 'queue', label: 'Kafka Queue', sublabel: 'MẤT TIN NHẮN ✕', gx: 1.4, gy: 1.5, state: 'hot' },
            ],
            edges: [
              { id: 'e1', from: 'api', to: 'db', tone: 'good', label: '1. OK' },
              { id: 'e2', from: 'api', to: 'q', tone: 'bad', dashed: true, label: '2. CRASH!' },
            ],
            flows: [{ edgeId: 'e2', kind: 'fail', count: 2 }],
          },
        },
        {
          shortLabel: { vi: 'Outbox Pattern', en: 'Outbox Fix' },
          badge: { text: { vi: 'Giải pháp', en: 'Fix' }, tone: 'fix' },
          title: { vi: 'Transactional Outbox: Ghi Đơn + Sự Kiện vào CÙNG 1 Transaction DB!', en: 'Transactional Outbox: Write Order + Event in ONE Atomic DB Transaction!' },
          analogy: {
            vi: 'Thay vì tự chạy ra bưu điện gửi thư (dễ quên giữa đường), bạn **đặt phong bì ngay vào khay "Thư chờ gửi" (bảng `outbox`) ngay cạnh cuốn sổ đơn hàng**. Nhân viên bưu tá (Relay / Debezium CDC) định kỳ gom hết phong bì trong khay đi gửi — đảm bảo **100% không bao giờ sót**!',
            en: 'Write the event row into an `outbox` table **inside the exact same DB transaction** as the order. A background Relay / Debezium CDC worker reliably publishes outbox rows to Kafka — guaranteeing **At-Least-Once** delivery!',
          },
          paragraphs: [
            {
              vi: 'Bằng cách chèn cả dòng đơn hàng (`orders`) lẫn dòng sự kiện (`outbox`) trong **cùng 1 Transaction ACID**, hệ thống loại bỏ vĩnh viễn lỗi Dual-Write: nếu DB rollback thì sự kiện cũng tự hủy, còn nếu DB commit thì **Debezium CDC** đọc nhật ký WAL đảm bảo đẩy ra Kafka 100%!',
              en: 'Inserting both `orders` and `outbox` inside **one ACID transaction** permanently eliminates Dual-Write drift: Debezium CDC streams committed WAL rows reliably to Kafka!',
            },
          ],
          codeCompare: {
            lang: 'ts',
            bad: `// ❌ Dual-Write không nguyên tử -> Chết giữa 2 dòng là mất đơn!\nawait db.insert(orders).values(order);\nawait kafka.send({ topic: 'orders', value: order });`,
            good: `// ✅ Transactional Outbox: Hoặc lưu cả 2, hoặc hủy cả 2!\nawait db.transaction(async (tx) => {\n  await tx.insert(orders).values(order);\n  await tx.insert(outbox).values({\n    id: uuid(), topic: 'orders', payload: order, status: 'PENDING'\n  });\n});\n// Worker Relay / Debezium CDC đọc outbox -> bắn Kafka -> đánh dấu SENT!`,
          },
          changes: [
            { kind: 'add', text: { vi: 'Thêm bảng `outbox` chung ACID Transaction + Relay Worker (CDC)', en: 'Added `outbox` table in same DB TX + CDC Relay Worker' } },
            { kind: 'mod', text: { vi: 'Đảm bảo At-Least-Once (Worker nhận phải Idempotent!)', en: 'Guaranteed At-Least-Once delivery (with idempotent consumers)' } },
          ],
          metrics: [
            { label: { vi: 'Mất sự kiện', en: 'Lost Events' }, value: '0%', level: 'good' },
            { label: { vi: 'Cam kết gửi', en: 'Delivery' }, value: 'At-Least-Once', level: 'good' },
          ],
          scene: {
            nodes: [
              { id: 'api', kind: 'app', label: 'Checkout API', sublabel: '1 DB TX duy nhất', gx: -2.3, gy: 0.6, state: 'ok' },
              { id: 'db', kind: 'db', label: 'Orders + Outbox', sublabel: 'ACID cùng lúc ✓', gx: -0.2, gy: 0.6, state: 'ok', badge: 'OUTBOX' },
              { id: 'cdc', kind: 'worker', label: 'Debezium CDC', sublabel: 'đọc WAL → Kafka', gx: 1.5, gy: -0.5, state: 'active' },
              { id: 'q', kind: 'queue', label: 'Kafka Queue', sublabel: '0% mất tin!', gx: 2.2, gy: 1.2, state: 'ok' },
            ],
            edges: [
              { id: 'e1', from: 'api', to: 'db', tone: 'good', label: '1 ACID TX' },
              { id: 'e2', from: 'db', to: 'cdc', tone: 'good', label: 'WAL' },
              { id: 'e3', from: 'cdc', to: 'q', tone: 'good', label: 'publish' },
            ],
            flows: [
              { edgeId: 'e1', kind: 'request', count: 1 },
              { edgeId: 'e2', kind: 'cache', count: 1 },
              { edgeId: 'e3', kind: 'response', count: 1 },
            ],
          },
        },
        {
          shortLabel: { vi: 'Saga Rollback', en: 'Saga Pattern' },
          badge: { text: { vi: 'Hoàn tác', en: 'Recap' }, tone: 'recap' },
          title: { vi: 'Saga Pattern: Khi Bước 3 (Giao Hàng) thất bại, làm sao hoàn tác Bước 1 & 2?', en: 'Saga Pattern: When Step 3 Fails Across Microservices, How Do You Roll Back?' },
          paragraphs: [
            {
              vi: 'Trong kiến trúc nhiều microservice (mỗi service có DB riêng), bạn không có 1 lệnh `ROLLBACK` chung. Thay vào đó, **Saga Pattern** định nghĩa một **Hành động Bù Trừ (Compensating Transaction)** cho mỗi bước:\n• Bước 1: Trừ tiền → Bù trừ: **Hoàn tiền (Refund)**\n• Bước 2: Giữ tồn kho → Bù trừ: **Nhả tồn kho (Release Stock)**\n• Bước 3: Gọi giao vận (Thất bại!) → Kích hoạt ngược lại Bước 2 (Nhả kho) rồi Bước 1 (Hoàn tiền)!',
              en: 'Across separate microservice DBs there is no single `ROLLBACK`. A **Saga** pairs every step with a **Compensating Transaction**: if Shipping fails, trigger `ReleaseStock` then `RefundPayment` in reverse order!',
            },
          ],
          callout: {
            kind: 'takeaway',
            title: { vi: 'Mọi Consumer trong hệ phân tán PHẢI Idempotent!', en: 'Every Queue Consumer MUST Be Idempotent!' },
            body: {
              vi: 'Vì Outbox và Kafka đảm bảo **At-Least-Once** (đôi khi 1 tin nhắn có thể đến 2 lần khi mạng rớt), Worker nhận tin bắt buộc kiểm tra `event_id` đã xử lý chưa trước khi gửi email hoặc trừ kho!',
              en: 'Because Outbox & Kafka guarantee **At-Least-Once** delivery, consumers can see duplicates — always deduplicate by `event_id`!',
            },
          },
          metrics: [
            { label: { vi: 'Hoàn tác phân tán', en: 'Distributed Undo' }, value: 'Saga Compensate', level: 'good' },
            { label: { vi: 'Tin trùng', en: 'Duplicates' }, value: 'Dedup event_id', level: 'good' },
          ],
          scene: {
            nodes: [
              { id: 's1', kind: 'app', label: '1. Payment', sublabel: '↩ Refund', gx: -2.2, gy: 0.6, state: 'ok' },
              { id: 's2', kind: 'app', label: '2. Inventory', sublabel: '↩ Release', gx: 0, gy: 0.6, state: 'ok' },
              { id: 's3', kind: 'app', label: '3. Shipping', sublabel: '✕ Hết xe!', gx: 2.2, gy: 0.6, state: 'warn', badge: 'COMPENSATE' },
            ],
            edges: [
              { id: 'e1', from: 's3', to: 's2', tone: 'warn', dashed: true, label: 'nhả kho' },
              { id: 'e2', from: 's2', to: 's1', tone: 'warn', dashed: true, label: 'hoàn tiền' },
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
