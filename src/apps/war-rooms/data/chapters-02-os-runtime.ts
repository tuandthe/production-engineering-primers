import type { Chapter } from '../types';

export const CHAPTER_02_OS_RUNTIME: Chapter = {
  id: 'os-runtime',
  num: '02',
  color: '#4f8fd6',
  title: { vi: 'Hệ Điều Hành, Bộ Nhớ & Đồng Thời', en: 'OS, Memory & Concurrency Internals' },
  lessons: [
    {
      id: 'process-thread-async',
      chapterId: 'os-runtime',
      title: { vi: 'Process, Thread, Event Loop & Async I/O', en: 'Processes, Threads & Event Loop I/O' },
      subtitle: {
        vi: 'Vì sao Node.js/Nginx chỉ cần 1 luồng mà gánh được 10.000 kết nối — và khi nào 1 hàm đồng bộ làm đứng cả server.',
        en: 'How 1 Event Loop thread handles 10,000 connections — and how one blocking CPU call freezes everything.',
      },
      duration: '8 min',
      level: 'Beginner',
      goals: [
        { vi: 'Phân biệt Process (căn nhà riêng) vs Thread (người làm chung nhà)', en: 'Process (isolated memory) vs Thread (shared memory)' },
        { vi: 'Tại sao 10.000 Thread-per-Request đốt 20 GB RAM & Context Switch', en: 'Why 10,000 blocking threads burn 20 GB RAM' },
        { vi: 'Cơ chế Non-blocking Event Loop (epoll/kqueue) & cái bẫy chặn Main Thread', en: 'Non-blocking Event Loop (epoll) & blocking CPU traps' },
        { vi: 'Cách chọn đúng: Event Loop cho I/O-bound, Worker Threads / Goroutines cho CPU-bound', en: 'Choosing Event Loop vs Worker Pool / Goroutines' },
      ],
      steps: [
        {
          shortLabel: { vi: '1 Luồng Chặn', en: 'Blocking' },
          badge: { text: { vi: 'Cơ bản', en: 'Problem' }, tone: 'problem' },
          title: { vi: 'Phục vụ đồng bộ: Đứng chờ bếp nấu xong mới ra nhận bàn tiếp theo!', en: 'Synchronous blocking: Waiter freezes until kitchen finishes' },
          analogy: {
            vi: 'Quán ăn chỉ có 1 bồi bàn kiểu "đồng bộ": ghi món bàn 1 xong, anh ta đứng chôn chân trước cửa bếp chờ 10 phút nấu xong, bê ra bàn 1 rồi mới chịu sang hỏi bàn 2!',
            en: 'A blocking waiter takes table 1’s order, then stands frozen at the kitchen window for 10 minutes before greeting table 2!',
          },
          paragraphs: [
            {
              vi: 'Trong lập trình, đọc Database hay gọi API mất 50 ms là **I/O**. Nếu 1 luồng (Thread) đứng ngủ chờ I/O xong mới nhận khách khác, server chỉ phục vụ được đúng **20 req/s** dù CPU ngồi chơi 98%!',
              en: 'Waiting 50 ms on DB/network is **I/O wait**. One blocking thread caps throughput at 20 req/s while CPU sits 98% idle!',
            },
          ],
          metrics: [
            { label: { vi: 'Kết nối song song', en: 'Concurrent' }, value: '1', level: 'bad' },
            { label: { vi: 'CPU Dùng', en: 'CPU Used' }, value: '2% (ngủ!)', level: 'warn' },
          ],
          scene: {
            nodes: [
              { id: 'u', kind: 'users', label: 'Khách chờ dài', gx: -2.1, gy: 0.8 },
              { id: 'th', kind: 'app', label: '1 Thread', sublabel: 'ngủ chờ I/O 50ms', gx: 0.0, gy: 0.6, state: 'warn', loadPct: 2, pill: { text: 'BLOCKED ON I/O', tone: 'warn' } },
              { id: 'db', kind: 'db', label: 'Database', gx: 2.2, gy: 0.4 },
            ],
            edges: [
              { id: 'e1', from: 'u', to: 'th', tone: 'bad', dashed: true },
              { id: 'e2', from: 'th', to: 'db', tone: 'warn', label: '50ms wait' },
            ],
            flows: [{ edgeId: 'e2', kind: 'slow', count: 1, speed: 0.2 }],
          },
        },
        {
          shortLabel: { vi: '10k Threads', en: '10k Threads' },
          badge: { text: { vi: 'Cạm bẫy', en: 'Trap' }, tone: 'problem' },
          title: { vi: 'Bài toán C10K: Tạo 10.000 OS Threads → Đốt sạch 20 GB RAM!', en: 'The C10K Problem: 10,000 OS threads burn 20 GB RAM!' },
          paragraphs: [
            {
              vi: 'Cách cũ (Apache/Java cổ điển): cứ 1 khách tới là mở 1 **OS Thread** riêng. Nhưng mỗi OS Thread tốn ~1–2 MB RAM cho Call Stack và bắt Hệ Điều Hành phải liên tục chuyển ngữ cảnh (**Context Switch**) tốn hàng triệu chu kỳ CPU!',
              en: 'Classic thread-per-connection spawns an OS thread (~1-2 MB stack) per client. 10,000 idle sockets waste 20 GB RAM and thrash OS scheduling!',
            },
          ],
          changes: [
            { kind: 'warn', text: { vi: '10,000 OS Threads = 20 GB RAM chỉ để đứng chờ mạng!', en: '10,000 OS Threads = 20 GB RAM mostly idling!' } },
          ],
          metrics: [
            { label: { vi: 'RAM Stack', en: 'Stack RAM' }, value: '20 GB!', level: 'bad' },
            { label: { vi: 'Context Switch', en: 'OS Switches' }, value: 'Cực nặng', level: 'bad' },
          ],
          scene: {
            nodes: [
              { id: 'u', kind: 'users', label: '10,000 sockets', gx: -2.2, gy: 0.8 },
              { id: 'th', kind: 'app', label: '10k OS Threads', sublabel: '20 GB RAM!', gx: 0.0, gy: 0.6, state: 'hot', loadPct: 96, pill: { text: 'C10K OVERLOAD!', tone: 'bad' } },
              { id: 'db', kind: 'db', label: 'Database', gx: 2.2, gy: 0.4 },
            ],
            edges: [
              { id: 'e1', from: 'u', to: 'th', tone: 'bad' },
              { id: 'e2', from: 'th', to: 'db', tone: 'warn' },
            ],
            flows: [{ edgeId: 'e1', kind: 'heavy', count: 4 }],
          },
        },
        {
          shortLabel: { vi: 'Event Loop', en: 'Event Loop' },
          badge: { text: { vi: 'Đột phá', en: 'Technique' }, tone: 'technique' },
          title: { vi: 'Non-blocking Event Loop (`epoll`): 1 bồi bàn chạy thoăn thoắt 10 bàn!', en: 'Non-blocking Event Loop: 1 waiter serves 10,000 tables!' },
          analogy: {
            vi: 'Bồi bàn thông minh: ghi món bàn 1 → đưa phiếu cho bếp → **quay đi ghi ngay bàn 2, bàn 3...** Khi bếp bấm chuông *"Bàn 1 xong rồi!"* (`epoll`), anh ta lập tức bê ra!',
            en: 'A smart waiter drops table 1’s ticket at the kitchen and immediately serves tables 2..100, returning only when the kitchen rings the bell (`epoll`)!',
          },
          paragraphs: [
            {
              vi: 'Node.js, Nginx, Redis đều dùng 1 **Event Loop** kết hợp Linux `epoll`: gửi lệnh I/O xong là nhả CPU ngay để nhận request khác. Gánh 10.000 kết nối chỉ tốn vài chục MB RAM!',
              en: 'Node.js, Nginx, and Redis use an **Event Loop + Linux epoll** to handle 10,000+ concurrent I/O connections in tens of megabytes of RAM!',
            },
          ],
          changes: [
            { kind: 'mod', text: { vi: 'Chuyển sang Non-blocking Event Loop -> RAM giảm 20 GB -> 85 MB!', en: 'Non-blocking Event Loop drops RAM 20 GB → 85 MB!' } },
          ],
          metrics: [
            { label: { vi: 'Kết nối song song', en: 'Concurrent' }, value: '10,000 ✓', level: 'good' },
            { label: { vi: 'RAM Dùng', en: 'RAM Used' }, value: '85 MB', level: 'good' },
          ],
          scene: {
            nodes: [
              { id: 'u', kind: 'users', label: '10,000 sockets', gx: -2.2, gy: 0.8 },
              { id: 'th', kind: 'gateway', label: 'Event Loop', sublabel: 'Linux epoll', gx: 0.0, gy: 0.6, color: 'green', loadPct: 34, state: 'active', pill: { text: '10K CONNS / 85MB ✓', tone: 'good' } },
              { id: 'db', kind: 'db', label: 'Async I/O', gx: 2.2, gy: 0.4, state: 'active' },
            ],
            edges: [
              { id: 'e1', from: 'u', to: 'th', tone: 'good', bidirectional: true },
              { id: 'e2', from: 'th', to: 'db', tone: 'good', bidirectional: true },
            ],
            flows: [
              { edgeId: 'e1', kind: 'request', count: 3, speed: 0.65 },
              { edgeId: 'e2', kind: 'response', count: 2, speed: 0.65, reverse: true },
            ],
          },
        },
        {
          shortLabel: { vi: 'Bẫy Chặn CPU!', en: 'CPU Block!' },
          badge: { text: { vi: 'Nỗi đau Prod', en: 'Problem' }, tone: 'problem' },
          title: { vi: 'Tử huyệt Event Loop: 1 hàm CPU đồng bộ làm đóng băng 10.000 khách!', en: 'Event Loop Achilles’ heel: 1 sync CPU call freezes all 10,000 users!' },
          paragraphs: [
            {
              vi: 'Nếu 1 request chạy `JSON.parse(50MB)`, nén ảnh, `bcrypt.hashSync` hay dính **ReDoS Regex** tốn 1.5 giây ngay trên Main Thread — anh bồi bàn duy nhất bị trói tay suốt 1.5 giây → toàn bộ 9.999 khách khác lẫn K8s `/healthz` đều đứng hình!',
              en: 'Running `JSON.parse(50MB)` or sync hashing on the single Event Loop thread stalls all 9,999 other clients and fails K8s `/healthz`!',
            },
          ],
          codeCompare: {
            lang: 'ts',
            bad: `// ❌ Chặn đứng Event Loop 1,500 ms -> chết toàn server!\napp.post('/hash', (req, res) => {\n  const h = crypto.pbkdf2Sync(req.body.pw, salt, 600000, 64, 'sha512');\n  res.json({ h });\n});`,
            good: `// ✅ Đẩy sang libuv Thread Pool / Worker Thread (Lag < 2ms!)\napp.post('/hash', async (req, res) => {\n  const h = await pbkdf2Async(req.body.pw, salt, 600000, 64, 'sha512');\n  res.json({ h });\n});`,
          },
          metrics: [
            { label: { vi: 'Event Loop Lag', en: 'Loop Lag' }, value: '1,500 ms!', level: 'bad' },
            { label: { vi: 'K8s /healthz', en: '/healthz' }, value: 'TIMEOUT!', level: 'bad' },
          ],
          scene: {
            nodes: [
              { id: 'u', kind: 'users', label: '9,999 bị treo!', gx: -2.2, gy: 0.8, state: 'warn' },
              { id: 'th', kind: 'gateway', label: 'Event Loop', sublabel: 'BỊ KHÓA CPU!', gx: 0.0, gy: 0.6, state: 'hot', loadPct: 100, pill: { text: 'LAG 1,500 ms!', tone: 'bad' } },
              { id: 'db', kind: 'db', label: 'Async I/O', gx: 2.2, gy: 0.4, state: 'dim' },
            ],
            edges: [
              { id: 'e1', from: 'u', to: 'th', tone: 'bad' },
              { id: 'e2', from: 'th', to: 'db', tone: 'dim', dashed: true },
            ],
            flows: [{ edgeId: 'e1', kind: 'fail', count: 3 }],
          },
        },
        {
          shortLabel: { vi: 'Worker Pool', en: 'Worker Pool' },
          badge: { text: { vi: 'Giải pháp', en: 'Fix' }, tone: 'fix' },
          title: { vi: 'Đẩy việc nặng CPU sang Worker Threads / Go Goroutines!', en: 'Offload CPU work to Worker Threads (or Go Goroutines / Java Virtual Threads)!' },
          paragraphs: [
            {
              vi: 'Giữ Event Loop **chỉ làm điều phối siêu nhẹ (< 2 ms/tick)**; đẩy mã hóa, nén ảnh, parse file lớn sang **Worker Thread Pool** (hoặc dùng **Goroutines / Java 21 Virtual Threads** tự động ghép hàng triệu luồng nhẹ M:N lên vài lõi CPU!).',
              en: 'Keep the Event Loop lightweight (<2 ms ticks) and offload CPU work to Worker Threads — or use M:N schedulers like Go Goroutines / Java Virtual Threads!',
            },
          ],
          changes: [
            { kind: 'add', text: { vi: 'Thêm Worker Thread Pool xử lý riêng tác vụ CPU-bound', en: 'Added Worker Pool for CPU-bound tasks' } },
            { kind: 'mod', text: { vi: 'Event Loop Lag rơi từ 1,500 ms -> 1.4 ms!', en: 'Event Loop lag drops 1,500 ms → 1.4 ms!' } },
          ],
          metrics: [
            { label: { vi: 'Event Loop Lag', en: 'Loop Lag' }, value: '1.4 ms ✓', level: 'good' },
            { label: { vi: 'K8s /healthz', en: '/healthz' }, value: '200 OK', level: 'good' },
          ],
          scene: {
            nodes: [
              { id: 'u', kind: 'users', label: '10,000 sockets', gx: -2.2, gy: 0.8 },
              { id: 'th', kind: 'gateway', label: 'Event Loop', sublabel: 'lag 1.4 ms ✓', gx: -0.1, gy: 0.6, color: 'green', loadPct: 28, state: 'active' },
              { id: 'wk', kind: 'worker', label: 'Worker Pool', sublabel: 'CPU-bound', gx: 1.9, gy: -0.7, color: 'yellow', state: 'new', pill: { text: 'OFFLOADED ✓', tone: 'good' } },
              { id: 'db', kind: 'db', label: 'Async I/O', gx: 2.1, gy: 1.2, state: 'active' },
            ],
            edges: [
              { id: 'e1', from: 'u', to: 'th', tone: 'good' },
              { id: 'e3', from: 'th', to: 'wk', tone: 'good', label: 'CPU task' },
              { id: 'e2', from: 'th', to: 'db', tone: 'good', label: 'I/O' },
            ],
            flows: [
              { edgeId: 'e1', kind: 'request', count: 3 },
              { edgeId: 'e3', kind: 'event', count: 2 },
              { edgeId: 'e2', kind: 'response', count: 2, reverse: true },
            ],
          },
        },
      ],
    },
    {
      id: 'memory-stack-heap-gc',
      chapterId: 'os-runtime',
      title: { vi: 'Stack, Heap, Memory Leak & OOMKilled (137)', en: 'Stack, Heap, Memory Leaks & OOMKilled (137)' },
      subtitle: {
        vi: 'Hiểu bản chất bộ nhớ chương trình, 3 nguyên nhân rò rỉ RAM phổ biến nhất và Streaming O(1) RAM.',
        en: 'Understand Stack vs Heap, GC pauses, the top 3 real-world memory leaks, and O(1) RAM streaming.',
      },
      duration: '8 min',
      level: 'Intermediate',
      goals: [
        { vi: 'Phân biệt Stack (nhanh, tự dọn) vs Heap (động, cần Garbage Collector)', en: 'Stack (fast LIFO) vs Heap (dynamic GC-managed memory)' },
        { vi: 'Nhận diện 3 nguồn Memory Leak phổ biến nhất trong Production', en: 'Spot the 3 most common production memory leaks' },
        { vi: 'Giải mã Exit Code 137 (OOMKilled) và chữa dứt điểm bằng Cursor Streaming', en: 'Decode Exit 137 (OOMKilled) and fix with O(1) Streaming' },
      ],
      steps: [
        {
          shortLabel: { vi: 'Stack vs Heap', en: 'Stack/Heap' },
          badge: { text: { vi: 'Cơ bản', en: 'Idea' }, tone: 'idea' },
          title: { vi: 'Stack là chồng đĩa trên bàn · Heap là kho hàng cần xe dọn rác (GC)', en: 'Stack is a neat tray of plates · Heap is a warehouse needing GC' },
          analogy: {
            vi: '**Stack** giống chồng đĩa nhỏ: đặt vào/lấy ra tức thì, hàm chạy xong là tự biến mất! **Heap** giống nhà kho lớn chứa Object/Array: phải có công nhân dọn rác (**Garbage Collector**) định kỳ đi tìm món không ai còn trỏ tới để thu hồi.',
            en: '**Stack** cleans itself the instant a function returns. **Heap** holds long-lived objects until the **Garbage Collector** sweeps unreachable items.',
          },
          paragraphs: [
            {
              vi: 'Rò rỉ bộ nhớ (**Memory Leak**) xảy ra khi bạn **vô tình giữ 1 sợi dây tham chiếu** vào dữ liệu cũ (như `Map` cache quên xóa) khiến GC tưởng bạn vẫn đang dùng nên không dám dọn!',
              en: 'A **Memory Leak** happens whenever an accidental reference keeps dead objects reachable so GC can never free them!',
            },
          ],
          metrics: [
            { label: { vi: 'Heap Đang Dùng', en: 'Heap Used' }, value: '140 / 1,024 MB', level: 'good' },
            { label: { vi: 'GC Pause', en: 'GC Pause' }, value: '4 ms', level: 'good' },
          ],
          scene: {
            nodes: [
              { id: 'st', kind: 'app', label: 'Call Stack', sublabel: 'tự dọn 0ms', gx: -1.5, gy: 0.6, color: 'green', state: 'active' },
              { id: 'hp', kind: 'storage', label: 'Heap Memory', sublabel: '140 MB / 1Gi', gx: 0.5, gy: 0.6, loadPct: 14, state: 'active' },
              { id: 'gc', kind: 'worker', label: 'Garbage Coll.', sublabel: 'dọn rác 4ms', gx: 2.3, gy: 0.6, color: 'yellow' },
            ],
            edges: [
              { id: 'e1', from: 'st', to: 'hp', tone: 'good', label: 'references' },
              { id: 'e2', from: 'gc', to: 'hp', tone: 'good', dashed: true, label: 'sweep' },
            ],
            flows: [{ edgeId: 'e1', kind: 'request', count: 2 }],
          },
        },
        {
          shortLabel: { vi: 'Rò Rỉ Chậm', en: 'Slow Leak' },
          badge: { text: { vi: 'Cạm bẫy 1', en: 'Problem' }, tone: 'problem' },
          title: { vi: 'Biểu đồ RAM hình răng cưa đi lên: Unbounded Cache & Event Listener!', en: 'Sawtooth RAM climbing forever: Unbounded Maps & Listeners!' },
          paragraphs: [
            {
              vi: '3 thủ phạm gây Memory Leak phổ biến nhất khi đi làm: (1) Tự tạo `const cache = new Map()` trong RAM mà **quên đặt giới hạn số phần tử (LRU)**; (2) Gắn `emitter.on(...)` trong mỗi request mà quên `off()`; (3) Mảng log/metrics cộng dồn mãi không xóa.',
              en: 'Top 3 leaks: (1) Unbounded in-memory `Map` caches without LRU eviction, (2) Unremoved event listeners per request, (3) Growing global arrays.',
            },
          ],
          codeCompare: {
            lang: 'ts',
            bad: `// ❌ Map phình vô tận sau 3 ngày -> OOMKilled!\nconst userCache = new Map<string, User>();\nfunction get(id: string) {\n  if (!userCache.has(id)) userCache.set(id, load(id));\n  return userCache.get(id);\n}`,
            good: `// ✅ Luôn giới hạn trần bằng LRU Cache + TTL!\nconst userCache = new LRUCache<string, User>({\n  max: 5000,\n  ttl: 1000 * 60 * 5,\n});`,
          },
          metrics: [
            { label: { vi: 'Heap Sau 48h', en: 'Heap @48h' }, value: '890 / 1,024 MB', level: 'warn' },
            { label: { vi: 'GC Pause', en: 'GC Pause' }, value: '420 ms!', level: 'bad' },
          ],
          scene: {
            nodes: [
              { id: 'st', kind: 'app', label: 'Unbounded Map', sublabel: 'phình 48 giờ', gx: -1.5, gy: 0.6, state: 'warn' },
              { id: 'hp', kind: 'storage', label: 'Heap Memory', sublabel: '890 MB / 1Gi!', gx: 0.5, gy: 0.6, loadPct: 87, state: 'hot', pill: { text: 'GC KHÔNG DỌN ĐƯỢC!', tone: 'warn' } },
              { id: 'gc', kind: 'worker', label: 'GC Stop-World', sublabel: 'treo 420ms!', gx: 2.3, gy: 0.6, state: 'warn' },
            ],
            edges: [
              { id: 'e1', from: 'st', to: 'hp', tone: 'bad', label: 'leak +++' },
              { id: 'e2', from: 'gc', to: 'hp', tone: 'warn', dashed: true },
            ],
            flows: [{ edgeId: 'e1', kind: 'write', count: 4, speed: 0.7 }],
          },
        },
        {
          shortLabel: { vi: 'OOMKilled 137', en: 'Exit 137' },
          badge: { text: { vi: 'Sự cố 2', en: 'Problem' }, tone: 'problem' },
          title: { vi: '5 người bấm Export CSV 500MB → Linux bắn Exit Code 137!', en: '5 users export 500MB CSV → Linux Kernel sends SIGKILL (Exit 137)!' },
          paragraphs: [
            {
              vi: 'Thay vì rò rỉ chậm, một đợt tăng đột biến (**Allocation Spike**) như đọc toàn bộ 200.000 dòng vào RAM để xuất Excel đẩy RSS vượt trần `1 GiB` trong 2 giây. Kernel Linux lập tức bắn `SIGKILL` (**Exit 137**) cắt ngang toàn bộ kết nối đang sống!',
              en: 'Buffering 200k DB rows into heap across 5 exports spikes RSS past 1 GiB → Linux OOM Killer immediately fires `SIGKILL` (Exit 137) without letting the app log an error!',
            },
          ],
          changes: [{ kind: 'warn', text: { vi: 'Container RSS chạm 1,024 MB -> Kernel bắn Exit 137 OOMKilled!', en: 'RSS hits 1,024 MB → OOMKilled Exit 137!' } }],
          metrics: [
            { label: { vi: 'Container RSS', en: 'RSS' }, value: '1,024 / 1,024 MB', level: 'bad' },
            { label: { vi: 'Exit Code', en: 'Exit Code' }, value: '137 OOMKilled', level: 'bad' },
          ],
          scene: {
            nodes: [
              { id: 'u', kind: 'users', label: '5× Export CSV', gx: -2.1, gy: 0.8 },
              { id: 'hp', kind: 'k8s', label: 'API Pod (1Gi)', sublabel: 'Heap tràn!', gx: 0.1, gy: 0.5, loadPct: 100, state: 'down', pill: { text: 'EXIT 137 SIGKILL', tone: 'bad' } },
              { id: 'db', kind: 'db', label: 'Postgres', gx: 2.3, gy: 0.3, loadPct: 44 },
            ],
            edges: [
              { id: 'e1', from: 'u', to: 'hp', tone: 'bad' },
              { id: 'e2', from: 'hp', to: 'db', tone: 'warn', label: 'SELECT * ALL' },
            ],
            flows: [
              { edgeId: 'e1', kind: 'fail', count: 3 },
              { edgeId: 'e2', kind: 'heavy', count: 3, reverse: true },
            ],
          },
        },
        {
          shortLabel: { vi: 'Streaming O(1)', en: 'Stream O(1)' },
          badge: { text: { vi: 'Giải pháp', en: 'Fix' }, tone: 'fix' },
          title: { vi: 'Chữa dứt điểm bằng Cursor HTTP Streaming (`O(1)` RAM 82 MB!)', en: 'Fix permanently with Cursor HTTP Streaming (Flat 82 MB RAM!)' },
          paragraphs: [
            {
              vi: 'Đừng gom cả file vào RAM! Mở **DB Cursor** đọc từng 500 dòng, chuyển sang CSV rồi `pipe` thẳng qua HTTP Response có **Backpressure**. Dù xuất 5 GB dữ liệu, RAM Pod vẫn phẳng lặng ở `82 MB`!',
              en: 'Pipe a Postgres Cursor directly into the HTTP response stream with backpressure — even a 5 GB export stays flat at 82 MB RAM!',
            },
          ],
          codeCompare: {
            lang: 'ts',
            bad: `// ❌ Tải hết 200,000 dòng vào RAM -> OOMKilled!\nconst rows = await db.query('SELECT * FROM orders');\nres.send(toCSV(rows));`,
            good: `// ✅ Stream từng mảnh 500 dòng -> RAM phẳng 82 MB!\nconst stream = db.query(new QueryStream('SELECT * FROM orders'));\nstream.pipe(csvTransform()).pipe(res);`,
          },
          changes: [{ kind: 'mod', text: { vi: 'RAM từ 1,024 MB OOM -> phẳng 82 MB (O(1) kể cả file 5 GB!)', en: 'RAM drops from 1,024 MB OOM → flat 82 MB!' } }],
          metrics: [
            { label: { vi: 'Container RSS', en: 'RSS' }, value: '82 / 1,024 MB ✓', level: 'good' },
            { label: { vi: 'Restarts', en: 'Restarts' }, value: '0', level: 'good' },
          ],
          scene: {
            nodes: [
              { id: 'u', kind: 'users', label: '5× Stream CSV', gx: -2.1, gy: 0.8 },
              { id: 'hp', kind: 'k8s', label: 'API Pod (1Gi)', sublabel: 'RSS phẳng 82MB', gx: 0.1, gy: 0.5, color: 'green', loadPct: 14, state: 'active', pill: { text: 'O(1) STREAMING ✓', tone: 'good' } },
              { id: 'db', kind: 'db', label: 'Postgres', sublabel: 'Cursor 500/lô', gx: 2.3, gy: 0.3, loadPct: 24, state: 'active' },
            ],
            edges: [
              { id: 'e1', from: 'u', to: 'hp', tone: 'good' },
              { id: 'e2', from: 'hp', to: 'db', tone: 'good' },
            ],
            flows: [
              { edgeId: 'e2', kind: 'response', count: 2, reverse: true },
              { edgeId: 'e1', kind: 'response', count: 2, reverse: true },
            ],
          },
        },
        {
          shortLabel: { vi: 'Săn Leak 3 Bước', en: 'Heap Diff' },
          badge: { text: { vi: 'Kỹ thuật', en: 'Recap' }, tone: 'recap' },
          title: { vi: 'Cách bắt Memory Leak chuẩn bằng kỹ thuật "3 Heap Snapshots"', en: 'How to catch any Memory Leak with the 3-Snapshot Method' },
          paragraphs: [
            {
              vi: 'Chụp **Snapshot #1** sau khi app nóng máy → gửi 1.000 request thử → chụp **Snapshot #2** → gửi tiếp 1.000 request nữa → chụp **Snapshot #3**. Chọn chế độ **"Objects allocated between #1 and #2 still alive in #3"** trong Chrome DevTools / pprof: thủ phạm hiện ra ngay dòng code chính xác!',
              en: 'Take Snapshot 1 (warmed up), run load, take Snapshot 2, run more load, take Snapshot 3. Filter for objects allocated between #1 and #2 that survive #3 — the exact leaking retainer pops right out!',
            },
          ],
          metrics: [
            { label: { vi: 'Công cụ', en: 'Tools' }, value: 'DevTools / pprof', level: 'good' },
            { label: { vi: 'K8s Policy', en: 'K8s Policy' }, value: 'Mem Req == Lim', level: 'good' },
          ],
          scene: {
            nodes: [
              { id: 's1', kind: 'monitor', label: 'Snapshot #1', sublabel: 'baseline', gx: -1.9, gy: 0.6, state: 'active' },
              { id: 's2', kind: 'monitor', label: 'Snapshot #2', sublabel: '+1k req', gx: 0.0, gy: 0.6, state: 'active' },
              { id: 's3', kind: 'search', label: 'Diff #1-#2-#3', sublabel: 'tóm đúng biến leak!', gx: 2.0, gy: 0.6, color: 'green', state: 'new', pill: { text: 'FOUND RETAINER ✓', tone: 'good' } },
            ],
            edges: [
              { id: 'e1', from: 's1', to: 's2', tone: 'good' },
              { id: 'e2', from: 's2', to: 's3', tone: 'good' },
            ],
            flows: [
              { edgeId: 'e1', kind: 'event', count: 1 },
              { edgeId: 'e2', kind: 'response', count: 2 },
            ],
          },
        },
      ],
    },
    {
      id: 'scaling-stateless',
      chapterId: 'os-runtime',
      title: { vi: 'Scale Dọc, Scale Ngang & Tư Duy Stateless', en: 'Vertical/Horizontal Scaling & Stateless Design' },
      subtitle: {
        vi: 'Vì sao nhân bản thêm Server lại làm khách bị "rớt giỏ hàng", bẫy Sticky Session và bí quyết Stateless.',
        en: 'Why adding Server #2 logs users out, the Sticky Session trap, and truly Stateless design.',
      },
      duration: '7 min',
      level: 'Beginner',
      goals: [
        { vi: 'Scale Dọc (nâng máy to) vs Scale Ngang (thêm nhiều máy)', en: 'Vertical vs Horizontal scaling trade-offs' },
        { vi: 'Tại sao lưu Session / File Upload trên RAM/đĩa local làm hỏng Scale Ngang', en: 'Why local RAM sessions and local disk uploads break scaling' },
        { vi: 'Tách toàn bộ trạng thái ra Redis & Object Storage (S3) để tự do nhân bản', en: 'Externalize state to Redis & S3 for elastic autoscaling' },
      ],
      steps: [
        {
          shortLabel: { vi: '1 Server Đầy', en: '1 Box Full' },
          badge: { text: { vi: 'Khởi đầu', en: 'Problem' }, tone: 'problem' },
          title: { vi: '1 Server duy nhất chạm trần 95% CPU', en: 'Your single server hits 95% CPU' },
          paragraphs: [
            {
              vi: 'Lúc mới ra mắt, 1 máy chủ gọn nhẹ chạy rất êm. Nhưng khi đạt 10.000 khách, CPU lên 95%. Nâng máy to hơn (**Scale dọc**) có trần phần cứng, đắt theo hàm mũ và vẫn chết 100% nếu 1 máy đó hỏng!',
              en: 'Vertical scaling eventually hits hardware limits, gets exponentially pricier, and remains a Single Point of Failure.',
            },
          ],
          metrics: [
            { label: { vi: 'Số Server', en: 'Servers' }, value: '1', level: 'warn' },
            { label: { vi: 'CPU', en: 'CPU' }, value: '95%', level: 'bad' },
            { label: { vi: 'Mất Session', en: 'Lost Sessions' }, value: '0%', level: 'good' },
          ],
          scene: {
            nodes: [
              { id: 'u', kind: 'users', label: '10,000 khách', gx: -2.0, gy: 0.9 },
              { id: 's1', kind: 'app', label: 'Server #1', sublabel: 'RAM giữ Session', gx: 0.5, gy: 0.6, loadPct: 95, state: 'hot' },
            ],
            edges: [{ id: 'e1', from: 'u', to: 's1', tone: 'bad' }],
            flows: [{ edgeId: 'e1', kind: 'heavy', count: 4, speed: 0.7 }],
          },
        },
        {
          shortLabel: { vi: 'Mất Giỏ Hàng!', en: 'Session Lost!' },
          badge: { text: { vi: 'Sự cố', en: 'Problem' }, tone: 'problem' },
          title: { vi: 'Thêm Server #2 → 50% khách vừa bấm nút là bị đá văng đăng nhập!', en: 'Add Server #2 → 50% of clicks lose login session!' },
          paragraphs: [
            {
              vi: 'Bạn thêm Server #2 và Load Balancer chia đều. CPU tụt còn 48%, nhưng khách kêu trời vì **mất giỏ hàng liên tục**! Request 1 đăng nhập lưu trên RAM của Server #1; Request 2 rơi sang Server #2 lục RAM trống không nên trả `401`!',
              en: 'Login stored session in Server #1’s RAM; the next click hits Server #2 which has an empty RAM and kicks the user out with 401!',
            },
          ],
          changes: [
            { kind: 'add', text: { vi: 'Thêm Load Balancer + Server #2 (CPU giảm 95% -> 48%)', en: 'Added LB + Server #2' } },
            { kind: 'warn', text: { vi: '50% request bị lỗi 401 vì Session kẹt trong RAM local!', en: '50% requests fail 401 due to local RAM sessions!' } },
          ],
          metrics: [
            { label: { vi: 'Số Server', en: 'Servers' }, value: '2', level: 'good' },
            { label: { vi: 'CPU', en: 'CPU' }, value: '48%', level: 'good' },
            { label: { vi: 'Mất Session', en: 'Lost Sessions' }, value: '50%!', level: 'bad' },
          ],
          scene: {
            nodes: [
              { id: 'u', kind: 'users', label: '10,000 khách', gx: -2.3, gy: 0.9 },
              { id: 'lb', kind: 'lb', label: 'Load Balancer', gx: -0.7, gy: 0.6, state: 'new' },
              { id: 's1', kind: 'app', label: 'Server #1', sublabel: 'có Session ✓', gx: 1.2, gy: -0.6, loadPct: 48 },
              { id: 's2', kind: 'app', label: 'Server #2', sublabel: 'RAM TRỐNG!', gx: 1.2, gy: 1.5, loadPct: 48, state: 'hot', pill: { text: '401 AI ĐÂY?!', tone: 'bad' } },
            ],
            edges: [
              { id: 'e0', from: 'u', to: 'lb', tone: 'warn' },
              { id: 'e1', from: 'lb', to: 's1', tone: 'good', label: 'req 1 (login)' },
              { id: 'e2', from: 'lb', to: 's2', tone: 'bad', label: 'req 2 (401!)' },
            ],
            flows: [
              { edgeId: 'e0', kind: 'request', count: 2 },
              { edgeId: 'e1', kind: 'response', count: 1, reverse: true },
              { edgeId: 'e2', kind: 'fail', count: 2 },
            ],
          },
        },
        {
          shortLabel: { vi: 'Bẫy Sticky', en: 'Sticky Trap' },
          badge: { text: { vi: 'Cạm bẫy', en: 'Trap' }, tone: 'problem' },
          title: { vi: 'Thử sửa kiểu "Sticky Session" → Vẫn vỡ khi deploy hoặc máy chết!', en: 'Naive fix: Sticky Sessions — still breaks on deploys & crashes!' },
          paragraphs: [
            {
              vi: 'Nhiều team bật **Sticky Session** ép Load Balancer luôn đưa khách A về đúng Server #1. Tạm chạy được, NHƯNG ngay khi Server #1 bị restart lúc deploy (hoặc bị dồn toàn khách VIP vào 1 máy), 100% khách trên máy #1 vẫn mất trắng giỏ hàng!',
              en: 'Pinning users to Server #1 breaks immediately during rolling deploys or crashes, and causes hot-spot imbalance!',
            },
          ],
          metrics: [
            { label: { vi: 'Lệch Tải', en: 'Skew' }, value: 'Server #1: 88%!', level: 'warn' },
            { label: { vi: 'Rớt Khi Deploy', en: 'Deploy Loss' }, value: 'CÓ!', level: 'bad' },
          ],
          scene: {
            nodes: [
              { id: 'u', kind: 'users', label: '10,000 khách', gx: -2.3, gy: 0.9 },
              { id: 'lb', kind: 'lb', label: 'Sticky LB', sublabel: 'ép về #1', gx: -0.7, gy: 0.6, state: 'warn' },
              { id: 's1', kind: 'app', label: 'Server #1', sublabel: 'bị dồn tải!', gx: 1.2, gy: -0.6, loadPct: 88, state: 'hot', pill: { text: 'DEPLOY = MẤT HẾT!', tone: 'bad' } },
              { id: 's2', kind: 'app', label: 'Server #2', sublabel: 'rảnh 18%', gx: 1.2, gy: 1.5, loadPct: 18, state: 'dim' },
            ],
            edges: [
              { id: 'e0', from: 'u', to: 'lb', tone: 'warn' },
              { id: 'e1', from: 'lb', to: 's1', tone: 'bad', label: '85% stuck' },
              { id: 'e2', from: 'lb', to: 's2', tone: 'dim', dashed: true },
            ],
            flows: [{ edgeId: 'e1', kind: 'heavy', count: 4 }],
          },
        },
        {
          shortLabel: { vi: 'Stateless Fix', en: 'Stateless' },
          badge: { text: { vi: 'Giải pháp', en: 'Fix' }, tone: 'fix' },
          title: { vi: 'Đưa Session ra Redis & Ảnh ra S3 → Stateless hoàn toàn!', en: 'Externalize Sessions to Redis & Files to S3 → True Stateless!' },
          paragraphs: [
            {
              vi: 'Rút sạch mọi thứ "có trí nhớ" (Session, file upload, cron job trùng lặp) ra khỏi App Server, đặt vào **Redis** và **Object Storage (S3)**. Mọi Server đều giống hệt nhau như những viên gạch thay thế được trong 1 giây!',
              en: 'Move sessions to Redis and uploads to S3. Every app container becomes an interchangeable stateless brick!',
            },
          ],
          changes: [
            { kind: 'add', text: { vi: 'Thêm Shared Redis + S3 cho toàn bộ trạng thái dùng chung', en: 'Added Shared Redis + S3' } },
            { kind: 'mod', text: { vi: 'Mất Session về 0% · Tự do Autoscale 2 -> 50 Pods không gián đoạn!', en: '0% lost sessions · Elastic 2 → 50 pods!' } },
          ],
          metrics: [
            { label: { vi: 'Autoscale', en: 'Autoscale' }, value: '2..50 Pods ✓', level: 'good' },
            { label: { vi: 'Mất Session', en: 'Lost Sessions' }, value: '0%', level: 'good' },
          ],
          scene: {
            nodes: [
              { id: 'u', kind: 'users', label: '10,000 khách', gx: -2.4, gy: 0.9 },
              { id: 'lb', kind: 'lb', label: 'Load Balancer', gx: -0.9, gy: 0.6, state: 'active' },
              { id: 's1', kind: 'app', label: 'Server #1', sublabel: 'Stateless', gx: 0.8, gy: -0.6, color: 'green', loadPct: 46, state: 'active' },
              { id: 's2', kind: 'app', label: 'Server #2', sublabel: 'Stateless', gx: 0.8, gy: 1.5, color: 'green', loadPct: 46, state: 'active' },
              { id: 'rd', kind: 'cache', label: 'Redis + S3', sublabel: 'Shared State', gx: 2.6, gy: 0.4, state: 'new', pill: { text: 'STATELESS 100% ✓', tone: 'good' } },
            ],
            edges: [
              { id: 'e0', from: 'u', to: 'lb', tone: 'good' },
              { id: 'e1', from: 'lb', to: 's1', tone: 'good' },
              { id: 'e2', from: 'lb', to: 's2', tone: 'good' },
              { id: 'e3', from: 's1', to: 'rd', tone: 'good' },
              { id: 'e4', from: 's2', to: 'rd', tone: 'good' },
            ],
            flows: [
              { edgeId: 'e0', kind: 'request', count: 2 },
              { edgeId: 'e1', kind: 'request', count: 1 },
              { edgeId: 'e2', kind: 'request', count: 1 },
              { edgeId: 'e3', kind: 'response', count: 1, reverse: true },
              { edgeId: 'e4', kind: 'response', count: 1, reverse: true },
            ],
          },
        },
        {
          shortLabel: { vi: 'Checklist 12F', en: 'Checklist' },
          badge: { text: { vi: 'Tổng kết', en: 'Recap' }, tone: 'recap' },
          title: { vi: 'Bài kiểm tra nhanh: "Rút điện bất kỳ Pod nào, web có sao không?"', en: 'The Litmus Test: Pull the plug on any pod — does anyone notice?' },
          paragraphs: [
            {
              vi: 'Để biết app của bạn đã thật sự Stateless chưa, hãy kiểm tra 3 thứ: (1) Không lưu Session/Cache quan trọng trong RAM local; (2) Không ghi file upload vào đĩa `/tmp` local; (3) Không đặt `setInterval` cron chạy trùng trên cả 10 Pod (hãy tách CronJob riêng hoặc dùng Distributed Lock)!',
              en: 'True statelessness checklist: no local RAM sessions, no local disk uploads, and no duplicate in-process cron jobs across 10 pods!',
            },
          ],
          metrics: [
            { label: { vi: 'Local Disk Upload', en: 'Local Disk' }, value: 'KHÔNG ✓', level: 'good' },
            { label: { vi: 'Duplicate Cron', en: 'Dup Cron' }, value: 'KHÔNG ✓', level: 'good' },
          ],
          scene: {
            nodes: [
              { id: 's1', kind: 'k8s', label: 'Pod 1..N', sublabel: 'Ephemeral ✓', gx: -1.4, gy: 0.6, color: 'green', state: 'active' },
              { id: 'rd', kind: 'cache', label: 'Redis (Session)', gx: 1.3, gy: -0.6, state: 'active' },
              { id: 's3', kind: 'storage', label: 'S3 (Media)', gx: 1.3, gy: 1.4, state: 'active' },
            ],
            edges: [
              { id: 'e1', from: 's1', to: 'rd', tone: 'good' },
              { id: 'e2', from: 's1', to: 's3', tone: 'good' },
            ],
            flows: [
              { edgeId: 'e1', kind: 'request', count: 2 },
              { edgeId: 'e2', kind: 'write', count: 1 },
            ],
          },
        },
      ],
    },
  ],
};
