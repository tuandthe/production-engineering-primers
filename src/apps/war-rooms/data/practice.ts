import type { PracticeExercise } from '../types';

export const PRACTICE_EXERCISES: PracticeExercise[] = [
  {
    id: 'inc-pool-melting',
    kind: 'incident',
    topic: { vi: 'Database Pool', en: 'Database Pool' },
    level: 'Intermediate',
    duration: '3 min',
    title: { vi: 'Càng scale thêm Pod, Database càng chết nhanh', en: 'Scaling more pods is killing Postgres faster' },
    story: [
      {
        vi: 'Chiến dịch Flash Sale vừa nổ ra. Autoscaler nâng từ 4 Pod lên 16 Pod (mỗi Pod mở pool 25 connections). Toàn bộ ứng dụng lập tức bắn lỗi `FATAL: sorry, too many clients already`.',
        en: 'Flash Sale traffic spiked. HPA scaled from 4 to 16 pods (pool size 25 each). Immediately requests fail with `FATAL: sorry, too many clients already`.',
      },
      {
        vi: 'PostgreSQL đang cài `max_connections = 200` và 16 × 25 = 400 kết nối đang chen nhau kết nối vào DB.',
        en: 'Postgres has max_connections = 200 while 16 × 25 = 400 connections are fighting to connect.',
      },
    ],
    question: { vi: 'Bạn xử lý dứt điểm bằng cách nào?', en: 'What fixes the root cause?' },
    metrics: [
      { label: { vi: 'DB Connections', en: 'DB Connections' }, value: '200 / 200', level: 'bad' },
      { label: { vi: 'Error 500', en: 'Error 500' }, value: '48%', level: 'bad' },
      { label: { vi: 'P99 Latency', en: 'P99 Latency' }, value: '6,200 ms', level: 'bad' },
    ],
    scene: {
      nodes: [
        { id: 'u', kind: 'users', label: '12,000 req/s', gx: -2.2, gy: 1.2 },
        { id: 'app', kind: 'app', label: '16x App Pods', sublabel: '400 conns!', gx: -0.2, gy: 0.6, state: 'hot', loadPct: 88 },
        { id: 'db', kind: 'db', label: 'Postgres', sublabel: 'MAX 200!', gx: 2.0, gy: 0.3, state: 'hot', loadPct: 99, pill: { text: 'TOO MANY CLIENTS', tone: 'bad' } },
      ],
      edges: [
        { id: 'e1', from: 'u', to: 'app', tone: 'bad' },
        { id: 'e2', from: 'app', to: 'db', tone: 'bad', label: '400 > 200' },
      ],
      flows: [
        { edgeId: 'e1', kind: 'heavy', count: 4 },
        { edgeId: 'e2', kind: 'fail', count: 4 },
      ],
    },
    options: [
      {
        id: 'a',
        key: 'A',
        text: { vi: 'Tăng max_connections của Postgres lên 2.000', en: 'Raise Postgres max_connections to 2,000' },
        correct: false,
        explanation: {
          vi: 'Tăng lên 2.000 khiến Postgres fork 2.000 tiến trình OS (~15GB RAM) và nghẽn nặng do context switch CPU!',
          en: '2,000 Postgres backend processes waste ~15GB RAM and thrash CPU context switching.',
        },
      },
      {
        id: 'b',
        key: 'B',
        text: { vi: 'Đặt PgBouncer ở chế độ Transaction Pooling trước Postgres', en: 'Put PgBouncer in Transaction Pooling mode in front of Postgres' },
        correct: true,
        explanation: {
          vi: 'PgBouncer nhận toàn bộ 400 kết nối nhẹ từ 16 Pod và tái sử dụng linh hoạt trên đúng 30 kết nối thật tới Postgres. CPU giảm mạnh, lỗi 500 về 0%!',
          en: 'PgBouncer absorbs all 400 lightweight pod connections and multiplexes them across just 30 active Postgres connections.',
        },
        takeaway: { vi: 'BÀI HỌC: Luôn tách Client Connections khỏi Active DB Processes bằng Connection Pooler.', en: 'TAKEAWAY: Decouple pod count from Postgres processes with Transaction Pooling.' },
        afterMetrics: [
          { label: { vi: 'PgBouncer Clients', en: 'Client Conns' }, value: '400', level: 'good' },
          { label: { vi: 'Postgres Real', en: 'Postgres Real' }, value: '30 / 200', level: 'good' },
          { label: { vi: 'P99 Latency', en: 'P99 Latency' }, value: '34 ms', level: 'good' },
        ],
        afterScene: {
          nodes: [
            { id: 'u', kind: 'users', label: '12,000 req/s', gx: -2.4, gy: 1.2 },
            { id: 'app', kind: 'app', label: '16x App Pods', sublabel: '400 client', gx: -0.7, gy: 0.6, loadPct: 44 },
            { id: 'pgb', kind: 'gateway', label: 'PgBouncer', sublabel: 'TX Pool', gx: 1.0, gy: 0.4, color: 'green', state: 'new', pill: { text: '400 → 30 MUX ✓', tone: 'good' } },
            { id: 'db', kind: 'db', label: 'Postgres', sublabel: '30 active', gx: 2.6, gy: 0.2, loadPct: 48, state: 'active' },
          ],
          edges: [
            { id: 'e1', from: 'u', to: 'app', tone: 'good' },
            { id: 'e2', from: 'app', to: 'pgb', tone: 'good' },
            { id: 'e3', from: 'pgb', to: 'db', tone: 'good' },
          ],
          flows: [
            { edgeId: 'e1', kind: 'request', count: 3 },
            { edgeId: 'e2', kind: 'request', count: 3 },
            { edgeId: 'e3', kind: 'response', count: 2, reverse: true },
          ],
        },
      },
      {
        id: 'c',
        key: 'C',
        text: { vi: 'Thêm thêm 10 App Pods để san tải', en: 'Add 10 more app pods to spread load' },
        correct: false,
        explanation: {
          vi: 'Thêm Pod chỉ làm cộng thêm 250 kết nối nữa vào DB đang quá tải — làm sự cố tồi tệ hơn!',
          en: 'More pods multiply DB connection demand even further, worsening the outage.',
        },
      },
      {
        id: 'd',
        key: 'D',
        text: { vi: 'Đặt CDN trước các API POST tạo đơn hàng', en: 'Put a CDN in front of order POST endpoints' },
        correct: false,
        explanation: {
          vi: 'CDN không thể cache giao dịch ghi (POST tạo đơn) cá nhân hóa theo từng người dùng.',
          en: 'CDNs cannot cache personalized write POST transactions.',
        },
      },
    ],
    lessonRef: '#/war-rooms/learn/db-pool-exhaustion/1',
  },
  {
    id: 'inc-cache-stampede',
    kind: 'incident',
    topic: { vi: 'Caching', en: 'Caching' },
    level: 'Intermediate',
    duration: '3 min',
    title: { vi: 'Đúng 12:00:00 mỗi ngày, DB CPU vọt 100% trong 45 giây', en: 'Every day at 12:00:00, DB CPU hits 100% for 45 seconds' },
    story: [
      {
        vi: 'Trang chủ và danh mục hot đều được cache Redis với TTL cố định `3600s` được nạp cùng lúc lúc 11:00:00. Đúng 12:00:00 hàng nghìn key hết hạn đồng loạt → 8.000 request/s xuyên thẳng xuống Postgres.',
        en: 'Homepage and hot catalog keys all expire at the exact same second (12:00:00), sending 8,000 req/s straight into Postgres.',
      },
    ],
    question: { vi: 'Đâu là phương án giải quyết triệt để nhất?', en: 'Which fix eliminates both Stampede and Avalanche?' },
    metrics: [
      { label: { vi: 'Cache Hit', en: 'Cache Hit' }, value: '4%', level: 'bad' },
      { label: { vi: 'DB CPU', en: 'DB CPU' }, value: '100%', level: 'bad' },
      { label: { vi: 'P95 Latency', en: 'P95 Latency' }, value: '4,100 ms', level: 'bad' },
    ],
    scene: {
      nodes: [
        { id: 'u', kind: 'users', label: '8,000 req/s', gx: -2.2, gy: 1.1 },
        { id: 'c', kind: 'cache', label: 'Redis', sublabel: 'ALL TTL=0', gx: -0.1, gy: -0.6, state: 'down', pill: { text: 'AVALANCHE', tone: 'bad' } },
        { id: 'app', kind: 'app', label: 'API Cluster', gx: -0.1, gy: 1.0, state: 'warn', loadPct: 82 },
        { id: 'db', kind: 'db', label: 'Postgres', sublabel: '8,000 SQL/s!', gx: 2.1, gy: 0.4, state: 'hot', loadPct: 100 },
      ],
      edges: [
        { id: 'e1', from: 'u', to: 'app', tone: 'bad' },
        { id: 'e2', from: 'app', to: 'c', tone: 'bad', dashed: true },
        { id: 'e3', from: 'app', to: 'db', tone: 'bad' },
      ],
      flows: [
        { edgeId: 'e1', kind: 'heavy', count: 3 },
        { edgeId: 'e3', kind: 'fail', count: 5, speed: 0.85 },
      ],
    },
    options: [
      {
        id: 'a',
        key: 'A',
        text: { vi: 'Bật Singleflight + Random Jitter TTL (+0..300s) + SWR', en: 'Enable Singleflight coalescing + Random TTL Jitter + SWR' },
        correct: true,
        explanation: {
          vi: 'Jitter trải đều thời điểm hết hạn để không bao giờ rớt hàng loạt; Singleflight gom hàng nghìn cache-miss của cùng 1 key thành đúng 1 câu SQL!',
          en: 'TTL jitter spreads expirations smoothly over time, and Singleflight collapses concurrent misses per key into 1 DB query.',
        },
        afterMetrics: [
          { label: { vi: 'Cache Hit', en: 'Cache Hit' }, value: '99.4%', level: 'good' },
          { label: { vi: 'DB CPU', en: 'DB CPU' }, value: '19%', level: 'good' },
          { label: { vi: 'P95 Latency', en: 'P95 Latency' }, value: '16 ms', level: 'good' },
        ],
        afterScene: {
          nodes: [
            { id: 'u', kind: 'users', label: '8,000 req/s', gx: -2.2, gy: 1.1 },
            { id: 'c', kind: 'cache', label: 'Redis + Jitter', sublabel: '99.4% HIT', gx: -0.1, gy: -0.6, state: 'active', pill: { text: 'STAGGERED TTL ✓', tone: 'good' } },
            { id: 'app', kind: 'app', label: 'Singleflight API', gx: -0.1, gy: 1.0, color: 'green', state: 'active', loadPct: 32 },
            { id: 'db', kind: 'db', label: 'Postgres', sublabel: '19% CPU', gx: 2.1, gy: 0.4, loadPct: 19, state: 'active' },
          ],
          edges: [
            { id: 'e1', from: 'u', to: 'app', tone: 'good' },
            { id: 'e2', from: 'app', to: 'c', tone: 'good' },
            { id: 'e3', from: 'app', to: 'db', tone: 'dim', dashed: true, label: '1 SQL/key' },
          ],
          flows: [
            { edgeId: 'e1', kind: 'request', count: 3 },
            { edgeId: 'e2', kind: 'response', count: 3, reverse: true },
          ],
        },
      },
      {
        id: 'b',
        key: 'B',
        text: { vi: 'Tăng dung lượng ổ cứng SSD của Postgres', en: 'Add bigger SSD storage to Postgres' },
        correct: false,
        explanation: { vi: 'Nghẽn nằm ở CPU bị 8.000 câu SELECT trùng lặp đánh sập, không phải thiếu dung lượng ổ đĩa.', en: 'The bottleneck is CPU flooded by 8,000 duplicate queries, not disk capacity.' },
      },
      {
        id: 'c',
        key: 'C',
        text: { vi: 'Đổi toàn bộ Redis sang TTL = 24 giờ cùng lúc', en: 'Set all keys to expire together at 24h' },
        correct: false,
        explanation: { vi: 'Vẫn sẽ sập y hệt vào lúc 24 giờ sau khi tất cả cùng hết hạn đồng thời.', en: 'All keys still expire simultaneously 24 hours later.' },
      },
    ],
    lessonRef: '#/war-rooms/learn/cache-stampede/1',
  },
  {
    id: 'inc-deploy-502',
    kind: 'incident',
    topic: { vi: 'Kubernetes Deploy', en: 'K8s Deploy' },
    level: 'Senior',
    duration: '3 min',
    title: { vi: 'Mỗi lần deploy bản mới là nổ 300 lỗi 502 Bad Gateway', en: 'Every rolling deploy bursts 300 HTTP 502 errors' },
    story: [
      {
        vi: 'Team deploy 10 lần/ngày trên Kubernetes. Cứ mỗi lần Rolling Update thay Pod cũ, biểu đồ Grafana lại dựng cột đỏ 300 lỗi `502 Bad Gateway` kéo dài 3 giây.',
        en: 'Every Kubernetes rolling update triggers a 3-second spike of 300 HTTP 502 Bad Gateway errors.',
      },
    ],
    question: { vi: 'Cần bổ sung cấu hình nào để đạt Zero-Downtime Deploy?', en: 'Which change achieves true zero-downtime deploys?' },
    metrics: [
      { label: { vi: '502 / Deploy', en: '502 / Deploy' }, value: '310 errs', level: 'bad' },
      { label: { vi: 'Dropped Conn', en: 'Dropped Conn' }, value: '74 reqs', level: 'bad' },
    ],
    scene: {
      nodes: [
        { id: 'lb', kind: 'lb', label: 'Ingress LB', sublabel: 'routes to dying pod', gx: -1.8, gy: 0.6, state: 'warn' },
        { id: 'old', kind: 'k8s', label: 'Pod v1', sublabel: 'immediate exit', gx: 0.8, gy: -0.6, state: 'down', pill: { text: '502 RESET', tone: 'bad' } },
        { id: 'nw', kind: 'k8s', label: 'Pod v2', gx: 0.8, gy: 1.4, color: 'green' },
      ],
      edges: [
        { id: 'e1', from: 'lb', to: 'old', tone: 'bad' },
        { id: 'e2', from: 'lb', to: 'nw', tone: 'good' },
      ],
      flows: [{ edgeId: 'e1', kind: 'fail', count: 3 }],
    },
    options: [
      {
        id: 'a',
        key: 'A',
        text: { vi: 'Thêm preStop sleep 5s + bắt SIGTERM drain hết in-flight requests', en: 'Add preStop sleep 5s + handle SIGTERM to drain in-flight requests' },
        correct: true,
        explanation: {
          vi: 'preStop cho Ingress/kube-proxy 5 giây để gỡ IP Pod cũ ra khỏi bảng định tuyến trước khi Pod ngừng nhận kết nối mới và hoàn tất request đang dở.',
          en: 'preStop gives Ingress/kube-proxy 5s to remove the pod IP before SIGTERM closes the listener and drains active requests.',
        },
        afterMetrics: [
          { label: { vi: '502 / Deploy', en: '502 / Deploy' }, value: '0 errs ✓', level: 'good' },
          { label: { vi: 'Dropped Conn', en: 'Dropped Conn' }, value: '0 reqs', level: 'good' },
        ],
        afterScene: {
          nodes: [
            { id: 'lb', kind: 'lb', label: 'Ingress LB', sublabel: 'cleanly drained', gx: -1.8, gy: 0.6, state: 'active' },
            { id: 'old', kind: 'k8s', label: 'Pod v1', sublabel: 'drained 0 err', gx: 0.8, gy: -0.6, color: 'yellow', pill: { text: 'GRACEFUL ✓', tone: 'good' } },
            { id: 'nw', kind: 'k8s', label: 'Pod v2', sublabel: '100% live', gx: 0.8, gy: 1.4, color: 'green', state: 'active' },
          ],
          edges: [
            { id: 'e1', from: 'lb', to: 'old', tone: 'dim', dashed: true },
            { id: 'e2', from: 'lb', to: 'nw', tone: 'good' },
          ],
          flows: [{ edgeId: 'e2', kind: 'response', count: 3 }],
        },
      },
      {
        id: 'b',
        key: 'B',
        text: { vi: 'Giảm terminationGracePeriodSeconds xuống 1 giây', en: 'Lower terminationGracePeriodSeconds to 1s' },
        correct: false,
        explanation: { vi: 'Giảm xuống 1s khiến Kubelet bắn SIGKILL sớm hơn, cắt đứt thêm nhiều kết nối đang chạy!', en: 'That sends SIGKILL even sooner, dropping more live requests!' },
      },
      {
        id: 'c',
        key: 'C',
        text: { vi: 'Đổi chiến lược deploy sang Recreate', en: 'Switch deployment strategy to Recreate' },
        correct: false,
        explanation: { vi: 'Recreate tắt toàn bộ Pod cũ trước khi bật Pod mới → gây downtime hoàn toàn!', en: 'Recreate kills all pods before starting new ones, causing total downtime.' },
      },
    ],
    lessonRef: '#/war-rooms/learn/k8s-deploy-mastery/2',
  },
  {
    id: 'inc-migration-lock',
    kind: 'incident',
    topic: { vi: 'Schema Migration', en: 'Schema Migration' },
    level: 'Senior',
    duration: '3 min',
    title: { vi: 'Chạy ALTER TABLE thêm cột mới → Toàn bộ API treo cứng 504', en: 'Running ALTER TABLE froze all production API endpoints' },
    story: [
      {
        vi: 'Bạn vừa chạy `ALTER TABLE orders ADD COLUMN note TEXT NOT NULL DEFAULT ""` trong giờ hành chính. Ngay lập tức hàng nghìn lệnh SELECT và INSERT đều bị kẹt cứng!',
        en: 'You ran an ALTER TABLE on `orders` during peak hours without lock_timeout; thousands of SELECTs and INSERTs immediately froze.',
      },
    ],
    question: { vi: 'Hành động đúng nhất khi migrate bảng lớn trên Production?', en: 'What is the safe production migration procedure?' },
    metrics: [
      { label: { vi: 'Blocked Queries', en: 'Blocked Queries' }, value: '2,100', level: 'bad' },
      { label: { vi: 'API Health', en: 'API Health' }, value: '504 TIMEOUT', level: 'bad' },
    ],
    scene: {
      nodes: [
        { id: 'app', kind: 'app', label: 'API Fleet', sublabel: '2,100 waiting', gx: -1.6, gy: 0.6, state: 'hot' },
        { id: 'db', kind: 'db', label: 'orders (80M)', sublabel: 'ACCESS EXCL!', gx: 1.4, gy: 0.6, state: 'hot', loadPct: 96, pill: { text: 'LOCK QUEUE', tone: 'bad' } },
      ],
      edges: [{ id: 'e1', from: 'app', to: 'db', tone: 'bad', dashed: true }],
      flows: [{ edgeId: 'e1', kind: 'fail', count: 4 }],
    },
    options: [
      {
        id: 'a',
        key: 'A',
        text: { vi: 'Hủy ALTER ngay, đặt lock_timeout=2s + Expand-Contract (Nullable trước, Backfill lô nhỏ)', en: 'Cancel ALTER now, use lock_timeout=2s + Expand-Contract nullable column + batched backfill' },
        correct: true,
        explanation: {
          vi: 'Hủy ngay lệnh ALTER đang xếp hàng giải phóng 2.100 query trong 1 giây. Sau đó luôn dùng lock_timeout=2s + Expand-Contract để không bao giờ khóa bảng!',
          en: 'Canceling the queued ALTER immediately unblocks all 2,100 queries. Always enforce lock_timeout=2s and Expand-Contract.',
        },
        afterMetrics: [
          { label: { vi: 'Blocked Queries', en: 'Blocked Queries' }, value: '0 ✓', level: 'good' },
          { label: { vi: 'API Health', en: 'API Health' }, value: '200 OK', level: 'good' },
        ],
        afterScene: {
          nodes: [
            { id: 'app', kind: 'app', label: 'API Fleet', sublabel: 'flowing smoothly', gx: -1.6, gy: 0.6, color: 'green', state: 'active' },
            { id: 'db', kind: 'db', label: 'orders (80M)', sublabel: 'lock_timeout=2s', gx: 1.4, gy: 0.6, loadPct: 36, state: 'active', pill: { text: 'UNBLOCKED ✓', tone: 'good' } },
          ],
          edges: [{ id: 'e1', from: 'app', to: 'db', tone: 'good' }],
          flows: [{ edgeId: 'e1', kind: 'response', count: 3, reverse: true }],
        },
      },
      {
        id: 'b',
        key: 'B',
        text: { vi: 'Chờ thêm 15 phút để lệnh ALTER chạy xong', en: 'Wait another 15 minutes for ALTER to finish' },
        correct: false,
        explanation: { vi: 'Khách hàng đang bị 504 toàn bộ hệ thống — chờ đợi làm sập SLA nghiêm trọng.', en: 'Leaving production down with 504s for 15 minutes destroys SLA.' },
      },
    ],
    lessonRef: '#/war-rooms/learn/db-zero-downtime-migration/1',
  },
  {
    id: 'spof-checkout',
    kind: 'spof',
    topic: { vi: 'Reliability & SPOF', en: 'Reliability & SPOF' },
    level: 'Beginner',
    duration: '2 min',
    title: { vi: 'Chỉ điểm 2 tử huyệt (SPOF) trong cụm thanh toán', en: 'Find the 2 Single Points of Failure in Checkout' },
    prompt: {
      vi: 'Click trực tiếp vào các khối trên sơ đồ (hoặc nút bên dưới) để làm sập thử từng thành phần. Tìm ra 2 thành phần mà khi chết sẽ kéo sập 100% hệ thống thanh toán!',
      en: 'Click directly on any isometric node to knock it offline. Find the 2 components whose failure takes down 100% of Checkout.',
    },
    spofNodeIds: ['lb', 'db'],
    baseMetrics: [
      { label: { vi: 'Requests Served', en: 'Requests Served' }, value: '100%', level: 'good' },
      { label: { vi: 'App Pods Healthy', en: 'Pods Serving' }, value: '2 / 2', level: 'good' },
    ],
    baseScene: {
      nodes: [
        { id: 'u', kind: 'users', label: '50,000 users', gx: -2.4, gy: 1.5 },
        { id: 'lb', kind: 'lb', label: 'Load Balancer', gx: -0.9, gy: 0.7, clickable: true },
        { id: 'a1', kind: 'app', label: 'App A', gx: 0.6, gy: -0.6, loadPct: 45, clickable: true },
        { id: 'a2', kind: 'app', label: 'App B', gx: 0.8, gy: 1.2, loadPct: 45, clickable: true },
        { id: 'db', kind: 'db', label: 'Primary DB', gx: 2.4, gy: 0.2, loadPct: 50, clickable: true },
      ],
      edges: [
        { id: 'e1', from: 'u', to: 'lb', tone: 'good' },
        { id: 'e2', from: 'lb', to: 'a1', tone: 'good' },
        { id: 'e3', from: 'lb', to: 'a2', tone: 'good' },
        { id: 'e4', from: 'a1', to: 'db', tone: 'good' },
        { id: 'e5', from: 'a2', to: 'db', tone: 'good' },
      ],
      flows: [
        { edgeId: 'e1', kind: 'request', count: 2 },
        { edgeId: 'e2', kind: 'request', count: 1 },
        { edgeId: 'e3', kind: 'request', count: 1 },
        { edgeId: 'e4', kind: 'response', count: 1, reverse: true },
        { edgeId: 'e5', kind: 'response', count: 1, reverse: true },
      ],
    },
    nodeImpact: {
      lb: {
        isSpof: true,
        title: { vi: '✓ Load Balancer là một Single Point of Failure!', en: '✓ Load Balancer is a Single Point of Failure!' },
        explanation: {
          vi: 'Mọi request đều đi qua 1 hộp LB duy nhất. Dù App A và App B còn sống nguyên, không ai chạm tới được chúng. Giải pháp: chạy cặp LB Active-Standby dùng chung Virtual IP / Anycast.',
          en: 'Every packet enters through this single LB. Even though App A and B are healthy, zero traffic reaches them. Fix: Active-Standby LB with floating VIP.',
        },
        metrics: [
          { label: { vi: 'Requests Served', en: 'Requests Served' }, value: '0% (OUTAGE)', level: 'bad' },
          { label: { vi: 'App Pods Healthy', en: 'Pods Serving' }, value: '0 / 2', level: 'bad' },
        ],
        downNodeIds: ['a1', 'a2', 'db'],
      },
      a1: {
        isSpof: false,
        title: { vi: 'App A KHÔNG phải tử huyệt', en: 'App A is NOT a single point of failure' },
        explanation: {
          vi: 'Khi App A sập, Load Balancer phát hiện healthcheck fail và chuyển 100% traffic sang App B. Hệ thống vẫn phục vụ 100% (chỉ tải App B tăng lên 90%).',
          en: 'Load Balancer shifts all traffic to App B. Service stays 100% online at higher CPU.',
        },
        metrics: [
          { label: { vi: 'Requests Served', en: 'Requests Served' }, value: '100% ✓', level: 'good' },
          { label: { vi: 'App Pods Healthy', en: 'Pods Serving' }, value: '1 / 2', level: 'warn' },
        ],
        downNodeIds: [],
      },
      a2: {
        isSpof: false,
        title: { vi: 'App B KHÔNG phải tử huyệt', en: 'App B is NOT a single point of failure' },
        explanation: {
          vi: 'App A lập tức gánh toàn bộ traffic còn lại mà người dùng không thấy downtime.',
          en: 'App A absorbs the remaining load seamlessly with zero downtime.',
        },
        metrics: [
          { label: { vi: 'Requests Served', en: 'Requests Served' }, value: '100% ✓', level: 'good' },
          { label: { vi: 'App Pods Healthy', en: 'Pods Serving' }, value: '1 / 2', level: 'warn' },
        ],
        downNodeIds: [],
      },
      db: {
        isSpof: true,
        title: { vi: '✓ Primary DB là một Single Point of Failure!', en: '✓ Primary DB is a Single Point of Failure!' },
        explanation: {
          vi: 'Chỉ có 1 nút DB duy nhất không có Standby Replica khác AZ → DB chết là toàn bộ ứng dụng tê liệt. Giải pháp: Multi-AZ Synchronous/Async Standby với Automatic Failover (Patroni / RDS Multi-AZ).',
          en: 'A single DB node without a Multi-AZ standby brings down every write and read. Fix: Multi-AZ Standby with automatic failover.',
        },
        metrics: [
          { label: { vi: 'Requests Served', en: 'Requests Served' }, value: '0% (DB DOWN)', level: 'bad' },
          { label: { vi: 'App Pods Healthy', en: 'Pods Serving' }, value: '0 / 2', level: 'bad' },
        ],
        downNodeIds: ['a1', 'a2'],
      },
    },
    lessonRef: '#/war-rooms/learn/cascading-circuit-breaker/1',
  },
  {
    id: 'spof-single-redis',
    kind: 'spof',
    topic: { vi: 'Caching & Sessions', en: 'Caching & Sessions' },
    level: 'Intermediate',
    duration: '2 min',
    title: { vi: 'Tìm điểm nghẽn làm sập đăng nhập khi Redis đơn bị restart', en: 'Find what breaks login when a single Redis node restarts' },
    prompt: {
      vi: 'Hệ thống đang lưu toàn bộ Session đăng nhập và Rate Limit vào 1 node Redis duy nhất. Click thử từng node để xác định tử huyệt!',
      en: 'Auth sessions and rate limits live on a single Redis instance. Click nodes to locate the SPOF.',
    },
    spofNodeIds: ['rd'],
    baseMetrics: [
      { label: { vi: 'Auth Success', en: 'Auth Success' }, value: '100%', level: 'good' },
      { label: { vi: 'Active Sessions', en: 'Sessions' }, value: '140,000', level: 'good' },
    ],
    baseScene: {
      nodes: [
        { id: 'u', kind: 'users', label: '140k Users', gx: -2.2, gy: 1.2 },
        { id: 'a1', kind: 'app', label: 'Auth Pod 1', gx: -0.3, gy: -0.4, loadPct: 34, clickable: true },
        { id: 'a2', kind: 'app', label: 'Auth Pod 2', gx: -0.3, gy: 1.4, loadPct: 36, clickable: true },
        { id: 'rd', kind: 'cache', label: 'Single Redis', sublabel: 'no replica', gx: 1.9, gy: 0.5, loadPct: 40, clickable: true },
      ],
      edges: [
        { id: 'e1', from: 'u', to: 'a1', tone: 'good' },
        { id: 'e2', from: 'u', to: 'a2', tone: 'good' },
        { id: 'e3', from: 'a1', to: 'rd', tone: 'good' },
        { id: 'e4', from: 'a2', to: 'rd', tone: 'good' },
      ],
      flows: [
        { edgeId: 'e1', kind: 'request', count: 2 },
        { edgeId: 'e3', kind: 'response', count: 1, reverse: true },
      ],
    },
    nodeImpact: {
      a1: {
        isSpof: false,
        title: { vi: 'Auth Pod 1 có dự phòng', en: 'Auth Pod 1 is redundant' },
        explanation: { vi: 'Auth Pod 2 vẫn gánh toàn bộ yêu cầu đăng nhập bình thường.', en: 'Auth Pod 2 handles all login traffic smoothly.' },
        metrics: [
          { label: { vi: 'Auth Success', en: 'Auth Success' }, value: '100% ✓', level: 'good' },
          { label: { vi: 'Active Sessions', en: 'Sessions' }, value: '140,000', level: 'good' },
        ],
        downNodeIds: [],
      },
      a2: {
        isSpof: false,
        title: { vi: 'Auth Pod 2 có dự phòng', en: 'Auth Pod 2 is redundant' },
        explanation: { vi: 'Auth Pod 1 gánh toàn bộ traffic còn lại.', en: 'Auth Pod 1 serves all traffic.' },
        metrics: [
          { label: { vi: 'Auth Success', en: 'Auth Success' }, value: '100% ✓', level: 'good' },
          { label: { vi: 'Active Sessions', en: 'Sessions' }, value: '140,000', level: 'good' },
        ],
        downNodeIds: [],
      },
      rd: {
        isSpof: true,
        title: { vi: '✓ Single Redis là SPOF chí mạng!', en: '✓ Single Redis is a critical SPOF!' },
        explanation: {
          vi: '140.000 người dùng bị văng đăng nhập đồng loạt và mọi API báo 500 vì không kiểm tra được session. Giải pháp: Redis Sentinel / Cluster Multi-AZ kèm AOF persistence.',
          en: 'All 140,000 users get logged out simultaneously. Fix: Redis Sentinel or Cluster across AZs with AOF.',
        },
        metrics: [
          { label: { vi: 'Auth Success', en: 'Auth Success' }, value: '0% (LOGGED OUT)', level: 'bad' },
          { label: { vi: 'Active Sessions', en: 'Sessions' }, value: '0 (WIPED)', level: 'bad' },
        ],
        downNodeIds: ['a1', 'a2'],
      },
    },
    lessonRef: '#/war-rooms/learn/jwt-refresh-rotation/1',
  },
  {
    id: 'math-pool-capacity',
    kind: 'math',
    topic: { vi: 'Capacity Math', en: 'Capacity Math' },
    level: 'Intermediate',
    duration: '4 min',
    title: { vi: 'Tính Nhanh Connection Pool, SLA & RAM Cache', en: 'Production Math: Pools, SLA Nines & Cache RAM' },
    intro: {
      vi: 'Ước lượng nhanh trên giấy ăn (Napkin Math) giúp bạn tránh sập production trước khi viết một dòng config nào.',
      en: 'Fast napkin math prevents production outages before you ship a single config change.',
    },
    questions: [
      {
        prompt: {
          vi: 'Hệ thống có 12 Pod API, mỗi Pod để `pool_size = 25`. Nếu KHÔNG dùng PgBouncer, tổng số kết nối tối đa tới PostgreSQL là bao nhiêu?',
          en: 'With 12 API pods and pool_size = 25 (no PgBouncer), what is the max DB connection count?',
        },
        choices: ['120 connections', '250 connections', '300 connections', '600 connections'],
        answerIdx: 2,
        formula: {
          vi: '12 pods × 25 connections/pod = 300 connections. Vượt ngưỡng mặc định max_connections = 100 của Postgres gấp 3 lần!',
          en: '12 × 25 = 300 connections — 3× higher than default Postgres max_connections (100)!',
        },
      },
      {
        prompt: {
          vi: 'Một dịch vụ cam kết SLA 99.95% (ba số chín rưỡi). Thời gian downtime tối đa cho phép trong cả 1 năm (525.600 phút) là bao lâu?',
          en: 'At 99.95% SLA, what is the maximum allowed downtime across a full year (525,600 mins)?',
        },
        choices: ['~52 phút/năm', '~4 giờ 22 phút/năm', '~8 giờ 45 phút/năm', '~36 giờ/năm'],
        answerIdx: 1,
        formula: {
          vi: '0.05% × 525,600 phút = 262.8 phút ≈ 4 giờ 22 phút mỗi năm (chỉ ~22 phút/tháng!).',
          en: '0.0005 × 525,600 mins = 262.8 mins ≈ 4h 22m per year (~22 mins/month).',
        },
      },
      {
        prompt: {
          vi: 'Bạn cần cache 10 triệu phiên người dùng (mỗi object ~1 KB kể cả overhead Redis). Cần tối thiểu bao nhiêu RAM Redis (chưa tính replica)?',
          en: 'Caching 10 million user sessions (~1 KB each including Redis overhead) requires how much primary RAM?',
        },
        choices: ['~1 GB', '~10 GB', '~100 GB', '~500 MB'],
        answerIdx: 1,
        formula: {
          vi: '10,000,000 × 1 KB ≈ 10 GB. Trong thực tế nên cấp ~16 GB để chừa 30-40% headroom cho fork BGSAVE/AOF.',
          en: '10M × 1 KB ≈ 10 GB (provision ~16 GB for BGSAVE copy-on-write headroom).',
        },
      },
    ],
    lessonRef: '#/war-rooms/learn/db-pool-exhaustion/1',
  },
  {
    id: 'quiz-production-reflex',
    kind: 'quiz',
    topic: { vi: 'Production Reflex', en: 'Production Reflex' },
    level: 'Intermediate',
    duration: '3 min',
    title: { vi: 'Phản Xạ Xử Lý Sự Cố Thực Chiến (Quick Check)', en: 'Production Outage Reflex Quiz' },
    questions: [
      {
        prompt: {
          vi: 'Câu lệnh nào giúp tạo Index trên bảng 50 triệu dòng trong PostgreSQL mà KHÔNG chặn các lệnh INSERT/UPDATE?',
          en: 'Which Postgres statement creates an index on a 50M-row table WITHOUT blocking writes?',
        },
        choices: [
          'CREATE INDEX idx_orders ON orders(user_id);',
          'CREATE INDEX CONCURRENTLY idx_orders ON orders(user_id);',
          'ALTER TABLE orders ADD INDEX (user_id);',
          'REINDEX TABLE orders;',
        ],
        answerIdx: 1,
        formula: {
          vi: 'CREATE INDEX CONCURRENTLY quét 2 lượt mà không giữ SHARE lock chặn ghi dữ liệu production.',
          en: 'CREATE INDEX CONCURRENTLY builds the index in two passes without blocking concurrent writes.',
        },
      },
      {
        prompt: {
          vi: 'Để chống Double-Spend khi 2 request rút tiền tới cùng 1 millisecond, giải pháp an toàn nhất tại tầng Database là gì?',
          en: 'What is the safest DB-layer protection against millisecond-close double-spend requests?',
        },
        choices: [
          'Đọc SELECT balance rồi kiểm tra if (balance >= amt) trong Node.js',
          'Dùng UPDATE wallets SET balance = balance - $amt WHERE id = $id AND balance >= $amt',
          'Đặt setTimeout(500ms) trên Frontend nút bấm',
          'Lưu số dư bằng kiểu DOUBLE',
        ],
        answerIdx: 1,
        formula: {
          vi: 'Conditional Atomic UPDATE kết hợp khóa dòng tự nhiên của DB cùng bảng Idempotency-Key UNIQUE loại bỏ hoàn toàn race condition.',
          en: 'Conditional atomic UPDATE + UNIQUE Idempotency-Key eliminates TOCTOU race conditions completely.',
        },
      },
      {
        prompt: {
          vi: 'Tại sao KHÔNG được đặt câu kiểm tra `SELECT 1` vào Database bên trong Kubernetes Liveness Probe?',
          en: 'Why must you NEVER run a DB `SELECT 1` inside a Kubernetes Liveness Probe?',
        },
        choices: [
          'Vì Kubelet không hỗ trợ HTTP GET',
          'Vì khi DB lag vài giây, Kubelet sẽ giết & restart đồng loạt toàn bộ Pod gây sập dây chuyền',
          'Vì SELECT 1 tốn quá nhiều bộ nhớ đĩa',
          'Vì Liveness Probe chỉ chạy 1 lần lúc khởi động',
        ],
        answerIdx: 1,
        formula: {
          vi: 'Liveness fail = Kubelet bắn SIGKILL restart container. Chỉ kiểm tra dependency ngoài trong Readiness Probe!',
          en: 'Failing Liveness kills containers; check external dependencies only in Readiness Probes.',
        },
      },
    ],
    lessonRef: '#/war-rooms/learn/k8s-deploy-mastery/4',
  },
  {
    id: 'inc-fe-self-ddos',
    kind: 'incident',
    topic: { vi: 'Frontend / API', en: 'Frontend / API' },
    level: 'Beginner',
    duration: '3 min',
    title: { vi: 'Người dùng vừa gõ ô tìm kiếm — Trình duyệt tự DDoS Backend 60 req/s & hiển thị sai kết quả!', en: 'Typing in the Search Box Triggers a Frontend Self-DDoS & Stale Results!' },
    story: [
      {
        vi: 'Mỗi lần khách gõ "iphone 17 pro", Frontend bắn 13 request `GET /search?q=...` không có Debounce và không hủy request cũ. Kết quả của chữ "ip" về **chậm hơn** "iphone 17" và **ghi đè lên màn hình**!',
        en: 'Every keystroke fires `GET /search` without debouncing or cancellation. The slower response for `"ip"` arrives AFTER `"iphone 17"` and overwrites the screen!',
      },
    ],
    question: { vi: 'Bộ đôi kỹ thuật nào trị dứt điểm cả Self-DDoS lẫn Race Condition trên UI?', en: 'Which duo fixes both the request storm and stale UI overwrite?' },
    metrics: [
      { label: { vi: 'API / 1 lần gõ', en: 'Reqs / Search' }, value: '13 reqs!', level: 'bad' },
      { label: { vi: 'Kết quả hiển thị', en: 'Displayed Data' }, value: 'Sai (Stale)!', level: 'bad' },
    ],
    scene: {
      nodes: [
        { id: 'fe', kind: 'client', label: 'Search Box', sublabel: '13 keystrokes!', gx: -2, gy: 0.6, state: 'hot', pill: { text: 'STALE OVERWRITE!', tone: 'bad' } },
        { id: 'api', kind: 'app', label: 'Search API', sublabel: 'CPU 94%', gx: 1.6, gy: 0.6, state: 'hot', loadPct: 94 },
      ],
      edges: [{ id: 'e1', from: 'fe', to: 'api', tone: 'bad', label: '13× không hủy' }],
      flows: [{ edgeId: 'e1', kind: 'fail', count: 5 }],
    },
    options: [
      {
        id: 'a',
        key: 'A',
        text: { vi: 'Debounce 300ms + hủy request cũ bằng `AbortController`', en: 'Debounce 300ms + cancel in-flight calls via `AbortController`' },
        correct: true,
        explanation: {
          vi: 'Debounce 300ms giảm 90% lượng request thừa; `AbortController.abort()` cắt ngay request cũ khi người dùng gõ tiếp nên không bao giờ xảy ra ghi đè kết quả cũ!',
          en: '300ms debouncing cuts 90% of wasted requests, and `AbortController` cancels stale calls so older responses never overwrite newer ones!',
        },
        takeaway: { vi: 'BÀI HỌC: Mọi ô tìm kiếm & `useEffect` fetch dữ liệu đều cần Debounce + AbortController.', en: 'TAKEAWAY: Pair Debounce with AbortController on every live search or filter fetch.' },
        afterMetrics: [
          { label: { vi: 'API / 1 lần gõ', en: 'Reqs / Search' }, value: '1 req ✓', level: 'good' },
          { label: { vi: 'Kết quả hiển thị', en: 'Displayed Data' }, value: '100% Chính xác', level: 'good' },
        ],
        afterScene: {
          nodes: [
            { id: 'fe', kind: 'client', label: 'Search Box', sublabel: '300ms + Abort()', gx: -2, gy: 0.6, state: 'ok', pill: { text: 'CLEAN 1 REQ ✓', tone: 'good' } },
            { id: 'api', kind: 'app', label: 'Search API', sublabel: 'CPU 14%', gx: 1.6, gy: 0.6, state: 'ok', loadPct: 14 },
          ],
          edges: [{ id: 'e1', from: 'fe', to: 'api', tone: 'good', label: '1 req duy nhất' }],
          flows: [{ edgeId: 'e1', kind: 'response', count: 1 }],
        },
      },
      {
        id: 'b',
        key: 'B',
        text: { vi: 'Nâng cấp gấp 10 lần số lượng Backend Server', en: 'Scale backend servers 10×' },
        correct: false,
        explanation: { vi: 'Đốt 10× tiền server nhưng vẫn KHÔNG chữa được lỗi Race Condition hiển thị sai kết quả trên trình duyệt!', en: '10× more servers still won’t fix stale out-of-order responses overwriting the UI!' },
      },
      {
        id: 'c',
        key: 'C',
        text: { vi: 'Lưu toàn bộ kết quả vào `localStorage`', en: 'Cache everything in `localStorage`' },
        correct: false,
        explanation: { vi: 'Không chặn được 13 request song song khi khách tìm từ khóa mới và làm đầy hạn mức 5MB trình duyệt.', en: 'Does not stop concurrent requests on new search queries.' },
      },
    ],
    lessonRef: '#/war-rooms/learn/frontend-production-pain/2',
  },
  {
    id: 'inc-idor-breach',
    kind: 'incident',
    topic: { vi: 'Security OWASP #1', en: 'Security OWASP #1' },
    level: 'Beginner',
    duration: '3 min',
    title: { vi: 'Khách báo đổi số trên URL `/invoices/1043` xem được hóa đơn của người lạ!', en: 'User changed `/invoices/1043` in URL and saw a stranger’s invoice!' },
    story: [
      {
        vi: 'Endpoint `GET /api/invoices/:id` đã có middleware `requireAuth` kiểm tra JWT hợp lệ, nhưng hacker vẫn tải được 50,000 hóa đơn chỉ bằng cách tăng dần `:id`.',
        en: '`GET /api/invoices/:id` checks valid JWT auth, yet an attacker scraped 50,000 invoices by incrementing `:id`.',
      },
    ],
    question: { vi: 'Cách vá triệt để lỗ hổng IDOR/BOLA này là gì?', en: 'What permanently fixes this IDOR/BOLA vulnerability?' },
    metrics: [
      { label: { vi: 'Lỗ hổng', en: 'Vulnerability' }, value: 'OWASP API #1', level: 'bad' },
      { label: { vi: 'Dữ liệu lộ', en: 'Leaked Rows' }, value: '50,000!', level: 'bad' },
    ],
    scene: {
      nodes: [
        { id: 'atk', kind: 'client', label: 'User #7 (JWT OK)', sublabel: 'GET /invoices/1043', gx: -2.1, gy: 0.6, state: 'hot' },
        { id: 'api', kind: 'app', label: 'Invoice API', sublabel: 'WHERE id = $1', gx: 0, gy: 0.6, state: 'hot', pill: { text: 'IDOR LEAK!', tone: 'bad' } },
        { id: 'db', kind: 'db', label: 'Invoices DB', sublabel: 'Owner = User #99!', gx: 2.1, gy: 0.6, state: 'warn' },
      ],
      edges: [
        { id: 'e1', from: 'atk', to: 'api', tone: 'bad' },
        { id: 'e2', from: 'api', to: 'db', tone: 'bad' },
      ],
      flows: [{ edgeId: 'e2', kind: 'fail', count: 3 }],
    },
    options: [
      {
        id: 'a',
        key: 'A',
        text: { vi: 'Ràng buộc `AND user_id = req.user.id` ngay trong câu SQL (kết hợp Postgres RLS)', en: 'Scope every query with `AND user_id = req.user.id` (plus Postgres RLS)' },
        correct: true,
        explanation: {
          vi: 'Xác thực (Authentication) KHÔNG thay thế được Phân quyền đối tượng (Authorization). Ràng buộc `AND user_id = $authUserId` ngay tại DB đảm bảo không ai đọc được dòng của người khác!',
          en: 'Authentication is NOT Authorization! Scoping queries by `owner_id`/`tenant_id` in SQL (and RLS) permanently closes IDOR.',
        },
        afterMetrics: [
          { label: { vi: 'Truy cập trái phép', en: 'Unauthorized' }, value: '404 Blocked ✓', level: 'good' },
          { label: { vi: 'Dữ liệu lộ', en: 'Leaked Rows' }, value: '0', level: 'good' },
        ],
        afterScene: {
          nodes: [
            { id: 'atk', kind: 'client', label: 'User #7', sublabel: 'GET /invoices/1043', gx: -2.1, gy: 0.6, state: 'warn' },
            { id: 'api', kind: 'gateway', label: 'Scoped AuthZ', sublabel: 'id=$1 & uid=7', gx: 0, gy: 0.6, state: 'ok', pill: { text: '404 BLOCKED ✓', tone: 'good' } },
            { id: 'db', kind: 'db', label: 'Invoices DB', sublabel: 'An toàn 100%', gx: 2.1, gy: 0.6, state: 'ok' },
          ],
          edges: [
            { id: 'e1', from: 'atk', to: 'api', tone: 'warn' },
            { id: 'e2', from: 'api', to: 'db', tone: 'good' },
          ],
          flows: [{ edgeId: 'e2', kind: 'response', count: 1 }],
        },
      },
      {
        id: 'b',
        key: 'B',
        text: { vi: 'Chỉ cần đổi ID sang UUID ngẫu nhiên là đủ, không cần kiểm tra quyền sở hữu', en: 'Just switch integer IDs to UUIDs without ownership checks' },
        correct: false,
        explanation: { vi: 'UUID giúp khó đoán hơn nhưng KHÔNG phải phân quyền! Nếu UUID bị lộ qua log/email/URL chia sẻ, hacker vẫn mở được ngay!', en: 'UUIDs add obscurity, NOT authorization — any leaked UUID still exposes private data!' },
      },
    ],
    lessonRef: '#/war-rooms/learn/owasp-idor-injection/1',
  },
  {
    id: 'inc-replication-lag',
    kind: 'incident',
    topic: { vi: 'DB Replication', en: 'DB Replication' },
    level: 'Intermediate',
    duration: '3 min',
    title: { vi: 'Sau khi tách Read Replica: User bấm Lưu hồ sơ rồi F5 thấy dữ liệu cũ biến mất!', en: 'After Adding Read Replicas: Users Click Save, Refresh, and See Stale Data!' },
    story: [
      {
        vi: 'Team vừa tách 90% lệnh `SELECT` sang Postgres Read Replica để giảm tải Primary. Khách hàng liên tục khiếu nại vừa cập nhật địa chỉ giao hàng, tải lại trang ngay sau 50ms thì thấy vẫn là địa chỉ cũ!',
        en: 'After offloading 90% of `SELECT`s to a Read Replica, users complain their saved shipping address reverts to the old one on immediate page reload.',
      },
    ],
    question: { vi: 'Giải pháp nào xử lý triệt để mà vẫn giữ 90% tải đọc trên Replica?', en: 'Which fix guarantees fresh self-reads while keeping 90% read offload?' },
    metrics: [
      { label: { vi: 'WAL Lag', en: 'Replica Lag' }, value: '950 ms', level: 'bad' },
      { label: { vi: 'Trải nghiệm', en: 'UX' }, value: 'Lưu rồi mất!', level: 'bad' },
    ],
    scene: {
      nodes: [
        { id: 'app', kind: 'app', label: 'Profile API', sublabel: 'GET sau 50ms', gx: -2, gy: 0.6, state: 'hot', pill: { text: 'STALE READ!', tone: 'bad' } },
        { id: 'pri', kind: 'db', label: 'Primary DB', sublabel: 'Đã lưu MỚI', gx: 1.5, gy: -0.6, state: 'ok' },
        { id: 'rep', kind: 'db', label: 'Read Replica', sublabel: 'trễ WAL 950ms', gx: 1.5, gy: 1.4, state: 'warn' },
      ],
      edges: [
        { id: 'e1', from: 'app', to: 'pri', tone: 'good', label: 'POST Save' },
        { id: 'e2', from: 'app', to: 'rep', tone: 'bad', label: 'GET 50ms → Cũ!' },
      ],
      flows: [{ edgeId: 'e2', kind: 'fail', count: 2 }],
    },
    options: [
      {
        id: 'a',
        key: 'A',
        text: { vi: 'Áp dụng Read-Your-Own-Writes (ghim chính user vừa sửa đọc Primary trong 5 giây)', en: 'Apply Read-Your-Own-Writes (pin the writing user to Primary for 5s)' },
        correct: true,
        explanation: {
          vi: 'Chỉ điều hướng các lệnh đọc của CHÍNH user vừa ghi sang Primary trong 5 giây (`ryow:uid` trên Redis) — 99% user khác vẫn đọc Replica mượt mà!',
          en: 'Pinning only the writing user to Primary for 5s guarantees fresh self-reads while preserving ~90% replica offload!',
        },
        afterMetrics: [
          { label: { vi: 'Self-Read', en: 'Self-Read' }, value: '100% Mới ✓', level: 'good' },
          { label: { vi: 'Replica Offload', en: 'Offload' }, value: '89% giữ nguyên', level: 'good' },
        ],
        afterScene: {
          nodes: [
            { id: 'app', kind: 'gateway', label: 'RYOW Router', sublabel: '5s Sticky Primary', gx: -2, gy: 0.6, state: 'ok', pill: { text: 'RYOW ACTIVE ✓', tone: 'good' } },
            { id: 'pri', kind: 'db', label: 'Primary DB', sublabel: 'User vừa sửa', gx: 1.5, gy: -0.6, state: 'ok' },
            { id: 'rep', kind: 'db', label: 'Read Replica', sublabel: '99% khách khác', gx: 1.5, gy: 1.4, state: 'ok' },
          ],
          edges: [
            { id: 'e1', from: 'app', to: 'pri', tone: 'good' },
            { id: 'e2', from: 'app', to: 'rep', tone: 'good' },
          ],
          flows: [{ edgeId: 'e2', kind: 'cache', count: 2 }],
        },
      },
      {
        id: 'b',
        key: 'B',
        text: { vi: 'Xóa bỏ Read Replica, đẩy 100% SELECT quay lại Primary', en: 'Delete Read Replicas and send 100% reads back to Primary' },
        correct: false,
        explanation: { vi: 'Quay lại cảnh Primary DB quá tải 100% CPU như ban đầu!', en: 'Immediately overwhelms Primary DB CPU again!' },
      },
    ],
    lessonRef: '#/war-rooms/learn/replication-sharding/4',
  },
  {
    id: 'inc-llm-hallucination',
    kind: 'incident',
    topic: { vi: 'AI / LLM RAG', en: 'AI / LLM RAG' },
    level: 'Intermediate',
    duration: '3 min',
    title: { vi: 'Chatbot RAG bịa chính sách hoàn tiền & trượt sạch câu hỏi có mã đơn `ERR-4092`!', en: 'RAG Chatbot Hallucinates Refund Rules & Misses Exact Code `ERR-4092`!' },
    story: [
      {
        vi: 'Hệ thống RAG đang cắt tài liệu cố định 500 ký tự và chỉ dùng Vector Search. Khách hỏi mã lỗi `ERR-4092`, AI tìm ra tài liệu sai và tự bịa cách xử lý!',
        en: 'Fixed 500-char chunking + pure Vector Search misses exact code `ERR-4092`, feeding irrelevant chunks to the LLM.',
      },
    ],
    question: { vi: 'Nâng cấp pipeline RAG nào giải quyết triệt để nhất?', en: 'Which RAG upgrade fixes both exact-code recall and hallucinations?' },
    metrics: [
      { label: { vi: 'Recall@5 mã lỗi', en: 'SKU Recall@5' }, value: '38%!', level: 'bad' },
      { label: { vi: 'Hallucination', en: 'Hallucination' }, value: 'Cao!', level: 'bad' },
    ],
    scene: {
      nodes: [
        { id: 'q', kind: 'client', label: 'Query: ERR-4092', gx: -2.2, gy: 0.6, state: 'active' },
        { id: 'v', kind: 'db', label: 'Vector Only', sublabel: 'trượt mã chính xác!', gx: 0, gy: 0.6, state: 'hot', pill: { text: '38% RECALL!', tone: 'bad' } },
        { id: 'llm', kind: 'app', label: 'LLM', sublabel: 'tự bịa đáp án!', gx: 2.2, gy: 0.6, state: 'hot' },
      ],
      edges: [
        { id: 'e1', from: 'q', to: 'v', tone: 'bad' },
        { id: 'e2', from: 'v', to: 'llm', tone: 'bad' },
      ],
      flows: [{ edgeId: 'e2', kind: 'fail', count: 2 }],
    },
    options: [
      {
        id: 'a',
        key: 'A',
        text: { vi: 'Hybrid Search (BM25 + Vector + RRF) → Cross-Encoder Reranker Top 5 → Trích dẫn `[1]`', en: 'Hybrid Search (BM25 + Vector + RRF) → Cross-Encoder Reranker Top 5 → Grounded Citations' },
        correct: true,
        explanation: {
          vi: 'BM25 bắt chuẩn từng ký tự mã `ERR-4092`, Vector hiểu ngữ nghĩa, Reranker lọc tinh hoa Top 5 và Citations `[1]` ép AI bám sát tài liệu gốc!',
          en: 'BM25 nails exact error codes, Vector captures intent, Reranking distills Top 5, and Citations ground answers in real docs!',
        },
        afterMetrics: [
          { label: { vi: 'Recall@20', en: 'Recall@20' }, value: '94% ✓', level: 'good' },
          { label: { vi: 'Faithfulness', en: 'Faithfulness' }, value: '96.5% ✓', level: 'good' },
        ],
        afterScene: {
          nodes: [
            { id: 'q', kind: 'client', label: 'Query: ERR-4092', gx: -2.2, gy: 0.6, state: 'ok' },
            { id: 'v', kind: 'gateway', label: 'BM25+Vec+Rerank', sublabel: 'Top 5 tinh hoa', gx: 0, gy: 0.6, state: 'ok', pill: { text: '94% RECALL ✓', tone: 'good' } },
            { id: 'llm', kind: 'app', label: 'Grounded LLM', sublabel: 'đúng + trích dẫn [1]', gx: 2.2, gy: 0.6, state: 'ok' },
          ],
          edges: [
            { id: 'e1', from: 'q', to: 'v', tone: 'good' },
            { id: 'e2', from: 'v', to: 'llm', tone: 'good' },
          ],
          flows: [{ edgeId: 'e2', kind: 'response', count: 2 }],
        },
      },
      {
        id: 'b',
        key: 'B',
        text: { vi: 'Nhồi thẳng Top 50 đoạn văn vào prompt và tăng `temperature = 1.2`', en: 'Stuff Top 50 chunks into prompt and set `temperature = 1.2`' },
        correct: false,
        explanation: { vi: 'Nhồi 50 đoạn gây "Lost in the Middle" + tốn 10× tiền token, còn `temperature = 1.2` làm AI bịa đặt sáng tạo hơn nữa!', en: '50 chunks trigger Lost-in-the-Middle + 10× cost, and high temperature worsens hallucinations!' },
      },
    ],
    lessonRef: '#/war-rooms/learn/llm-rag-production/4',
  },
  {
    id: 'inc-interview-ddrp',
    kind: 'incident',
    topic: { vi: 'Phỏng Vấn Sự Cố (DDRP)', en: 'Incident Interview (DDRP)' },
    level: 'Senior',
    duration: '3 min',
    title: { vi: 'Phỏng vấn 2 AM: P99 Thanh toán tăng 4× sau đợt deploy 15 phút trước — Hành động ĐẦU TIÊN?', en: '2 AM Interview: Payment p99 Quadrupled 15 Mins After a Deploy — Your FIRST Move?' },
    story: [
      {
        vi: 'Interviewer đặt tình huống: *"2 giờ sáng PagerDuty hú còi — lỗi 504 Checkout lên 35%, doanh thu mất \$2,000/phút. Deployment tracker cho thấy v2.14 vừa được đẩy lên 15 phút trước."*',
        en: 'Interviewer prompt: *"2 AM PagerDuty fires — Checkout 504s hit 35% costing \$2K/min. A release v2.14 went out 15 minutes ago."*',
      },
    ],
    question: { vi: 'Câu trả lời nào thể hiện đúng bản lĩnh Senior Engineer (DDRP)?', en: 'Which response demonstrates Senior DDRP operational maturity?' },
    metrics: [
      { label: { vi: 'Checkout 504', en: 'Checkout 504' }, value: '35% Đỏ!', level: 'bad' },
      { label: { vi: 'Deploy gần nhất', en: 'Last Deploy' }, value: 'v2.14 (15p trước)', level: 'warn' },
    ],
    scene: {
      nodes: [
        { id: 'al', kind: 'monitor', label: 'PagerDuty 2 AM', sublabel: '504 = 35%!', gx: -2.2, gy: 0.6, state: 'hot', pill: { text: 'SEV-1!', tone: 'bad' } },
        { id: 'v2', kind: 'app', label: 'Checkout v2.14', sublabel: 'vừa deploy 15p', gx: 0, gy: 0.6, state: 'hot' },
        { id: 'db', kind: 'db', label: 'Postgres DB', sublabel: 'Pool 100% Wait', gx: 2.2, gy: 0.6, state: 'warn' },
      ],
      edges: [
        { id: 'e1', from: 'al', to: 'v2', tone: 'bad' },
        { id: 'e2', from: 'v2', to: 'db', tone: 'bad' },
      ],
      flows: [{ edgeId: 'e2', kind: 'fail', count: 4 }],
    },
    options: [
      {
        id: 'a',
        key: 'A',
        text: { vi: 'SSH vào cụm Kubernetes bấm Restart toàn bộ các Pod Checkout ngay lập tức', en: 'SSH into K8s and restart all Checkout pods immediately' },
        correct: false,
        explanation: { vi: 'Red Flag cực nặng! Restart mù quáng xóa sạch dấu vết RAM/thread dump và 5 phút sau lỗi lại tái phát y nguyên!', en: 'Major Senior Red Flag! Blind restarts destroy volatile evidence without fixing the root trigger.' },
      },
      {
        id: 'b',
        key: 'B',
        text: { vi: 'Đo phạm vi + Rollback ngay v2.14 → v2.13 (hoặc tắt Feature Flag) để cầm máu TRƯỚC, rồi mới tam giác hóa Metrics/Trace/Log tìm RCA & khóa CI', en: 'Scope blast radius + Rollback v2.14 → v2.13 (Mitigate FIRST), then triangulate Metrics/Traces/Logs for RCA & CI guardrails' },
        correct: true,
        explanation: {
          vi: 'Chuẩn khung DDRP 100%: Ưu tiên cứu khách hàng (Mitigate First) trong 2 phút bằng Rollback/Feature Flag, giữ nguyên log/trace để tìm gốc rễ sau khi dịch vụ ổn định!',
          en: 'Textbook DDRP! Mitigate user impact in 2 minutes via rollback/flag first, preserve telemetry, then run 3-layer RCA prevention.',
        },
        takeaway: { vi: 'BÀI HỌC PHỎNG VẤN: Cứu khách TRƯỚC (Rollback/Flag), tìm gốc rễ SAU — CẤM Restart mù quáng!', en: 'INTERVIEW RULE: Mitigate first (Rollback/Flag), RCA second — NEVER blindly restart!' },
        afterMetrics: [
          { label: { vi: 'Checkout 504', en: 'Checkout 504' }, value: '0.00% ✓', level: 'good' },
          { label: { vi: 'MTTR', en: 'MTTR' }, value: '3 phút ✓', level: 'good' },
        ],
        afterScene: {
          nodes: [
            { id: 'al', kind: 'gateway', label: 'Rollback v2.13', sublabel: 'Mitigate First!', gx: -2.2, gy: 0.6, state: 'ok', pill: { text: '0% 504 ✓', tone: 'good' } },
            { id: 'v2', kind: 'app', label: 'Checkout v2.13', sublabel: 'Ổn định 100%', gx: 0, gy: 0.6, state: 'ok' },
            { id: 'db', kind: 'monitor', label: 'RCA + Postmortem', sublabel: 'Khóa 3 tầng CI', gx: 2.2, gy: 0.6, state: 'ok' },
          ],
          edges: [
            { id: 'e1', from: 'al', to: 'v2', tone: 'good' },
            { id: 'e2', from: 'v2', to: 'db', tone: 'good' },
          ],
          flows: [{ edgeId: 'e1', kind: 'response', count: 2 }],
        },
      },
      {
        id: 'c',
        key: 'C',
        text: { vi: 'Ngồi đọc từng file code của v2.14 để viết bản vá hoàn hảo rồi chờ CI build deploy lại', en: 'Read v2.14 source code to write a fresh fix and wait for a new CI deploy' },
        correct: false,
        explanation: { vi: 'Khách hàng tiếp tục mất tiền suốt 45–60 phút trong khi bạn code vội lúc 2 giờ sáng (dễ đẻ thêm bug mới)!', en: 'Leaves customers bleeding for an hour while rushing risky 2 AM code changes!' },
      },
    ],
    lessonRef: '#/war-rooms/learn/incident-triage-ddrp/4',
  },
  {
    id: 'inc-ai-code-review',
    kind: 'incident',
    topic: { vi: 'Review Code AI', en: 'AI Code Review' },
    level: 'Intermediate',
    duration: '3 min',
    title: { vi: 'Phỏng vấn Review PR do AI sinh: Unit test xanh 100% nhưng ẩn Silent Bug chết người!', en: 'AI Code Review Round: 100% Green Unit Tests, Yet Hiding Fatal Silent Bugs!' },
    story: [
      {
        vi: 'PR hàm `refundOrder(orderId)` do AI viết cực gọn: đọc `order = findById(orderId)`, kiểm tra `if (order.status === "PAID")`, gọi `stripe.refund(order.total * 0.9)`, rồi update DB `REFUNDED`. Bộ 5 unit test AI viết kèm chạy Xanh 100%!',
        en: 'An AI-generated `refundOrder(orderId)` looks spotless and passes all 5 AI-written unit tests: fetches by ID, checks `status === "PAID"`, calls `stripe.refund(total * 0.9)`, then updates DB.',
      },
    ],
    question: { vi: 'Theo lăng kính S-C-P-E-A, bạn gắn nhãn `[BLOCKER]` vào những lỗi nào?', en: 'Using the S-C-P-E-A audit lens, which `[BLOCKER]` bugs must stop this PR?' },
    metrics: [
      { label: { vi: 'AI Unit Tests', en: 'AI Tests' }, value: '5/5 Xanh (Bẫy!)', level: 'warn' },
      { label: { vi: 'Lỗi Production ẩn', en: 'Hidden Bugs' }, value: '3 Blockers!', level: 'bad' },
    ],
    scene: {
      nodes: [
        { id: 'ai', kind: 'cloud', label: 'AI PR #402', sublabel: '5/5 Test Xanh!', gx: -2, gy: 0.6, state: 'warn' },
        { id: 'pr', kind: 'app', label: 'refundOrder()', sublabel: 'IDOR · Race · Float', gx: 1.6, gy: 0.6, state: 'hot', pill: { text: '3 SILENT BUGS!', tone: 'bad' } },
      ],
      edges: [{ id: 'e1', from: 'ai', to: 'pr', tone: 'bad', label: 'Plausible Wrongness' }],
      flows: [{ edgeId: 'e1', kind: 'fail', count: 3 }],
    },
    options: [
      {
        id: 'a',
        key: 'A',
        text: { vi: 'Bấm Approve ("LGTM") vì code sạch, đặt tên biến rõ và CI unit test đã xanh 100%', en: 'Approve ("LGTM") because syntax is clean and all unit tests pass' },
        correct: false,
        explanation: { vi: 'Sập bẫy "Reviewer Complacency"! Code này vừa lộ IDOR (ai cũng hoàn được đơn người khác), vừa bị bấm đúp hoàn tiền 2×, vừa sai số Float!', en: 'Fell straight into Reviewer Complacency — shipping IDOR, double-refund race, and float drift!' },
      },
      {
        id: 'b',
        key: 'B',
        text: { vi: '`[BLOCKER]`: Chặn IDOR (thiếu `user_id`), khóa Atomic trạng thái + `Idempotency-Key` chống hoàn tiền 2×, đổi sang INT64 cents & viết Adversarial Tests', en: '`[BLOCKER]`: Scope by `user_id` (IDOR), Atomic state claim + `Idempotency-Key` (double-refund), use INT64 cents & add adversarial tests' },
        correct: true,
        explanation: {
          vi: 'Xuất sắc! Bạn đã bắt trọn 3 Silent Bugs mà unit test do AI tự sinh hoàn toàn bỏ lọt — đúng chuẩn kỹ sư kiểm chứng thời đại AI!',
          en: 'Spot on! You caught all 3 silent production killers that AI’s happy-path tests completely missed!',
        },
        afterMetrics: [
          { label: { vi: 'IDOR & Double Refund', en: 'Security / Race' }, value: 'Đã khóa 100% ✓', level: 'good' },
          { label: { vi: 'Test Suite', en: 'Tests' }, value: 'Adversarial + Real DB', level: 'good' },
        ],
        afterScene: {
          nodes: [
            { id: 'ai', kind: 'shield', label: 'S-C-P-E-A Audit', sublabel: 'Bắt 3 Blockers', gx: -2, gy: 0.6, state: 'ok', pill: { text: 'AUDITED ✓', tone: 'good' } },
            { id: 'pr', kind: 'db', label: 'Safe Refund', sublabel: 'Scoped · Atomic · INT64', gx: 1.6, gy: 0.6, state: 'ok' },
          ],
          edges: [{ id: 'e1', from: 'ai', to: 'pr', tone: 'good' }],
          flows: [{ edgeId: 'e1', kind: 'response', count: 2 }],
        },
      },
      {
        id: 'c',
        key: 'C',
        text: { vi: 'Chỉ yêu cầu đổi tên biến `orderId` thành `targetOrderIdentifier` cho dài hơn', en: 'Only request renaming `orderId` to `targetOrderIdentifier`' },
        correct: false,
        explanation: { vi: 'Mải bắt lỗi vặt (`[NIT]`) mà bỏ lọt 3 lỗ hổng mất tiền thật (`[BLOCKER]`) là điểm trừ lớn trong vòng Review Code!', en: 'Bike-shedding style nits while missing 3 P0 blockers fails code review interviews!' },
      },
    ],
    lessonRef: '#/war-rooms/learn/ai-code-review-mindset/2',
  },
  {
    id: 'inc-unfamiliar-repo-bug',
    kind: 'incident',
    topic: { vi: 'Live Debugging', en: 'Live Debugging' },
    level: 'Intermediate',
    duration: '3 min',
    title: { vi: 'Live Debugging 45 phút: Lỗi mất quyền User chỉ xảy ra ngẫu nhiên — đặt `console.log` là biến mất!', en: '45-Min Live Debug: Intermittent Bug That Vanishes When You Add `console.log`!' },
    story: [
      {
        vi: 'Bạn được thả vào repo 50,000 dòng lạ hoắc. Một bài báo lỗi: *"Thỉnh thoảng 2 request chạy cùng lúc thì User thường tự nhiên có tag VIP của User trước, hoặc lỗi biến mất ngay khi gắn breakpoint!"*',
        en: 'Dropped into an unfamiliar 50K-line repo: *"Sometimes a regular user inherits a VIP tag from another concurrent request — and breakpoints make it vanish!"*',
      },
    ],
    question: { vi: 'Chiến thuật tìm và diệt tận gốc lỗi này nhanh nhất trong 45 phút?', en: 'Fastest strategy to trap and permanently fix this inside 45 minutes?' },
    metrics: [
      { label: { vi: 'Loại lỗi', en: 'Bug Class' }, value: 'Heisenbug / Mutation', level: 'bad' },
      { label: { vi: 'Thời gian có', en: 'Time Box' }, value: '45 phút', level: 'warn' },
    ],
    scene: {
      nodes: [
        { id: 'r', kind: 'app', label: '50K-Line Repo', sublabel: 'Bug biến mất khi debug!', gx: -2, gy: 0.6, state: 'hot', pill: { text: 'HEISENBUG!', tone: 'bad' } },
        { id: 'm', kind: 'cache', label: 'Shared RAM Object', sublabel: 'Bị mutate ngầm?', gx: 1.6, gy: 0.6, state: 'warn' },
      ],
      edges: [{ id: 'e1', from: 'r', to: 'm', tone: 'bad' }],
      flows: [{ edgeId: 'e1', kind: 'fail', count: 2 }],
    },
    options: [
      {
        id: 'a',
        key: 'A',
        text: { vi: 'Viết Stress Test chạy 500 request song song (`Promise.all`) để tái hiện 100% + lần theo Stack Trace tìm biến Shared State bị mutate ngầm + đổi sang Immutable Copy', en: 'Write a 500× concurrent stress test (`Promise.all`) to reproduce 100%, trace the vertical slice for shared mutable state, and replace with immutable copies' },
        correct: true,
        explanation: {
          vi: 'Chuẩn bài! Stress test khuếch đại Heisenbug hiện ra 100%, Vertical Slice giúp bỏ qua 98% file thừa, và khóa Immutability diệt triệt để gốc rễ lây nhiễm state!',
          en: 'Nailed it! Concurrency amplification traps the Heisenbug deterministically, and eliminating shared mutation fixes the root cause forever!',
        },
        afterMetrics: [
          { label: { vi: 'Tái hiện lỗi', en: 'Repro Rate' }, value: '100% → 0% Fixed ✓', level: 'good' },
          { label: { vi: 'Regression Test', en: 'Guard' }, value: 'Đã khóa CI ✓', level: 'good' },
        ],
        afterScene: {
          nodes: [
            { id: 'r', kind: 'worker', label: 'Stress Test 500×', sublabel: 'Tái hiện → Pass 100%', gx: -2, gy: 0.6, state: 'ok', pill: { text: 'TRAPPED ✓', tone: 'good' } },
            { id: 'm', kind: 'shield', label: 'Immutable State', sublabel: 'Không chung vùng nhớ', gx: 1.6, gy: 0.6, state: 'ok' },
          ],
          edges: [{ id: 'e1', from: 'r', to: 'm', tone: 'good' }],
          flows: [{ edgeId: 'e1', kind: 'response', count: 2 }],
        },
      },
      {
        id: 'b',
        key: 'B',
        text: { vi: 'Đọc lần lượt từng file từ thư mục `src/a` đến `src/z` và thêm `setTimeout(50)` để giảm lỗi', en: 'Read every file from A to Z and add `setTimeout(50)` to mask the race' },
        correct: false,
        explanation: { vi: 'Hết sạch 45 phút trước khi đọc được 10% repo, còn `setTimeout(50)` là Band-Aid Fix tệ nhất khiến Interviewer đánh rớt ngay!', en: 'Exhausts the clock and `setTimeout` is a classic band-aid anti-pattern!' },
      },
    ],
    lessonRef: '#/war-rooms/learn/debugging-unfamiliar-code/4',
  },
  {
    id: 'quiz-ai-era-interview',
    kind: 'quiz',
    topic: { vi: 'Phỏng Vấn Thời AI', en: 'AI-Era Interview' },
    level: 'Intermediate',
    duration: '4 min',
    title: { vi: 'Phản Xạ Phỏng Vấn Thời Đại AI (Problem Solving & Trade-offs)', en: 'AI-Era Interview Reflex Quiz (Problem Solving & Trade-offs)' },
    questions: [
      {
        prompt: {
          vi: 'Interviewer đưa đề bài mơ hồ: *"Hãy thiết kế tính năng Xuất Báo Cáo nhanh hơn"*. Bước ĐẦU TIÊN ghi điểm cao nhất là gì?',
          en: 'Interviewer gives an ambiguous prompt: *"Make our Report Export faster."* What is your strongest FIRST step?',
        },
        choices: [
          'Lập tức vẽ sơ đồ thêm Kafka, Redis và 10 Microservice',
          'Đặt câu hỏi Clarify theo khung 4C (Số dòng, p99 hiện tại, Sync/Async, mới chậm hay chậm lâu rồi)',
          'Im lặng ngồi viết code tối ưu trong 10 phút rồi mới giải thích',
          'Đề xuất dùng LLM tóm tắt báo cáo',
        ],
        answerIdx: 1,
        formula: {
          vi: 'Khung 4C (Context, Constraints, Corner Cases, Criteria) giúp khóa đúng bài toán thật và tránh Over-Engineering mù quáng!',
          en: 'Clarifying via 4C locks down real constraints before choosing any architecture!',
        },
      },
      {
        prompt: {
          vi: 'Trong bài phỏng vấn Review Code AI, làm sao kiểm tra nhanh xem bộ Unit Test do AI viết có đáng tin hay không (Mutation Thinking)?',
          en: 'In an AI Code Review interview, how do you quickly test whether AI-generated unit tests are trustworthy (Mutation Thinking)?',
        },
        choices: [
          'Chỉ cần thấy Code Coverage đạt 100% là đủ yên tâm',
          'Tự hỏi: Nếu cố tình đảo điều kiện `>=` thành `>` hoặc xóa check quyền `owner_id`, bộ test có ĐỎ ngay không?',
          'Đếm xem số dòng test có dài hơn số dòng code hay không',
          'Hỏi lại chính AI xem test của nó đã đúng chưa',
        ],
        answerIdx: 1,
        formula: {
          vi: 'Mutation Thinking lật tẩy ngay các bài test chỉ kiểm tra Happy Path hoặc quá lạm dụng Mock!',
          en: 'Mutation Thinking exposes superficial happy-path tests that fail to catch real mutations or missing auth checks!',
        },
      },
      {
        prompt: {
          vi: 'Khi nào BẮT BUỘC dùng code thuật toán tất định (Deterministic) thay vì gọi LLM?',
          en: 'When MUST you use deterministic code instead of an LLM?',
        },
        choices: [
          'Khi cần tóm tắt 50 trang tài liệu phản hồi khách hàng',
          'Khi tính toán tiền/thuế, kiểm tra phân quyền bảo mật, hoặc yêu cầu chính xác 100.00% dưới 20ms',
          'Khi phân loại ý định tin nhắn chat tự do của người dùng',
          'Khi tìm kiếm ngữ nghĩa trên kho tri thức PDF nội bộ',
        ],
        answerIdx: 1,
        formula: {
          vi: 'Tiền bạc, bảo mật và quy tắc cứng cần độ chính xác tất định 100% và độ trễ < 20ms — tuyệt đối không giao cho mô hình xác suất!',
          en: 'Money, authorization, and strict invariants demand 100% deterministic accuracy and low latency!',
        },
      },
      {
        prompt: {
          vi: 'Câu nói nào sau đây là RED FLAG lớn nhất khi trả lời câu hỏi sự cố Production lúc 2 giờ sáng?',
          en: 'Which statement is the biggest RED FLAG during a 2 AM production outage interview?',
        },
        choices: [
          '"Trước tiên mình kiểm tra lịch sử deploy và đo phạm vi ảnh hưởng (blast radius)."',
          '"Mình tắt Feature Flag / Rollback bản vừa deploy để cứu khách trước, rồi mới điều tra sâu."',
          '"Mình SSH vào Restart hết toàn bộ server ngay lập tức xem nó có tự hết lỗi không!"',
          '"Sau khi khôi phục, mình tổ chức Blameless Postmortem và thêm CI check chống tái diễn."',
        ],
        answerIdx: 2,
        formula: {
          vi: 'Restart mù quáng xóa sạch dấu vết RAM/thread dump và không giải quyết gốc rễ — luôn đo lường & chọn cơ chế Rollback/Mitigate có kiểm soát!',
          en: 'Blind restarts wipe volatile forensic evidence and let the outage recur minutes later!',
        },
      },
    ],
    lessonRef: '#/war-rooms/learn/interview-tradeoffs-defense/1',
  },
];
