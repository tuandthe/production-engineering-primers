import type { Chapter } from '../types';

export const CHAPTER_06_RESILIENCE_K8S: Chapter = {
  id: 'resilience-k8s',
  num: '06',
  color: '#c2410c',
  title: { vi: 'Chống Sập Hệ Thống, Docker & Kubernetes', en: 'Resilience, Docker & Kubernetes Operations' },
  lessons: [
    {
      id: 'rate-limiting',
      chapterId: 'resilience-k8s',
      title: { vi: 'Rate Limiting, Token Bucket & Xả Tải Khẩn Cấp (Load Shedding)', en: 'Rate Limiting, Token Bucket & Load Shedding' },
      subtitle: {
        vi: 'Ngăn 1 khách hàng lỗi vòng lặp làm sập 999 người khác, vượt bẫy Fixed Window 2× burst và giữ lõi hệ thống sống sót khi quá tải.',
        en: 'Stop 1 runaway client from killing 999 others, avoid Fixed Window 2× spikes, and shed low-priority load gracefully.',
      },
      duration: '9 min',
      level: 'Intermediate',
      goals: [
        { vi: 'Tại sao Fixed Window Counter để lọt gấp 2× giới hạn ở ranh giới phút', en: 'Why Fixed Window Counters leak 2× bursts at boundary edges' },
        { vi: 'Cơ chế Token Bucket & Sliding Window bằng Redis Lua Atomic', en: 'Implement atomic Token Bucket / Sliding Window via Redis Lua' },
        { vi: 'Phân biệt Rate Limit theo IP vs Tenant Key và Priority Load Shedding', en: 'Key by Tenant (not NAT IP) & apply Priority Load Shedding' },
      ],
      steps: [
        {
          shortLabel: { vi: 'Hàng Xóm Ồn', en: 'Noisy Neighbor' },
          badge: { text: { vi: 'Vấn đề', en: 'Problem' }, tone: 'problem' },
          title: { vi: '1 khách hàng viết vòng lặp `while(true)` gọi API — 999 khách còn lại chết theo!', en: '1 client pushes a buggy `while(true)` loop — 999 other customers go down!' },
          analogy: {
            vi: 'Một vị khách đứng cắm vòi hút sạch cả bình nước của văn phòng trong 10 giây khiến 999 nhân viên còn lại khát khô!',
            en: 'One person hooks a firehose to the office water cooler and drains it dry while 999 other coworkers get nothing!',
          },
          paragraphs: [
            {
              vi: 'Không cần hacker DDoS chuyên nghiệp — 80% sự cố quá tải đến từ **chính khách hàng B2B viết script retry thiếu `sleep`**, hoặc 1 bug `useEffect` phía Frontend! Không có Rate Limiter ở Gateway, 1 "hàng xóm ồn ào" (**Noisy Neighbor**) sẽ ăn sạch 100% CPU và DB của mọi người dùng trả phí khác.',
              en: 'Most traffic storms aren’t hackers — they’re a B2B client’s broken retry loop or a frontend `useEffect` bug. Without a Gateway Rate Limiter, one **Noisy Neighbor** starves every paying customer.',
            },
          ],
          metrics: [
            { label: { vi: 'Bot / Bug Client', en: 'Runaway Client' }, value: '18,000 req/s!', level: 'bad' },
            { label: { vi: 'Khách hàng thật', en: 'Healthy Users' }, value: '503 Sập!', level: 'bad' },
          ],
          scene: {
            nodes: [
              { id: 'bad', kind: 'client', label: '1 Client lỗi loop', sublabel: '18,000 req/s!', gx: -2.2, gy: -0.6, state: 'hot' },
              { id: 'okc', kind: 'client', label: '999 Khách thật', sublabel: '200 req/s', gx: -2.2, gy: 1.4, state: 'warn' },
              { id: 'api', kind: 'cluster', label: 'API + DB', sublabel: '100% CPU SẬP!', gx: 1.6, gy: 0.4, state: 'down', loadPct: 100, pill: { text: 'NOISY NEIGHBOR!', tone: 'bad' } },
            ],
            edges: [
              { id: 'e1', from: 'bad', to: 'api', tone: 'bad', label: '18k req/s' },
              { id: 'e2', from: 'okc', to: 'api', tone: 'bad', dashed: true, label: 'chết đói 503!' },
            ],
            flows: [
              { edgeId: 'e1', kind: 'fail', count: 5, speed: 1.1 },
              { edgeId: 'e2', kind: 'slow', count: 1, speed: 0.15 },
            ],
          },
        },
        {
          shortLabel: { vi: 'Bẫy Fixed Window', en: '2× Edge Spike' },
          badge: { text: { vi: 'Cạm bẫy', en: 'Trap' }, tone: 'problem' },
          title: { vi: 'Cạm bẫy Fixed Window: Đặt trần 100 req/phút nhưng vẫn lọt 200 req trong 2 giây!', en: 'Fixed Window Trap: Limit 100 req/min, yet 200 reqs slip through in 2 seconds!' },
          paragraphs: [
            {
              vi: 'Nếu bạn chỉ đếm `INCR rate:user:12:00` rồi reset mỗi đầu phút:\n• Lúc `12:00:59`: Client bắn **100 request** → hợp lệ.\n• Lúc `12:01:00` (1 giây sau, bộ đếm reset về 0): Client bắn tiếp **100 request** → hợp lệ!\n→ Tổng cộng **200 request (2× giới hạn)** dội thẳng vào DB chỉ trong vòng **2 giây**!',
              en: 'A simple per-minute counter resets sharply at `:00`. Sending 100 requests at `12:00:59` and 100 at `12:01:00` hammers your backend with **200 requests (2× the limit) in 2 seconds**!',
            },
          ],
          metrics: [
            { label: { vi: 'Giới hạn đặt', en: 'Configured' }, value: '100 / phút', level: 'neutral' },
            { label: { vi: 'Lọt thực tế', en: 'Actual 2s Burst' }, value: '200 (2×)!', level: 'bad' },
          ],
          scene: {
            nodes: [
              { id: 'bad', kind: 'client', label: 'Burst Client', sublabel: '100@:59 + 100@:00', gx: -2.2, gy: 0.6, state: 'hot' },
              { id: 'gw', kind: 'gateway', label: 'Fixed Counter', sublabel: 'Reset cứng ở :00!', gx: 0, gy: 0.6, state: 'warn', pill: { text: 'LỌT GẤP 2×!', tone: 'bad' } },
              { id: 'api', kind: 'cluster', label: 'Backend API', sublabel: 'nhận 200 req/2s!', gx: 2.2, gy: 0.6, state: 'hot', loadPct: 92 },
            ],
            edges: [
              { id: 'e1', from: 'bad', to: 'gw', tone: 'bad' },
              { id: 'e2', from: 'gw', to: 'api', tone: 'bad', label: '2× spike' },
            ],
            flows: [{ edgeId: 'e2', kind: 'fail', count: 4 }],
          },
        },
        {
          shortLabel: { vi: 'Token Bucket', en: 'Token Bucket' },
          badge: { text: { vi: 'Giải pháp', en: 'Fix' }, tone: 'fix' },
          title: { vi: 'Token Bucket (Redis Lua Atomic): Cho phép bùng nổ nhẹ nhưng khóa chặt lưu lượng trung bình!', en: 'Token Bucket (Atomic Redis Lua): Smooths Bursts Without 2× Edge Spikes!' },
          analogy: {
            vi: 'Mỗi khách hàng có một **cái xô chứa tối đa 20 đồng xu (Burst)**, và mỗi giây hệ thống nhỏ giọt thêm **5 đồng xu mới (Refill Rate)**. Mỗi request rút 1 đồng xu; hết xu → trả ngay `429 Too Many Requests` kèm header `Retry-After: 2`!',
            en: 'Each tenant gets a **bucket holding up to 20 tokens**, refilling smoothly at **5 tokens/sec**. Every request spends 1 token; empty bucket → instant `429 Too Many Requests` + `Retry-After` header!',
          },
          paragraphs: [
            {
              vi: 'Chạy toàn bộ logic kiểm tra & trừ xu trong **1 đoạn Redis Lua Script duy nhất** (thực thi nguyên tử 0.2 ms trên 1 luồng Redis) giúp loại bỏ hoàn toàn race condition và chặn đứng hiện tượng lọt gấp đôi ở ranh giới phút!',
              en: 'Running the refill-and-consume math inside a single **atomic Redis Lua script** (0.2 ms) eliminates race conditions and boundary bursts completely!',
            },
          ],
          codeCompare: {
            lang: 'lua',
            bad: `-- ❌ Đọc rồi Ghi rời rạc trong Node.js -> Race condition vượt hạn mức!\nconst tokens = await redis.get(key);\nif (tokens > 0) await redis.decr(key);`,
            good: `-- ✅ Chạy trong 1 Redis Lua Script duy nhất -> 100% Atomic 0.2ms!\nlocal now, rate, cap = tonumber(ARGV[1]), tonumber(ARGV[2]), tonumber(ARGV[3])\nlocal tokens = math.min(cap, prev_tokens + (now - last_ts) * rate)\nif tokens < 1 then return 0 end -- 429 Too Many Requests!\nredis.call('HMSET', KEYS[1], 'tokens', tokens - 1, 'ts', now)\nreturn 1`,
          },
          changes: [
            { kind: 'add', text: { vi: 'Đặt Token Bucket Redis Lua tại API Gateway chặn ngay ở lớp vỏ', en: 'Added Atomic Redis Lua Token Bucket at API Gateway' } },
            { kind: 'mod', text: { vi: '999 khách thật nhận 200 OK; client lỗi nhận 429 + `Retry-After`', en: '999 healthy users stay 200 OK; runaway client gets 429' } },
          ],
          metrics: [
            { label: { vi: 'Bot bị chặn', en: 'Runaway Client' }, value: '429 (0.3 ms)', level: 'good' },
            { label: { vi: '999 Khách thật', en: 'Healthy Users' }, value: '200 OK (18 ms)', level: 'good' },
          ],
          scene: {
            nodes: [
              { id: 'bad', kind: 'client', label: '1 Client lỗi', sublabel: 'nhận 429 ngay', gx: -2.3, gy: -0.6, state: 'warn' },
              { id: 'okc', kind: 'client', label: '999 Khách thật', sublabel: '200 OK mượt!', gx: -2.3, gy: 1.4, state: 'ok' },
              { id: 'gw', kind: 'gateway', label: 'Gateway + Redis', sublabel: 'Token Bucket Lua', gx: -0.1, gy: 0.4, state: 'active', badge: '429 GUARD' },
              { id: 'api', kind: 'cluster', label: 'API + DB', sublabel: 'CPU 24% an toàn', gx: 2.2, gy: 0.4, state: 'ok', loadPct: 24 },
            ],
            edges: [
              { id: 'e1', from: 'bad', to: 'gw', tone: 'bad', label: '429 Retry-After' },
              { id: 'e2', from: 'okc', to: 'gw', tone: 'good' },
              { id: 'e3', from: 'gw', to: 'api', tone: 'good', label: 'chỉ tải sạch' },
            ],
            flows: [
              { edgeId: 'e1', kind: 'fail', count: 2 },
              { edgeId: 'e2', kind: 'request', count: 2 },
              { edgeId: 'e3', kind: 'response', count: 2 },
            ],
          },
        },
        {
          shortLabel: { vi: 'Bẫy NAT IP', en: 'NAT IP Trap' },
          badge: { text: { vi: 'Cạm bẫy 2', en: 'Trap 2' }, tone: 'problem' },
          title: { vi: 'Đừng chỉ Rate Limit theo IP: Cả 1 tòa nhà văn phòng dùng chung 1 IP NAT!', en: 'Don’t Rate Limit Only by IP: Entire Offices & Mobile Carriers Share 1 NAT IP!' },
          paragraphs: [
            {
              vi: 'Nếu bạn khóa cứng 60 req/phút theo `client_ip`, thì một công ty khách hàng VIP có **500 nhân viên ngồi chung 1 Wi-Fi văn phòng** (chung 1 IP công cộng) sẽ bị khóa sạch sau 3 giây! Hãy phân tầng khóa:\n• **Public / Login**: Khóa theo IP + Fingerprint (chống Brute Force).\n• **Đã đăng nhập**: Khóa theo `user_id` hoặc `tenant_id` (kèm gói Free / Pro / Enterprise).',
              en: '500 employees behind one corporate NAT Wi-Fi share a single public IP — an IP-only limit blocks your biggest paying enterprise! Rate limit **unauthenticated endpoints by IP** and **authenticated APIs by `tenant_id` / `api_key`**!',
            },
          ],
          metrics: [
            { label: { vi: 'Khóa Public', en: 'Public Key' }, value: 'IP + Subnet', level: 'good' },
            { label: { vi: 'Khóa SaaS', en: 'Auth Key' }, value: 'tenant_id / tier', level: 'good' },
          ],
          scene: {
            nodes: [
              { id: 'nat', kind: 'client', label: 'Văn Phòng 500 người', sublabel: '1 IP NAT chung', gx: -2.2, gy: 0.6, state: 'ok' },
              { id: 'gw', kind: 'gateway', label: 'Tenant Limiter', sublabel: 'đếm theo user_id', gx: 0.1, gy: 0.6, state: 'ok', badge: 'PER-TENANT' },
              { id: 'api', kind: 'cluster', label: 'SaaS API', sublabel: '500/500 đều mượt', gx: 2.2, gy: 0.6, state: 'ok' },
            ],
            edges: [
              { id: 'e1', from: 'nat', to: 'gw', tone: 'good' },
              { id: 'e2', from: 'gw', to: 'api', tone: 'good' },
            ],
            flows: [{ edgeId: 'e1', kind: 'request', count: 2 }],
          },
        },
        {
          shortLabel: { vi: 'Load Shedding', en: 'Load Shedding' },
          badge: { text: { vi: 'Tự vệ tối thượng', en: 'Technique' }, tone: 'technique' },
          title: { vi: 'Priority Load Shedding: Khi tất cả người thật đều tăng đột biến 10×!', en: 'Priority Load Shedding: When Real Legitimate Traffic Spikes 10×!' },
          paragraphs: [
            {
              vi: 'Ngày Flash Sale 11/11, không ai spam cả — 100% là khách thật tăng gấp 10 lần sức chứa máy chủ! Rate Limit từng người không còn cứu được DB. Lúc này hãy bật **Priority Load Shedding**:\n• **P0 (Sinh tử)**: Thanh toán, Đăng nhập → **Luôn giữ 100%**.\n• **P2 (Phụ)**: Gợi ý sản phẩm, Xuất báo cáo, Đánh giá → **Chủ động xả bỏ sớm (503)** ngay khi hàng đợi vượt ngưỡng để bảo vệ P0 sống sót!',
              en: 'When real traffic spikes 10× above capacity, **Priority Load Shedding** drops low-priority traffic (P2 Recommendations/Exports) early so critical P0 traffic (Checkout/Login) stays 100% alive!',
            },
          ],
          metrics: [
            { label: { vi: 'P0 Thanh toán', en: 'P0 Checkout' }, value: '100% Sống sót ✓', level: 'good' },
            { label: { vi: 'P2 Gợi ý phụ', en: 'P2 Recs' }, value: 'Tạm xả tải (Fallback)', level: 'warn' },
          ],
          scene: {
            nodes: [
              { id: 'gw', kind: 'gateway', label: 'Load Shedder', sublabel: 'CPU > 80% → xả P2', gx: -2, gy: 0.6, state: 'active', badge: 'SHED P2' },
              { id: 'p0', kind: 'app', label: 'P0: Checkout', sublabel: '100% thông suốt', gx: 1.5, gy: -0.6, state: 'ok', badge: 'PROTECTED' },
              { id: 'p2', kind: 'app', label: 'P2: Gợi ý / Export', sublabel: 'tạm ngưng nhẹ', gx: 1.5, gy: 1.5, state: 'dim' },
            ],
            edges: [
              { id: 'e1', from: 'gw', to: 'p0', tone: 'good', label: 'ưu tiên tuyệt đối' },
              { id: 'e2', from: 'gw', to: 'p2', tone: 'warn', dashed: true, label: 'xả sớm' },
            ],
            flows: [{ edgeId: 'e1', kind: 'response', count: 3 }],
          },
        },
        {
          shortLabel: { vi: 'Tổng Kết', en: 'Recap' },
          badge: { text: { vi: 'Tư duy cốt lõi', en: 'Recap' }, tone: 'recap' },
          title: { vi: 'Đứng vững trước mọi cơn bão lưu lượng', en: 'Standing Firm Against Any Traffic Storm' },
          paragraphs: [
            {
              vi: '• Rate Limit theo **Tenant/User** bằng **Token Bucket (Redis Lua Atomic)** và luôn trả `Retry-After`.\n• Cấu hình **Fail-Open** cho Redis Rate Limiter (nếu chính Redis chết, tạm cho traffic đi qua chứ đừng chặn sạch 100% khách hàng!).\n• Chuẩn bị sẵn **Priority Load Shedding** (P0 > P1 > P2) cho ngày cao điểm.',
              en: '• Use atomic Redis Lua **Token Bucket** keyed by Tenant/User with `Retry-After`.\n• Configure the limiter to **Fail-Open** if Redis itself blips.\n• Separate P0 vs P2 routes for graceful **Load Shedding**.',
            },
          ],
          metrics: [
            { label: { vi: 'Tự vệ', en: 'Defense' }, value: 'Token Bucket + Shed', level: 'good' },
          ],
          scene: {
            nodes: [
              { id: 'gw', kind: 'gateway', label: 'Edge Limiter', sublabel: 'Fail-Open + Lua', gx: -1.8, gy: 0.6, state: 'ok' },
              { id: 'api', kind: 'cluster', label: 'Core Services', sublabel: 'P0 luôn sống!', gx: 1.6, gy: 0.6, state: 'ok' },
            ],
            edges: [{ id: 'e1', from: 'gw', to: 'api', tone: 'good' }],
            flows: [{ edgeId: 'e1', kind: 'response', count: 2 }],
          },
        },
      ],
    },

    // =========================================================================
    // LESSON 2: CASCADING FAILURES, RETRY STORM, BULKHEAD & CIRCUIT BREAKER
    // =========================================================================
    {
      id: 'cascading-circuit-breaker',
      chapterId: 'resilience-k8s',
      title: { vi: 'Sập Dây Chuyền, Bão Retry, Bulkhead & Circuit Breaker', en: 'Cascading Failures, Retry Storms, Bulkheads & Circuit Breakers' },
      subtitle: {
        vi: 'Vì sao 1 dịch vụ phụ (Đánh giá / Khuyến mãi) bị chậm lại kéo sập sạch cả hệ thống thanh toán, và 4 cơ chế cách ly chuẩn.',
        en: 'Why one slow non-critical service takes down your entire checkout, and the 4 patterns that isolate blasts.',
      },
      duration: '10 min',
      level: 'Intermediate',
      goals: [
        { vi: 'Nhìn thấy hiệu ứng Domino (Cascading Failure) khi gọi HTTP không có Timeout', en: 'Visualize Cascading Failures caused by missing HTTP timeouts' },
        { vi: 'Chặn Retry Storm (3×3×3 = 27× tải) bằng Exponential Backoff + Full Jitter', en: 'Prevent Retry Storms (27× amplification) with Backoff + Full Jitter' },
        { vi: 'Áp dụng Bulkhead (Vách ngăn) và Circuit Breaker 3 trạng thái (Closed/Open/Half-Open)', en: 'Apply Bulkhead isolation and 3-state Circuit Breakers' },
      ],
      steps: [
        {
          shortLabel: { vi: 'Sập Domino', en: 'Domino Fall' },
          badge: { text: { vi: 'Thảm họa', en: 'Problem' }, tone: 'problem' },
          title: { vi: 'Không đặt Timeout: Dịch vụ phụ chậm 30s làm cạn sạch Thread toàn công ty!', en: 'Missing Timeout: A 30s slow Recommendation service exhausts all API threads!' },
          analogy: {
            vi: 'Nhân viên thu ngân gọi điện hỏi kho xem hôm nay có quà tặng kèm không — đầu dây bên kia **treo máy 30 giây không trả lời**, thế là cả 200 thu ngân đứng ôm ống nghe đợi chết cứng!',
            en: 'Every cashier calls the promo desk to ask about free stickers — the phone rings for 30s with no answer, freezing all 200 checkout lanes!',
          },
          paragraphs: [
            {
              vi: 'Trong Node.js/Go/Java, nhiều HTTP client mặc định **không có timeout (hoặc timeout 60–120s)**! Khi dịch vụ phụ `Promo Service` bị treo, toàn bộ Worker/Thread của `Order Service` và `API Gateway` bị ôm chết chờ đợi → **1 lỗi nhỏ lan ngược lên trên kéo sập cả trang chủ (Cascading Failure)**!',
              en: 'Default HTTP timeouts are often infinite or 60s! One hung downstream service (`Promo`) pins every upstream thread in `Order` and `Gateway`, collapsing the entire platform!',
            },
          ],
          metrics: [
            { label: { vi: 'Threads bị treo', en: 'Blocked Threads' }, value: '200 / 200 (100%)', level: 'bad' },
            { label: { vi: 'Tác động', en: 'Blast Radius' }, value: 'Sập toàn công ty!', level: 'bad' },
          ],
          scene: {
            nodes: [
              { id: 'gw', kind: 'gateway', label: 'API Gateway', sublabel: 'cạn kết nối!', gx: -2.3, gy: 0.6, state: 'hot', loadPct: 100 },
              { id: 'ord', kind: 'app', label: 'Order Service', sublabel: '200/200 thread treo!', gx: -0.1, gy: 0.6, state: 'hot', loadPct: 100, pill: { text: 'CASCADING FAILURE!', tone: 'bad' } },
              { id: 'prm', kind: 'worker', label: 'Promo Service', sublabel: 'treo 30s (phụ)', gx: 2.2, gy: 0.6, state: 'down' },
            ],
            edges: [
              { id: 'e1', from: 'gw', to: 'ord', tone: 'bad', label: 'chờ 30s...' },
              { id: 'e2', from: 'ord', to: 'prm', tone: 'bad', label: 'no timeout!' },
            ],
            flows: [
              { edgeId: 'e1', kind: 'slow', count: 3, speed: 0.1 },
              { edgeId: 'e2', kind: 'slow', count: 3, speed: 0.1 },
            ],
          },
        },
        {
          shortLabel: { vi: 'Bão Retry 27×', en: 'Retry Storm' },
          badge: { text: { vi: 'Cạm bẫy', en: 'Trap' }, tone: 'problem' },
          title: { vi: 'Bão Retry (Retry Amplification): 3 tầng mỗi tầng retry 3 lần = 27× tải giết chết nạn nhân!', en: 'Retry Storm: 3 layers × 3 retries each = 27× traffic hammering a dying service!' },
          paragraphs: [
            {
              vi: 'Bạn đặt timeout 2s và tự hào bật `retry: 3` ở cả Mobile App, API Gateway và Order Service. Khi Promo Service chỉ mới chớm quá tải: `3 × 3 × 3 = 27×` lượng request dội đồng loạt vào đúng giây thứ 2 → **Nạn nhân không bao giờ hồi phục nổi (Metastable Failure)**!',
              en: 'Adding 3 retries at Client, Gateway, and Order multiplies load by `3 × 3 × 3 = 27×` — hammering a recovering service right back into the ground!',
            },
          ],
          metrics: [
            { label: { vi: 'Khuếch đại tải', en: 'Amplification' }, value: '27×!', level: 'bad' },
            { label: { vi: 'Khả năng hồi phục', en: 'Recovery' }, value: '0% (Bị đè chết)', level: 'bad' },
          ],
          scene: {
            nodes: [
              { id: 'gw', kind: 'gateway', label: 'Gateway (×3)', sublabel: 'retry không jitter', gx: -2.2, gy: 0.6, state: 'hot' },
              { id: 'ord', kind: 'app', label: 'Order (×3)', sublabel: '×9 tải!', gx: 0, gy: 0.6, state: 'hot' },
              { id: 'prm', kind: 'worker', label: 'Promo (×27!)', sublabel: 'CHẾT KHÔNG NGÓC DẬY', gx: 2.2, gy: 0.6, state: 'down', pill: { text: 'RETRY STORM 27×!', tone: 'bad' } },
            ],
            edges: [
              { id: 'e1', from: 'gw', to: 'ord', tone: 'bad', label: '×3' },
              { id: 'e2', from: 'ord', to: 'prm', tone: 'bad', label: '×27!' },
            ],
            flows: [{ edgeId: 'e2', kind: 'fail', count: 5, speed: 1.1 }],
          },
        },
        {
          shortLabel: { vi: 'Full Jitter', en: 'Full Jitter' },
          badge: { text: { vi: 'Kỹ thuật 1', en: 'Technique' }, tone: 'technique' },
          title: { vi: 'Timeout phân tầng + Retry chỉ 1 lớp kèm **Full Jitter**!', en: 'Budgeted Timeouts + Single-Layer Retry with **Full Jitter**!' },
          paragraphs: [
            {
              vi: '• Chỉ retry ở **1 tầng duy nhất** (thường sát nguồn lỗi hoặc Client với Retry Budget ≤ 10% lưu lượng).\n• Tuyệt đối không retry đồng đều (`1s, 2s, 4s`) vì hàng nghìn máy sẽ cùng đấm lại đúng cùng 1 mili-giây! Hãy rải đều bằng **Full Jitter**: `sleep = random(0, min(cap, base * 2^attempt))`.',
              en: '• Retry at **one layer only** with a Retry Budget (≤10%).\n• Never use synchronized backoff — spread retries randomly with **Full Jitter**: `random(0, min(cap, base * 2^attempt))`!',
            },
          ],
          codeCompare: {
            lang: 'ts',
            bad: `// ❌ Không timeout + Retry đồng loạt (Thundering Herd)!\nfor (let i = 0; i < 3; i++) {\n  try { return await fetch(url); } catch { await sleep(1000 * (i + 1)); }\n}`,
            good: `// ✅ Timeout cứng 800ms + Exponential Backoff kèm Full Jitter!\nconst delay = Math.random() * Math.min(4000, 200 * 2 ** attempt);\nconst res = await fetch(url, { signal: AbortSignal.timeout(800) });`,
          },
          metrics: [
            { label: { vi: 'HTTP Timeout', en: 'Timeout' }, value: '800 ms cứng', level: 'good' },
            { label: { vi: 'Đỉnh Retry', en: 'Retry Spike' }, value: 'Rải đều (Jitter)', level: 'good' },
          ],
          scene: {
            nodes: [
              { id: 'gw', kind: 'gateway', label: 'API Gateway', sublabel: 'timeout 2.5s', gx: -2.2, gy: 0.6, state: 'ok' },
              { id: 'ord', kind: 'app', label: 'Order Service', sublabel: '800ms + Jitter', gx: 0, gy: 0.6, state: 'active' },
              { id: 'prm', kind: 'worker', label: 'Promo Service', sublabel: 'có thời gian thở', gx: 2.2, gy: 0.6, state: 'warn' },
            ],
            edges: [
              { id: 'e1', from: 'gw', to: 'ord', tone: 'good' },
              { id: 'e2', from: 'ord', to: 'prm', tone: 'warn', label: '800ms + Jitter' },
            ],
            flows: [{ edgeId: 'e2', kind: 'request', count: 1, speed: 0.7 }],
          },
        },
        {
          shortLabel: { vi: 'Bulkhead', en: 'Bulkhead' },
          badge: { text: { vi: 'Kỹ thuật 2', en: 'Technique' }, tone: 'technique' },
          title: { vi: 'Bulkhead (Vách Ngăn Tàu Thủy): Thủng khoang Promo, khoang Thanh Toán vẫn nổi!', en: 'Bulkhead Isolation: Flood the Promo Compartment, Checkout Still Floats!' },
          analogy: {
            vi: 'Tàu biển hiện đại chia thân tàu thành nhiều **khoang kín nước (Bulkheads)**. Nếu 1 khoang đâm đá ngầm bị ngập, các khoang khác vẫn khô ráo và tàu tiếp tục chạy về cảng!',
            en: 'Ships divide their hull into watertight **Bulkheads**. If one compartment floods, the rest stay dry and the ship stays afloat!',
          },
          paragraphs: [
            {
              vi: 'Thay vì cho tất cả API dùng chung 1 pool 200 kết nối, hãy cấp **hạn mức đồng thời (Semaphore / Pool riêng)**: `Payment` có tối đa 140 slot, `Promo` chỉ được phép chiếm tối đa **20 slot**. Nếu `Promo` chết, tối đa chỉ 20 slot bị ảnh hưởng — **180 slot còn lại của Thanh toán và Giỏ hàng vẫn mượt 100%**!',
              en: 'Cap concurrency per downstream dependency: give `Promo` max **20 slots** so even a total `Promo` meltdown leaves **180 slots** untouched for Checkout!',
            },
          ],
          metrics: [
            { label: { vi: 'Khoang Promo', en: 'Promo Pool' }, value: 'Max 20 slots', level: 'warn' },
            { label: { vi: 'Khoang Checkout', en: 'Checkout Pool' }, value: '180 slots (100% OK)', level: 'good' },
          ],
          scene: {
            nodes: [
              { id: 'ord', kind: 'app', label: 'Order Service', sublabel: 'Bulkhead chia khoang', gx: -2.2, gy: 0.6, state: 'ok', badge: 'BULKHEAD' },
              { id: 'pay', kind: 'db', label: 'Payment (140)', sublabel: '100% khỏe mạnh ✓', gx: 1.5, gy: -0.6, state: 'ok', loadPct: 28 },
              { id: 'prm', kind: 'worker', label: 'Promo (20 max)', sublabel: 'cô lập sự cố!', gx: 1.5, gy: 1.5, state: 'hot', loadPct: 100 },
            ],
            edges: [
              { id: 'e1', from: 'ord', to: 'pay', tone: 'good', label: 'khoang riêng ✓' },
              { id: 'e2', from: 'ord', to: 'prm', tone: 'bad', dashed: true, label: 'chặn trần 20' },
            ],
            flows: [
              { edgeId: 'e1', kind: 'response', count: 3 },
              { edgeId: 'e2', kind: 'fail', count: 1 },
            ],
          },
        },
        {
          shortLabel: { vi: 'Circuit Breaker', en: 'Circuit Breaker' },
          badge: { text: { vi: 'Giải pháp', en: 'Fix' }, tone: 'fix' },
          title: { vi: 'Circuit Breaker (Cầu Dao Tự Ngắt): Fail-Fast trong 1 ms + Trả Fallback êm ái!', en: 'Circuit Breaker: Fail-Fast in 1 ms + Graceful Fallback!' },
          analogy: {
            vi: 'Giống **cầu dao điện trong nhà**: khi điều hòa chập điện, cầu dao tự ngắt `OPEN` ngay lập tức để bảo vệ cả căn nhà không cháy. 30 giây sau thử đóng nhẹ 1 nhánh (`HALF-OPEN`): hết chập thì đóng lại `CLOSED` bình thường!',
            en: 'Like a **home electrical breaker**: when an appliance shorts, it trips `OPEN` instantly to save the house. After 30s it probes (`HALF-OPEN`) with 1 test request — if healthy, it closes back to normal!',
          },
          paragraphs: [
            {
              vi: 'Khi tỷ lệ lỗi của `Promo Service` vượt 50% trong 10 giây, Circuit Breaker nhảy sang **`OPEN`**: mọi request tiếp theo **không thèm gọi sang Promo nữa** mà trả ngay **Fallback** (`voucher: []`) trong **1 ms**! Khách vẫn thanh toán xong trong 45 ms, còn `Promo` có 30 giây bình yên để khởi động lại.',
              en: 'Once error rate crosses 50%, the breaker trips **`OPEN`**: calls skip `Promo` completely and return a **graceful fallback** (`[]`) in **1 ms** — keeping Checkout fast while `Promo` recovers!',
            },
          ],
          changes: [
            { kind: 'add', text: { vi: 'Lắp Circuit Breaker 3 trạng thái (`CLOSED → OPEN → HALF-OPEN`)', en: 'Added 3-state Circuit Breaker (`CLOSED → OPEN → HALF-OPEN`)' } },
            { kind: 'mod', text: { vi: 'Checkout p99 về 45 ms (trả Fallback thay vì chờ 30s lỗi)', en: 'Checkout p99 restored to 45 ms via graceful fallback' } },
          ],
          metrics: [
            { label: { vi: 'Trạng thái cầu dao', en: 'Breaker State' }, value: 'OPEN → Fallback', level: 'good' },
            { label: { vi: 'Checkout p99', en: 'Checkout p99' }, value: '45 ms ✓', level: 'good' },
          ],
          scene: {
            nodes: [
              { id: 'ord', kind: 'app', label: 'Order Service', sublabel: '45 ms (Fallback [])', gx: -2.2, gy: 0.6, state: 'ok' },
              { id: 'cb', kind: 'gateway', label: 'Circuit Breaker', sublabel: 'OPEN (Fail-Fast 1ms)', gx: 0, gy: 0.6, state: 'active', badge: 'OPEN' },
              { id: 'prm', kind: 'worker', label: 'Promo Service', sublabel: 'đang hồi phục...', gx: 2.2, gy: 0.6, state: 'dim' },
            ],
            edges: [
              { id: 'e1', from: 'ord', to: 'cb', tone: 'good', bidirectional: true, label: '1ms fallback' },
              { id: 'e2', from: 'cb', to: 'prm', tone: 'dim', dashed: true, label: 'ngắt 30s' },
            ],
            flows: [{ edgeId: 'e1', kind: 'cache', count: 2 }],
          },
        },
        {
          shortLabel: { vi: 'Tổng Kết', en: 'Recap' },
          badge: { text: { vi: 'Tư duy cốt lõi', en: 'Recap' }, tone: 'recap' },
          title: { vi: '4 Tầng Phòng Thủ Cho Mọi Lời Gọi Mạng Production', en: '4 Defense Layers for Every Production Network Call' },
          paragraphs: [
            {
              vi: '1. **Timeout cứng** cho MỌI HTTP/gRPC/DB call.\n2. **Retry giới hạn + Full Jitter** (chỉ 1 tầng, không retry lỗi 4xx).\n3. **Bulkhead** tách khoang dịch vụ phụ khỏi luồng sinh tử.\n4. **Circuit Breaker + Fallback** (chấp nhận mất tính năng phụ để giữ lõi luôn chạy!).',
              en: '1. Strict **Timeouts** on every network call.\n2. Single-layer **Retries + Full Jitter**.\n3. **Bulkheads** isolating non-critical dependencies.\n4. **Circuit Breaker + Graceful Fallback**.',
            },
          ],
          metrics: [
            { label: { vi: 'Bán kính nổ', en: 'Blast Radius' }, value: 'Bị cô lập 100%', level: 'good' },
          ],
          scene: {
            nodes: [
              { id: 'a', kind: 'app', label: 'Timeout + Jitter', sublabel: 'lớp 1 & 2', gx: -1.8, gy: 0.6, state: 'ok' },
              { id: 'b', kind: 'gateway', label: 'Bulkhead + Breaker', sublabel: 'lớp 3 & 4', gx: 1.6, gy: 0.6, state: 'ok', badge: 'RESILIENT' },
            ],
            edges: [{ id: 'e1', from: 'a', to: 'b', tone: 'good' }],
            flows: [{ edgeId: 'e1', kind: 'response', count: 2 }],
          },
        },
      ],
    },

    // =========================================================================
    // LESSON 3: DOCKER & KUBERNETES DEPLOY MASTERY
    // =========================================================================
    {
      id: 'k8s-deploy-mastery',
      chapterId: 'resilience-k8s',
      title: { vi: 'Docker & Kubernetes: Deploy 0% 502, Probe & Canary Rollback', en: 'Docker & K8s Mastery: Zero-502 Deploys, Probes & Canary' },
      subtitle: {
        vi: 'Từ Dockerfile 1.2GB chạy root → Multi-stage 35MB, xóa sổ bão 502 Bad Gateway lúc deploy, tránh bẫy Liveness Probe và triển khai Canary.',
        en: 'Shrink 1.2GB root images to 35MB, eliminate 502 Bad Gateway storms during deploys, fix Liveness probe traps, and ship via Canary.',
      },
      duration: '10 min',
      level: 'Senior',
      goals: [
        { vi: 'Tối ưu Docker Multi-Stage Build (1.2GB → 35MB) và chạy quyền non-root an toàn', en: 'Optimize Multi-Stage Dockerfiles (1.2GB → 35MB) with non-root user' },
        { vi: 'Hiểu tại sao mỗi lần Deploy lại văng 502 Bad Gateway và sửa bằng `preStop` + Graceful Shutdown', en: 'Fix deploy-time 502 storms using `preStop` + Graceful Shutdown' },
        { vi: 'Phân biệt Readiness vs Liveness Probe và chiến lược Canary 5% Auto-Rollback', en: 'Master Readiness vs Liveness Probes and 5% Canary Auto-Rollback' },
      ],
      steps: [
        {
          shortLabel: { vi: 'Docker Béo & Root', en: 'Bloated Image' },
          badge: { text: { vi: 'Cạm bẫy 1', en: 'Problem' }, tone: 'problem' },
          title: { vi: 'Dockerfile ngây thơ: Image 1.2 GB, kéo chậm 40 giây & chạy bằng quyền `root`!', en: 'Naive Dockerfile: 1.2 GB image, 40s cold start, and running as `root`!' },
          paragraphs: [
            {
              vi: 'Dùng `FROM node:20` nguyên bản rồi chép cả `node_modules` dev, trình biên dịch C++, git vào production image khiến:\n1. Autoscale K8s kéo image mất **40 giây** (quá muộn khi traffic đột biến!).\n2. Image chứa đầy công cụ hacker ưa thích (`curl`, `bash`, `gcc`) và chạy quyền **`root`** — 1 lỗi RCE nhỏ là chiếm sạch container!',
              en: 'Shipping full build toolchains in production creates **1.2 GB images** that take 40s to autoscale and run as **`root`** with wide attack surface!',
            },
          ],
          codeCompare: {
            lang: 'dockerfile',
            bad: `# ❌ 1.2 GB + devDependencies + chạy quyền root!\nFROM node:20\nWORKDIR /app\nCOPY . .\nRUN npm install && npm run build\nCMD ["node", "dist/server.js"]`,
            good: `# ✅ Multi-Stage: Chỉ 42 MB + Non-root user -> Autoscale 3 giây!\nFROM node:20-alpine AS builder\nWORKDIR /app\nCOPY package*.json ./\nRUN npm ci && npm run build\n\nFROM node:20-alpine\nUSER node\nCOPY --from=builder /app/dist ./dist\nCMD ["node", "dist/server.js"]`,
          },
          metrics: [
            { label: { vi: 'Kích thước Image', en: 'Image Size' }, value: '1.2 GB → 42 MB', level: 'good' },
            { label: { vi: 'Kéo Pod mới', en: 'Cold Pull' }, value: '40s → 3s', level: 'good' },
          ],
          scene: {
            nodes: [
              { id: 'bld', kind: 'worker', label: 'Stage 1: Builder', sublabel: 'compile + prune', gx: -2.2, gy: 0.6, state: 'active' },
              { id: 'img', kind: 'app', label: 'Stage 2: Runtime', sublabel: '42 MB · USER node', gx: 0.1, gy: 0.6, state: 'ok', badge: '28× NHẸ HƠN' },
              { id: 'k8s', kind: 'cluster', label: 'K8s Nodes', sublabel: 'Autoscale 3s!', gx: 2.2, gy: 0.6, state: 'ok' },
            ],
            edges: [
              { id: 'e1', from: 'bld', to: 'img', tone: 'good', label: 'chỉ copy dist/' },
              { id: 'e2', from: 'img', to: 'k8s', tone: 'good', label: 'pull 3s' },
            ],
            flows: [{ edgeId: 'e2', kind: 'response', count: 2 }],
          },
        },
        {
          shortLabel: { vi: 'Bão 502 Deploy!', en: '502 Storm!' },
          badge: { text: { vi: 'Sự cố kinh điển', en: 'Problem' }, tone: 'problem' },
          title: { vi: 'Mỗi lần Deploy lên K8s là 500 khách hàng dính `502 Bad Gateway`!', en: 'Every K8s Deploy Drops 500 Live Requests with `502 Bad Gateway`!' },
          analogy: {
            vi: 'Quản lý tắt cầu dao rút điện máy tính tiền **trong khi khách đang quẹt thẻ**, còn bảo vệ ở cổng vẫn tiếp tục chỉ khách mới đi vào quầy vừa tắt điện trong 3 giây nữa!',
            en: 'Yanking the cashier’s power cord mid-swipe while the doorman keeps sending new customers to that closed lane for 3 more seconds!',
          },
          paragraphs: [
            {
              vi: 'Trên Kubernetes, khi tắt 1 Pod cũ, **2 việc xảy ra SONG SONG**:\n1. Kubelet gửi tín hiệu `SIGTERM` cho Pod (nếu app tắt ngay trong 10 ms → đứt phựt mọi request đang xử lý!).\n2. `kube-proxy` / Ingress Controller mất **1–3 giây** mới cập nhật xong bảng định tuyến để ngừng gửi traffic mới tới IP của Pod đó!\n→ Kết quả: 3 giây liền traffic mới vẫn chảy vào cái xác Pod đã đóng cổng → **Bão 502 Bad Gateway**!',
              en: 'In K8s, `SIGTERM` and Endpoint removal happen **in parallel**! If your app exits immediately while `kube-proxy`/Ingress takes 2s to remove its IP, live traffic keeps hitting a dead socket → **502 Bad Gateway storm**!',
            },
          ],
          metrics: [
            { label: { vi: 'Lỗi mỗi lần Deploy', en: 'Deploy 502s' }, value: '480 requests!', level: 'bad' },
            { label: { vi: 'Nguyên nhân', en: 'Root Cause' }, value: 'SIGTERM vs kube-proxy', level: 'bad' },
          ],
          scene: {
            nodes: [
              { id: 'lb', kind: 'lb', label: 'Ingress / LB', sublabel: 'chưa kịp gỡ IP (2s)', gx: -2.2, gy: 0.6, state: 'warn' },
              { id: 'old', kind: 'app', label: 'Pod Cũ (v1)', sublabel: 'tắt ngay sau 10ms!', gx: 1.4, gy: -0.6, state: 'down', pill: { text: '502 BAD GATEWAY!', tone: 'bad' } },
              { id: 'new', kind: 'app', label: 'Pod Mới (v2)', sublabel: 'đã sẵn sàng', gx: 1.4, gy: 1.5, state: 'ok' },
            ],
            edges: [
              { id: 'e1', from: 'lb', to: 'old', tone: 'bad', label: 'vẫn gửi vào xác Pod!' },
              { id: 'e2', from: 'lb', to: 'new', tone: 'good' },
            ],
            flows: [
              { edgeId: 'e1', kind: 'fail', count: 4 },
              { edgeId: 'e2', kind: 'request', count: 1 },
            ],
          },
        },
        {
          shortLabel: { vi: 'Graceful Drain', en: 'Graceful Drain' },
          badge: { text: { vi: 'Giải pháp', en: 'Fix' }, tone: 'fix' },
          title: { vi: 'Deploy 0% 502: `preStop: sleep 5` + Đóng kết nối êm ái (`server.close`)!', en: 'Zero-502 Deploys: `preStop: sleep 5` + Graceful In-Flight Drain!' },
          paragraphs: [
            {
              vi: 'Trình tự 3 bước tắt Pod không rớt 1 gói tin nào:\n1. Khai báo K8s `lifecycle.preStop: ["sleep", "5"]`: Pod tiếp tục nhận nốt request bay tới trong 5 giây chờ `kube-proxy`/Ingress **gỡ hoàn toàn IP ra khỏi bảng định tuyến**.\n2. Sau 5 giây, K8s gửi `SIGTERM`: App gọi `server.close()` (ngừng nhận mới, **chờ xử lý xong hết request đang dở**), rồi mới đóng DB Pool và thoát mã `0`!\n3. Đặt `terminationGracePeriodSeconds: 30` đủ rộng.',
              en: '1. `preStop: ["sleep", "5"]` keeps the Pod alive while Ingress removes its IP.\n2. On `SIGTERM`, `server.close()` drains all in-flight requests, closes DB pools, and exits `0`.\n3. Zero dropped connections!',
            },
          ],
          codeCompare: {
            lang: 'ts',
            bad: `// ❌ Không bắt SIGTERM -> K8s giết ngang khi đang xử lý đơn hàng!\napp.listen(3000);`,
            good: `// ✅ Kết hợp K8s preStop sleep 5s + Graceful Shutdown!\nprocess.on('SIGTERM', () => {\n  isShuttingDown = true; // Readiness trả 503\n  server.close(async () => {\n    await dbPool.end();  // Xả sạch in-flight xong mới đóng DB!\n    process.exit(0);\n  });\n});`,
          },
          changes: [
            { kind: 'add', text: { vi: 'Thêm `preStop: sleep 5` chờ Ingress gỡ IP hoàn toàn', en: 'Added `preStop: sleep 5` for endpoint propagation' } },
            { kind: 'add', text: { vi: 'Bắt `SIGTERM` xả sạch request đang chạy trước khi `exit(0)`', en: 'Handled `SIGTERM` to drain in-flight requests cleanly' } },
          ],
          metrics: [
            { label: { vi: 'Lỗi 502 lúc Deploy', en: 'Deploy 502s' }, value: '0 / 100,000 ✓', level: 'good' },
          ],
          scene: {
            nodes: [
              { id: 'lb', kind: 'lb', label: 'Ingress / LB', sublabel: 'gỡ IP v1 trước', gx: -2.2, gy: 0.6, state: 'ok' },
              { id: 'old', kind: 'app', label: 'Pod v1 (Draining)', sublabel: 'xử lý nốt → exit(0)', gx: 1.4, gy: -0.6, state: 'active', badge: 'DRAINING' },
              { id: 'new', kind: 'app', label: 'Pod v2 (Ready)', sublabel: 'nhận 100% tải mới', gx: 1.4, gy: 1.5, state: 'ok', badge: 'LIVE' },
            ],
            edges: [
              { id: 'e1', from: 'lb', to: 'old', tone: 'dim', dashed: true, label: 'đã ngắt mới' },
              { id: 'e2', from: 'lb', to: 'new', tone: 'good', label: '100% traffic' },
            ],
            flows: [{ edgeId: 'e2', kind: 'response', count: 3 }],
          },
        },
        {
          shortLabel: { vi: 'Bẫy Liveness', en: 'Probe Trap' },
          badge: { text: { vi: 'Cạm bẫy 2', en: 'Trap 2' }, tone: 'problem' },
          title: { vi: 'Bẫy chết người: Kiểm tra Database trong `Liveness Probe` → K8s tự giết toàn cụm!', en: 'The Deadly Probe Trap: Checking DB Inside `Liveness Probe` Kills Your Whole Cluster!' },
          paragraphs: [
            {
              vi: 'Rất nhiều kỹ sư nhầm lẫn 2 loại Probe của Kubernetes:\n• **Readiness Probe (`/ready`)**: "Tôi đã sẵn sàng nhận traffic chưa?" (Fail → chỉ **gỡ tạm khỏi Load Balancer**, KHÔNG restart).\n• **Liveness Probe (`/live`)**: "Tiến trình tôi có bị treo chết deadlock không?" (Fail → **K8s giết & restart Pod ngay lập tức**!).\n\nNếu bạn kiểm tra kết nối Postgres trong `/live`: khi Postgres chỉ chậm 3 giây, K8s tưởng tất cả 20 Pod bị treo nên **restart đồng loạt cả 20 Pod** → tạo bão khởi động đè chết luôn Postgres!',
              en: 'Never check external DB/Redis inside a **Liveness Probe**! If Postgres blips for 3 seconds, Liveness fails across all 20 Pods → K8s mass-restarts your entire fleet at once! Check DB only in **Readiness** (which pauses traffic without killing the process)!',
            },
          ],
          think: {
            question: {
              vi: 'Vậy endpoint `/live` (Liveness) nên làm gì là đúng nhất?',
              en: 'What should a `/live` (Liveness) endpoint check?',
            },
            answer: {
              vi: 'Chỉ kiểm tra **chính tiến trình App** còn phản hồi Event Loop (trả ngay `200 OK` trong 1 ms, **không đụng bất kỳ mạng/DB nào**). Còn `/ready` mới kiểm tra kết nối DB/Warm-up cache!',
              en: 'Only verify that the **app process itself** isn’t deadlocked (return `200 OK` with zero external calls). Reserve dependency checks for `/ready`!',
            },
          },
          metrics: [
            { label: { vi: '/live (Liveness)', en: 'Liveness' }, value: 'Chỉ check Process!', level: 'good' },
            { label: { vi: '/ready (Readiness)', en: 'Readiness' }, value: 'Check DB / Drain', level: 'good' },
          ],
          scene: {
            nodes: [
              { id: 'k8s', kind: 'gateway', label: 'Kubelet Probes', sublabel: 'tách /live & /ready', gx: -2.2, gy: 0.6, state: 'active' },
              { id: 'p1', kind: 'app', label: '/live (Process)', sublabel: '200 OK (no DB!)', gx: 1.4, gy: -0.6, state: 'ok', badge: 'NO RESTART' },
              { id: 'p2', kind: 'app', label: '/ready (Traffic)', sublabel: 'check DB + drain', gx: 1.4, gy: 1.5, state: 'ok', badge: 'LB GATE' },
            ],
            edges: [
              { id: 'e1', from: 'k8s', to: 'p1', tone: 'good', label: 'chống crash loop' },
              { id: 'e2', from: 'k8s', to: 'p2', tone: 'good', label: 'đóng/mở LB' },
            ],
            flows: [{ edgeId: 'e1', kind: 'response', count: 2 }],
          },
        },
        {
          shortLabel: { vi: 'Canary 5%', en: 'Canary 5%' },
          badge: { text: { vi: 'Triển khai an toàn', en: 'Technique' }, tone: 'technique' },
          title: { vi: 'Canary Release 5% + Auto-Rollback: Phát hiện bug trước khi 95% khách biết!', en: '5% Canary Release + Auto-Rollback: Catch Bugs Before 95% of Users Notice!' },
          analogy: {
            vi: 'Thợ mỏ ngày xưa mang **chim hoàng yến (Canary)** xuống hầm trước: chỉ cần chú chim có dấu hiệu mệt, cả đoàn lập tức quay ra an toàn!',
            en: 'Miners sent a **canary** into the tunnel first — if anything looks off, evacuate before putting the whole crew at risk!',
          },
          paragraphs: [
            {
              vi: 'Thay vì đẩy bản v2 ra 100% người dùng ngay lập tức, hãy chia **5% traffic** sang Canary v2 trong 10 phút và giám sát tự động: nếu tỷ lệ lỗi 5xx tăng > 0.5% hoặc p99 tăng > 30%, hệ thống (Argo Rollouts / Flagger) **tự động Rollback về 100% v1 trong 5 giây** mà kỹ sư không cần thức đêm!',
              en: 'Route just **5% of traffic** to v2 for 10 minutes. If 5xx > 0.5% or p99 spikes, Argo Rollouts automatically **rolls back to 100% v1 in 5 seconds** — capping blast radius at 5%!',
            },
          ],
          metrics: [
            { label: { vi: 'Bán kính ảnh hưởng', en: 'Blast Radius' }, value: 'Tối đa 5%', level: 'good' },
            { label: { vi: 'Tự động Rollback', en: 'Auto-Rollback' }, value: '5 giây ✓', level: 'good' },
          ],
          scene: {
            nodes: [
              { id: 'lb', kind: 'lb', label: 'Canary Router', sublabel: '95% v1 / 5% v2', gx: -2.2, gy: 0.6, state: 'active' },
              { id: 'v1', kind: 'cluster', label: 'Stable v1 (95%)', sublabel: '0.01% err ✓', gx: 1.5, gy: -0.6, state: 'ok', badge: '95%' },
              { id: 'v2', kind: 'app', label: 'Canary v2 (5%)', sublabel: 'soi 5xx & p99', gx: 1.5, gy: 1.5, state: 'active', badge: '5% TEST' },
            ],
            edges: [
              { id: 'e1', from: 'lb', to: 'v1', tone: 'good', label: '95% an toàn' },
              { id: 'e2', from: 'lb', to: 'v2', tone: 'warn', label: '5% dò lỗi' },
            ],
            flows: [
              { edgeId: 'e1', kind: 'response', count: 3 },
              { edgeId: 'e2', kind: 'request', count: 1 },
            ],
          },
        },
        {
          shortLabel: { vi: 'Tổng Kết', en: 'Recap' },
          badge: { text: { vi: 'Tư duy cốt lõi', en: 'Recap' }, tone: 'recap' },
          title: { vi: 'Checklist Deploy Production Không Mất Ngủ', en: 'Sleep-Soundly Production Deployment Checklist' },
          paragraphs: [
            {
              vi: '1. **Docker Multi-Stage + Non-Root** (< 60 MB, autoscale 3s).\n2. **`preStop: sleep 5` + `SIGTERM` Graceful Drain** (0% lỗi 502).\n3. **`/live` không đụng DB**, `/ready` mới check DB & drain.\n4. **Canary 5% → 25% → 100%** kèm **Feature Flags** để tắt tính năng lỗi trong 1 giây không cần deploy lại!',
              en: '1. **Multi-Stage Non-Root Docker** (< 60 MB).\n2. **`preStop` + `SIGTERM` Drain** (zero 502s).\n3. **DB-free `/live`** vs dependency-aware `/ready`.\n4. **Canary + Feature Flags** for 1-second kill-switches.',
            },
          ],
          metrics: [
            { label: { vi: 'Độ an toàn Deploy', en: 'Deploy Safety' }, value: 'Zero-Downtime ✓', level: 'good' },
          ],
          scene: {
            nodes: [
              { id: 'a', kind: 'worker', label: '42MB Non-Root', sublabel: 'Multi-stage', gx: -2.2, gy: 0.6, state: 'ok' },
              { id: 'b', kind: 'gateway', label: 'preStop + Drain', sublabel: '0% 502', gx: 0, gy: 0.6, state: 'ok' },
              { id: 'c', kind: 'cluster', label: 'Canary + Flags', sublabel: 'Rollback 5s', gx: 2.2, gy: 0.6, state: 'ok', badge: 'PRO' },
            ],
            edges: [
              { id: 'e1', from: 'a', to: 'b', tone: 'good' },
              { id: 'e2', from: 'b', to: 'c', tone: 'good' },
            ],
            flows: [{ edgeId: 'e2', kind: 'response', count: 2 }],
          },
        },
      ],
    },
  ],
};
