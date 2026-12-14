import type { Chapter } from '../types';

export const CHAPTER_03_BROWSER_FE: Chapter = {
  id: 'browser-fe',
  num: '03',
  color: '#0e95a3',
  title: { vi: 'Trình Duyệt, Frontend & Thiết Kế API', en: 'Browser, Frontend & API Engineering' },
  lessons: [
    {
      id: 'browser-rendering-pipeline',
      chapterId: 'browser-fe',
      title: { vi: 'Trình Duyệt Vẽ 1 Khung Hình (16.6ms) Ra Sao?', en: 'How Browsers Paint a 16.6ms Frame' },
      subtitle: {
        vi: 'Giải mã Critical Rendering Path (DOM → Layout → Paint → GPU Composite) để làm web mượt 120 FPS không giật lag.',
        en: 'Master the Critical Rendering Path (DOM → Layout → Paint → Composite) for buttery 120 FPS UIs.',
      },
      duration: '8 min',
      level: 'Beginner',
      goals: [
        { vi: 'Ngân sách 16.6ms/frame ở 60Hz và 5 công đoạn vẽ màn hình của trình duyệt', en: 'The 16.6ms frame budget and the 5 rendering stages' },
        { vi: 'Tại sao đổi `top`/`width` gây Layout (Reflow) nặng còn `transform` chạy thẳng GPU', en: 'Why animating `top/width` triggers Layout while `transform` stays on GPU' },
        { vi: 'Nhận diện và diệt Layout Thrashing trong vòng lặp JS', en: 'Spot and eliminate Forced Synchronous Layout (Layout Thrashing)' },
      ],
      steps: [
        {
          shortLabel: { vi: 'Ngân Sách 16ms', en: '16.6ms' },
          badge: { text: { vi: 'Cơ bản', en: 'Idea' }, tone: 'idea' },
          title: { vi: 'Để web mượt 60 FPS, bạn chỉ có đúng 16.6 ms cho MỖI khung hình!', en: 'For 60 FPS smoothness, every frame has only 16.6 ms!' },
          analogy: {
            vi: 'Trình duyệt như họa sĩ vẽ hoạt hình lật trang **60 tờ mỗi giây**. Nếu bạn bắt anh ta vẽ 1 tờ mất 40 ms, phim lập tức bị khựng giật (jank) trong mắt người dùng!',
            en: 'A browser is a flipbook artist drawing **60 pages per second**. Taking 40 ms on one frame visibly stutters!',
          },
          paragraphs: [
            {
              vi: 'Trong 16.6 ms ngắn ngủi đó, trình duyệt phải đi qua 5 công đoạn liên tiếp: **JS → Style → Layout → Paint → Composite**. Chạm vào công đoạn càng đầu dây chuyền, chi phí càng đắt!',
              en: 'Each frame flows through **JS → Style → Layout → Paint → Composite**. Earlier stages cascade work into every stage after them!',
            },
          ],
          metrics: [
            { label: { vi: 'Frame Budget', en: 'Budget' }, value: '16.6 ms', level: 'good' },
            { label: { vi: 'Tốc độ khung', en: 'FPS' }, value: '60 FPS', level: 'good' },
          ],
          scene: {
            nodes: [
              { id: 'js', kind: 'app', label: '1. JS + Style', gx: -2.2, gy: 0.6, state: 'active' },
              { id: 'lay', kind: 'gateway', label: '2. Layout', sublabel: 'tính tọa độ', gx: -0.7, gy: 0.6 },
              { id: 'pnt', kind: 'worker', label: '3. Paint', sublabel: 'tô màu pixel', gx: 0.8, gy: 0.6 },
              { id: 'gpu', kind: 'monitor', label: '4. GPU Layer', sublabel: 'hiển thị 60Hz', gx: 2.3, gy: 0.6, color: 'green', state: 'active' },
            ],
            edges: [
              { id: 'e1', from: 'js', to: 'lay', tone: 'good' },
              { id: 'e2', from: 'lay', to: 'pnt', tone: 'good' },
              { id: 'e3', from: 'pnt', to: 'gpu', tone: 'good' },
            ],
            flows: [
              { edgeId: 'e1', kind: 'request', count: 1 },
              { edgeId: 'e2', kind: 'request', count: 1 },
              { edgeId: 'e3', kind: 'response', count: 1 },
            ],
          },
        },
        {
          shortLabel: { vi: 'Chặn Parser', en: 'Block DOM' },
          badge: { text: { vi: 'Cạm bẫy 1', en: 'Problem' }, tone: 'problem' },
          title: { vi: 'Lần tải đầu (LCP): Thẻ `<script>` thiếu `defer` làm trắng màn hình!', en: 'First load (LCP): Blocking `<script>` leaves a blank white screen!' },
          paragraphs: [
            {
              vi: 'Khi trình duyệt đọc HTML xây cây DOM, nếu gặp `<script src="app.js">` không có `defer`/`async`, nó **dừng hẳn việc đọc HTML**, chờ tải xong JS và chạy xong JS rồi mới chịu vẽ tiếp → người dùng nhìn màn hình trắng suốt 2 giây!',
              en: 'A synchronous `<script>` pauses HTML parsing until download + execution finish — delaying First Contentful Paint by seconds!',
            },
          ],
          codeCompare: {
            lang: 'html',
            bad: `<!-- ❌ Dừng hẳn vẽ trang chờ tải 800KB JS! -->\n<head>\n  <script src="/bundle.js"></script>\n</head>`,
            good: `<!-- ✅ Tải song song, vẽ HTML ngay, chạy JS sau khi xong DOM -->\n<head>\n  <script type="module" src="/bundle.js"></script>\n  <!-- (type="module" tự động defer!) -->\n</head>`,
          },
          metrics: [
            { label: { vi: 'LCP (Vẽ chính)', en: 'LCP' }, value: '3.4 s!', level: 'bad' },
            { label: { vi: 'CLS (Nhảy bố cục)', en: 'CLS' }, value: '0.32 (kém)', level: 'bad' },
          ],
          scene: {
            nodes: [
              { id: 'js', kind: 'app', label: 'HTML Parser', sublabel: 'BỊ CHẶN!', gx: -1.8, gy: 0.6, state: 'hot', pill: { text: 'MÀN HÌNH TRẮNG!', tone: 'bad' } },
              { id: 'lay', kind: 'gateway', label: '800KB JS', sublabel: 'đang tải...', gx: 0.2, gy: 0.6, state: 'warn' },
              { id: 'gpu', kind: 'monitor', label: 'Màn Hình', sublabel: 'trống trơn', gx: 2.2, gy: 0.6, state: 'dim' },
            ],
            edges: [
              { id: 'e1', from: 'js', to: 'lay', tone: 'bad' },
              { id: 'e2', from: 'lay', to: 'gpu', tone: 'dim', dashed: true },
            ],
            flows: [{ edgeId: 'e1', kind: 'slow', count: 2, speed: 0.2 }],
          },
        },
        {
          shortLabel: { vi: 'Thrashing!', en: 'Thrashing!' },
          badge: { text: { vi: 'Cạm bẫy 2', en: 'Problem' }, tone: 'problem' },
          title: { vi: 'Layout Thrashing: Đọc `offsetHeight` ngay sau ghi CSS trong vòng `for`!', en: 'Layout Thrashing: Reading `offsetHeight` inside a style-write loop!' },
          paragraphs: [
            {
              vi: 'Nếu trong vòng lặp 200 phần tử, bạn vừa ghi `el.style.width = ...` rồi ngay dòng dưới lại đọc `el.offsetHeight`, trình duyệt bị ép **tính lại Layout cả trang 200 lần liên tiếp trong 1 khung hình** → tụt từ 60 FPS xuống **8 FPS giật tung**!',
              en: 'Interleaving DOM writes and geometric reads (`offsetHeight`) forces Synchronous Reflow on every iteration — crashing 60 FPS down to 8 FPS!',
            },
          ],
          codeCompare: {
            lang: 'ts',
            bad: `// ❌ Gây 200 lần Reflow trong 1 frame (8 FPS!)\nfor (const box of boxes) {\n  box.style.width = box.offsetHeight + 'px'; // Đọc-Ghi xen kẽ!\n}`,
            good: `// ✅ Gom tất cả bước ĐỌC trước, rồi mới GHI (1 Reflow duy nhất!)\nconst heights = boxes.map((b) => b.offsetHeight);\nboxes.forEach((b, i) => { b.style.width = heights[i] + 'px'; });`,
          },
          metrics: [
            { label: { vi: 'Thời gian 1 Frame', en: 'Frame Time' }, value: '125 ms!', level: 'bad' },
            { label: { vi: 'Tốc độ khung', en: 'FPS' }, value: '8 FPS', level: 'bad' },
          ],
          scene: {
            nodes: [
              { id: 'js', kind: 'app', label: 'for (200x)', sublabel: 'đọc-ghi xen kẽ', gx: -2.2, gy: 0.6, state: 'hot' },
              { id: 'lay', kind: 'gateway', label: 'Layout Reflow', sublabel: '×200 LẦN!', gx: 0.2, gy: 0.6, state: 'hot', loadPct: 100, pill: { text: 'LAYOUT THRASHING!', tone: 'bad' } },
              { id: 'gpu', kind: 'monitor', label: 'Màn Hình', sublabel: '8 FPS giật!', gx: 2.4, gy: 0.6, state: 'warn' },
            ],
            edges: [
              { id: 'e1', from: 'js', to: 'lay', tone: 'bad', bidirectional: true, curve: -24, label: '×200 reflow' },
              { id: 'e2', from: 'lay', to: 'gpu', tone: 'bad' },
            ],
            flows: [{ edgeId: 'e1', kind: 'heavy', count: 5, speed: 0.85 }],
          },
        },
        {
          shortLabel: { vi: 'Đường Tắt GPU', en: 'GPU Path' },
          badge: { text: { vi: 'Giải pháp', en: 'Fix' }, tone: 'fix' },
          title: { vi: 'Chỉ Animate `transform` & `opacity` → Bỏ qua Layout & Paint, mượt 120 FPS!', en: 'Animate only `transform` & `opacity` → Skip Layout & Paint for 120 FPS!' },
          paragraphs: [
            {
              vi: 'Khi bạn di chuyển hộp bằng `left: 100px`, trình duyệt phải chạy lại cả **Layout + Paint + Composite** trên CPU. Còn nếu dùng `transform: translate3d(100px, 0, 0)` và `opacity`, trình duyệt **nhảy cóc qua Layout & Paint**, đẩy thẳng sang **GPU Compositor** trong dưới **2 ms**!',
              en: 'Animating `left/top` triggers CPU Layout + Paint. Animating `transform` and `opacity` bypasses both and runs directly on the GPU in < 2 ms!',
            },
          ],
          changes: [
            { kind: 'mod', text: { vi: 'Bỏ qua hoàn toàn Layout & Paint khi dùng transform/opacity', en: 'Bypassed CPU Layout & Paint via GPU Compositor' } },
            { kind: 'mod', text: { vi: 'Frame time giảm 125 ms -> 1.8 ms (mượt 120 FPS!)', en: 'Frame time drops 125 ms → 1.8 ms (120 FPS!)' } },
          ],
          metrics: [
            { label: { vi: 'Thời gian 1 Frame', en: 'Frame Time' }, value: '1.8 ms ✓', level: 'good' },
            { label: { vi: 'Tốc độ khung', en: 'FPS' }, value: '120 FPS', level: 'good' },
          ],
          scene: {
            nodes: [
              { id: 'js', kind: 'app', label: 'transform / opacity', gx: -2.2, gy: 0.6, color: 'green', state: 'active' },
              { id: 'lay', kind: 'gateway', label: 'Layout', sublabel: 'bỏ qua ✓', gx: -0.7, gy: -0.8, state: 'dim' },
              { id: 'pnt', kind: 'worker', label: 'Paint', sublabel: 'bỏ qua ✓', gx: 0.8, gy: -0.8, state: 'dim' },
              { id: 'gpu', kind: 'monitor', label: 'GPU Compositor', sublabel: '1.8 ms · 120Hz', gx: 2.1, gy: 0.6, color: 'green', state: 'active', pill: { text: 'MƯỢT 120 FPS ✓', tone: 'good' } },
            ],
            edges: [
              { id: 'e1', from: 'js', to: 'lay', tone: 'dim', dashed: true },
              { id: 'e2', from: 'lay', to: 'pnt', tone: 'dim', dashed: true },
              { id: 'e-gpu', from: 'js', to: 'gpu', tone: 'good', label: 'GPU fast path!' },
            ],
            flows: [{ edgeId: 'e-gpu', kind: 'response', count: 3, speed: 0.75 }],
          },
        },
        {
          shortLabel: { vi: 'Web Vitals', en: 'Web Vitals' },
          badge: { text: { vi: 'Tổng kết', en: 'Recap' }, tone: 'recap' },
          title: { vi: '3 Chỉ Số Vàng Core Web Vitals: LCP · INP · CLS', en: 'The 3 Core Web Vitals: LCP · INP · CLS' },
          paragraphs: [
            {
              vi: 'Để web nhanh thật sự trên máy điện thoại tầm trung: (1) **LCP < 2.5s** (preload ảnh hero & dùng `defer`); (2) **INP < 200ms** (không chạy tác vụ JS dài > 50ms chặn click); (3) **CLS < 0.1** (luôn khai báo `width`/`height` hoặc `aspect-ratio` cho ảnh để trang không bị nhảy giật khi ảnh tải xong!).',
              en: 'Master the 3 vitals: **LCP < 2.5s** (fast hero load), **INP < 200ms** (snappy clicks), **CLS < 0.1** (explicit image dimensions so layouts never jump).',
            },
          ],
          metrics: [
            { label: { vi: 'LCP', en: 'LCP' }, value: '< 2.5 s ✓', level: 'good' },
            { label: { vi: 'INP', en: 'INP' }, value: '< 200 ms ✓', level: 'good' },
            { label: { vi: 'CLS', en: 'CLS' }, value: '< 0.1 ✓', level: 'good' },
          ],
          scene: {
            nodes: [
              { id: 'lcp', kind: 'cdn', label: 'LCP < 2.5s', sublabel: 'Preload Hero', gx: -1.8, gy: 0.6, color: 'green', state: 'active' },
              { id: 'inp', kind: 'app', label: 'INP < 200ms', sublabel: 'No Long Tasks', gx: 0.1, gy: 0.6, color: 'green', state: 'active' },
              { id: 'cls', kind: 'monitor', label: 'CLS < 0.1', sublabel: 'Fixed Aspect', gx: 2.0, gy: 0.6, color: 'green', state: 'active' },
            ],
            edges: [
              { id: 'e1', from: 'lcp', to: 'inp', tone: 'good' },
              { id: 'e2', from: 'inp', to: 'cls', tone: 'good' },
            ],
            flows: [
              { edgeId: 'e1', kind: 'response', count: 1 },
              { edgeId: 'e2', kind: 'response', count: 1 },
            ],
          },
        },
      ],
    },
    {
      id: 'frontend-production-pain',
      chapterId: 'browser-fe',
      title: { vi: 'Nỗi Đau Frontend Production: Self-DDoS & Search Race', en: 'Frontend Outages: Self-DDoS & Search Races' },
      subtitle: {
        vi: 'Cách 1 lỗi `useEffect` đánh sập Backend công ty, lỗi gõ nhanh hiển thị sai kết quả và Virtualization.',
        en: 'How a buggy `useEffect` DDoSes your own backend, stale search races, and list virtualization.',
      },
      duration: '8 min',
      level: 'Intermediate',
      goals: [
        { vi: 'Nhận diện lỗi vòng lặp `useEffect` retry không backoff gây Self-DDoS', en: 'Prevent accidental Frontend Self-DDoS retry loops' },
        { vi: 'Chặn Race Condition ở ô Tìm kiếm bằng Debounce + `AbortController`', en: 'Fix search race conditions with Debounce + `AbortController`' },
        { vi: 'Dùng Virtualization & Server State (SWR) giữ UI mượt trên 10.000 dòng', en: 'Use Virtualization & SWR caching for 10,000-row lists' },
      ],
      steps: [
        {
          shortLabel: { vi: 'Self-DDoS!', en: 'Self-DDoS!' },
          badge: { text: { vi: 'Sự cố thật', en: 'Problem' }, tone: 'problem' },
          title: { vi: 'Vòng lặp `useEffect` biến 50.000 trình duyệt khách thành bot DDoS!', en: 'Buggy `useEffect` turns 50,000 user browsers into a DDoS botnet!' },
          paragraphs: [
            {
              vi: 'Một sự cố có thật ở nhiều công ty lớn: API trả lỗi `503` → component set state `error` → `useEffect` phụ thuộc sai hoặc Error Boundary tự remount gọi lại API ngay lập tức **không có delay**! 50.000 tab mở sẵn đồng loạt bắn **200.000 req/s** đánh chết luôn Backend đang cố hồi phục!',
              en: 'API returns 503 → UI remounts & retries immediately with zero backoff → 50,000 open browser tabs hammer 200,000 req/s into your recovering backend!',
            },
          ],
          codeCompare: {
            lang: 'ts',
            bad: `// ❌ Tạo object mới mỗi render -> useEffect lặp vô tận!\nuseEffect(() => {\n  fetch('/api/items', { headers: { ...opts } });\n}, [opts]); // opts là reference mới -> DDoS!`,
            good: `// ✅ Exponential Backoff + Giới hạn 3 lần retry + dừng khi 4xx!\nuseQuery({ queryKey: ['items'], queryFn: fetchItems,\n  retry: (n, err) => err.status >= 500 && n < 3,\n  retryDelay: (n) => Math.min(1000 * 2 ** n, 15000),\n});`,
          },
          metrics: [
            { label: { vi: 'Client Retries', en: 'Retries' }, value: '200,000/s!', level: 'bad' },
            { label: { vi: 'Backend', en: 'Backend' }, value: 'SẬP HOÀN TOÀN', level: 'bad' },
          ],
          scene: {
            nodes: [
              { id: 'u', kind: 'users', label: '50k Browser Tabs', gx: -2.1, gy: 0.9, state: 'hot', pill: { text: 'SELF-DDOS!', tone: 'bad' } },
              { id: 'api', kind: 'app', label: 'Backend API', sublabel: '503 OVERLOAD', gx: 1.3, gy: 0.6, loadPct: 100, state: 'down' },
            ],
            edges: [{ id: 'e1', from: 'u', to: 'api', tone: 'bad', label: 'retry loop!' }],
            flows: [{ edgeId: 'e1', kind: 'fail', count: 5, speed: 0.95 }],
          },
        },
        {
          shortLabel: { vi: 'Search Race!', en: 'Search Race!' },
          badge: { text: { vi: 'Cạm bẫy', en: 'Problem' }, tone: 'problem' },
          title: { vi: 'Race Condition ở ô Tìm Kiếm: Gõ `"react"` nhưng màn hình hiện kết quả của `"r"`!', en: 'Search Race: User typed `"react"` but screen shows results for `"r"`!' },
          paragraphs: [
            {
              vi: 'User gõ nhanh `"r"` (request 1 — query nặng mất **600 ms**), rồi gõ tiếp `"react"` (request 2 — query nhẹ trả về sau **80 ms**). Kết quả `"react"` hiện ra đẹp đẽ, nhưng 520 ms sau request `"r"` cũ mới lết về và **ghi đè lên màn hình**!',
              en: 'Typing `"r"` fires a slow 600 ms query; typing `"react"` finishes in 80 ms. 520 ms later, the stale `"r"` response arrives and overwrites the UI!',
            },
          ],
          changes: [{ kind: 'warn', text: { vi: 'Request cũ về trễ ghi đè kết quả mới nhất trên UI!', en: 'Stale response arrives late and overwrites newer UI state!' } }],
          metrics: [
            { label: { vi: 'Ô Input', en: 'Input' }, value: '"react"', level: 'neutral' },
            { label: { vi: 'Hiển Thị Sai', en: 'Shown' }, value: 'Kết quả "r"!', level: 'bad' },
          ],
          scene: {
            nodes: [
              { id: 'u', kind: 'laptop', label: 'Gõ "r" → "react"', gx: -1.9, gy: 0.7, state: 'warn' },
              { id: 'api', kind: 'app', label: 'Search API', sublabel: '"r" chậm 600ms!', gx: 1.3, gy: 0.7, state: 'hot', pill: { text: 'GHI ĐÈ DỮ LIỆU CŨ!', tone: 'bad' } },
            ],
            edges: [
              { id: 'e1', from: 'u', to: 'api', tone: 'good', curve: -28, label: '"react" (80ms)' },
              { id: 'e2', from: 'api', to: 'u', tone: 'bad', curve: -28, label: '"r" về trễ 600ms!' },
            ],
            flows: [
              { edgeId: 'e1', kind: 'request', count: 1, speed: 0.7 },
              { edgeId: 'e2', kind: 'slow', count: 2, speed: 0.2 },
            ],
          },
        },
        {
          shortLabel: { vi: 'AbortControl', en: 'Abort Fix' },
          badge: { text: { vi: 'Giải pháp 1', en: 'Fix' }, tone: 'fix' },
          title: { vi: 'Diệt Search Race triệt để bằng `Debounce` + `AbortController`!', en: 'Eliminate Search Races with Debounce + `AbortController`!' },
          paragraphs: [
            {
              vi: 'Chờ người dùng ngừng gõ `250 ms` (**Debounce**) mới gọi API (giảm 80% tải cho Backend!). Và quan trọng nhất: mỗi khi gõ chữ mới, gọi `controller.abort()` để **hủy bỏ thẳng tay request cũ đang bay**!',
              en: '**Debounce** by 250 ms to cut 80% of requests, and call `controller.abort()` in cleanup to cancel every superseded in-flight fetch!',
            },
          ],
          codeCompare: {
            lang: 'ts',
            bad: `// ❌ Không hủy request cũ -> Race Condition!\nuseEffect(() => {\n  fetch('/search?q=' + q).then(r => r.json()).then(setList);\n}, [q]);`,
            good: `// ✅ Hủy ngay request cũ khi q thay đổi!\nuseEffect(() => {\n  const ctrl = new AbortController();\n  fetch('/search?q=' + q, { signal: ctrl.signal })\n    .then(r => r.json()).then(setList).catch(() => {});\n  return () => ctrl.abort();\n}, [q]);`,
          },
          changes: [{ kind: 'mod', text: { vi: 'AbortController hủy sạch request cũ -> 0% lỗi hiển thị sai!', en: 'AbortController cancels stale fetches → 0% race bugs!' } }],
          metrics: [
            { label: { vi: 'Request Thừa', en: 'Wasted Reqs' }, value: '-80% ✓', level: 'good' },
            { label: { vi: 'Stale Overwrite', en: 'Race Bugs' }, value: '0', level: 'good' },
          ],
          scene: {
            nodes: [
              { id: 'u', kind: 'laptop', label: 'Debounce + Abort', gx: -1.9, gy: 0.7, color: 'green', state: 'active' },
              { id: 'api', kind: 'app', label: 'Search API', sublabel: 'chỉ 1 query chuẩn', gx: 1.3, gy: 0.7, color: 'green', state: 'active', pill: { text: 'KHỚP 100% ✓', tone: 'good' } },
            ],
            edges: [{ id: 'e1', from: 'u', to: 'api', tone: 'good', bidirectional: true, label: 'signal: abort' }],
            flows: [
              { edgeId: 'e1', kind: 'request', count: 1 },
              { edgeId: 'e1', kind: 'response', count: 1, reverse: true },
            ],
          },
        },
        {
          shortLabel: { vi: '10k DOM Nodes', en: '10k Rows' },
          badge: { text: { vi: 'Cạm bẫy 2', en: 'Problem' }, tone: 'problem' },
          title: { vi: 'Render thẳng 10.000 dòng bảng vào DOM → Trình duyệt đóng băng 3 giây!', en: 'Mounting 10,000 DOM rows freezes the browser tab for 3 seconds!' },
          paragraphs: [
            {
              vi: 'Màn hình chỉ cao 800px (nhìn thấy tối đa 18 dòng), nhưng bạn `.map()` vẽ tất cả 10.000 thẻ `<tr>` (60.000 DOM nodes!). Mỗi lần gõ ô lọc là toàn bộ tab đơ cứng!',
              en: 'The viewport only fits 18 rows, yet mounting 10,000 `<tr>` rows creates 60,000 DOM nodes and freezes typing!',
            },
          ],
          metrics: [
            { label: { vi: 'DOM Nodes', en: 'DOM Nodes' }, value: '60,000!', level: 'bad' },
            { label: { vi: 'Độ trễ gõ phím', en: 'Input Lag' }, value: '920 ms', level: 'bad' },
          ],
          scene: {
            nodes: [
              { id: 'u', kind: 'laptop', label: 'Viewport (18 dòng)', gx: -1.8, gy: 0.6 },
              { id: 'dom', kind: 'storage', label: '60k DOM Nodes', sublabel: '99% bị khuất!', gx: 1.4, gy: 0.6, loadPct: 98, state: 'hot', pill: { text: 'TAB ĐÓNG BĂNG!', tone: 'bad' } },
            ],
            edges: [{ id: 'e1', from: 'u', to: 'dom', tone: 'bad' }],
            flows: [{ edgeId: 'e1', kind: 'slow', count: 3, speed: 0.16 }],
          },
        },
        {
          shortLabel: { vi: 'Virtual List', en: 'Virtualize' },
          badge: { text: { vi: 'Giải pháp 2', en: 'Fix' }, tone: 'fix' },
          title: { vi: 'List Virtualization + `content-visibility: auto` → Chỉ vẽ 25 dòng, mượt 120 FPS!', en: 'List Virtualization → Render only the 25 visible rows at 120 FPS!' },
          paragraphs: [
            {
              vi: '**Virtualization** (như TanStack Virtual) chỉ tạo đúng ~25 phần tử DOM đang nằm trong tầm mắt (+ vài dòng đệm) và tái chế chúng khi cuộn. Bảng 100.000 dòng vẫn nhẹ như 25 dòng — gõ phím phản hồi `< 8 ms`!',
              en: 'Windowing/Virtualization renders only the ~25 rows visible on screen and recycles them on scroll — making 100,000 rows feel instant!',
            },
          ],
          changes: [{ kind: 'mod', text: { vi: 'DOM Nodes giảm 60,000 -> 150 · Độ trễ phím 920 ms -> 6 ms!', en: 'DOM Nodes drop 60,000 → 150 · Input lag 6 ms!' } }],
          metrics: [
            { label: { vi: 'DOM Nodes', en: 'DOM Nodes' }, value: '150 ✓', level: 'good' },
            { label: { vi: 'Độ trễ gõ phím', en: 'Input Lag' }, value: '6 ms', level: 'good' },
          ],
          scene: {
            nodes: [
              { id: 'u', kind: 'laptop', label: 'Viewport (25 dòng)', gx: -1.8, gy: 0.6, color: 'green', state: 'active' },
              { id: 'dom', kind: 'storage', label: 'Virtual Window', sublabel: '150 DOM nodes', gx: 1.4, gy: 0.6, color: 'green', loadPct: 12, state: 'active', pill: { text: 'MƯỢT 120 FPS ✓', tone: 'good' } },
            ],
            edges: [{ id: 'e1', from: 'u', to: 'dom', tone: 'good', bidirectional: true }],
            flows: [{ edgeId: 'e1', kind: 'response', count: 2, speed: 0.7 }],
          },
        },
      ],
    },
    {
      id: 'api-design-contracts',
      chapterId: 'browser-fe',
      title: { vi: 'Thiết Kế API Thực Chiến & Chống Breaking Change', en: 'API Design, Protocols & Backward Compatibility' },
      subtitle: {
        vi: 'Chọn đúng REST / GraphQL / gRPC / SSE — và tại sao đổi 1 tên trường JSON có thể làm crash 40% App Mobile.',
        en: 'Pick REST vs GraphQL vs gRPC vs SSE — and why renaming one JSON field crashes 40% of mobile users.',
      },
      duration: '7 min',
      level: 'Intermediate',
      goals: [
        { vi: 'Chọn đúng giao thức theo bài toán: REST, GraphQL, gRPC, SSE/WebSocket', en: 'Choose between REST, GraphQL, gRPC, SSE, and WebSockets' },
        { vi: 'Hiểu thảm họa Breaking Change với App Mobile (người dùng không cập nhật ngay)', en: 'Why breaking JSON contracts crashes older mobile app versions' },
        { vi: 'Áp dụng quy tắc Expand-Contract & Contract Testing cho API', en: 'Apply additive-only API evolution & Contract Testing' },
      ],
      steps: [
        {
          shortLabel: { vi: 'Chọn Giao Thức', en: 'Protocols' },
          badge: { text: { vi: 'Cơ bản', en: 'Idea' }, tone: 'idea' },
          title: { vi: 'REST, GraphQL, gRPC, SSE: Không có cái nào tốt nhất cho mọi việc!', en: 'REST, GraphQL, gRPC, SSE: Pick the right tool per boundary' },
          paragraphs: [
            {
              vi: '• **REST + JSON**: Chuẩn mặc định cho API công khai, dễ cache bằng HTTP/CDN.\n• **GraphQL**: Tốt khi Mobile/Web cần ghép nhiều bảng linh hoạt tránh Over-fetching.\n• **gRPC (Protobuf nhị phân)**: Cực nhanh & chặt chẽ cho giao tiếp nội bộ giữa các Microservices.\n• **SSE / WebSocket**: Đẩy dữ liệu 1 chiều (AI Streaming, thông báo) hoặc 2 chiều (Chat, Game).',
              en: '• **REST**: Default for public APIs & CDN caching. • **GraphQL**: Flexible client queries. • **gRPC**: High-speed internal microservice RPC. • **SSE/WS**: Real-time push & streaming.',
            },
          ],
          metrics: [
            { label: { vi: 'Public API', en: 'Public' }, value: 'REST / GQL', level: 'good' },
            { label: { vi: 'Internal RPC', en: 'Internal' }, value: 'gRPC', level: 'good' },
            { label: { vi: 'AI / Live', en: 'Live' }, value: 'SSE / WS', level: 'good' },
          ],
          scene: {
            nodes: [
              { id: 'mob', kind: 'laptop', label: 'Web / Mobile', gx: -2.2, gy: 0.6 },
              { id: 'gw', kind: 'gateway', label: 'REST / GraphQL', sublabel: 'Public Edge', gx: -0.2, gy: 0.6, state: 'active' },
              { id: 'svc', kind: 'app', label: 'Services', sublabel: 'gRPC binary', gx: 2.0, gy: -0.4, color: 'green', state: 'active' },
              { id: 'sse', kind: 'queue', label: 'SSE / WS', sublabel: 'Real-time push', gx: 2.0, gy: 1.4, color: 'yellow' },
            ],
            edges: [
              { id: 'e1', from: 'mob', to: 'gw', tone: 'good' },
              { id: 'e2', from: 'gw', to: 'svc', tone: 'good', label: 'gRPC' },
              { id: 'e3', from: 'gw', to: 'sse', tone: 'good', label: 'stream' },
            ],
            flows: [
              { edgeId: 'e1', kind: 'request', count: 2 },
              { edgeId: 'e2', kind: 'response', count: 2 },
            ],
          },
        },
        {
          shortLabel: { vi: 'Breaking!', en: 'Breaking!' },
          badge: { text: { vi: 'Sự cố thật', en: 'Problem' }, tone: 'problem' },
          title: { vi: 'Đổi tên trường `price` → `amount` → Crash 40% App Mobile cũ!', en: 'Renaming `price` → `amount` crashes 40% of live iOS/Android apps!' },
          paragraphs: [
            {
              vi: 'Web thì khách F5 là có code mới, nhưng **App iOS/Android có hàng trăm nghìn người dùng bản cũ 6 tháng chưa update**! Bạn vừa deploy Backend đổi `price` thành `amount` (hoặc đổi kiểu số thành chuỗi) → 40% điện thoại khách lập tức văng app!',
              en: 'Unlike websites, mobile users stay on old binaries for months. Renaming `price` → `amount` or changing a type instantly crashes 40% of phones!',
            },
          ],
          changes: [{ kind: 'warn', text: { vi: 'Xóa trường `price` làm 40% App Mobile v1.x văng NullPointer!', en: 'Removing `price` crashes 40% of v1.x mobile clients!' } }],
          metrics: [
            { label: { vi: 'App v2.0 (Mới)', en: 'App v2.0' }, value: 'OK (60%)', level: 'good' },
            { label: { vi: 'App v1.x (Cũ)', en: 'App v1.x' }, value: 'CRASH (40%)!', level: 'bad' },
          ],
          scene: {
            nodes: [
              { id: 'v2', kind: 'laptop', label: 'App v2.0 (60%)', gx: -2.0, gy: -0.6, color: 'green' },
              { id: 'v1', kind: 'laptop', label: 'App v1.x (40%)', gx: -2.0, gy: 1.5, state: 'down', pill: { text: 'CRASH NULL!', tone: 'bad' } },
              { id: 'gw', kind: 'app', label: 'API Server', sublabel: 'chỉ trả `amount`', gx: 1.3, gy: 0.5, state: 'hot' },
            ],
            edges: [
              { id: 'e1', from: 'gw', to: 'v2', tone: 'good' },
              { id: 'e2', from: 'gw', to: 'v1', tone: 'bad', label: 'missing `price`!' },
            ],
            flows: [
              { edgeId: 'e1', kind: 'response', count: 2 },
              { edgeId: 'e2', kind: 'fail', count: 3 },
            ],
          },
        },
        {
          shortLabel: { vi: 'Additive Only', en: 'Additive' },
          badge: { text: { vi: 'Giải pháp', en: 'Fix' }, tone: 'fix' },
          title: { vi: 'Quy tắc Tương Thích Ngược: Chỉ THÊM mới, giữ trường cũ cho tới khi 0% dùng!', en: 'Backward Compatibility: Additive-Only changes until old traffic hits 0%!' },
          paragraphs: [
            {
              vi: 'Để thay đổi API không bao giờ làm sập khách cũ: (1) **Thêm** trường mới `amount` song song vẫn trả `price`; (2) Gắn header `Deprecation` & theo dõi metrics; (3) Chỉ xóa `price` khi App v1.x giảm xuống dưới 0.1% hoặc chuyển sang `/v2/`!',
              en: 'Return BOTH `price` and `amount` together during transition. Only remove `price` after telemetry confirms < 0.1% legacy usage (or bump to `/v2/`)!',
            },
          ],
          codeCompare: {
            lang: 'json',
            bad: `// ❌ Xóa trường cũ ngay lập tức -> Vỡ App v1!\n{ "id": "ord_1", "amount": 50000 }`,
            good: `// ✅ Additive-Only: Tương thích cả v1 lẫn v2!\n{ "id": "ord_1", "price": 50000, "amount": 50000 }`,
          },
          metrics: [
            { label: { vi: 'App v2.0', en: 'App v2.0' }, value: '100% OK ✓', level: 'good' },
            { label: { vi: 'App v1.x', en: 'App v1.x' }, value: '100% OK ✓', level: 'good' },
          ],
          scene: {
            nodes: [
              { id: 'v2', kind: 'laptop', label: 'App v2.0', sublabel: 'đọc amount ✓', gx: -2.0, gy: -0.6, color: 'green', state: 'active' },
              { id: 'v1', kind: 'laptop', label: 'App v1.x', sublabel: 'đọc price ✓', gx: -2.0, gy: 1.5, color: 'green', state: 'active' },
              { id: 'gw', kind: 'shield', label: 'API Contract', sublabel: 'trả cả 2 trường', gx: 1.3, gy: 0.5, state: 'active', pill: { text: '0% BREAKING ✓', tone: 'good' } },
            ],
            edges: [
              { id: 'e1', from: 'gw', to: 'v2', tone: 'good' },
              { id: 'e2', from: 'gw', to: 'v1', tone: 'good' },
            ],
            flows: [
              { edgeId: 'e1', kind: 'response', count: 2 },
              { edgeId: 'e2', kind: 'response', count: 2 },
            ],
          },
        },
        {
          shortLabel: { vi: 'Chuẩn Lỗi', en: 'Error Spec' },
          badge: { text: { vi: 'Thực chiến', en: 'Technique' }, tone: 'technique' },
          title: { vi: 'Đừng trả `200 OK { error: "fail" }`! Chuẩn hóa Error (RFC 7807) & Idempotency', en: 'Never return `200 OK { error: true }`! Standardize Error Codes & Contracts' },
          paragraphs: [
            {
              vi: 'Dùng đúng mã HTTP (`400` lỗi input, `401` chưa login, `403` không có quyền, `409` xung đột, `429` vượt rate limit, `5xx` lỗi server) để Load Balancer, Monitoring và Client tự động biết lỗi nào ĐƯỢC PHÉP retry (`503/429`) và lỗi nào KHÔNG (`400/403`)!',
              en: 'Use real HTTP status codes so gateways, Grafana, and clients immediately know what is retryable (`503/429`) vs permanent (`400/403`)!',
            },
          ],
          metrics: [
            { label: { vi: 'Retryable', en: 'Retryable' }, value: '429 / 502 / 503', level: 'warn' },
            { label: { vi: 'Không Retry', en: 'No Retry' }, value: '400 / 401 / 403', level: 'good' },
          ],
          scene: {
            nodes: [
              { id: 'c', kind: 'laptop', label: 'OpenAPI Spec', sublabel: 'Schema Guard', gx: -1.8, gy: 0.6, state: 'active' },
              { id: 'gw', kind: 'shield', label: 'Contract CI', sublabel: 'chặn breaking PR', gx: 0.1, gy: 0.6, color: 'green', state: 'active' },
              { id: 'api', kind: 'app', label: 'Stable API', sublabel: 'RFC 7807 ✓', gx: 2.0, gy: 0.6, color: 'green', state: 'active' },
            ],
            edges: [
              { id: 'e1', from: 'c', to: 'gw', tone: 'good' },
              { id: 'e2', from: 'gw', to: 'api', tone: 'good' },
            ],
            flows: [{ edgeId: 'e2', kind: 'response', count: 2 }],
          },
        },
        {
          shortLabel: { vi: 'Pagination', en: 'Cursor API' },
          badge: { text: { vi: 'Tổng kết', en: 'Recap' }, tone: 'recap' },
          title: { vi: 'Checklist 4 điểm vàng khi Review 1 API mới trước khi lên Production', en: '4-Point Production API Review Checklist' },
          paragraphs: [
            {
              vi: '1) **Bắt buộc Pagination** (không bao giờ có endpoint trả không giới hạn `SELECT *`!).\n2) **Validate đầu vào chặt** bằng Zod/Pydantic ở ranh giới API.\n3) **Hỗ trợ `Idempotency-Key`** cho mọi POST tạo thanh toán/đơn hàng.\n4) **Đặt giới hạn kích thước body** (VD `1 MB`) chống hacker gửi JSON 500 MB gây OOM!',
              en: '1) Mandatory bounded Pagination · 2) Strict input schema validation · 3) Idempotency-Key on mutations · 4) Strict payload size limits!',
            },
          ],
          metrics: [
            { label: { vi: 'Max Page Size', en: 'Max Limit' }, value: '<= 100 items', level: 'good' },
            { label: { vi: 'Body Limit', en: 'Body Cap' }, value: '1 MB', level: 'good' },
          ],
          scene: {
            nodes: [
              { id: 'u', kind: 'users', label: 'Clients', gx: -2.0, gy: 0.6 },
              { id: 'gw', kind: 'shield', label: 'Zod + Size Cap', gx: 0.0, gy: 0.6, color: 'green', state: 'active' },
              { id: 'api', kind: 'app', label: 'Cursor API', sublabel: 'limit <= 100', gx: 2.0, gy: 0.6, color: 'green', state: 'active', pill: { text: 'PRODUCTION READY ✓', tone: 'good' } },
            ],
            edges: [
              { id: 'e1', from: 'u', to: 'gw', tone: 'good' },
              { id: 'e2', from: 'gw', to: 'api', tone: 'good' },
            ],
            flows: [
              { edgeId: 'e1', kind: 'request', count: 2 },
              { edgeId: 'e2', kind: 'response', count: 2, reverse: true },
            ],
          },
        },
      ],
    },
  ],
};
