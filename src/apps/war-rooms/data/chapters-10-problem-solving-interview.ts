import type { Chapter } from '../types';

export const CHAPTER_10_PROBLEM_SOLVING_INTERVIEW: Chapter = {
  id: 'problem-solving-interview',
  num: '10',
  color: '#b45309',
  title: {
    vi: 'Tư Duy Giải Quyết Vấn Đề & Phỏng Vấn Thời Đại AI',
    en: 'Problem Solving, Triage & AI-Era Interviews',
  },
  lessons: [
    // =========================================================================
    // LESSON 1: PROBLEM DECOMPOSITION & AMBIGUITY CLARIFICATION
    // =========================================================================
    {
      id: 'problem-decomposition',
      chapterId: 'problem-solving-interview',
      title: {
        vi: 'Giải Mã Đề Bài Mơ Hồ & Tư Duy Chia Nhỏ Vấn Đề (First Principles)',
        en: 'Decomposing Ambiguous Problems & First-Principles Thinking',
      },
      subtitle: {
        vi: 'Tại sao lao vào code ngay là cái bẫy rớt phỏng vấn #1 thời AI, và khung 5 bước Clarify → Constraints → Decompose → Trade-offs → Verify.',
        en: 'Why jumping straight into coding fails modern interviews, and the 5-step Clarify → Constraints → Decompose → Trade-offs → Verify framework.',
      },
      duration: '10 min',
      level: 'Beginner',
      goals: [
        { vi: 'Biết cách đặt 4 nhóm câu hỏi làm rõ yêu cầu mơ hồ (Clarifying Questions) trước khi viết 1 dòng code', en: 'Ask 4 high-signal clarifying questions before writing any code' },
        { vi: 'Tách 1 bài toán khổng lồ thành các khối nhỏ độc lập (Problem Decomposition) theo dữ liệu đầu vào/ra', en: 'Decompose huge ambiguous problems into testable sub-problems' },
        { vi: 'Áp dụng tư duy First Principles (từ bản chất gốc) thay vì học vẹt mẫu có sẵn', en: 'Reason from First Principles instead of reciting memorized templates' },
      ],
      steps: [
        {
          shortLabel: { vi: 'Bẫy Code Ngay', en: 'Code-First Trap' },
          badge: { text: { vi: 'Sai lầm #1', en: 'Trap #1' }, tone: 'problem' },
          title: {
            vi: 'Đề bài: "Tính năng Xuất Báo Cáo đang chậm, bạn xử lý thế nào?" — 80% ứng viên lao vào đoán giải pháp ngay!',
            en: 'Prompt: "Our Export Report feature is slow — fix it." 80% of candidates jump straight to guessing!',
          },
          analogy: {
            vi: 'Bệnh nhân bước vào nói *"Bác sĩ ơi tôi đau bụng!"*. Bác sĩ dở **kê ngay thuốc dạ dày** mà không hỏi đau ở đâu, từ khi nào, ăn gì — nhỡ bệnh nhân bị viêm ruột thừa thì sao?!',
            en: 'A patient says *"My stomach hurts!"* A bad doctor prescribes antacids immediately without asking where, when, or checking vitals — missing appendicitis!',
          },
          paragraphs: [
            {
              vi: 'Trong thời đại AI, viết code không còn là thứ khó nhất — **hiểu ĐÚNG bài toán cần giải** mới là thứ phân biệt kỹ sư giỏi với người chỉ biết gõ lệnh! Các câu hỏi phỏng vấn ngày nay **cố tình bỏ sót thông tin** (quy mô tải, độ trễ chấp nhận được, ai đang dùng, lỗi lúc nào) để xem bạn có biết đặt câu hỏi hay nhắm mắt đoán mò!',
              en: 'In the AI era, typing syntax is cheap — **framing the right problem** is the true differentiator. Modern interviewers deliberately leave prompts underspecified to test whether you clarify constraints or guess blindly!',
            },
          ],
          codeCompare: {
            lang: 'text',
            badLabel: { vi: '✕ Cách trả lời hay trượt', en: '✕ Weak Interview Answer' },
            goodLabel: { vi: '✓ Cách Senior mở đầu', en: '✓ Senior Opening' },
            bad: `Ứng viên: "À chậm à? Vậy mình lắp thêm Redis Cache, tách ra 5 microservice với Kafka rồi thêm 10 server là nhanh ngay!"\n\n-> Interviewer ghi chú: Over-engineering mù quáng! Không hỏi tải bao nhiêu, không hỏi chậm ở DB hay mạng hay Frontend!`,
            good: `Ứng viên: "Trước khi đề xuất giải pháp, cho mình làm rõ 4 điểm để khoanh vùng đúng bài toán:\n1. Chậm là p50 hay p99? Mất 3 giây hay 60 giây timeout?\n2. Xuất file cho 100 dòng hay 1 triệu dòng? Đồng bộ hay gửi email được?\n3. Tần suất chạy: 5 lần/ngày hay 500 lần/giây?\n4. Chậm từ xưa tới giờ hay mới chậm sau đợt deploy gần đây?"`,
          },
          metrics: [
            { label: { vi: 'Rủi ro giải sai bài', en: 'Wrong Problem Risk' }, value: '80% nếu đoán!', level: 'bad' },
            { label: { vi: 'Thời gian Clarify', en: 'Clarify Time' }, value: '2–3 phút đầu', level: 'good' },
          ],
          scene: {
            nodes: [
              { id: 'q', kind: 'client', label: 'Đề Bài Mơ Hồ', sublabel: '"Báo cáo chậm!"', gx: -2.2, gy: 0.6, state: 'warn' },
              { id: 'g', kind: 'app', label: 'Đoán Mò Giải Pháp', sublabel: 'Kafka? Redis? K8s?', gx: 0.1, gy: 0.6, state: 'hot', pill: { text: 'OVER-ENGINEERING!', tone: 'bad' } },
              { id: 'x', kind: 'db', label: 'Bài Toán Thật', sublabel: 'bị bỏ lỡ hoàn toàn!', gx: 2.3, gy: 0.6, state: 'dim' },
            ],
            edges: [
              { id: 'e1', from: 'q', to: 'g', tone: 'bad', curve: 26, label: 'nhảy cóc' },
              { id: 'e2', from: 'g', to: 'x', tone: 'bad', dashed: true, curve: -22, label: 'trật mục tiêu' },
            ],
            flows: [{ edgeId: 'e1', kind: 'fail', count: 2 }],
          },
        },
        {
          shortLabel: { vi: '4 Câu Hỏi Vàng', en: '4 Clarifiers' },
          badge: { text: { vi: 'Bước 1', en: 'Step 1' }, tone: 'idea' },
          title: {
            vi: 'Khung 4 chữ C để làm rõ MỌI bài toán trong 2 phút: Context · Constraints · Cases · Criteria!',
            en: 'The 4C Clarification Framework: Context · Constraints · Cases · Criteria!',
          },
          paragraphs: [
            {
              vi: '• **Context (Ngữ cảnh)**: Ai dùng? Chức năng cốt lõi (P0) là gì, cái gì ngoài phạm vi (Out-of-scope)?\n• **Constraints (Ràng buộc)**: Bao nhiêu QPS, dung lượng dữ liệu, ngân sách, SLA/độ trễ p99?\n• **Corner Cases (Biên cực trị)**: Đầu vào rỗng, 1 triệu dòng, 2 người bấm cùng lúc, mạng đứt giữa chừng thì sao?\n• **Criteria (Tiêu chí xong)**: Đo bằng con số nào để biết đã giải quyết thành công (ví dụ: Export 500k dòng < 10s, RAM < 128MB)?',
              en: '• **Context**: Who uses it & what is strictly in/out of scope?\n• **Constraints**: QPS, data size, p99 latency, memory/cost budget.\n• **Corner Cases**: Empty input, 1M rows, concurrent writes, network drops.\n• **Criteria**: Exact measurable target proving success.',
            },
          ],
          changes: [
            { kind: 'add', text: { vi: 'Khóa chặt phạm vi & con số mục tiêu trong 2 phút đầu phỏng vấn', en: 'Locked down scope, scale numbers, and success criteria up front' } },
          ],
          metrics: [
            { label: { vi: 'Độ rõ yêu cầu', en: 'Clarity' }, value: '100% ✓', level: 'good' },
            { label: { vi: 'Điểm giao tiếp', en: 'Signal' }, value: 'Senior Level', level: 'good' },
          ],
          scene: {
            nodes: [
              { id: 'q', kind: 'client', label: 'Đề Bài Mơ Hồ', gx: -2.3, gy: 0.6, state: 'active' },
              { id: 'c', kind: 'gateway', label: 'Bộ Lọc 4C', sublabel: 'Context·Limit·Edge', gx: -0.1, gy: 0.6, state: 'ok', badge: 'CLARIFIED' },
              { id: 'x', kind: 'app', label: 'Bài Toán Sắc Nét', sublabel: '500k dòng · <128MB', gx: 2.2, gy: 0.6, state: 'ok' },
            ],
            edges: [
              { id: 'e1', from: 'q', to: 'c', tone: 'good' },
              { id: 'e2', from: 'c', to: 'x', tone: 'good', label: 'ràng buộc rõ' },
            ],
            flows: [{ edgeId: 'e2', kind: 'response', count: 2 }],
          },
        },
        {
          shortLabel: { vi: 'Tách Khối Nhỏ', en: 'Decompose' },
          badge: { text: { vi: 'Bước 2', en: 'Step 2' }, tone: 'technique' },
          title: {
            vi: 'Chia Nhỏ Vấn Đề (Decomposition): Cắt 1 con voi thành 3 hộp đen có Input → Output rõ ràng!',
            en: 'Problem Decomposition: Slice One Giant Mystery Into 3 Clear Input → Output Boxes!',
          },
          analogy: {
            vi: 'Không ai ăn nguyên cả con voi trong 1 miếng! Bạn chia quy trình Xuất Báo Cáo thành đúng 3 khâu rời rạc: **(1) Lấy dữ liệu từ DB → (2) Biến đổi sang CSV → (3) Gửi về cho User** — giờ có thể đo & tối ưu từng khâu độc lập!',
            en: 'Break "Export Report" into 3 independent stages: **(1) Query DB → (2) Format CSV → (3) Deliver File** — now each stage can be timed, tested, and solved independently!',
          },
          paragraphs: [
            {
              vi: 'Khi bạn chia được bài toán thành đường ống các hộp đen (**Data Flow**), kể cả khi bạn giao việc cho **AI Coding Agent** hay đồng đội, mỗi phần đều có ranh giới (interface) nhỏ gọn, dễ viết test và **không bao giờ bị rối não**!',
              en: 'Decomposing into a clean **Data Flow** pipeline makes every piece independently testable — whether coded by you, a teammate, or an AI coding assistant!',
            },
          ],
          metrics: [
            { label: { vi: 'Độ phức tạp/khối', en: 'Per-Box Complexity' }, value: 'Giảm 3×', level: 'good' },
            { label: { vi: 'Khả năng đo kiểm', en: 'Testability' }, value: 'Từng khâu độc lập', level: 'good' },
          ],
          scene: {
            nodes: [
              { id: 's1', kind: 'db', label: '1. Query DB', sublabel: 'Keyset Cursor', gx: -2.2, gy: 0.6, state: 'ok' },
              { id: 's2', kind: 'worker', label: '2. Stream CSV', sublabel: 'O(1) RAM', gx: 0, gy: 0.6, state: 'active', badge: 'DECOMPOSE' },
              { id: 's3', kind: 'cdn', label: '3. S3 Signed URL', sublabel: 'Async Notify', gx: 2.2, gy: 0.6, state: 'ok' },
            ],
            edges: [
              { id: 'e1', from: 's1', to: 's2', tone: 'good', label: '1000 rows/chunk' },
              { id: 'e2', from: 's2', to: 's3', tone: 'good', label: 'upload stream' },
            ],
            flows: [
              { edgeId: 'e1', kind: 'request', count: 1 },
              { edgeId: 'e2', kind: 'response', count: 1 },
            ],
          },
        },
        {
          shortLabel: { vi: 'First Principles', en: 'First Principles' },
          badge: { text: { vi: 'Bước 3', en: 'Step 3' }, tone: 'idea' },
          title: {
            vi: 'Tư Duy Nguyên Lý Gốc (First Principles): Tính toán từ giới hạn vật lý thay vì học vẹt!',
            en: 'First-Principles Thinking: Reason From Physics & Math Instead of Buzzwords!',
          },
          paragraphs: [
            {
              vi: 'Thay vì nói *"Em thấy người ta hay dùng Kafka"*, hãy suy ngược từ **sự thật vật lý không thể chối cãi**:\n• 500,000 dòng × 1 KB/dòng = **500 MB RAM**.\n• Nếu 4 người cùng bấm Export và giữ hết trong mảng JS → `4 × 500 MB = 2 GB` → **chắc chắn nổ OOMKilled (Exit 137)**!\n• Từ sự thật toán học đó, giải pháp **tự hiện ra**: Bắt buộc **Stream từng lô 1,000 dòng (1 MB RAM)** thẳng ra S3 và chạy **Async Worker** để không kẹt HTTP 30s timeout!',
              en: 'Instead of buzzwords, reason from hard numbers: 500K rows × 1 KB = **500 MB RAM**. 4 concurrent exports = **2 GB → instant OOMKilled**! Physics immediately dictates **O(1) Streaming + Async Worker to S3**!',
            },
          ],
          think: {
            question: {
              vi: 'Nếu đề bài chỉ có 500 dòng (500 KB) và chạy 10 lần/ngày, bạn có cần dựng Async Queue + S3 không?',
              en: 'If the export is only 500 rows (500 KB) run 10×/day, should you build an Async Queue + S3?',
            },
            answer: {
              vi: '**KHÔNG!** Trả thẳng CSV trong 1 HTTP GET (30 ms) — đó là sức mạnh của First Principles: chọn giải pháp **đơn giản nhất thỏa mãn đúng ràng buộc hiện tại** (tránh Over-Engineering)!',
              en: '**NO!** Return the CSV synchronously in 30 ms — First Principles means picking the **simplest solution that fits the actual numbers**!',
            },
          },
          metrics: [
            { label: { vi: 'RAM tải hết', en: 'Load All RAM' }, value: '2,000 MB (OOM!)', level: 'bad' },
            { label: { vi: 'RAM Stream', en: 'Streaming RAM' }, value: '4 MB O(1) ✓', level: 'good' },
          ],
          scene: {
            nodes: [
              { id: 'm', kind: 'monitor', label: 'Tính Nhẩm Vật Lý', sublabel: '500k × 1KB = 500MB', gx: -2, gy: 0.6, state: 'active' },
              { id: 's', kind: 'worker', label: 'Giải Pháp Tự Hiện', sublabel: 'Stream O(1) + Async', gx: 1.6, gy: 0.6, state: 'ok', badge: '4 MB RAM' },
            ],
            edges: [{ id: 'e1', from: 'm', to: 's', tone: 'good', label: 'suy luận gốc' }],
            flows: [{ edgeId: 'e1', kind: 'response', count: 2 }],
          },
        },
        {
          shortLabel: { vi: 'Phản Biện Đánh Đổi', en: 'Trade-offs' },
          badge: { text: { vi: 'Bước 4', en: 'Step 4' }, tone: 'technique' },
          title: {
            vi: 'Đặt 2–3 phương án lên bàn cân & chỉ rõ Đánh Đổi (Trade-offs) + Điểm Gãy!',
            en: 'Compare 2–3 Options Explicitly With Trade-offs & Failure Modes!',
          },
          paragraphs: [
            {
              vi: 'Trong kỹ thuật phần mềm **không có giải pháp hoàn hảo — chỉ có sự đánh đổi phù hợp nhất**! Câu nói khiến Interviewer gật gù ngay lập tức:\n*"Có 2 hướng: (A) Streaming HTTP đồng bộ — đơn giản nhưng dễ đứt nếu mạng khách yếu mất > 60s; (B) Async Job + S3 Signed URL — thêm 1 bảng job nhưng chịu được 1 triệu dòng và tải lại được. Với yêu cầu 500k dòng hiện tại, mình chọn (B), đánh đổi là user đợi thêm 2 giây nhận thông báo."*',
              en: 'Senior answers never present one "magic" solution — they compare Option A vs Option B, state the exact trade-off (UX simplicity vs resilience on 500K rows), and justify the pick!',
            },
          ],
          metrics: [
            { label: { vi: 'Phương án so sánh', en: 'Options Weighed' }, value: '≥ 2 phương án', level: 'good' },
            { label: { vi: 'Tư duy đánh đổi', en: 'Trade-off Signal' }, value: 'Staff / Senior ✓', level: 'good' },
          ],
          scene: {
            nodes: [
              { id: 'a', kind: 'app', label: 'Option A: Sync', sublabel: 'Đơn giản · <50MB', gx: -2, gy: -0.6, state: 'dim' },
              { id: 'b', kind: 'worker', label: 'Option B: Async S3', sublabel: 'Bền bỉ · 500k+ rows', gx: -2, gy: 1.4, state: 'ok', badge: 'CHỌN B ✓' },
              { id: 'd', kind: 'gateway', label: 'Quyết Định Có Cơ Sở', sublabel: 'Nêu rõ cái được & mất', gx: 1.6, gy: 0.4, state: 'ok' },
            ],
            edges: [
              { id: 'e1', from: 'a', to: 'd', tone: 'dim', dashed: true },
              { id: 'e2', from: 'b', to: 'd', tone: 'good', label: 'phù hợp ràng buộc' },
            ],
            flows: [{ edgeId: 'e2', kind: 'response', count: 2 }],
          },
        },
        {
          shortLabel: { vi: 'Think Out Loud', en: 'Think Aloud' },
          badge: { text: { vi: 'Tổng kết', en: 'Recap' }, tone: 'recap' },
          title: {
            vi: 'Quy tắc vàng phòng phỏng vấn: "Think Out Loud" + Kiểm chứng Edge Cases trước khi chốt!',
            en: 'Golden Interview Rule: Think Out Loud + Stress-Test Edge Cases Before Wrapping Up!',
          },
          paragraphs: [
            {
              vi: 'Nếu bạn im lặng suy nghĩ 3 phút, Interviewer **không có dữ liệu nào để chấm điểm tư duy của bạn**! Hãy nói thành tiếng mạch suy luận theo đúng 5 nhịp:\n**1. Clarify (4C)** → **2. Decompose (Data Flow)** → **3. First Principles (Tính nhẩm con số)** → **4. Compare Trade-offs** → **5. Edge Cases & Verification** (*"Nếu Worker chết giữa chừng ở dòng 300,000 thì sao? Ta dùng Idempotent job retry + xóa file tạm!"*).',
              en: 'Narrate your thought process across 5 crisp beats: **Clarify (4C) → Decompose → First Principles Math → Trade-offs → Failure Modes & Edge Cases**!',
            },
          ],
          callout: {
            kind: 'takeaway',
            title: { vi: 'Câu chốt ăn điểm tuyệt đối khi kết thúc câu trả lời', en: 'High-Signal Closing Line' },
            body: {
              vi: 'Luôn tự chủ động hỏi: *"Với thiết kế này, điểm yếu nhất nằm ở [X] nếu tải tăng gấp 10× — lúc đó ta sẽ nâng cấp bằng [Y]. Bạn có muốn mình đào sâu vào phần nào trước không?"*',
              en: 'Close proactively: *"The first bottleneck at 10× load would be [X], which we’d evolve with [Y]. Which part would you like me to dive deeper into?"*',
            },
          },
          metrics: [
            { label: { vi: 'Cấu trúc trả lời', en: 'Structure' }, value: '5 bước rõ ràng ✓', level: 'good' },
          ],
          scene: {
            nodes: [
              { id: 'c1', kind: 'gateway', label: '1. Clarify 4C', gx: -2.2, gy: 0.6, state: 'ok' },
              { id: 'c2', kind: 'app', label: '2. Decompose + Math', gx: 0, gy: 0.6, state: 'ok' },
              { id: 'c3', kind: 'shield', label: '3. Trade-off + Edge', gx: 2.2, gy: 0.6, state: 'ok', badge: 'HIRE!' },
            ],
            edges: [
              { id: 'e1', from: 'c1', to: 'c2', tone: 'good' },
              { id: 'e2', from: 'c2', to: 'c3', tone: 'good' },
            ],
            flows: [{ edgeId: 'e2', kind: 'response', count: 2 }],
          },
        },
      ],
    },

    // =========================================================================
    // LESSON 2: AI-ERA CODE REVIEW & SILENT BUG HUNTING
    // =========================================================================
    {
      id: 'ai-code-review-mindset',
      chapterId: 'problem-solving-interview',
      title: {
        vi: 'Phỏng Vấn Review Code AI & Săn "Silent Bugs" (Tư Duy Kiểm Chứng)',
        en: 'AI-Era Code Review & Hunting Silent Bugs (Verification Mindset)',
      },
      subtitle: {
        vi: 'Vòng phỏng vấn nóng nhất 2025–2026 tại Google/Meta/Stripe: Nhận PR bóng bẩy do AI sinh, phát hiện lỗi ngầm chết người và bảo vệ quyết định merge.',
        en: 'The hottest 2025–2026 interview round: auditing slick AI-generated PRs to catch silent bugs, biased tests, and security holes.',
      },
      duration: '11 min',
      level: 'Intermediate',
      goals: [
        { vi: 'Nhận diện "Cái bẫy gật đầu mù quáng" (Reviewer Complacency) trước code AI viết cực đẹp', en: 'Overcome Reviewer Complacency when reading clean-looking AI code' },
        { vi: 'Phát hiện 5 loại Silent Bugs kinh điển AI hay sinh ra dù Unit Test vẫn xanh 100%', en: 'Spot 5 classic Silent Bugs AI generates even when unit tests pass' },
        { vi: 'Phản biện Unit Test thiên vị (Mutation Thinking) & trình bày quyết định Ship/Block thuyết phục', en: 'Challenge biased AI tests (Mutation Thinking) & defend your ship decision' },
      ],
      steps: [
        {
          shortLabel: { vi: 'Bẫy Code Đẹp!', en: 'Slick Code Trap' },
          badge: { text: { vi: 'Cạm bẫy thời AI', en: 'AI Trap' }, tone: 'problem' },
          title: {
            vi: 'Tại sao code AI nguy hiểm hơn code Junior? Vì nó ĐẸP HOÀN HẢO nên não bạn tự tắt chế độ nghi ngờ!',
            en: 'Why AI Code Is Sneakier Than Junior Code: Pristine Syntax Lulls Your Brain to Sleep!',
          },
          analogy: {
            vi: 'Một tờ tiền giả in lệch màu thì ai cũng nhận ra ngay. Nguy hiểm nhất là **tờ tiền giả sắc nét đến từng sợi chỉ**, chỉ sai đúng 1 chi tiết vi mô dưới đèn cực tím — đó chính là **Plausible Wrongness** của code AI!',
            en: 'A sloppy counterfeit bill is spotted instantly. The dangerous bill looks **crisp and authentic** until inspected under UV light — that’s AI’s **Plausible Wrongness**!',
          },
          paragraphs: [
            {
              vi: 'Trong vòng phỏng vấn AI-Era Code Review tại Google/Meta/Canva/Stripe, bạn được đưa 1 Pull Request ~80 dòng viết cực gọn gàng, đặt tên biến rất hay, có đủ comment và **pass sạch unit test**. Nhiệm vụ của bạn không phải khen đẹp — mà là **chứng minh nó có an toàn để merge lên Production hay không**!',
              en: 'In modern PR review interviews, you are handed an 80-line pristine PR with passing unit tests. Interviewers watch whether you nod along ("LGTM!") or catch the **silent production time-bombs** hidden inside!',
            },
          ],
          metrics: [
            { label: { vi: 'Cú pháp & Lint', en: 'Syntax / Lint' }, value: '100% Bóng bẩy', level: 'warn' },
            { label: { vi: 'Lỗi ngầm Production', en: 'Silent Prod Bugs' }, value: '4 lỗi chí mạng!', level: 'bad' },
          ],
          scene: {
            nodes: [
              { id: 'ai', kind: 'cloud', label: 'AI Code Gen', sublabel: 'đặt tên cực đẹp', gx: -2.2, gy: 0.6, state: 'active' },
              { id: 'pr', kind: 'app', label: 'Pull Request #402', sublabel: 'CI Xanh 100%!', gx: 0, gy: 0.6, state: 'warn', pill: { text: '4 SILENT BUGS!', tone: 'bad' } },
              { id: 'rev', kind: 'client', label: 'Reviewer Mù Quáng', sublabel: 'bấm "LGTM ✓"', gx: 2.2, gy: 0.6, state: 'hot' },
            ],
            edges: [
              { id: 'e1', from: 'ai', to: 'pr', tone: 'warn' },
              { id: 'e2', from: 'pr', to: 'rev', tone: 'bad', label: 'lọt lên Prod!' },
            ],
            flows: [{ edgeId: 'e2', kind: 'fail', count: 3 }],
          },
        },
        {
          shortLabel: { vi: 'Săn Silent Bugs', en: 'Silent Bugs' },
          badge: { text: { vi: 'Kỹ thuật 1', en: 'Technique 1' }, tone: 'problem' },
          title: {
            vi: 'Soi thực chiến 1 đoạn code AI cực đẹp: Tìm ra 3 lỗi chết người trong 10 dòng!',
            en: 'Live Audit of Clean AI Code: Spot 3 Production Killers Hidden in 10 Lines!',
          },
          paragraphs: [
            {
              vi: 'Hãy xem hàm hoàn tiền AI viết ở khung code bên dưới — **trông cực kỳ sạch, chạy thử 1 lần ra đúng 100%**, nhưng nếu merge lên Production sẽ sập công ty vì 3 lỗi ngầm:\n1. **Mất Authorization (IDOR)**: Không kiểm tra `order.userId === currentUser.id`!\n2. **Race Condition (Double Refund)**: Gọi `stripe.refund()` trước khi khóa trạng thái trong DB → bấm 2 lần hoàn tiền gấp đôi!\n3. **Dùng Float + Nuốt lỗi im lặng**: `amount * 0.1` sai số float và `catch {}` nuốt sạch lỗi không log!',
              en: 'Look at the slick AI refund function below: it passes basic tests, yet hides **3 silent killers**: missing `owner_id` check (IDOR), TOCTOU double-refund race condition, and swallowed errors + float math!',
            },
          ],
          codeCompare: {
            lang: 'ts',
            badLabel: { vi: '✕ Code AI sinh (Trông cực sạch!)', en: '✕ Slick AI Code (3 Silent Bugs!)' },
            goodLabel: { vi: '✓ Bản vá của Senior Reviewer', en: '✓ Senior Audited Fix' },
            bad: `// ❌ Trông cực đẹp, pass happy-path test — NHƯNG CHẾT PROD!\nasync function refundOrder(orderId: string) {\n  const order = await db.orders.findById(orderId); // 1. IDOR: quên owner!\n  if (order.status === 'PAID') {                   // 2. Race: bấm đúp hoàn 2×!\n    await stripe.refund(order.chargeId, order.total * 0.9); // 3. Float!\n    await db.orders.update(orderId, { status: 'REFUNDED' });\n  }\n}`,
            good: `// ✅ Khóa AuthZ + Atomic Claim + INT64 + Idempotency Key!\nasync function refundOrder(orderId: string, authUserId: string) {\n  // 1 & 2. Atomic check + lock trạng thái + check quyền sở hữu:\n  const [order] = await db.query(\n    \`UPDATE orders SET status = 'REFUNDING'\n     WHERE id = $1 AND user_id = $2 AND status = 'PAID' RETURNING *\`,\n    [orderId, authUserId]\n  );\n  if (!order) throw new NotFoundError();\n  // 3. INT64 cents + Idempotency Key chống retry hoàn tiền 2 lần:\n  const refundCents = Math.floor((order.totalCents * 90) / 100);\n  await stripe.refund(order.chargeId, refundCents, { idempotencyKey: \`ref:\${order.id}\` });\n}`,
          },
          metrics: [
            { label: { vi: 'Lỗi tìm thấy', en: 'Bugs Caught' }, value: '3 / 3 Chí mạng ✓', level: 'good' },
          ],
          scene: {
            nodes: [
              { id: 'pr', kind: 'app', label: 'PR #402 (AI)', sublabel: '10 dòng tưởng sạch', gx: -2.2, gy: 0.6, state: 'warn' },
              { id: 'aud', kind: 'shield', label: 'Verification Lens', sublabel: 'AuthZ · Race · INT64', gx: 0.1, gy: 0.6, state: 'active', badge: '3 CAUGHT!' },
              { id: 'fix', kind: 'db', label: 'Production Safe', sublabel: 'Atomic + Scoped ✓', gx: 2.3, gy: 0.6, state: 'ok' },
            ],
            edges: [
              { id: 'e1', from: 'pr', to: 'aud', tone: 'warn', curve: -26, label: 'soi giả định' },
              { id: 'e2', from: 'aud', to: 'fix', tone: 'good', curve: 24, label: 'vá tận gốc' },
            ],
            flows: [{ edgeId: 'e2', kind: 'response', count: 2 }],
          },
        },
        {
          shortLabel: { vi: 'Bẫy Test AI Viết', en: 'Biased Tests' },
          badge: { text: { vi: 'Kỹ thuật 2', en: 'Technique 2' }, tone: 'technique' },
          title: {
            vi: 'Đừng bao giờ tin Unit Test do CHÍNH AI viết kèm code! (Mutation Thinking)',
            en: 'Never Blindly Trust Unit Tests Written by the Same AI! (Mutation Thinking)',
          },
          paragraphs: [
            {
              vi: 'Khi bạn bảo AI *"Viết hàm X và viết luôn unit test cho nó"*, AI sẽ tự viết các test **khớp đúng với giả định (và cả bug!) của chính nó**, đồng thời mock sạch DB và chỉ test trường hợp đẹp (Happy Path)!\n\n**Câu nói ghi điểm cực mạnh khi phỏng vấn**: *"Bộ test này chỉ chứng minh code làm đúng những gì AI tưởng là đúng — chứ chưa test biên cực trị: mảng rỗng, múi giờ UTC/VN qua nửa đêm, 2 request song song, hay lỗi mạng từ bên thứ 3!"*',
              en: 'Tests generated alongside AI code usually mirror the implementation’s own blind spots! Call this out explicitly in interviews and propose **adversarial edge tests** (empty, null, timezone boundaries, concurrent duplicates, downstream timeouts)!',
            },
          ],
          think: {
            question: {
              vi: 'Mutation Thinking là gì và áp dụng nhanh trong 10 giây khi review PR thế nào?',
              en: 'What is Mutation Thinking and how do you apply it in 10 seconds during a PR review?',
            },
            answer: {
              vi: 'Hãy tự hỏi trong đầu: *"Nếu mình cố tình đổi `>=` thành `>`, hoặc xóa dòng check quyền `if (!isOwner)`, bộ test của PR này có **ĐỎ** ngay không?"* Nếu bộ test vẫn xanh → test đó là test vô dụng!',
              en: 'Ask mentally: *"If I flipped `>=` to `>` or deleted the ownership check, would this test suite fail?"* If it stays green, the tests provide zero real protection!',
            },
          },
          metrics: [
            { label: { vi: 'Test Happy Path', en: 'Happy-Path Only' }, value: 'An toàn giả!', level: 'bad' },
            { label: { vi: 'Adversarial Tests', en: 'Boundary + Concurrency' }, value: 'Bắt sạch bug ✓', level: 'good' },
          ],
          scene: {
            nodes: [
              { id: 't1', kind: 'worker', label: 'AI Happy Tests', sublabel: 'chỉ test 1+1=2', gx: -2, gy: -0.6, state: 'warn' },
              { id: 't2', kind: 'shield', label: 'Adversarial Cases', sublabel: 'null · 2× race · UTC', gx: -2, gy: 1.4, state: 'ok', badge: 'MUTATION' },
              { id: 'ci', kind: 'monitor', label: 'Độ Tin Cậy Thật', sublabel: 'Chặn bug trước Prod', gx: 1.6, gy: 0.4, state: 'ok' },
            ],
            edges: [
              { id: 'e1', from: 't1', to: 'ci', tone: 'dim', dashed: true },
              { id: 'e2', from: 't2', to: 'ci', tone: 'good', label: 'bắt lỗi ngầm' },
            ],
            flows: [{ edgeId: 'e2', kind: 'response', count: 2 }],
          },
        },
        {
          shortLabel: { vi: '5 Mục Quét Nhanh', en: '5-Point Scan' },
          badge: { text: { vi: 'Checklist', en: 'Technique' }, tone: 'technique' },
          title: {
            vi: 'Checklist 5 lớp quét sạch 95% lỗi trong MỌI PR (dù người hay AI viết): S-C-P-E-A!',
            en: 'The 5-Point PR Audit Checklist (Catches 95% of Bugs): S-C-P-E-A!',
          },
          paragraphs: [
            {
              vi: 'Khi mở bất kỳ PR nào trong phòng phỏng vấn, quét theo đúng 5 tầng từ nguy hiểm nhất xuống:\n1. **S — Security**: Có IDOR thiếu `owner_id/tenant_id`, SQLi, XSS, lộ secret vào log không?\n2. **C — Concurrency & State**: 2 request chạy cùng mili-giây có race condition / double-spend / mutate biến global không?\n3. **P — Performance & Scale**: Có N+1 Query trong vòng `for`, tải hết bảng vào RAM (OOM), thiếu timeout/index không?\n4. **E — Edge Cases & Errors**: `null`/rỗng/âm/múi giờ/retry/nuốt `catch(e){}` thì sao?\n5. **A — Architecture & API**: Có làm vỡ tương thích ngược (Breaking Change) hay dùng API/thư viện AI tự bịa không?',
              en: 'Audit every PR top-down in 5 passes: **Security (IDOR/SQLi) → Concurrency (Race/Idempotency) → Performance (N+1/OOM/Timeouts) → Edge Cases (Null/Timezone/Errors) → Architecture (Breaking Changes/Hallucinated APIs)**!',
            },
          ],
          metrics: [
            { label: { vi: 'Tỷ lệ bắt bug', en: 'Defect Catch Rate' }, value: '95%+ ✓', level: 'good' },
            { label: { vi: 'Ghi nhớ nhanh', en: 'Mnemonic' }, value: 'S · C · P · E · A', level: 'good' },
          ],
          scene: {
            nodes: [
              { id: 'p1', kind: 'shield', label: '1. Security & Race', sublabel: 'IDOR · Atomic', gx: -2.2, gy: 0.6, state: 'ok' },
              { id: 'p2', kind: 'gateway', label: '2. Perf & Edges', sublabel: 'N+1 · Timeout · Null', gx: 0, gy: 0.6, state: 'ok' },
              { id: 'p3', kind: 'app', label: '3. Arch & API', sublabel: 'No Hallucinations', gx: 2.2, gy: 0.6, state: 'ok', badge: 'S-C-P-E-A' },
            ],
            edges: [
              { id: 'e1', from: 'p1', to: 'p2', tone: 'good' },
              { id: 'e2', from: 'p2', to: 'p3', tone: 'good' },
            ],
            flows: [{ edgeId: 'e2', kind: 'response', count: 2 }],
          },
        },
        {
          shortLabel: { vi: 'Cách Góp Ý PR', en: 'Review Tone' },
          badge: { text: { vi: 'Giao tiếp', en: 'Fix' }, tone: 'fix' },
          title: {
            vi: 'Nghệ thuật góp ý trong phỏng vấn Review Code: Phân biệt rõ [Blocker] vs [Nit]!',
            en: 'Communication Mastery in Code Review Rounds: Separate [Blocker] From [Nit]!',
          },
          paragraphs: [
            {
              vi: 'Nhiều ứng viên mất điểm nặng vì mải mê chê đặt tên biến hay dấu chấm phẩy trong khi **bỏ lọt lỗ hổng IDOR to đùng**, hoặc góp ý kiểu công kích cá nhân (*"Sao lại viết code tệ thế này?"*). Hãy luôn gắn nhãn rõ mức độ nghiêm trọng:\n• **`[BLOCKER / P0]`**: Lỗi bảo mật, mất tiền, sập DB — **phải sửa trước khi merge** + nêu rõ lý do & đoạn code đề xuất.\n• **`[SUGGESTION / P1]`**: Cải thiện hiệu năng / khả năng đọc.\n• **`[NIT]`**: Chi tiết nhỏ về style — **không chặn merge**!',
              en: 'Never bike-shed variable naming while missing a P0 security hole! Tag feedback clearly: **`[BLOCKER]`** (security/correctness/outage risk with concrete fix), **`[SUGGESTION]`** (maintainability), and **`[NIT]`** (non-blocking)!',
            },
          ],
          metrics: [
            { label: { vi: 'Ưu tiên đúng', en: 'Prioritization' }, value: 'Blocker trước Nit', level: 'good' },
            { label: { vi: 'Thái độ', en: 'Tone' }, value: 'Xây dựng, không công kích', level: 'good' },
          ],
          scene: {
            nodes: [
              { id: 'b', kind: 'shield', label: '[BLOCKER] P0', sublabel: 'IDOR / Race / OOM', gx: -2, gy: 0.6, state: 'hot' },
              { id: 's', kind: 'app', label: '[SUGGESTION] P1', sublabel: 'Tách hàm rõ ràng', gx: 0.2, gy: 0.6, state: 'active' },
              { id: 'n', kind: 'worker', label: '[NIT] Non-block', sublabel: 'Đặt tên / format', gx: 2.3, gy: 0.6, state: 'dim' },
            ],
            edges: [
              { id: 'e1', from: 'b', to: 's', tone: 'good' },
              { id: 'e2', from: 's', to: 'n', tone: 'dim', dashed: true },
            ],
            flows: [{ edgeId: 'e1', kind: 'request', count: 1 }],
          },
        },
        {
          shortLabel: { vi: 'Bảo Vệ Ship', en: 'Ship Decision' },
          badge: { text: { vi: 'Tổng kết', en: 'Recap' }, tone: 'recap' },
          title: {
            vi: 'Tư duy "Bạn là lưới an toàn cuối cùng": Cách bảo vệ quyết định Ship trước Interviewer!',
            en: 'You Are the Final Safety Net: Defending Your Ship / Hold Decision!',
          },
          paragraphs: [
            {
              vi: 'Trong kỷ nguyên AI, **AI chỉ là cộng sự Junior gõ code cực nhanh nhưng thiếu ngữ cảnh hệ thống** — còn **BẠN là người chịu trách nhiệm khi hệ thống cháy lúc 2 giờ sáng**! Khi Interviewer hỏi *"Code này merge được chưa?"*, câu trả lời chuẩn Senior luôn nêu đủ: **(1) Quyền sở hữu & An toàn, (2) Độ phức tạp & Tải chịu được, (3) Kế hoạch rollout & rollback (Feature Flag / Canary)**!',
              en: 'Treat AI as a fast junior contractor lacking full system context — **you own the 2 AM pager**! Defend every ship decision with **(1) correctness/security invariants, (2) bounded complexity/load, and (3) safe rollout/rollback plan**.',
            },
          ],
          metrics: [
            { label: { vi: 'Tư duy thời AI', en: 'AI-Era Role' }, value: 'Architect & Verifier ✓', level: 'good' },
          ],
          scene: {
            nodes: [
              { id: 'a', kind: 'cloud', label: 'AI Copilot (Tốc độ)', gx: -1.8, gy: 0.6, state: 'active' },
              { id: 'b', kind: 'shield', label: 'Bạn (Kiểm chứng)', sublabel: 'S-C-P-E-A + Rollout', gx: 1.6, gy: 0.6, state: 'ok', badge: 'OWNERSHIP' },
            ],
            edges: [{ id: 'e1', from: 'a', to: 'b', tone: 'good', label: 'Human-in-the-loop' }],
            flows: [{ edgeId: 'e1', kind: 'response', count: 2 }],
          },
        },
      ],
    },

    // =========================================================================
    // LESSON 3: PRODUCTION INCIDENT TRIAGE (DDRP) & INTERVIEW SCRIPT
    // =========================================================================
    {
      id: 'incident-triage-ddrp',
      chapterId: 'problem-solving-interview',
      title: {
        vi: 'Phỏng Vấn Cấp Cứu Sự Cố 2 Giờ Sáng: Khung DDRP & Nghệ Thuật Trả Lời',
        en: '2 AM Incident Triage Interviews: The DDRP Framework & Answer Script',
      },
      subtitle: {
        vi: 'Khi nhà tuyển dụng hỏi "P99 thanh toán vừa tăng gấp 3 lần, bạn làm gì từng phút một?" — Khung Detect → Diagnose → Resolve First → Prevent.',
        en: 'Ace troubleshooting interviews ("Payment latency just tripled — walk me through it") with Detect → Diagnose → Mitigate First → Prevent.',
      },
      duration: '10 min',
      level: 'Intermediate',
      goals: [
        { vi: 'Thuộc nằm lòng khung 4 bước DDRP (Detect → Diagnose → Resolve/Mitigate → Prevent)', en: 'Master the 4-step DDRP troubleshooting framework' },
        { vi: 'Biết rõ nguyên tắc sinh tử: Cứu người dùng TRƯỚC (Rollback/Flag), tìm gốc rễ (RCA) SAU — và CẤM Restart mù quáng!', en: 'Mitigate user impact FIRST before deep RCA — and never blindly restart servers!' },
        { vi: 'Áp dụng mẫu kể chuyện STAR-RCA để trả lời câu hỏi kinh nghiệm xử lý sự cố khó nhất', en: 'Use the STAR-RCA script for behavioral incident questions' },
      ],
      steps: [
        {
          shortLabel: { vi: 'Câu Hỏi Kinh Điển', en: 'The Prompt' },
          badge: { text: { vi: 'Tình huống', en: 'Problem' }, tone: 'problem' },
          title: {
            vi: 'Đề phỏng vấn kinh điển: "Đột nhiên tỷ lệ lỗi 500 trang Thanh toán tăng vọt 35% — Bạn làm gì đầu tiên?"',
            en: 'Classic Interview Prompt: "Checkout 500 errors just spiked to 35% — What do you do FIRST?"',
          },
          analogy: {
            vi: 'Phòng cấp cứu bệnh viện khi bệnh nhân đang chảy máu ồ ạt: bác sĩ giỏi **cầm máu giữ mạng sống trước**, chứ không ngồi lấy kính hiển vi phân tích cấu trúc tế bào trong khi bệnh nhân đang nguy kịch!',
            en: 'In an ER when a patient is bleeding, you **stop the bleeding to stabilize vitals first** — you don’t run a 2-hour biopsy while they crash!',
          },
          paragraphs: [
            {
              vi: '2 câu trả lời **bị gạch tên ngay lập tức (Red Flags)** trong phỏng vấn Senior:\n1. *"Em SSH vào server rồi bấm **Restart Pod** xem có hết không!"* → Restart xóa sạch dấu vết trong RAM (Heap dump, thread dump, socket state) và 5 phút sau lỗi tái phát!\n2. *"Em ngồi đọc toàn bộ source code tìm bug rồi sửa code deploy lại!"* → Mất 2 tiếng khách hàng không thanh toán được!',
              en: 'Two instant Senior Red Flags: (1) **"I restart the server"** (destroys volatile memory/thread evidence!) and (2) **"I dig into code to write a fix while users bleed"** (extends outage for hours)!',
            },
          ],
          metrics: [
            { label: { vi: 'Lỗi 500 Checkout', en: '500 Errors' }, value: '35% Đỏ rực!', level: 'bad' },
            { label: { vi: 'Doanh thu mất', en: 'Revenue Loss' }, value: '-\$2,000/phút', level: 'bad' },
          ],
          scene: {
            nodes: [
              { id: 'al', kind: 'monitor', label: 'PagerDuty 2 AM', sublabel: 'Checkout 5xx 35%!', gx: -2.2, gy: 0.6, state: 'hot', pill: { text: 'SEV-1 INCIDENT!', tone: 'bad' } },
              { id: 'bad', kind: 'app', label: 'Restart Mù Quáng', sublabel: 'Xóa sạch dấu vết!', gx: 0.1, gy: 0.6, state: 'hot' },
              { id: 'us', kind: 'users', label: 'Khách Hàng', sublabel: 'vẫn mất tiền 500!', gx: 2.3, gy: 0.6, state: 'warn' },
            ],
            edges: [
              { id: 'e1', from: 'al', to: 'bad', tone: 'bad', label: 'phản xạ sai' },
              { id: 'e2', from: 'bad', to: 'us', tone: 'bad', dashed: true, label: 'chết lại sau 5p!' },
            ],
            flows: [{ edgeId: 'e1', kind: 'fail', count: 3 }],
          },
        },
        {
          shortLabel: { vi: '1. Detect & Scope', en: '1. Detect' },
          badge: { text: { vi: 'Bước 1 DDRP', en: 'DDRP 1' }, tone: 'idea' },
          title: {
            vi: 'D — Detect & Scope (2 phút đầu): Đo Bán Kính Nổ & Kiểm Tra "Thứ Gì Vừa Thay Đổi?"',
            en: 'D — Detect & Scope (First 2 Mins): Measure Blast Radius & Check "What Just Changed?"',
          },
          paragraphs: [
            {
              vi: 'Thống kê thực tế từ Google SRE & AWS: **~75% sự cố Production xảy ra ngay sau một thay đổi gần đây** (Deploy code, sửa Config/Env, bật Feature Flag, chạy Migration DB, hoặc hết hạn chứng chỉ SSL)!\n\nHãy nói rõ với Interviewer 3 câu kiểm tra đầu tiên:\n1. **Blast Radius**: Lỗi toàn bộ khách hay chỉ 1 vùng/1 nhóm khách/1 endpoint?\n2. **Change Log**: Trong 60 phút qua có PR nào vừa deploy, Flag nào vừa bật, hay bên thứ 3 (Stripe/AWS) có đang sập không?\n3. **Comms**: Mở kênh Incident `#inc-402`, phân công người cập nhật trạng thái cho CSKH/PM mỗi 15 phút!',
              en: '~75% of outages follow a recent change! Tell your interviewer you check: (1) **Blast Radius** (all users vs 1 region/endpoint), (2) **Recent Changes** (deploys, flags, migrations, 3rd-party status pages), and (3) **Stakeholder Comms**!',
            },
          ],
          changes: [
            { kind: 'add', text: { vi: 'Xác định đúng phạm vi ảnh hưởng & kiểm tra lịch sử Deploy 60 phút gần nhất', en: 'Scoped blast radius & checked 60-min deploy/config changelog' } },
          ],
          metrics: [
            { label: { vi: 'Nguyên nhân #1', en: '#1 Culprit' }, value: 'Deploy 18p trước!', level: 'warn' },
            { label: { vi: 'Phạm vi lỗi', en: 'Blast Radius' }, value: 'Chỉ POST /pay', level: 'warn' },
          ],
          scene: {
            nodes: [
              { id: 'al', kind: 'monitor', label: '1. Scope Impact', sublabel: 'Chỉ POST /pay', gx: -2.2, gy: 0.6, state: 'active' },
              { id: 'ch', kind: 'gateway', label: 'Change Log', sublabel: 'v2.14 deploy 18p trước!', gx: 0.1, gy: 0.6, state: 'warn', badge: '75% TỪ ĐÂY' },
              { id: 'cm', kind: 'users', label: 'Incident Channel', sublabel: 'Update CSKH/PM', gx: 2.3, gy: 0.6, state: 'ok' },
            ],
            edges: [
              { id: 'e1', from: 'al', to: 'ch', tone: 'good', label: 'check thay đổi' },
              { id: 'e2', from: 'ch', to: 'cm', tone: 'good', label: 'báo cáo rõ' },
            ],
            flows: [{ edgeId: 'e1', kind: 'request', count: 2 }],
          },
        },
        {
          shortLabel: { vi: '2. Diagnose 3 Trụ', en: '2. Diagnose' },
          badge: { text: { vi: 'Bước 2 DDRP', en: 'DDRP 2' }, tone: 'technique' },
          title: {
            vi: 'D — Diagnose (Tam Giác Hóa): Metrics → Traces → Logs để chứng minh giả thuyết bằng số liệu!',
            en: 'D — Diagnose (Triangulate): Metrics → Traces → Logs to Test Falsifiable Hypotheses!',
          },
          paragraphs: [
            {
              vi: 'Thay vì đoán mò, bạn **tam giác hóa dữ liệu** từng lớp như một thám tử:\n• **Metrics (Grafana)**: CPU App chỉ 20%, RAM ổn — **nhưng** `db_pool_wait_ms` chạm 10,000ms và `pg_stat_activity` đầy kín kết nối!\n• **Traces (OpenTelemetry)**: Bấm vào 1 trace lỗi 500 → thấy Span `SELECT * FROM coupons WHERE LOWER(code)=...` chiếm 9.8 giây!\n• **Logs (JSON theo `trace_id`)**: Xác nhận v2.14 vừa thêm tính năng kiểm tra mã giảm giá **bọc hàm `LOWER()` làm mất Index**!',
              en: 'Triangulate cleanly: **Metrics** show healthy app CPU but maxed DB pool waits → **Traces** pinpoint one 9.8s SQL span → **Logs** confirm v2.14 introduced a non-SARGable `LOWER(code)` query!',
            },
          ],
          metrics: [
            { label: { vi: 'Thời gian tìm thủ phạm', en: 'Time to Isolate' }, value: '3 phút ✓', level: 'good' },
            { label: { vi: 'Bằng chứng', en: 'Evidence' }, value: 'Metrics+Trace+Log', level: 'good' },
          ],
          scene: {
            nodes: [
              { id: 'm', kind: 'monitor', label: 'Metrics', sublabel: 'DB Pool 100% Wait', gx: -2.2, gy: 0.6, state: 'active' },
              { id: 't', kind: 'gateway', label: 'OTel Trace', sublabel: 'Span SQL 9.8s!', gx: 0, gy: 0.6, state: 'hot', badge: 'THỦ PHẠM!' },
              { id: 'l', kind: 'db', label: 'Slow Query Log', sublabel: 'v2.14 LOWER(code)', gx: 2.2, gy: 0.6, state: 'warn' },
            ],
            edges: [
              { id: 'e1', from: 'm', to: 't', tone: 'good', label: 'khoanh dịch vụ' },
              { id: 'e2', from: 't', to: 'l', tone: 'good', label: 'đọc đúng SQL' },
            ],
            flows: [{ edgeId: 'e2', kind: 'request', count: 2 }],
          },
        },
        {
          shortLabel: { vi: '3. Cứu Máu Trước!', en: '3. Mitigate 1st' },
          badge: { text: { vi: 'Bước 3 DDRP', en: 'DDRP 3' }, tone: 'fix' },
          title: {
            vi: 'R — Resolve (Mitigate FIRST!): Cầm máu trong 2 phút bằng Rollback / Feature Flag TRƯỚC khi viết code sửa!',
            en: 'R — Mitigate FIRST: Stop Customer Bleeding in 2 Mins via Rollback / Feature Flag!',
          },
          paragraphs: [
            {
              vi: 'Đây là **dấu hiệu rõ nhất của Senior Engineer**: Không ngồi viết PR sửa code vội vàng lúc 2 giờ sáng (rất dễ đẻ thêm bug mới!). Thay vào đó, **chọn nút cầm máu nhanh & an toàn nhất**:\n1. **Tắt Feature Flag** `enable_promo_lookup = false` (mất **5 giây**!), hoặc\n2. **Rollback Deploy v2.14 → v2.13** (mất **2 phút**!), hoặc\n3. Nếu do đột biến tải: bật **Rate Limit / Load Shedding** bảo vệ luồng Thanh toán.\n\nChỉ sau khi biểu đồ 5xx về **0%** và khách thanh toán lại bình thường, bạn mới bình tĩnh phân tích sâu vào sáng hôm sau!',
              en: 'Never hot-code fixes at 2 AM while customers fail! Hit the fastest safe lever first: **toggle off the Feature Flag (5s)** or **Rollback to v2.13 (2m)**. Once 5xx drops to 0%, then work calmly on the permanent fix!',
            },
          ],
          changes: [
            { kind: 'mod', text: { vi: 'Rollback v2.14 → v2.13 ngay lập tức: 5xx từ 35% về 0% trong 2 phút!', en: 'Rolled back v2.14 → v2.13: 5xx dropped 35% → 0% in 2 minutes!' } },
          ],
          metrics: [
            { label: { vi: '5xx sau Rollback', en: 'Post-Rollback 5xx' }, value: '0.00% ✓', level: 'good' },
            { label: { vi: 'Thời gian hồi phục', en: 'MTTR' }, value: '5 phút ✓', level: 'good' },
          ],
          scene: {
            nodes: [
              { id: 'rb', kind: 'gateway', label: 'Rollback / Flag OFF', sublabel: 'Cầm máu trong 2p!', gx: -2, gy: 0.6, state: 'ok', badge: 'MITIGATE 1ST' },
              { id: 'api', kind: 'cluster', label: 'Checkout v2.13', sublabel: '5xx = 0.0% ✓', gx: 0.2, gy: 0.6, state: 'ok' },
              { id: 'us', kind: 'users', label: 'Khách Hàng', sublabel: 'Thanh toán mượt!', gx: 2.3, gy: 0.6, state: 'ok' },
            ],
            edges: [
              { id: 'e1', from: 'rb', to: 'api', tone: 'good' },
              { id: 'e2', from: 'api', to: 'us', tone: 'good', label: '200 OK' },
            ],
            flows: [{ edgeId: 'e2', kind: 'response', count: 3 }],
          },
        },
        {
          shortLabel: { vi: '4. Prevent 3 Lớp', en: '4. Prevent' },
          badge: { text: { vi: 'Bước 4 DDRP', en: 'DDRP 4' }, tone: 'fix' },
          title: {
            vi: 'P — Prevent (Chống Tái Diễn 3 Tầng): Kỹ Thuật + Quy Trình + Hệ Thống!',
            en: 'P — Prevent Across 3 Layers: Technical + Process + Systemic Hardening!',
          },
          paragraphs: [
            {
              vi: 'Ứng viên Mid chỉ dừng ở *"Em thêm index vào bảng coupons là xong"*. Ứng viên **Senior/Staff** khóa lỗi ở cả **3 tầng**:\n1. **Kỹ thuật**: Thêm Expression Index `ON coupons(LOWER(code))` + `statement_timeout = 3s` để 1 query lỗi không bao giờ ôm chết Pool.\n2. **Quy trình CI**: Chạy tự động kiểm tra `EXPLAIN ANALYZE` trên bộ dữ liệu Staging giống kích thước thật (không test trên 10 dòng mock!).\n3. **Hệ thống (Systemic)**: Triển khai **Canary 5% Auto-Rollback** + viết **Blameless Postmortem** trong 48 giờ!',
              en: 'Mid-level stops at "add the index." Senior/Staff locks all **3 layers**: (1) **Technical** (index + `statement_timeout`), (2) **CI Process** (automated `EXPLAIN` against prod-sized staging data), and (3) **Systemic** (5% Canary Auto-Rollback + Blameless Postmortem)!',
            },
          ],
          metrics: [
            { label: { vi: 'Khả năng tái diễn', en: 'Recurrence' }, value: '0% (Đã khóa CI) ✓', level: 'good' },
          ],
          scene: {
            nodes: [
              { id: 'p1', kind: 'db', label: '1. Index + Timeout', sublabel: 'tầng Kỹ thuật', gx: -2.2, gy: 0.6, state: 'ok' },
              { id: 'p2', kind: 'worker', label: '2. CI EXPLAIN Gate', sublabel: 'tầng Quy trình', gx: 0, gy: 0.6, state: 'ok' },
              { id: 'p3', kind: 'cluster', label: '3. Canary 5%', sublabel: 'tầng Hệ thống', gx: 2.2, gy: 0.6, state: 'ok', badge: 'HARDENED' },
            ],
            edges: [
              { id: 'e1', from: 'p1', to: 'p2', tone: 'good' },
              { id: 'e2', from: 'p2', to: 'p3', tone: 'good' },
            ],
            flows: [{ edgeId: 'e2', kind: 'response', count: 2 }],
          },
        },
        {
          shortLabel: { vi: 'Mẫu STAR-RCA', en: 'STAR-RCA' },
          badge: { text: { vi: 'Kịch bản mẫu', en: 'Recap' }, tone: 'recap' },
          title: {
            vi: 'Kịch bản trả lời mẫu (STAR-RCA) cho câu "Hãy kể sự cố Production khó nhất bạn từng xử lý!"',
            en: 'Ready-to-Use STAR-RCA Script for "Tell Me About Your Hardest Production Outage!"',
          },
          codeCompare: {
            lang: 'text',
            badLabel: { vi: '✕ Kể lan man, thiếu điểm nhấn', en: '✕ Rambling Weak Story' },
            goodLabel: { vi: '✓ Mẫu STAR-RCA 2 phút ăn điểm', en: '✓ Crisp 2-Min STAR-RCA Script' },
            bad: `"Hôm đó web chậm lắm, cả team hoảng lên, em vào xem log cả tiếng mới thấy query bị chậm nên em sửa lại rồi deploy lại, sau đó hết lỗi ạ."`,
            good: `[S - Situation]: "Trước đợt Flash Sale, P99 Checkout tăng gấp 4× và lỗi 504 chạm 30%."\n[T - Task]: "Là người trực chính, mục tiêu của mình là khôi phục thanh toán trong <10 phút và chặn tái diễn."\n[A - Action (DDRP)]: "Mình check ngay lịch sử deploy thấy v2.14 vừa lên 18p trước; dùng Grafana + OTel Trace xác nhận DB Pool bị cạn do 1 query bọc hàm mất Index. Mình lập tức Rollback v2.13 để cứu khách trong 3 phút (không restart mù!), sau đó mới tạo Expression Index và thêm CI check EXPLAIN."\n[R - Result]: "MTTR chỉ 5 phút, bảo vệ 100% doanh thu Flash Sale và 6 tháng sau không còn 1 sự cố tương tự nào!"`,
          },
          paragraphs: [
            {
              vi: 'Hãy chuẩn bị sẵn **2 câu chuyện thật của chính bạn** theo đúng khung **STAR-RCA** này (1 câu về lỗi hiệu năng/DB, 1 câu về lỗi logic/concurrency/tích hợp) — bạn sẽ tự tin bước vào mọi vòng phỏng vấn Behavioral & System Troubleshooting!',
              en: 'Prepare **2 real stories from your own experience** using this **STAR-RCA** structure — it demonstrates composure, operational maturity, and systemic ownership!',
            },
          ],
          metrics: [
            { label: { vi: 'Khung nhớ nhanh', en: 'Framework' }, value: 'D · D · R · P', level: 'good' },
          ],
          scene: {
            nodes: [
              { id: 'd', kind: 'monitor', label: 'Detect + Diagnose', sublabel: 'Scope · Change · 3 Pillars', gx: -1.8, gy: 0.6, state: 'ok' },
              { id: 'r', kind: 'shield', label: 'Mitigate + Prevent', sublabel: 'Cứu trước · Khóa 3 tầng', gx: 1.6, gy: 0.6, state: 'ok', badge: 'SENIOR' },
            ],
            edges: [{ id: 'e1', from: 'd', to: 'r', tone: 'good' }],
            flows: [{ edgeId: 'e1', kind: 'response', count: 2 }],
          },
        },
      ],
    },

    // =========================================================================
    // LESSON 4: DEBUGGING UNFAMILIAR CODEBASES & HEISENBUGS
    // =========================================================================
    {
      id: 'debugging-unfamiliar-code',
      chapterId: 'problem-solving-interview',
      title: {
        vi: 'Gỡ Lỗi Codebase Lạ (50K Dòng) & Săn 4 Họ Bug Ma Ám (Heisenbugs)',
        en: 'Debugging Unfamiliar Codebases & 4 Infamous Heisenbugs',
      },
      subtitle: {
        vi: 'Vòng phỏng vấn Live Debugging 45 phút: Làm sao đọc 1 repo xa lạ nhanh gấp 10× và bắt sống các lỗi "máy em chạy bình thường" hay biến mất khi gắn breakpoint.',
        en: 'Ace 45-min Live Debugging rounds in unfamiliar repos and trap the 4 nastiest bugs: Heisenbugs, Race Conditions, State Mutation & Swallowed Errors.',
      },
      duration: '10 min',
      level: 'Intermediate',
      goals: [
        { vi: 'Chiến thuật 5 phút đọc hiểu codebase lạ: Đi từ Entry Point + Stack Trace + Failing Test thay vì đọc từ đầu', en: 'Navigate unfamiliar codebases via Entry Points, Stack Traces & Failing Tests' },
        { vi: 'Nhận diện & bẫy 4 họ bug khó chịu nhất: Heisenbug, Race Condition, Hidden Mutation, Swallowed Error', en: 'Trap the 4 nastiest bug classes: Heisenbugs, Races, Mutations & Swallowed Errors' },
        { vi: 'Không bao giờ "vá triệu chứng" — luôn chứng minh nguyên nhân gốc trước khi sửa', en: 'Prove root cause with a failing test before touching production code' },
      ],
      steps: [
        {
          shortLabel: { vi: 'Choáng Repo Lạ', en: 'Repo Shock' },
          badge: { text: { vi: 'Tình huống', en: 'Problem' }, tone: 'problem' },
          title: {
            vi: 'Vòng Live Debugging: Bị thả vào repo 50,000 dòng lạ hoắc với đúng 45 phút tìm lỗi!',
            en: 'Live Debugging Round: Dropped Into an Unfamiliar 50K-Line Repo With 45 Minutes!',
          },
          analogy: {
            vi: 'Bị mất chìa khóa trong tòa nhà 20 tầng: người hoảng loạn mở từng phòng từ tầng 1 lên tầng 20 (hết giờ!); người thông minh **xem camera hành lang (Stack Trace & Failing Test)** để đi thẳng lên đúng phòng 14B!',
            en: 'Don’t search every room on all 20 floors — check the **hallway camera (Stack Trace + Failing Test)** and walk straight to Room 14B!',
          },
          paragraphs: [
            {
              vi: 'Bí quyết đọc codebase lạ trong 5 phút đầu:\n1. **Chạy ngay bài test bị đỏ (hoặc tự viết 1 test tối giản tái hiện lỗi)** — để có vòng phản hồi 2 giây!\n2. **Đọc Stack Trace từ dòng code của APP mình** (bỏ qua 30 dòng bên trong `node_modules`).\n3. **Lần ngược từ Entry Point (Route / Handler / UI Event)** đi theo đúng 1 lát cắt dữ liệu (Vertical Slice) — **cấm đọc lan man sang file không liên quan**!',
              en: 'First 5 minutes in an unfamiliar repo: (1) Run/write a minimal failing reproduction test, (2) read the stack trace at the first app-code frame, and (3) trace one narrow vertical slice from Entry Point to Failure!',
            },
          ],
          metrics: [
            { label: { vi: 'Số file cần đọc', en: 'Files Read' }, value: '3–5 file (thay vì 200!)', level: 'good' },
            { label: { vi: 'Vòng lặp thử nghiệm', en: 'Feedback Loop' }, value: '2 giây/lần', level: 'good' },
          ],
          scene: {
            nodes: [
              { id: 't', kind: 'worker', label: '1. Failing Test', sublabel: 'Tái hiện trong 2s', gx: -2.2, gy: 0.6, state: 'active' },
              { id: 'st', kind: 'gateway', label: '2. Stack Trace', sublabel: 'Nhảy thẳng file lỗi', gx: 0, gy: 0.6, state: 'ok', badge: 'VERTICAL SLICE' },
              { id: 'fn', kind: 'app', label: '3. Đúng 3 Hàm Liên Quan', sublabel: 'Bỏ qua 98% repo!', gx: 2.2, gy: 0.6, state: 'ok' },
            ],
            edges: [
              { id: 'e1', from: 't', to: 'st', tone: 'good' },
              { id: 'e2', from: 'st', to: 'fn', tone: 'good' },
            ],
            flows: [{ edgeId: 'e2', kind: 'response', count: 2 }],
          },
        },
        {
          shortLabel: { vi: 'Họ 1: Nuốt Lỗi!', en: 'Swallowed Err' },
          badge: { text: { vi: 'Bug ma #1', en: 'Ghost #1' }, tone: 'problem' },
          title: {
            vi: 'Bug ma #1: `try { ... } catch (e) {}` — Lỗi xảy ra từ 30 phút trước nhưng bị giấu nhẹm!',
            en: 'Ghost Bug #1: Empty `catch (e) {}` — Silently Hiding the Real Failure Upstream!',
          },
          paragraphs: [
            {
              vi: 'Một trong những bug tốn thời gian nhất thực tế là **lỗi nổ ở Hàm C**, nhưng nguyên nhân thật là **Hàm A đã nuốt lỗi (`catch {}` trả về `null`/`[]`)** khiến dữ liệu hỏng trôi đi 5 tầng rồi mới nổ tung ở nơi hoàn toàn không liên quan!\n→ Khi debug: luôn kiểm tra các khối `catch` gần đường đi dữ liệu và bật **Break on Caught Exceptions** trong Debugger!',
              en: 'Empty `catch` blocks turn loud failures into silent `null` corruption that explodes 5 layers downstream! Audit every `catch` along the path and toggle **Break on Caught Exceptions**!',
            },
          ],
          codeCompare: {
            lang: 'ts',
            bad: `// ❌ Kẻ giết người thầm lặng: Nuốt sạch lỗi, trả về [] như thể không có gì!\ntry {\n  return await fetchUserPermissions(userId);\n} catch {\n  return []; // User bị khóa sạch quyền mà 0 dòng log lỗi nào!\n}`,
            good: `// ✅ Log đầy đủ context + trace_id và ném lỗi (hoặc xử lý rõ ràng theo loại lỗi)!\ntry {\n  return await fetchUserPermissions(userId);\n} catch (err) {\n  logger.error({ err, userId, traceId }, 'Failed to load permissions');\n  throw err; // Fail loud — không giấu lỗi!\n}`,
          },
          metrics: [
            { label: { vi: 'Độ khó tìm', en: 'Hunt Difficulty' }, value: 'Rất cao nếu nuốt!', level: 'bad' },
            { label: { vi: 'Nguyên tắc', en: 'Principle' }, value: 'Fail Fast & Loud ✓', level: 'good' },
          ],
          scene: {
            nodes: [
              { id: 'a', kind: 'app', label: 'Hàm A (catch {})', sublabel: 'giấu lỗi → trả []!', gx: -2.2, gy: 0.6, state: 'hot', pill: { text: 'GỐC RỄ BỊ GIẤU!', tone: 'bad' } },
              { id: 'b', kind: 'gateway', label: 'Hàm B', sublabel: 'tưởng [] hợp lệ', gx: 0, gy: 0.6, state: 'warn' },
              { id: 'c', kind: 'client', label: 'Hàm C (Nổ lỗi)', sublabel: '403 vô cớ!', gx: 2.2, gy: 0.6, state: 'hot' },
            ],
            edges: [
              { id: 'e1', from: 'a', to: 'b', tone: 'bad', label: 'trả [] im lặng' },
              { id: 'e2', from: 'b', to: 'c', tone: 'bad', label: 'nổ ở tận đây!' },
            ],
            flows: [{ edgeId: 'e1', kind: 'fail', count: 2 }],
          },
        },
        {
          shortLabel: { vi: 'Họ 2: State Biến Đổi', en: 'Hidden Mutation' },
          badge: { text: { vi: 'Bug ma #2', en: 'Ghost #2' }, tone: 'problem' },
          title: {
            vi: 'Bug ma #2: Hidden Mutation — Chia sẻ chung Object/Cache rồi 1 nơi sửa làm hỏng sạch nơi khác!',
            en: 'Ghost Bug #2: Shared Mutable State — One Helper Mutates an Object Cached Globally!',
          },
          paragraphs: [
            {
              vi: 'Ví dụ kinh điển hay ra trong phỏng vấn JS/TS/Python/Java: Hàm `getConfig()` trả về object trong biến cache toàn cục. Request 1 gọi `config.roles.push("TEMP_ADMIN")` → **vĩnh viễn sửa luôn bản gốc trong RAM**, khiến Request 2 của người dùng thường bất ngờ có quyền Admin!\n→ **Cách bắt & trị**: Dùng `Object.freeze()` / Immutable copy (`[...arr]`, `structuredClone`) và không bao giờ mutate tham số truyền vào!',
              en: 'Returning a shared cached object lets one caller’s `.push()` corrupt every subsequent request in RAM! Always return **immutable copies** or `Object.freeze()` shared state.',
            },
          ],
          codeCompare: {
            lang: 'ts',
            bad: `// ❌ Mutate trực tiếp object dùng chung -> Lây nhiễm sang mọi Request sau!\nconst DEFAULT_ITEM = { tags: ['basic'] };\nfunction createItem(extraTag: string) {\n  const item = { ...DEFAULT_ITEM }; // Shallow copy! tags vẫn chung vùng nhớ!\n  item.tags.push(extraTag);         // Phá hỏng DEFAULT_ITEM.tags!\n  return item;\n}`,
            good: `// ✅ Deep copy mảng/object con hoặc tạo mới hoàn toàn!\nfunction createItem(extraTag: string) {\n  return { tags: ['basic', extraTag] }; // Sạch 100%, không chung reference!\n}`,
          },
          metrics: [
            { label: { vi: 'Triệu chứng', en: 'Symptom' }, value: 'Lần 1 đúng, Lần 2 sai!', level: 'bad' },
            { label: { vi: 'Khắc tinh', en: 'Cure' }, value: 'Immutability ✓', level: 'good' },
          ],
          scene: {
            nodes: [
              { id: 'r1', kind: 'client', label: 'Request 1', sublabel: 'push("VIP")', gx: -2.2, gy: -0.6, state: 'warn' },
              { id: 'r2', kind: 'client', label: 'Request 2 (Khách thường)', sublabel: 'tự nhiên có "VIP"!', gx: -2.2, gy: 1.4, state: 'hot', pill: { text: 'LÂY NHIỄM STATE!', tone: 'bad' } },
              { id: 'mem', kind: 'cache', label: 'Shared Object RAM', sublabel: 'bị mutate tại chỗ!', gx: 1.5, gy: 0.4, state: 'hot' },
            ],
            edges: [
              { id: 'e1', from: 'r1', to: 'mem', tone: 'bad', label: 'mutate' },
              { id: 'e2', from: 'mem', to: 'r2', tone: 'bad', label: 'rò rỉ sang R2!' },
            ],
            flows: [{ edgeId: 'e2', kind: 'fail', count: 2 }],
          },
        },
        {
          shortLabel: { vi: 'Họ 3: Heisenbug!', en: 'Heisenbugs' },
          badge: { text: { vi: 'Bug ma #3', en: 'Ghost #3' }, tone: 'problem' },
          title: {
            vi: 'Bug ma #3: Heisenbug — "Cứ gắn `console.log` hay Breakpoint vào là lỗi TỰ BIẾN MẤT!"',
            en: 'Ghost Bug #3: Heisenbugs — "The Bug Vanishes the Moment I Add a Breakpoint!"',
          },
          analogy: {
            vi: 'Giống hiệu ứng vật lý lượng tử Heisenberg: **hành động bạn đứng quan sát làm thay đổi thời gian chạy của chính hệ thống** (thêm 2 ms delay từ `console.log` vô tình khiến luồng A xong trước luồng B)!',
            en: 'Observing the bug changes its timing: adding a 2 ms `console.log` shifts thread scheduling so Thread A finishes before Thread B — hiding the race condition!',
          },
          paragraphs: [
            {
              vi: '90% Heisenbug đến từ **Race Condition (tranh chấp thứ tự thời gian)**, **Memory/Cache chưa khởi tạo xong**, hoặc **Môi trường lệch nhau** (Timezone, OS file case-sensitivity `User.ts` vs `user.ts` trên Linux vs Windows!).\n\n**Cách bắt sống Heisenbug**:\n1. Không đặt breakpoint làm chậm 1 luồng — hãy dùng **Stress Test lặp 1,000 lần song song** (`Promise.all`) hoặc cố tình chèn `await delay(random())` để **khuếch đại lỗi hiện ra 100%**!\n2. Ghi log dạng nhẹ bất đồng bộ kèm `timestamp` nano-giây + `request_id`.',
              en: 'Most Heisenbugs are timing races or env mismatches (Linux case-sensitive paths, timezones). Trap them by **amplifying the race**: run 1,000 parallel iterations with randomized micro-delays until the bug reproduces on demand!',
            },
          ],
          metrics: [
            { label: { vi: 'Cách tái hiện', en: 'Repro Trick' }, value: 'Stress 1000× + Jitter', level: 'good' },
          ],
          scene: {
            nodes: [
              { id: 's', kind: 'worker', label: 'Stress Harness', sublabel: '1000× song song + jitter', gx: -2, gy: 0.6, state: 'active', badge: 'AMPLIFY RACE' },
              { id: 'b', kind: 'app', label: 'Heisenbug Lộ Mặt!', sublabel: 'tái hiện 100% ở local ✓', gx: 1.6, gy: 0.6, state: 'ok' },
            ],
            edges: [{ id: 'e1', from: 's', to: 'b', tone: 'good', label: 'ép hiện nguyên hình' }],
            flows: [{ edgeId: 'e1', kind: 'request', count: 3 }],
          },
        },
        {
          shortLabel: { vi: 'Bẫy Vá Triệu Chứng', en: 'Symptom Fix' },
          badge: { text: { vi: 'Cảnh báo', en: 'Fix' }, tone: 'fix' },
          title: {
            vi: 'Đừng "Vá Triệu Chứng" (Band-Aid Fix): `if (user == null) return;` không phải sửa bug!',
            en: 'Never Band-Aid the Symptom: Adding `if (!user) return;` Is NOT a Real Fix!',
          },
          paragraphs: [
            {
              vi: 'Thấy lỗi `Cannot read properties of null (reading "email")`, nhiều người tiện tay thêm dấu `user?.email` cho hết đỏ! Kết quả: màn hình hết crash, nhưng **tài khoản khách bị gửi hóa đơn tới `undefined` không ai hay biết**!\n\nTrước khi sửa, luôn hỏi: **"Tại sao `user` lại có thể `null` ở đây khi đáng lẽ nó không được phép?"** — tìm đúng chỗ sinh ra `null` và chặn từ gốc!',
              en: 'Slapping `user?.email` silences the crash while silently dropping invoices! Always ask **"Why was `user` null here in the first place?"** and fix the upstream invariant violation!',
            },
          ],
          metrics: [
            { label: { vi: 'Vá triệu chứng', en: 'Band-Aid Fix' }, value: 'Biến Crash → Silent Bug!', level: 'bad' },
            { label: { vi: 'Vá tận gốc', en: 'Root Cause Fix' }, value: 'Khóa bất biến + Test ✓', level: 'good' },
          ],
          scene: {
            nodes: [
              { id: 'r', kind: 'db', label: 'Gốc Rễ (User null)', sublabel: 'Sửa tại ĐÂY ✓', gx: -2, gy: 0.6, state: 'ok', badge: 'ROOT CAUSE' },
              { id: 's', kind: 'app', label: 'Triệu Chứng (Crash)', sublabel: 'Đừng chỉ bọc ?.', gx: 1.6, gy: 0.6, state: 'dim' },
            ],
            edges: [{ id: 'e1', from: 'r', to: 's', tone: 'good', label: 'diệt tận gốc' }],
            flows: [{ edgeId: 'e1', kind: 'response', count: 1 }],
          },
        },
        {
          shortLabel: { vi: 'Tổng Kết', en: 'Recap' },
          badge: { text: { vi: 'Tư duy cốt lõi', en: 'Recap' }, tone: 'recap' },
          title: {
            vi: '4 bước tỏa sáng trong mọi vòng phỏng vấn Live Debugging',
            en: '4 Steps to Shine in Any Live Debugging Interview',
          },
          paragraphs: [
            {
              vi: '1. **Tái hiện tự động trước** (viết 1 test đỏ nhỏ nhất — chứng minh mình đã tóm được bug).\n2. **Nói ra giả thuyết trước khi chạy lệnh** (*"Mình nghi ngờ biến X bị mutate ở hàm B, để mình in ra giá trị trước và sau dòng 42 để kiểm chứng"*).\n3. **Chữa gốc rễ**, không dùng Band-Aid `?.` hay `setTimeout`.\n4. **Kiểm tra tác dụng phụ (Regression)**: Chạy lại toàn bộ test suite & rà xem lỗi tương tự có tồn tại ở chỗ khác trong repo không!',
              en: '1. Reproduce with a minimal failing test first.\n2. State your hypothesis out loud before every check.\n3. Fix the root invariant, not the symptom.\n4. Run the full suite & scan for sibling instances of the same bug.',
            },
          ],
          metrics: [
            { label: { vi: 'Điểm Live Debug', en: 'Debug Signal' }, value: 'Strong Hire ✓', level: 'good' },
          ],
          scene: {
            nodes: [
              { id: 'a', kind: 'worker', label: 'Failing Test', gx: -2.2, gy: 0.6, state: 'ok' },
              { id: 'b', kind: 'gateway', label: 'Hypothesize & Isolate', gx: 0, gy: 0.6, state: 'ok' },
              { id: 'c', kind: 'shield', label: 'Root Fix + Regression', gx: 2.2, gy: 0.6, state: 'ok', badge: 'VERIFIED' },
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

    // =========================================================================
    // LESSON 5: ARCHITECTURAL TRADE-OFFS & DEFENDING DECISIONS
    // =========================================================================
    {
      id: 'interview-tradeoffs-defense',
      chapterId: 'problem-solving-interview',
      title: {
        vi: 'Phản Biện Kiến Trúc & Đối Đáp Câu Hỏi Gài Bẫy ("Tại Sao Không Dùng X?")',
        en: 'Defending Architecture Decisions & Answering "Why Not X?" Follow-Ups',
      },
      subtitle: {
        vi: 'Cách vượt qua phần hỏi xoáy sâu nhất của Senior/Staff Interview: Đánh đổi CAP/Latency/Cost, phân tích Failure Mode và câu trả lời cho 5 câu hỏi bẫy kinh điển.',
        en: 'Master the toughest Senior/Staff follow-ups: Latency vs Consistency vs Cost trade-offs, Failure Mode drills, and 5 classic trap questions.',
      },
      duration: '10 min',
      level: 'Senior',
      goals: [
        { vi: 'Biết cách xây Bảng Đánh Đổi (Trade-off Matrix) cho mọi quyết định kiến trúc lớn', en: 'Articulate a clear Trade-off Matrix for every architectural choice' },
        { vi: 'Chủ động diễn tập Failure Mode ("Nếu Redis/DB/Queue chết ngay lúc này thì sao?")', en: 'Proactively walk through Failure Modes before the interviewer asks' },
        { vi: 'Nắm trọn cách đối đáp 5 câu hỏi xoáy kinh điển: SQL vs NoSQL, Sync vs Async, Cache vs DB, Monolith vs Micro, AI vs Rule', en: 'Answer the 5 classic "Why not X?" architectural follow-ups cleanly' },
      ],
      steps: [
        {
          shortLabel: { vi: 'Câu Hỏi Xoáy', en: 'Why Not X?' },
          badge: { text: { vi: 'Thực tế phỏng vấn', en: 'Idea' }, tone: 'idea' },
          title: {
            vi: 'Bí mật vòng System Design thời AI: Interviewer KHÔNG chấm sơ đồ đẹp — họ chấm các câu hỏi xoáy "Tại sao không dùng X?"!',
            en: 'AI-Era System Design Secret: Interviewers Grade Your "Why Not X?" Follow-Ups, Not Your Diagram!',
          },
          analogy: {
            vi: 'Ai cũng có thể nhờ AI vẽ 1 sơ đồ đầy đủ Kafka, Redis, Sharding trong 10 giây. Interviewer sẽ bấm tay vào 1 hộp bất kỳ và hỏi: **"Bỏ Kafka đi được không? Nếu Redis sập lúc 12h trưa thì tiền của khách đi đâu?"** — lúc đó chỉ tư duy thật mới trả lời được!',
            en: 'Anyone can memorize or prompt a flashy diagram with Kafka + Redis. The interviewer taps one box and asks: **"What breaks if we delete Kafka? What happens to user money if Redis dies?"**',
          },
          paragraphs: [
            {
              vi: 'Mọi câu trả lời kiểu *"Vì nó phổ biến / Vì AI khuyên thế / Vì công ty cũ em dùng"* đều là **điểm trừ nặng**. Một kỹ sư giỏi luôn bảo vệ lựa chọn của mình bằng **3 trục đo được: Độ đúng đắn (Consistency) · Độ trễ (Latency) · Chi phí vận hành (Ops/Cost)**!',
              en: 'Never answer *"Because it’s popular."* Anchor every defense on **3 measurable axes: Correctness/Consistency, Latency/Throughput, and Operational Cost/Complexity**!',
            },
          ],
          metrics: [
            { label: { vi: 'Câu trả lời tệ', en: 'Red Flag' }, value: '"Vì nó tốt / phổ biến"', level: 'bad' },
            { label: { vi: 'Câu trả lời Senior', en: 'Senior Signal' }, value: 'Gắn đúng ràng buộc!', level: 'good' },
          ],
          scene: {
            nodes: [
              { id: 'q', kind: 'client', label: 'Interviewer', sublabel: '"Tại sao không dùng X?"', gx: -2.2, gy: 0.6, state: 'active' },
              { id: 't', kind: 'gateway', label: '3 Trục Đánh Đổi', sublabel: 'Đúng · Nhanh · Rẻ', gx: 0.1, gy: 0.6, state: 'ok', badge: 'TRADE-OFFS' },
              { id: 'a', kind: 'shield', label: 'Quyết Định Vững', sublabel: 'Khó bị bắt bẻ!', gx: 2.3, gy: 0.6, state: 'ok' },
            ],
            edges: [
              { id: 'e1', from: 'q', to: 't', tone: 'good' },
              { id: 'e2', from: 't', to: 'a', tone: 'good' },
            ],
            flows: [{ edgeId: 'e2', kind: 'response', count: 2 }],
          },
        },
        {
          shortLabel: { vi: 'SQL vs NoSQL', en: 'SQL vs NoSQL' },
          badge: { text: { vi: 'Bẫy 1', en: 'Drill 1' }, tone: 'technique' },
          title: {
            vi: 'Câu hỏi xoáy #1: "Tại sao bạn chọn Postgres (SQL) thay vì MongoDB / DynamoDB (NoSQL)?"',
            en: 'Trap #1: "Why Postgres (SQL) instead of MongoDB or DynamoDB (NoSQL)?"',
          },
          paragraphs: [
            {
              vi: '• **Chọn Postgres (SQL) làm mặc định cho 90% hệ thống** khi cần: **ACID Transaction chặt** (Tiền, Tồn kho, Đơn hàng), **quan hệ giữa nhiều thực thể** (`JOIN`, Foreign Key), và truy vấn linh hoạt sau này (với `JSONB` còn lưu được cả dữ liệu bán cấu trúc!).\n• **Chỉ chọn NoSQL (DynamoDB / Cassandra)** khi: Mẫu truy cập **đã cố định tuyệt đối theo 1 Key** (`key-value` / `time-series`), cần **ghi cực lớn hàng trăm nghìn Write/s** vượt 1 máy Primary, và chấp nhận từ bỏ JOIN + Transaction đa bảng!',
              en: 'Default to **Postgres (SQL)** for ACID transactions, relational integrity, and flexible queries (`JSONB` covers semi-structured fields). Choose **NoSQL (DynamoDB/Cassandra)** only when access patterns are fixed by key and write scale/multi-region availability outweigh JOINs & multi-row ACID!',
            },
          ],
          metrics: [
            { label: { vi: 'Tiền / Kho / SaaS', en: 'Money / SaaS' }, value: 'Postgres ACID ✓', level: 'good' },
            { label: { vi: 'IoT / Chat Log / 500kW', en: 'Massive Fixed-Key' }, value: 'Dynamo / Cassandra', level: 'good' },
          ],
          scene: {
            nodes: [
              { id: 'sql', kind: 'db', label: 'Postgres (SQL)', sublabel: 'ACID · JOIN · JSONB', gx: -1.8, gy: 0.6, state: 'ok', badge: '90% DEFAULT' },
              { id: 'no', kind: 'cache', label: 'Dynamo / NoSQL', sublabel: 'Fixed Key · 500k W/s', gx: 1.8, gy: 0.6, state: 'active' },
            ],
            edges: [{ id: 'e1', from: 'sql', to: 'no', tone: 'good', bidirectional: true, label: 'đúng bài toán' }],
            flows: [{ edgeId: 'e1', kind: 'request', count: 1 }],
          },
        },
        {
          shortLabel: { vi: 'Sync vs Async', en: 'Sync vs Async' },
          badge: { text: { vi: 'Bẫy 2', en: 'Drill 2' }, tone: 'technique' },
          title: {
            vi: 'Câu hỏi xoáy #2: "Khi nào gọi HTTP Đồng Bộ, khi nào đẩy qua Message Queue Bất Đồng Bộ?"',
            en: 'Trap #2: "When Should Services Talk Synchronously (HTTP/gRPC) vs Async (Queue)?"',
          },
          paragraphs: [
            {
              vi: '• **Gọi Đồng Bộ (Sync)** khi người dùng **cần kết quả ngay trên màn hình mới đi tiếp được** (Đăng nhập, Kiểm tra đủ tiền trừ ví, Tìm kiếm).\n• **Đẩy Queue Bất Đồng Bộ (Async)** khi: (1) Tác vụ chậm (> 500 ms) nhưng user không cần đợi ngay (Gửi Email, tạo PDF, đồng bộ CRM), (2) Cần làm phẳng đỉnh Flash Sale, hoặc (3) Cho phép chịu lỗi tạm thời (Outbox + Retry + DLQ).\n• **Nêu luôn cái giá phải trả của Async**: Hệ thống chuyển sang **Eventual Consistency** (khách chưa thấy kết quả ngay), phải thiết kế UI trạng thái *"Đang xử lý..."* và bắt buộc Consumer phải **Idempotent**!',
              en: 'Use **Sync** when the user blocks on the immediate answer (Auth, Balance Check). Use **Async Queues** for slow side-effects, spike buffering, and decoupling — while explicitly naming its cost: **Eventual Consistency**, UI pending states, and **Idempotent Consumers**!',
            },
          ],
          metrics: [
            { label: { vi: 'User cần ngay', en: 'Blocking UX' }, value: 'Sync HTTP / gRPC', level: 'good' },
            { label: { vi: 'Việc phụ / Chịu sốc', en: 'Side-Effects' }, value: 'Async Queue + Outbox', level: 'good' },
          ],
          scene: {
            nodes: [
              { id: 's', kind: 'app', label: 'Sync Path (<100ms)', sublabel: 'Auth · Trừ Tiền', gx: -2, gy: -0.6, state: 'ok' },
              { id: 'a', kind: 'queue', label: 'Async Queue', sublabel: 'Email · PDF · Webhook', gx: -2, gy: 1.4, state: 'active' },
              { id: 'u', kind: 'users', label: 'UX Nhanh + Bền', sublabel: 'Đúng chỗ, đúng lúc', gx: 1.6, gy: 0.4, state: 'ok' },
            ],
            edges: [
              { id: 'e1', from: 's', to: 'u', tone: 'good' },
              { id: 'e2', from: 'a', to: 'u', tone: 'good', dashed: true, label: 'Eventual' },
            ],
            flows: [{ edgeId: 'e1', kind: 'response', count: 2 }],
          },
        },
        {
          shortLabel: { vi: 'AI vs Rule Cứng', en: 'AI vs Rules' },
          badge: { text: { vi: 'Bẫy 3 (Thời AI!)', en: 'AI Trap' }, tone: 'problem' },
          title: {
            vi: 'Câu hỏi xoáy #3 (Rất hay hỏi năm 2026!): "Tính năng này có nên dùng LLM hay viết code thuật toán thường?"',
            en: 'Trap #3 (2026 Favorite!): "Should We Solve This With an LLM or Deterministic Code?"',
          },
          paragraphs: [
            {
              vi: 'Đây là câu hỏi kiểm tra **độ tỉnh táo** trong cơn sốt AI!\n• **Dùng Code Tất Định (Deterministic Rules/SQL)** khi: Bài toán đòi **chính xác 100.00%** (tính thuế, cộng trừ tiền, phân quyền, kiểm tra định dạng), cần **độ trễ < 20 ms**, và chi phí siêu rẻ.\n• **Dùng LLM (Xác suất)** khi: Đầu vào là **ngôn ngữ tự nhiên / tài liệu phi cấu trúc** (tóm tắt ticket, phân loại ý định, tìm kiếm ngữ nghĩa RAG), chấp nhận độ trễ 0.5–3s, và **bọc chặt bằng JSON Schema + Evals + Fallback**!',
              en: 'Show disciplined engineering judgment: use **Deterministic Code** for 100% precision, <20 ms latency, and money/auth rules; use **LLMs** only for unstructured language/reasoning tasks — wrapped in **JSON Schemas, Guardrails, and Evals**!',
            },
          ],
          metrics: [
            { label: { vi: 'Tiền / Quyền / Luật cứng', en: 'Money / Auth / Rules' }, value: '100% Code thường ✓', level: 'good' },
            { label: { vi: 'Ngôn ngữ / Tài liệu', en: 'Unstructured Text' }, value: 'LLM + Guardrails ✓', level: 'good' },
          ],
          scene: {
            nodes: [
              { id: 'r', kind: 'gateway', label: 'Deterministic Code', sublabel: '1ms · \$0 · 100% đúng', gx: -2, gy: -0.6, state: 'ok', badge: 'ƯU TIÊN' },
              { id: 'l', kind: 'cloud', label: 'LLM + Evals', sublabel: 'Chỉ cho văn bản tự do', gx: -2, gy: 1.4, state: 'active' },
              { id: 'p', kind: 'shield', label: 'Hệ Thống Tỉnh Táo', sublabel: 'Đúng công cụ, không FOMO', gx: 1.6, gy: 0.4, state: 'ok' },
            ],
            edges: [
              { id: 'e1', from: 'r', to: 'p', tone: 'good' },
              { id: 'e2', from: 'l', to: 'p', tone: 'good' },
            ],
            flows: [{ edgeId: 'e1', kind: 'response', count: 2 }],
          },
        },
        {
          shortLabel: { vi: 'Diễn Tập Sập', en: 'Failure Drill' },
          badge: { text: { vi: 'Kỹ năng Staff', en: 'Fix' }, tone: 'fix' },
          title: {
            vi: 'Đòn ghi điểm Staff Engineer: Tự "Chọc Sập" Từng Hộp Trên Sơ Đồ Của Chính Mình!',
            en: 'The Staff-Level Power Move: Proactively Break Every Box in Your Own Design!',
          },
          paragraphs: [
            {
              vi: 'Trước khi Interviewer kịp bắt bẻ, hãy tự chỉ tay vào từng thành phần trên bảng trắng và nói to:\n• *"Nếu **Redis chết** → Rate Limiter chuyển Fail-Open, Cache rơi về Singleflight + DB (tải DB tăng nhưng không sập)."*\n• *"Nếu **Primary DB chết** → RDS Multi-AZ tự chuyển sang Standby trong ~30s, Write trả 503 Retry-After trong 30s đó, Read vẫn chạy từ Replica."*\n• *"Nếu **Stripe / LLM Provider sập** → Circuit Breaker mở `OPEN`, trả Fallback hoặc xếp hàng vào Queue chờ sống lại!"*',
              en: 'Don’t wait to be attacked — walk your own diagram box by box: *"If Redis dies → Fail-Open + Singleflight; if Primary DB dies → Multi-AZ failover in 30s; if external API dies → Circuit Breaker OPEN + Queue!"*',
            },
          ],
          metrics: [
            { label: { vi: 'Single Point of Failure', en: 'Hidden SPOFs' }, value: 'Đã xử lý sạch ✓', level: 'good' },
          ],
          scene: {
            nodes: [
              { id: 'f1', kind: 'cache', label: 'Redis chết?', sublabel: '→ Fail-Open + Singleflight', gx: -2.2, gy: 0.6, state: 'warn' },
              { id: 'f2', kind: 'db', label: 'Primary DB chết?', sublabel: '→ Multi-AZ Failover 30s', gx: 0, gy: 0.6, state: 'warn' },
              { id: 'f3', kind: 'cloud', label: '3rd-Party chết?', sublabel: '→ Breaker OPEN + Queue', gx: 2.2, gy: 0.6, state: 'ok', badge: 'NO SPOF ✓' },
            ],
            edges: [
              { id: 'e1', from: 'f1', to: 'f2', tone: 'good' },
              { id: 'e2', from: 'f2', to: 'f3', tone: 'good' },
            ],
            flows: [{ edgeId: 'e2', kind: 'response', count: 2 }],
          },
        },
        {
          shortLabel: { vi: 'Tổng Kết', en: 'Recap' },
          badge: { text: { vi: 'Tư duy cốt lõi', en: 'Recap' }, tone: 'recap' },
          title: {
            vi: 'Bản lĩnh kỹ sư thời AI: AI viết code, BẠN làm chủ Bài toán, Đánh đổi & Sự cố!',
            en: 'The AI-Era Engineer’s Edge: AI Types Code; YOU Own Framing, Trade-offs & Resilience!',
          },
          paragraphs: [
            {
              vi: 'Tóm gọn toàn bộ Chương 10 thành 4 khẩu quyết mang vào mọi buổi phỏng vấn:\n1. **Clarify 4C trước khi làm** (không đoán đề mơ hồ).\n2. **Soi code AI bằng lăng kính S-C-P-E-A** (không tin code đẹp hay unit test tự sinh).\n3. **Gặp sự cố dùng DDRP** (Cầm máu Rollback/Flag TRƯỚC, tìm gốc rễ & khóa 3 tầng SAU).\n4. **Mọi quyết định đều có Trade-off & Failure Mode** (không học vẹt công nghệ)!',
              en: 'Take 4 principles into every interview: **(1) Clarify 4C first, (2) Audit AI code via S-C-P-E-A, (3) Triage outages via DDRP (Mitigate first!), and (4) Defend every choice with Trade-offs & Failure Modes!**',
            },
          ],
          metrics: [
            { label: { vi: 'Sẵn sàng phỏng vấn', en: 'Interview Ready' }, value: '100% Tự tin ✓', level: 'good' },
          ],
          scene: {
            nodes: [
              { id: 'a', kind: 'gateway', label: '4C + First Principles', gx: -2.2, gy: 0.6, state: 'ok' },
              { id: 'b', kind: 'shield', label: 'S-C-P-E-A + DDRP', gx: 0, gy: 0.6, state: 'ok' },
              { id: 'c', kind: 'cluster', label: 'Trade-offs + Resilience', gx: 2.2, gy: 0.6, state: 'ok', badge: 'STRONG HIRE' },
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
