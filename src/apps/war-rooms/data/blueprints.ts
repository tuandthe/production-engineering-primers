import type { BlueprintSpec } from '../types';

export const BLUEPRINTS: BlueprintSpec[] = [
  {
    id: 'flash-sale',
    title: { vi: 'Hệ Thống Flash Sale Thương Mại Điện Tử', en: 'E-Commerce Flash Sale Platform' },
    subtitle: {
      vi: 'Tải giật đột ngột gấp 50 lần đúng 00:00 — tồn kho 500 chiếc iPhone nhưng 100.000 người cùng bấm Mua.',
      en: '50× midnight traffic spikes — 500 limited items with 100,000 shoppers clicking Buy at the exact same second.',
    },
    tags: [
      { vi: 'Tồn kho nóng (Hot SKU)', en: 'Hot SKU Contention' },
      { vi: 'Ghi đột biến', en: 'Spiky Writes' },
      { vi: 'Chống bán âm kho', en: 'Zero Oversell' },
    ],
    stages: [
      {
        scaleLabel: '100 RPS',
        usersLabel: { vi: '100 RPS · Khởi chạy MVP', en: '100 RPS · MVP Launch' },
        title: { vi: 'Monolith gọn nhẹ + Postgres Atomic UPDATE', en: 'Lean Monolith + Postgres Atomic Inventory' },
        summary: {
          vi: 'Ở 100 RPS, một Monolith sạch sẽ + Postgres có `UPDATE stock SET qty = qty - 1 WHERE sku = $1 AND qty > 0` xử lý cực nhanh (< 15ms) và đảm bảo tuyệt đối không bán âm kho.',
          en: 'At 100 RPS, a single modular monolith + Postgres atomic conditional UPDATE keeps latency < 15ms with zero overselling.',
        },
        metrics: [
          { label: { vi: 'Peak Traffic', en: 'Peak Traffic' }, value: '100 req/s', level: 'good' },
          { label: { vi: 'P99 Latency', en: 'P99 Latency' }, value: '18 ms', level: 'good' },
          { label: { vi: 'Chi phí Cloud', en: 'Cloud Bill' }, value: '~$65 / mo', level: 'good' },
        ],
        newAtThisSize: [
          {
            title: { vi: 'Atomic Inventory Lock', en: 'Atomic Inventory SQL' },
            desc: { vi: 'Chặn bán âm kho bằng một câu UPDATE có điều kiện `qty > 0` ngay trong Postgres.', en: 'Prevent overselling with a single conditional UPDATE in Postgres.' },
            lessonRef: '#/war-rooms/learn/race-double-spend/2',
            lessonBadge: 'Double-Spend · 2',
          },
        ],
        notYet: [
          {
            title: { vi: 'Chưa cần Kafka hay Microservices', en: 'No Kafka or Microservices yet' },
            desc: { vi: 'Ở 100 RPS, thêm hàng đợi phân tán chỉ tăng độ phức tạp và chậm ra mắt sản phẩm.', en: 'Distributed queues only add ops overhead at 100 RPS.' },
          },
        ],
        scene: {
          nodes: [
            { id: 'u', kind: 'users', label: '100 req/s', gx: -2.0, gy: 1.0 },
            { id: 'app', kind: 'app', label: 'Monolith API', gx: 0.0, gy: 0.5, loadPct: 24, state: 'active' },
            { id: 'db', kind: 'db', label: 'Postgres', sublabel: 'qty > 0 atomic', gx: 2.0, gy: 0.2, loadPct: 20, state: 'active' },
          ],
          edges: [
            { id: 'e1', from: 'u', to: 'app', tone: 'good' },
            { id: 'e2', from: 'app', to: 'db', tone: 'good' },
          ],
          flows: [
            { edgeId: 'e1', kind: 'request', count: 2 },
            { edgeId: 'e2', kind: 'response', count: 2, reverse: true },
          ],
        },
      },
      {
        scaleLabel: '2K RPS',
        usersLabel: { vi: '2,000 RPS · Chiến dịch đầu tiên', en: '2,000 RPS · First Big Promo' },
        title: { vi: 'Tách CDN + Redis Cache Singleflight + PgBouncer', en: 'CDN + Redis Singleflight + PgBouncer' },
        summary: {
          vi: '95% traffic là khách F5 liên tục xem chi tiết sản phẩm. Đặt CDN cho ảnh/static và Redis Singleflight cho trang sản phẩm giúp DB chỉ còn gánh đơn mua thật!',
          en: '95% of traffic is shoppers refreshing product pages. CDN + Redis Singleflight absorbs reads so Postgres handles only real checkouts.',
        },
        metrics: [
          { label: { vi: 'Peak Traffic', en: 'Peak Traffic' }, value: '2,000 req/s', level: 'good' },
          { label: { vi: 'Cache Hit', en: 'Cache Hit' }, value: '96%', level: 'good' },
          { label: { vi: 'Chi phí Cloud', en: 'Cloud Bill' }, value: '~$450 / mo', level: 'good' },
        ],
        newAtThisSize: [
          {
            title: { vi: 'Redis + Singleflight', en: 'Redis + Singleflight' },
            desc: { vi: 'Chống Cache Stampede khi 2.000 người F5 đúng giây bắt đầu Flash Sale.', en: 'Prevent Cache Stampede when 2,000 shoppers refresh simultaneously.' },
            lessonRef: '#/war-rooms/learn/cache-stampede/4',
            lessonBadge: 'Stampede · 4',
          },
          {
            title: { vi: 'PgBouncer TX Pool', en: 'PgBouncer TX Pool' },
            desc: { vi: 'Giữ cố định 30 kết nối thật tới Postgres khi API scale lên 10 Pods.', en: 'Cap active DB connections to 30 while API scales to 10 pods.' },
            lessonRef: '#/war-rooms/learn/db-pool-exhaustion/4',
            lessonBadge: 'DB Pool · 4',
          },
        ],
        notYet: [
          {
            title: { vi: 'Chưa cần Sharding DB', en: 'No DB Sharding yet' },
            desc: { vi: 'Một Postgres lớn + Read Replica vẫn dư sức gánh 2K RPS.', en: 'One beefy Postgres + Read Replica handles 2K RPS comfortably.' },
          },
        ],
        scene: {
          nodes: [
            { id: 'u', kind: 'users', label: '2,000 req/s', gx: -2.5, gy: 1.3 },
            { id: 'cdn', kind: 'cdn', label: 'CDN Edge', gx: -1.1, gy: -0.7, state: 'new' },
            { id: 'app', kind: 'app', label: '10x API Pods', gx: -0.5, gy: 0.9, loadPct: 48 },
            { id: 'c', kind: 'cache', label: 'Redis SWR', gx: 1.0, gy: -0.8, state: 'new' },
            { id: 'pgb', kind: 'gateway', label: 'PgBouncer', gx: 1.1, gy: 0.9, state: 'new' },
            { id: 'db', kind: 'db', label: 'Postgres', gx: 2.7, gy: 0.6, loadPct: 46 },
          ],
          edges: [
            { id: 'e1', from: 'u', to: 'cdn', tone: 'good' },
            { id: 'e2', from: 'u', to: 'app', tone: 'good' },
            { id: 'e3', from: 'app', to: 'c', tone: 'good' },
            { id: 'e4', from: 'app', to: 'pgb', tone: 'good' },
            { id: 'e5', from: 'pgb', to: 'db', tone: 'good' },
          ],
          flows: [
            { edgeId: 'e2', kind: 'request', count: 3 },
            { edgeId: 'e3', kind: 'response', count: 2, reverse: true },
            { edgeId: 'e5', kind: 'write', count: 1 },
          ],
        },
      },
      {
        scaleLabel: '20K RPS',
        usersLabel: { vi: '20,000 RPS · Hot SKU Contention', en: '20,000 RPS · Hot SKU Contention' },
        title: { vi: 'Trừ kho trên Redis Lua Script + Queue Tạo Đơn Bất Đồng Bộ', en: 'Redis Lua Atomic Decrement + Async Order Queue' },
        summary: {
          vi: 'Ở 20K RPS cùng tranh 1 dòng `sku=iphone17`, Row Lock trên Postgres bị nghẽn cổ chai cứng! Chuyển việc giữ suất (reserve) sang Redis Lua Script nguyên tử (100K ops/s), chỉ 500 người thắng suất mới được đẩy vào Kafka để Worker ghi xuống Postgres.',
          en: '20K RPS fighting over one Postgres row causes severe lock contention. Reserve stock atomically via Redis Lua Script; push only the 500 winners to Kafka for async DB checkout.',
        },
        metrics: [
          { label: { vi: 'Peak Traffic', en: 'Peak Traffic' }, value: '20,000 req/s', level: 'good' },
          { label: { vi: 'DB Writes', en: 'DB Writes' }, value: '500 total!', level: 'good' },
          { label: { vi: 'Chi phí Cloud', en: 'Cloud Bill' }, value: '~$4,200 / mo', level: 'warn' },
        ],
        newAtThisSize: [
          {
            title: { vi: 'Redis Lua Stock Reserve', en: 'Redis Lua Atomic Reserve' },
            desc: { vi: 'Kiểm tra và trừ kho trong 0.2ms trên RAM, loại bỏ 19.500 request hết hàng trước khi chạm DB.', en: 'Check & decrement stock in 0.2ms in memory, shedding 19,500 sold-out requests before DB.' },
          },
          {
            title: { vi: 'Kafka + Worker + DLQ', en: 'Kafka + Worker + DLQ' },
            desc: { vi: 'Làm phẳng xung lực ghi xuống DB với tốc độ ổn định, có DLQ bắt lỗi đơn hỏng.', en: 'Smooth write spikes with Kafka + DLQ poison-pill protection.' },
            lessonRef: '#/war-rooms/learn/queue-outbox-saga/3',
            lessonBadge: 'Outbox · 3',
          },
        ],
        notYet: [
          {
            title: { vi: 'Chưa cần Multi-Region Active-Active', en: 'No Multi-Region Active-Active' },
            desc: { vi: 'Đồng bộ tồn kho mạnh giữa nhiều châu lục làm tăng độ trễ đồng thuận rất lớn.', en: 'Cross-continent strong inventory consensus adds massive RTT latency.' },
          },
        ],
        scene: {
          nodes: [
            { id: 'u', kind: 'users', label: '20,000 req/s', gx: -2.6, gy: 1.3 },
            { id: 'gw', kind: 'gateway', label: 'Rate Limit', gx: -1.1, gy: 0.7, state: 'active' },
            { id: 'rd', kind: 'cache', label: 'Redis Lua', sublabel: '500 winners', gx: 0.4, gy: -0.6, state: 'new', pill: { text: '0.2ms RESERVE ✓', tone: 'good' } },
            { id: 'q', kind: 'queue', label: 'Kafka Orders', gx: 0.7, gy: 1.1, state: 'new' },
            { id: 'wk', kind: 'worker', label: 'Order Workers', gx: 2.1, gy: 0.8, color: 'green' },
            { id: 'db', kind: 'db', label: 'Postgres', sublabel: 'calm 30%', gx: 3.1, gy: -0.2, loadPct: 30 },
          ],
          edges: [
            { id: 'e1', from: 'u', to: 'gw', tone: 'good' },
            { id: 'e2', from: 'gw', to: 'rd', tone: 'good' },
            { id: 'e3', from: 'rd', to: 'q', tone: 'good', label: '500 only' },
            { id: 'e4', from: 'q', to: 'wk', tone: 'good' },
            { id: 'e5', from: 'wk', to: 'db', tone: 'good' },
          ],
          flows: [
            { edgeId: 'e1', kind: 'heavy', count: 4 },
            { edgeId: 'e2', kind: 'request', count: 3 },
            { edgeId: 'e3', kind: 'event', count: 1 },
            { edgeId: 'e5', kind: 'write', count: 1 },
          ],
        },
      },
      {
        scaleLabel: '100K RPS',
        usersLabel: { vi: '100,000 RPS · Sự kiện 11.11 Toàn Quốc', en: '100,000 RPS · 11.11 Mega Event' },
        title: { vi: 'Edge Waiting Room + Chia Buckets Kho + Cell Architecture', en: 'Edge Waiting Room + Sharded Stock Buckets + Cells' },
        summary: {
          vi: 'Ở 100K RPS, ngay cả 1 shard Redis đơn lẻ cũng nghẽn băng thông mạng! Giải pháp đỉnh cao: Phòng chờ ảo ở Edge (Cloudflare Worker) chặn bot/dư thừa, chia tồn kho 500 chiếc thành 10 Redis Buckets (mỗi bucket 50 chiếc), và cô lập bán hàng theo từng Cell vùng miền.',
          en: 'At 100K RPS even one Redis shard saturates NIC bandwidth. Put a Virtual Waiting Room at the Edge, split stock into 10 Redis buckets (50 each), and isolate blast radius with Cells.',
        },
        metrics: [
          { label: { vi: 'Peak Traffic', en: 'Peak Traffic' }, value: '100,000 req/s', level: 'good' },
          { label: { vi: 'Edge Shedding', en: 'Edge Shed' }, value: '85% filtered', level: 'good' },
          { label: { vi: 'Chi phí Cloud', en: 'Cloud Bill' }, value: '~$28,000 / mo', level: 'warn' },
        ],
        newAtThisSize: [
          {
            title: { vi: 'Virtual Waiting Room (Edge)', en: 'Edge Waiting Room' },
            desc: { vi: 'Cấp token xếp hàng ngay tại Edge CDN trước khi traffic kịp chạm vào cụm K8s gốc.', en: 'Issue queue tokens at CDN edge before traffic ever touches origin Kubernetes.' },
          },
          {
            title: { vi: 'Inventory Bucketing (10× Redis)', en: 'Sharded Inventory Buckets' },
            desc: { vi: 'Phân tán 1 Hot Key thành 10 key độc lập trên 10 shard Redis khác nhau.', en: 'Split 1 hot SKU key across 10 independent Redis shards.' },
          },
        ],
        notYet: [
          {
            title: { vi: 'Không tự viết Consensus DB riêng', en: 'Never build a custom consensus DB' },
            desc: { vi: 'Dùng Redis Cluster + Kafka + Postgres/CockroachDB đã được kiểm chứng trận mạc.', en: 'Stick to battle-tested Redis Cluster, Kafka and Postgres.' },
          },
        ],
        scene: {
          nodes: [
            { id: 'u', kind: 'users', label: '100K req/s', gx: -2.7, gy: 1.4 },
            { id: 'ed', kind: 'cdn', label: 'Edge Queue', sublabel: 'Waiting Room', gx: -1.3, gy: 0.7, state: 'new', pill: { text: '85% SHED AT EDGE', tone: 'good' } },
            { id: 'b1', kind: 'cache', label: 'Stock Bucket 1..5', gx: 0.4, gy: -0.9, state: 'active' },
            { id: 'b2', kind: 'cache', label: 'Stock Bucket 6..10', gx: 0.4, gy: 1.3, state: 'active' },
            { id: 'q', kind: 'queue', label: 'Kafka Partitioned', gx: 1.9, gy: 0.2, state: 'active' },
            { id: 'db', kind: 'db', label: 'Sharded Orders', gx: 3.3, gy: 0.2, loadPct: 40, state: 'active' },
          ],
          edges: [
            { id: 'e1', from: 'u', to: 'ed', tone: 'good' },
            { id: 'e2', from: 'ed', to: 'b1', tone: 'good' },
            { id: 'e3', from: 'ed', to: 'b2', tone: 'good' },
            { id: 'e4', from: 'b1', to: 'q', tone: 'good' },
            { id: 'e5', from: 'b2', to: 'q', tone: 'good' },
            { id: 'e6', from: 'q', to: 'db', tone: 'good' },
          ],
          flows: [
            { edgeId: 'e1', kind: 'heavy', count: 4 },
            { edgeId: 'e2', kind: 'request', count: 2 },
            { edgeId: 'e3', kind: 'request', count: 2 },
            { edgeId: 'e6', kind: 'write', count: 2 },
          ],
        },
      },
    ],
  },
  {
    id: 'payment-gateway',
    title: { vi: 'Cổng Thanh Toán & Ví Điện Tử (Fintech)', en: 'Payment & Digital Wallet Gateway' },
    subtitle: {
      vi: 'Không được phép sai lệch dù chỉ 1 đồng — từ 100 giao dịch/phút đến 10.000 TPS.',
      en: 'Zero-tolerance financial accuracy — scaling from 100 tx/min to 10,000 TPS.',
    },
    tags: [
      { vi: 'ACID tuyệt đối', en: 'Strict ACID' },
      { vi: 'Double-Entry Ledger', en: 'Double-Entry' },
      { vi: 'Idempotency', en: 'Idempotent' },
    ],
    stages: [
      {
        scaleLabel: '10 TPS',
        usersLabel: { vi: '10 TPS · Nền tảng chuẩn chỉnh', en: '10 TPS · Rock-Solid Foundation' },
        title: { vi: 'Sổ cái kép (Ledger) + Idempotency Key ngay từ ngày đầu', en: 'Double-Entry Ledger + Idempotency Keys from Day 1' },
        summary: {
          vi: 'Khác với web thông thường, Fintech PHẢI làm đúng kiến trúc Sổ Kép + Idempotency + Canonical Lock Ordering ngay từ 10 TPS — sửa lại về sau là cực hình.',
          en: 'Unlike consumer apps, Fintech requires Double-Entry Ledgers, Idempotency Keys and Canonical Lock Ordering on Day 1.',
        },
        metrics: [
          { label: { vi: 'Throughput', en: 'Throughput' }, value: '10 TPS', level: 'good' },
          { label: { vi: 'Discrepancy', en: 'Discrepancy' }, value: '0đ (Exact)', level: 'good' },
          { label: { vi: 'Cloud Bill', en: 'Cloud Bill' }, value: '~$180 / mo', level: 'good' },
        ],
        newAtThisSize: [
          {
            title: { vi: 'Append-Only Ledger', en: 'Append-Only Ledger' },
            desc: { vi: 'Mọi giao dịch ghi 2 dòng Debit/Credit tổng bằng 0 bằng số nguyên INT64.', en: 'Write balanced INT64 Debit/Credit pairs for every transfer.' },
            lessonRef: '#/war-rooms/learn/double-entry-ledger/2',
            lessonBadge: 'Ledger · 2',
          },
        ],
        notYet: [
          {
            title: { vi: 'Chưa cần phân mảnh Ledger', en: 'No Ledger Sharding yet' },
            desc: { vi: '1 cụm Postgres Multi-AZ gánh ngon lành vài trăm TPS giao dịch tài chính.', en: 'One Multi-AZ Postgres cluster easily serves hundreds of TPS.' },
          },
        ],
        scene: {
          nodes: [
            { id: 'u', kind: 'laptop', label: 'Idempotency-Key', gx: -2.0, gy: 0.8 },
            { id: 'api', kind: 'shield', label: 'Payment API', sublabel: 'sort lock A→B', gx: 0.0, gy: 0.5, state: 'active' },
            { id: 'db', kind: 'ledger', label: 'Ledger DB', sublabel: 'Multi-AZ ACID', gx: 2.1, gy: 0.3, state: 'active', pill: { text: 'Σ = 0 EXACT ✓', tone: 'good' } },
          ],
          edges: [
            { id: 'e1', from: 'u', to: 'api', tone: 'good' },
            { id: 'e2', from: 'api', to: 'db', tone: 'good' },
          ],
          flows: [
            { edgeId: 'e1', kind: 'request', count: 2 },
            { edgeId: 'e2', kind: 'write', count: 2 },
          ],
        },
      },
      {
        scaleLabel: '1K TPS',
        usersLabel: { vi: '1,000 TPS · Đối tác Ngân hàng & Webhooks', en: '1,000 TPS · Bank Partners & Webhooks' },
        title: { vi: 'Transactional Outbox + Webhook Queue + Đối soát tự động', en: 'Transactional Outbox + Async Webhooks + Nightly Reconciler' },
        summary: {
          vi: 'Tách biệt hoàn toàn việc ghi sổ cái khỏi việc gọi Webhook đối tác bằng Transactional Outbox + Debezium. Thêm job đối soát (Reconciliation) tự động phát hiện giao dịch treo với ngân hàng.',
          en: 'Decouple ledger commits from merchant webhooks using Transactional Outbox + Debezium, and run automated bank reconciliation.',
        },
        metrics: [
          { label: { vi: 'Throughput', en: 'Throughput' }, value: '1,000 TPS', level: 'good' },
          { label: { vi: 'Lost Webhooks', en: 'Lost Webhooks' }, value: '0', level: 'good' },
          { label: { vi: 'Cloud Bill', en: 'Cloud Bill' }, value: '~$2,800 / mo', level: 'good' },
        ],
        newAtThisSize: [
          {
            title: { vi: 'Transactional Outbox', en: 'Transactional Outbox' },
            desc: { vi: 'Đảm bảo 100% giao dịch thành công đều phát thông báo tới Merchant.', en: 'Guarantee every committed payment notifies the merchant.' },
            lessonRef: '#/war-rooms/learn/queue-outbox-saga/5',
            lessonBadge: 'Outbox · 5',
          },
          {
            title: { vi: 'HMAC Webhook Worker', en: 'HMAC Webhook Worker' },
            desc: { vi: 'Ký chữ ký HMAC, retry Exponential Backoff và chống xử lý trùng.', en: 'Sign payloads with HMAC, retry with backoff, dedup by event_id.' },
            lessonRef: '#/war-rooms/learn/double-entry-ledger/4',
            lessonBadge: 'Webhook · 4',
          },
        ],
        notYet: [
          {
            title: { vi: 'Chưa cần Event Sourcing toàn hệ thống', en: 'No full-org Event Sourcing' },
            desc: { vi: 'Chỉ cần sổ cái Ledger là append-only, các bảng profile/merchant cứ dùng CRUD chuẩn.', en: 'Keep append-only strictly for the Ledger; regular CRUD works best for metadata.' },
          },
        ],
        scene: {
          nodes: [
            { id: 'api', kind: 'shield', label: 'Payment API', gx: -2.2, gy: 0.6, state: 'active' },
            { id: 'db', kind: 'ledger', label: 'Ledger+Outbox', gx: -0.3, gy: 0.4, state: 'active' },
            { id: 'q', kind: 'queue', label: 'CDC Kafka', gx: 1.4, gy: -0.6, state: 'new' },
            { id: 'wk', kind: 'worker', label: 'Webhook Sender', gx: 2.8, gy: -0.6, color: 'green' },
            { id: 'rec', kind: 'monitor', label: 'Reconciler', gx: 1.8, gy: 1.3, state: 'new' },
          ],
          edges: [
            { id: 'e1', from: 'api', to: 'db', tone: 'good' },
            { id: 'e2', from: 'db', to: 'q', tone: 'good' },
            { id: 'e3', from: 'q', to: 'wk', tone: 'good' },
            { id: 'e4', from: 'db', to: 'rec', tone: 'good' },
          ],
          flows: [
            { edgeId: 'e1', kind: 'write', count: 2 },
            { edgeId: 'e2', kind: 'event', count: 2 },
            { edgeId: 'e3', kind: 'response', count: 2 },
          ],
        },
      },
      {
        scaleLabel: '10K TPS',
        usersLabel: { vi: '10,000 TPS · Quy mô Ví Quốc Gia', en: '10,000 TPS · National Scale Wallet' },
        title: { vi: 'Tách Tài Khoản Nóng (Hot Account Sub-wallets) + Ledger Sharding', en: 'Hot Account Sub-Ledgers + Partitioned Shards' },
        summary: {
          vi: 'Tài khoản thu phí của nền tảng (Platform Fee Wallet) nhận 10.000 dòng ghi/giây sẽ biến thành Hot Row Lock. Tách nó thành 64 Sub-Accounts (ví phụ) ghi song song rồi cộng dồn theo chu kỳ!',
          en: 'The single platform fee wallet becomes a lock bottleneck at 10K TPS. Split hot accounts into 64 parallel sub-accounts and aggregate periodically.',
        },
        metrics: [
          { label: { vi: 'Throughput', en: 'Throughput' }, value: '10,000 TPS', level: 'good' },
          { label: { vi: 'P99 Commit', en: 'P99 Commit' }, value: '29 ms', level: 'good' },
          { label: { vi: 'Cloud Bill', en: 'Cloud Bill' }, value: '~$19,000 / mo', level: 'warn' },
        ],
        newAtThisSize: [
          {
            title: { vi: 'Hot Account Sharding (64×)', en: '64× Hot Sub-Accounts' },
            desc: { vi: 'Triệt tiêu xung đột khóa dòng trên ví tổng của sàn / ví merchant lớn.', en: 'Eliminate row-lock contention on platform and mega-merchant accounts.' },
          },
        ],
        notYet: [
          {
            title: { vi: 'Không bỏ qua ACID cho tiền thật', en: 'Never relax ACID for real money' },
            desc: { vi: 'Dùng Sharded ACID + Saga bù trừ thay vì eventual consistency lỏng lẻo.', en: 'Use Sharded ACID + compensating sagas rather than loose eventual consistency.' },
          },
        ],
        scene: {
          nodes: [
            { id: 'gw', kind: 'gateway', label: 'Idem Router', gx: -2.2, gy: 0.6, state: 'active' },
            { id: 's1', kind: 'ledger', label: 'Shard A–M', sublabel: 'Sub-wallets 1..32', gx: 0.3, gy: -0.7, state: 'active' },
            { id: 's2', kind: 'ledger', label: 'Shard N–Z', sublabel: 'Sub-wallets 33..64', gx: 0.3, gy: 1.4, state: 'active' },
            { id: 'mon', kind: 'monitor', label: 'Real-time Audit', gx: 2.5, gy: 0.3, state: 'active', pill: { text: '10K TPS ACID ✓', tone: 'good' } },
          ],
          edges: [
            { id: 'e1', from: 'gw', to: 's1', tone: 'good' },
            { id: 'e2', from: 'gw', to: 's2', tone: 'good' },
            { id: 'e3', from: 's1', to: 'mon', tone: 'good' },
            { id: 'e4', from: 's2', to: 'mon', tone: 'good' },
          ],
          flows: [
            { edgeId: 'e1', kind: 'write', count: 3 },
            { edgeId: 'e2', kind: 'write', count: 3 },
            { edgeId: 'e3', kind: 'event', count: 2 },
          ],
        },
      },
    ],
  },
  {
    id: 'saas-multitenant',
    title: { vi: 'Nền Tảng SaaS Multi-Tenant B2B', en: 'Multi-Tenant B2B SaaS Platform' },
    subtitle: {
      vi: 'Phục vụ 50.000 doanh nghiệp trên cùng hạ tầng mà tuyệt đối không rò rỉ dữ liệu chéo & không để 1 khách lớn làm sập khách nhỏ.',
      en: 'Serve 50,000 organizations on shared infrastructure with zero cross-tenant data leaks and ironclad Noisy Neighbor isolation.',
    },
    tags: [
      { vi: 'Row-Level Security', en: 'Postgres RLS' },
      { vi: 'Tenant Rate Limit', en: 'Tenant Quotas' },
      { vi: 'Cell Isolation', en: 'Cell Architecture' },
    ],
    stages: [
      {
        scaleLabel: '100 RPS',
        usersLabel: { vi: '100 RPS · 500 Công ty đầu tiên', en: '100 RPS · First 500 Orgs' },
        title: { vi: 'Modular Monolith + Postgres Row-Level Security (RLS)', en: 'Modular Monolith + Postgres Row-Level Security (RLS)' },
        summary: {
          vi: 'Khởi đầu gọn gàng với 1 Modular Monolith và 1 Postgres chung. Bật ngay `tenant_id` + Postgres RLS ở tầng Database để loại bỏ vĩnh viễn rủi ro IDOR rò rỉ dữ liệu giữa 2 công ty!',
          en: 'Start lean with 1 Modular Monolith and shared Postgres protected by Row-Level Security (`tenant_id`) so cross-tenant IDOR leaks are impossible.',
        },
        metrics: [
          { label: { vi: 'Số tổ chức', en: 'Tenants' }, value: '500 orgs', level: 'good' },
          { label: { vi: 'Cách ly dữ liệu', en: 'Isolation' }, value: 'Postgres RLS ✓', level: 'good' },
          { label: { vi: 'Cloud Bill', en: 'Cloud Bill' }, value: '~$120 / mo', level: 'good' },
        ],
        newAtThisSize: [
          {
            title: { vi: 'Scoped AuthZ + RLS', en: 'DB-Level Tenant Isolation' },
            desc: { vi: 'Chặn đứng lỗ hổng IDOR/BOLA ngay cả khi lập trình viên quên viết `WHERE tenant_id`.', en: 'Prevent IDOR even if an engineer forgets `WHERE tenant_id`.' },
            lessonRef: '#/war-rooms/learn/owasp-idor-injection/1',
            lessonBadge: 'OWASP · 1',
          },
          {
            title: { vi: 'Modular Monolith', en: 'Modular Monolith' },
            desc: { vi: 'Deploy nhanh 1 repo nhưng chia module ranh giới rõ ràng để dễ tách về sau.', en: 'Fast single deploy with clean module boundaries.' },
            lessonRef: '#/war-rooms/learn/testing-architecture/5',
            lessonBadge: 'Modular · 5',
          },
        ],
        notYet: [
          {
            title: { vi: 'Chưa cần tách DB riêng từng khách', en: 'No DB-per-tenant yet' },
            desc: { vi: 'Quản lý 500 database riêng khiến schema migration trở thành thảm họa vận hành.', en: 'Migrating 500 separate databases creates massive ops toil.' },
          },
        ],
        scene: {
          nodes: [
            { id: 'u', kind: 'users', label: '500 Orgs', gx: -2, gy: 0.7 },
            { id: 'app', kind: 'app', label: 'Modular Monolith', sublabel: 'Auth + RLS ctx', gx: 0, gy: 0.5, state: 'ok' },
            { id: 'db', kind: 'db', label: 'Postgres RLS', sublabel: 'tenant_id policy', gx: 2.1, gy: 0.3, state: 'ok', pill: { text: '0% IDOR ✓', tone: 'good' } },
          ],
          edges: [
            { id: 'e1', from: 'u', to: 'app', tone: 'good' },
            { id: 'e2', from: 'app', to: 'db', tone: 'good' },
          ],
          flows: [{ edgeId: 'e2', kind: 'response', count: 2 }],
        },
      },
      {
        scaleLabel: '5K RPS',
        usersLabel: { vi: '5,000 RPS · Xuất hiện Enterprise VIP', en: '5,000 RPS · Enterprise Tenants' },
        title: { vi: 'Per-Tenant Token Bucket + Read Replicas (RYOW) + Async Export Queue', en: 'Per-Tenant Rate Limiting + Read Replicas + Async Jobs' },
        summary: {
          vi: '1 khách hàng Enterprise chạy script đồng bộ API 3,000 req/s không được phép làm chậm 5,000 công ty khác! Áp dụng Per-Tenant Rate Limit, Read Replicas kèm RYOW và đẩy tác vụ nặng ra Worker Queue.',
          en: 'Stop one noisy enterprise client from slowing down 5,000 others with Per-Tenant Token Buckets, Read Replicas (RYOW), and background workers.',
        },
        metrics: [
          { label: { vi: 'Peak Traffic', en: 'Peak Traffic' }, value: '5,000 req/s', level: 'good' },
          { label: { vi: 'Noisy Neighbor', en: 'Noisy Neighbor' }, value: 'Cách ly 100%', level: 'good' },
          { label: { vi: 'Cloud Bill', en: 'Cloud Bill' }, value: '~$1,800 / mo', level: 'good' },
        ],
        newAtThisSize: [
          {
            title: { vi: 'Per-Tenant Quota (Redis Lua)', en: 'Per-Tenant Token Bucket' },
            desc: { vi: 'Cấp hạn mức riêng theo gói Free / Pro / Enterprise thay vì khóa theo NAT IP.', en: 'Enforce fair quotas per tenant tier instead of shared office NAT IP.' },
            lessonRef: '#/war-rooms/learn/rate-limiting/4',
            lessonBadge: 'Rate Limit · 4',
          },
          {
            title: { vi: 'Read Replicas + RYOW', en: 'Read Replicas + RYOW' },
            desc: { vi: 'Giảm 85% tải đọc cho Primary mà vẫn không gặp lỗi lưu rồi mất.', en: 'Offload 85% reads safely with Read-Your-Own-Writes.' },
            lessonRef: '#/war-rooms/learn/replication-sharding/4',
            lessonBadge: 'Replica · 4',
          },
        ],
        notYet: [
          {
            title: { vi: 'Chưa cần Multi-Region Active-Active', en: 'No Active-Active Global DB' },
            desc: { vi: 'Chỉ cần Multi-Region khi khách châu Âu đòi Data Residency (GDPR).', en: 'Wait until GDPR/regional latency demands multi-region cells.' },
          },
        ],
        scene: {
          nodes: [
            { id: 'gw', kind: 'gateway', label: 'Tenant Limiter', sublabel: 'Free/Pro/Ent', gx: -2.2, gy: 0.6, state: 'active' },
            { id: 'app', kind: 'cluster', label: 'API + RYOW', gx: -0.2, gy: 0.6, state: 'ok' },
            { id: 'pri', kind: 'db', label: 'Primary DB', gx: 1.9, gy: -0.6, state: 'ok' },
            { id: 'rep', kind: 'db', label: 'Read Replicas', gx: 1.9, gy: 1.4, state: 'ok' },
          ],
          edges: [
            { id: 'e1', from: 'gw', to: 'app', tone: 'good' },
            { id: 'e2', from: 'app', to: 'pri', tone: 'good' },
            { id: 'e3', from: 'app', to: 'rep', tone: 'good' },
          ],
          flows: [{ edgeId: 'e3', kind: 'cache', count: 2 }],
        },
      },
      {
        scaleLabel: '50K RPS',
        usersLabel: { vi: '50,000 RPS · 50K Doanh Nghiệp Toàn Cầu', en: '50,000 RPS · Global 50K Orgs' },
        title: { vi: 'Cell Architecture (US / EU / APAC) + Silo riêng cho Mega-Tenants', en: 'Regional Cell Architecture + Dedicated Mega-Tenant Silos' },
        summary: {
          vi: 'Chia toàn bộ hạ tầng thành các Cell độc lập theo khu vực địa lý (đáp ứng GDPR & giảm bán kính nổ), đồng thời tách riêng Shard cho các "ông lớn" chiếm > 10% tải (chống Hot Shard)!',
          en: 'Partition into regional Cells (US/EU/APAC) for GDPR + blast-radius control, and give mega-tenants dedicated silos to prevent Hot Shards.',
        },
        metrics: [
          { label: { vi: 'Blast Radius', en: 'Blast Radius' }, value: '< 10% (Per Cell)', level: 'good' },
          { label: { vi: 'Global p99', en: 'Global p99' }, value: '42 ms', level: 'good' },
          { label: { vi: 'Cloud Bill', en: 'Cloud Bill' }, value: '~$22,000 / mo', level: 'warn' },
        ],
        newAtThisSize: [
          {
            title: { vi: 'Consistent Hash Sharding + Silos', en: 'Sharding + Dedicated Silos' },
            desc: { vi: 'Ngăn 1 công ty khổng lồ tạo Hot Shard ảnh hưởng tới các Cell còn lại.', en: 'Prevent mega-tenants from creating hot shards.' },
            lessonRef: '#/war-rooms/learn/replication-sharding/5',
            lessonBadge: 'Sharding · 5',
          },
        ],
        notYet: [
          {
            title: { vi: 'Không JOIN dữ liệu xuyên Cell', en: 'No Cross-Cell Live JOINs' },
            desc: { vi: 'Mọi báo cáo tổng hợp toàn cầu đẩy qua CDC sang Data Warehouse riêng.', en: 'Aggregate global analytics asynchronously in a Data Warehouse.' },
          },
        ],
        scene: {
          nodes: [
            { id: 'rt', kind: 'cdn', label: 'Global Router', sublabel: 'Tenant → Cell', gx: -2.3, gy: 0.6, state: 'active' },
            { id: 'c1', kind: 'cluster', label: 'Cell EU (GDPR)', sublabel: '15k orgs', gx: 0.5, gy: -0.9, state: 'ok' },
            { id: 'c2', kind: 'cluster', label: 'Cell APAC', sublabel: '20k orgs', gx: 0.5, gy: 0.5, state: 'ok' },
            { id: 'c3', kind: 'db', label: 'Mega-Tenant Silo', sublabel: 'Dedicated VIP', gx: 0.5, gy: 1.9, state: 'ok', pill: { text: 'ISOLATED ✓', tone: 'good' } },
          ],
          edges: [
            { id: 'e1', from: 'rt', to: 'c1', tone: 'good' },
            { id: 'e2', from: 'rt', to: 'c2', tone: 'good' },
            { id: 'e3', from: 'rt', to: 'c3', tone: 'good' },
          ],
          flows: [
            { edgeId: 'e1', kind: 'request', count: 1 },
            { edgeId: 'e2', kind: 'request', count: 2 },
            { edgeId: 'e3', kind: 'response', count: 1 },
          ],
        },
      },
    ],
  },
  {
    id: 'ai-copilot-rag',
    title: { vi: 'Nền Tảng AI Copilot & Enterprise RAG', en: 'Enterprise AI Copilot & RAG Platform' },
    subtitle: {
      vi: 'Mở rộng hệ thống AI từ 10 QPS thử nghiệm lên 5.000 QPS — giảm 80% chi phí API, TTFT 350ms và chặn sạch Hallucination + Prompt Injection.',
      en: 'Scale AI from a 10 QPS prototype to 5,000 QPS — cut API spend 80%, hit 350ms TTFT, and stop Hallucinations & Prompt Injection.',
    },
    tags: [
      { vi: 'Hybrid RAG + Rerank', en: 'Hybrid RAG' },
      { vi: 'SSE 350ms TTFT', en: 'SSE Streaming' },
      { vi: 'Model Router -80%', en: 'Cost Routing' },
    ],
    stages: [
      {
        scaleLabel: '10 QPS',
        usersLabel: { vi: '10 QPS · Ra mắt Production sạch', en: '10 QPS · Clean Production Launch' },
        title: { vi: 'Hybrid Search (BM25 + Vector) + Reranker + SSE Streaming', en: 'Hybrid Search (BM25 + Vector) + Reranker + SSE Streaming' },
        summary: {
          vi: 'Tránh bẫy Naive RAG ngay từ đầu: dùng Structure Chunking, Hybrid Search + Reranker Top 5 và bật SSE Streaming để khách thấy chữ đầu tiên trong 350 ms kèm trích dẫn `[1]`!',
          en: 'Skip Naive RAG traps on Day 1: Structure Chunking, Hybrid Search + Top-5 Reranker, Grounded Citations, and 350ms TTFT SSE Streaming.',
        },
        metrics: [
          { label: { vi: 'TTFT', en: 'TTFT' }, value: '350 ms', level: 'good' },
          { label: { vi: 'Faithfulness', en: 'Faithfulness' }, value: '96.5% ✓', level: 'good' },
          { label: { vi: 'API Bill', en: 'API Bill' }, value: '~$600 / mo', level: 'good' },
        ],
        newAtThisSize: [
          {
            title: { vi: 'Hybrid Search + Reranker', en: 'Hybrid BM25+Vector + Rerank' },
            desc: { vi: 'Tìm chuẩn cả mã đơn hàng lẫn câu hỏi ngữ nghĩa phức tạp.', en: 'High recall on both exact SKUs and semantic intent.' },
            lessonRef: '#/war-rooms/learn/llm-rag-production/4',
            lessonBadge: 'RAG · 4',
          },
          {
            title: { vi: 'SSE Token Streaming', en: 'SSE Token Streaming' },
            desc: { vi: 'Hạ thời gian chờ từ 16s xuống 350ms bằng streaming từng token.', en: 'Slash perceived wait from 16s to 350ms.' },
            lessonRef: '#/war-rooms/learn/llm-latency-security/2',
            lessonBadge: 'SSE · 2',
          },
        ],
        notYet: [
          {
            title: { vi: 'Chưa cần tự thuê GPU tự host LLM', en: 'No self-hosted GPU cluster yet' },
            desc: { vi: 'Ở 10 QPS, dùng API cloud + Prompt Caching rẻ và ổn định hơn nhiều.', en: 'Managed APIs + prompt caching beat self-hosting GPUs at 10 QPS.' },
          },
        ],
        scene: {
          nodes: [
            { id: 'u', kind: 'client', label: 'Copilot UI', sublabel: 'SSE 350ms', gx: -2.2, gy: 0.6, state: 'ok' },
            { id: 'rag', kind: 'gateway', label: 'Hybrid+Rerank', sublabel: 'Top 5 + ACL', gx: 0, gy: 0.6, state: 'active' },
            { id: 'llm', kind: 'cloud', label: 'LLM Stream', sublabel: 'Grounded [1]', gx: 2.2, gy: 0.6, state: 'ok', pill: { text: '96.5% ACC ✓', tone: 'good' } },
          ],
          edges: [
            { id: 'e1', from: 'u', to: 'rag', tone: 'good' },
            { id: 'e2', from: 'rag', to: 'llm', tone: 'good' },
          ],
          flows: [{ edgeId: 'e2', kind: 'response', count: 2 }],
        },
      },
      {
        scaleLabel: '500 QPS',
        usersLabel: { vi: '500 QPS · Tối ưu Hóa đơn & An toàn', en: '500 QPS · Cost & Security Hardening' },
        title: { vi: 'Semantic Cache + Model Router (-80% chi phí) + Guardrails', en: 'Semantic Cache + Model Router (-80% Cost) + Guardrails' },
        summary: {
          vi: 'Hóa đơn API lúc 500 QPS chạm \$50K/tháng! Lắp Semantic Cache Redis (\$0 cho câu hỏi lặp), Prefix Prompt Caching, Model Router (70% Flash / 15% Pro) và Guardrails chặn Prompt Injection.',
          en: 'Cut \$50K/mo spend by 80% using Semantic Caching, Prefix Caching, and Flash/Pro Model Routing while blocking Prompt Injection at the gateway.',
        },
        metrics: [
          { label: { vi: 'Tiết kiệm API', en: 'Cost Saved' }, value: '-81% ✓', level: 'good' },
          { label: { vi: 'Prompt Injection', en: 'Injection' }, value: 'Blocked 100%', level: 'good' },
          { label: { vi: 'API Bill', en: 'API Bill' }, value: '~$9,500 / mo', level: 'good' },
        ],
        newAtThisSize: [
          {
            title: { vi: 'Model Router + Prompt Cache', en: 'Model Router + Caching' },
            desc: { vi: 'Định tuyến câu dễ qua model nhỏ nhanh 3× rẻ 15×.', en: 'Route 70% of simple turns to ultra-fast cheap models.' },
            lessonRef: '#/war-rooms/learn/llm-latency-security/3',
            lessonBadge: 'AI Cost · 3',
          },
          {
            title: { vi: 'Guardrails + Scoped Tools', en: 'Guardrails & Scoped Tools' },
            desc: { vi: 'Lọc PII, chặn injection và lấy user_id từ Session Server.', en: 'Enforce server-side AuthZ and human approval on risky tools.' },
            lessonRef: '#/war-rooms/learn/llm-latency-security/5',
            lessonBadge: 'Guardrails · 5',
          },
        ],
        notYet: [
          {
            title: { vi: 'Không Fine-tune chỉ để nạp kiến thức mới', en: 'Don’t Fine-tune for fresh facts' },
            desc: { vi: 'RAG + Evals luôn cập nhật tức thì và kiểm soát trích dẫn tốt hơn Fine-tuning.', en: 'RAG updates instantly with verifiable citations.' },
          },
        ],
        scene: {
          nodes: [
            { id: 'gd', kind: 'gateway', label: 'Guard+Router', sublabel: '25% Cache ($0)', gx: -2.2, gy: 0.6, state: 'active', pill: { text: '-81% COST ✓', tone: 'good' } },
            { id: 'f', kind: 'app', label: 'Flash (70%)', sublabel: '200ms · rẻ 15×', gx: 1.5, gy: -0.6, state: 'ok' },
            { id: 'p', kind: 'cloud', label: 'Frontier (15%)', sublabel: 'suy luận sâu', gx: 1.5, gy: 1.5, state: 'ok' },
          ],
          edges: [
            { id: 'e1', from: 'gd', to: 'f', tone: 'good' },
            { id: 'e2', from: 'gd', to: 'p', tone: 'good' },
          ],
          flows: [{ edgeId: 'e1', kind: 'cache', count: 3 }],
        },
      },
      {
        scaleLabel: '5K QPS',
        usersLabel: { vi: '5,000 QPS · Đa nhà cung cấp + Evals CI', en: '5,000 QPS · Multi-Provider Failover + Continuous Evals' },
        title: { vi: 'Multi-Provider Circuit Breaker + Async Eval Pipeline + Dedicated vLLM', en: 'Multi-Provider Circuit Breaker + Continuous Evals + Dedicated Inference' },
        summary: {
          vi: 'Ở 5K QPS, 1 nhà cung cấp LLM chạm Rate Limit (TPM) hoặc sập khu vực. Bọc Circuit Breaker tự chuyển vùng/nhà cung cấp, kết hợp vLLM/SGLang tự host cho tác vụ phân loại cố định và chạy Online Evals liên tục!',
          en: 'Beat provider TPM rate limits with Multi-Provider Circuit Breakers, self-hosted vLLM for high-volume classifiers, and continuous Online Evals.',
        },
        metrics: [
          { label: { vi: 'Uptime AI', en: 'AI Uptime' }, value: '99.98% ✓', level: 'good' },
          { label: { vi: 'Eval CI Gate', en: 'Eval Gate' }, value: '500 Golden Cases', level: 'good' },
          { label: { vi: 'Infra Bill', en: 'Infra Bill' }, value: '~$38,000 / mo', level: 'warn' },
        ],
        newAtThisSize: [
          {
            title: { vi: 'Multi-Provider Failover', en: 'Circuit Breaker Failover' },
            desc: { vi: 'Tự chuyển sang nhà cung cấp dự phòng trong 50ms khi gặp 429/503.', en: 'Fail over across regions/providers on 429 or latency spikes.' },
            lessonRef: '#/war-rooms/learn/cascading-circuit-breaker/5',
            lessonBadge: 'Breaker · 5',
          },
        ],
        notYet: [
          {
            title: { vi: 'Không bỏ qua Eval CI khi đổi Model', en: 'Never swap models without Evals' },
            desc: { vi: 'Mỗi phiên bản model mới có thể làm lệch prompt JSON cũ — luôn chạy Golden Eval Set trước!', en: 'Run your Golden Eval Suite before every model version bump.' },
          },
        ],
        scene: {
          nodes: [
            { id: 'gw', kind: 'gateway', label: 'AI Gateway', sublabel: 'Circuit Breaker', gx: -2.2, gy: 0.6, state: 'active' },
            { id: 'g1', kind: 'cloud', label: 'Provider A+B', sublabel: 'Auto-Failover', gx: 1.5, gy: -0.6, state: 'ok' },
            { id: 'ev', kind: 'monitor', label: 'Online Evals', sublabel: 'RAG Triad CI', gx: 1.5, gy: 1.5, state: 'ok', pill: { text: '99.98% SLA ✓', tone: 'good' } },
          ],
          edges: [
            { id: 'e1', from: 'gw', to: 'g1', tone: 'good' },
            { id: 'e2', from: 'gw', to: 'ev', tone: 'good' },
          ],
          flows: [{ edgeId: 'e1', kind: 'response', count: 3 }],
        },
      },
    ],
  },
];
