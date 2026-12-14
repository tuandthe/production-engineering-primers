export function renderPrimerThumbnail(id: string): string {
  switch (id) {
    case 'war-rooms':
      return `
      <svg viewBox="0 0 600 315" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Production War Rooms">
        <defs>
          <linearGradient id="wr-bg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#f9f2e8"/>
            <stop offset="100%" stop-color="#f1e4d3"/>
          </linearGradient>
          <pattern id="wr-grid" width="24" height="14" patternUnits="userSpaceOnUse">
            <path d="M12 0 L24 7 L12 14 L0 7 Z" fill="none" stroke="#d8ccb9" stroke-width="0.7"/>
          </pattern>
        </defs>
        <rect width="600" height="315" fill="url(#wr-bg)"/>
        <rect x="260" y="0" width="340" height="315" fill="url(#wr-grid)" opacity="0.8"/>
        <!-- Left typography matching System Design card -->
        <g transform="translate(30, 52)">
          <rect x="0" y="0" width="22" height="22" rx="5" fill="#1d1b18"/>
          <rect x="5" y="5" width="5" height="5" rx="1" fill="#cfe3b2"/>
          <rect x="12" y="5" width="5" height="5" rx="1" fill="#fcdcbd"/>
          <rect x="8.5" y="12" width="5" height="5" rx="1" fill="#e7ddf5"/>
          <text x="30" y="17" font-family="JetBrains Mono Variable, monospace" font-weight="800" font-size="20" fill="#1d1b18">Production</text>
          <rect x="156" y="1" width="96" height="22" rx="4" fill="#cfe3b2" stroke="#1d1b18" stroke-width="1.3"/>
          <text x="163" y="16.5" font-family="JetBrains Mono Variable, monospace" font-weight="800" font-size="14" fill="#1d1b18">War Rooms</text>
          <text x="0" y="52" font-family="JetBrains Mono Variable, monospace" font-size="11.5" fill="#4b453e">Nỗi đau thực chiến khi đi làm —</text>
          <text x="0" y="70" font-family="JetBrains Mono Variable, monospace" font-size="11.5" fill="#4b453e">một sơ đồ động mỗi lần học.</text>
          <!-- Pills -->
          <g transform="translate(0, 96)">
            <rect x="0" y="0" width="76" height="22" rx="11" fill="#fcdcbd" stroke="#1d1b18" stroke-width="1.3"/>
            <text x="38" y="14.5" text-anchor="middle" font-family="JetBrains Mono Variable, monospace" font-size="9.5" font-weight="700" fill="#1d1b18">19 bài học</text>
            <rect x="82" y="0" width="76" height="22" rx="11" fill="#cfe3b2" stroke="#1d1b18" stroke-width="1.3"/>
            <text x="120" y="14.5" text-anchor="middle" font-family="JetBrains Mono Variable, monospace" font-size="9.5" font-weight="700" fill="#1d1b18">20 sự cố</text>
            <rect x="164" y="0" width="78" height="22" rx="11" fill="#e7ddf5" stroke="#1d1b18" stroke-width="1.3"/>
            <text x="203" y="14.5" text-anchor="middle" font-family="JetBrains Mono Variable, monospace" font-size="9.5" font-weight="700" fill="#1d1b18">Tương tác</text>
          </g>
          <!-- Metric mini chips -->
          <g transform="translate(0, 146)">
            <rect x="0" y="0" width="106" height="44" rx="7" fill="#faf5ec" stroke="#1d1b18" stroke-width="1.2"/>
            <rect x="1" y="1" width="4" height="42" rx="2" fill="#e5534b"/>
            <text x="12" y="15" font-family="JetBrains Mono Variable, monospace" font-size="8" font-weight="700" fill="#6f6961">DB POOL</text>
            <text x="12" y="34" font-family="JetBrains Mono Variable, monospace" font-size="14" font-weight="800" fill="#c0392b">100 / 100</text>
            <rect x="114" y="0" width="106" height="44" rx="7" fill="#faf5ec" stroke="#1d1b18" stroke-width="1.2"/>
            <rect x="115" y="1" width="4" height="42" rx="2" fill="#4caf50"/>
            <text x="126" y="15" font-family="JetBrains Mono Variable, monospace" font-size="8" font-weight="700" fill="#6f6961">P99 LATENCY</text>
            <text x="126" y="34" font-family="JetBrains Mono Variable, monospace" font-size="14" font-weight="800" fill="#2c7a38">38 ms</text>
          </g>
        </g>
        <!-- Right Isometric System Diagram -->
        <g transform="translate(300, 32)">
          <!-- Links -->
          <path d="M90 198 L155 162 M155 162 L215 128 M155 162 L95 112" stroke="#1d1b18" stroke-width="1.6" stroke-dasharray="4 3" fill="none"/>
          <!-- Gateway Orange Hex -->
          <g transform="translate(116, 134)">
            <polygon points="38,0 76,20 76,46 38,66 0,46 0,20" fill="#f3b47f" stroke="#1d1b18" stroke-width="1.7"/>
            <polygon points="38,0 76,20 38,40 0,20" fill="#fcdcbd" stroke="#1d1b18" stroke-width="1.4"/>
            <text x="38" y="24" text-anchor="middle" font-family="JetBrains Mono Variable, monospace" font-size="9" font-weight="800" fill="#1d1b18">PgBouncer</text>
          </g>
          <!-- Cache Green Hex -->
          <g transform="translate(56, 70)">
            <polygon points="38,0 76,20 76,46 38,66 0,46 0,20" fill="#9fd28f" stroke="#1d1b18" stroke-width="1.7"/>
            <polygon points="38,0 76,20 38,40 0,20" fill="#cfe3b2" stroke="#1d1b18" stroke-width="1.4"/>
            <text x="38" y="24" text-anchor="middle" font-family="JetBrains Mono Variable, monospace" font-size="9" font-weight="800" fill="#1d1b18">Redis</text>
          </g>
          <!-- Primary DB Violet Cylinder -->
          <g transform="translate(182, 82)">
            <path d="M0,18 L0,52 A38,16 0 0,0 76,52 L76,18 Z" fill="#c7b5ea" stroke="#1d1b18" stroke-width="1.7"/>
            <ellipse cx="38" cy="18" rx="38" ry="16" fill="#e7ddf5" stroke="#1d1b18" stroke-width="1.7"/>
            <text x="38" y="21" text-anchor="middle" font-family="JetBrains Mono Variable, monospace" font-size="9" font-weight="800" fill="#1d1b18">Postgres</text>
            <!-- Alert pill -->
            <rect x="6" y="-22" width="64" height="18" rx="9" fill="#fde3df" stroke="#c0392b" stroke-width="1.3"/>
            <text x="38" y="-10" text-anchor="middle" font-family="JetBrains Mono Variable, monospace" font-size="8.5" font-weight="800" fill="#c0392b">LOCK 94%</text>
          </g>
          <!-- App Pods Blue -->
          <g transform="translate(26, 178)">
            <polygon points="38,0 76,20 76,44 38,64 0,44 0,20" fill="#9bc3eb" stroke="#1d1b18" stroke-width="1.7"/>
            <polygon points="38,0 76,20 38,40 0,20" fill="#cde1f7" stroke="#1d1b18" stroke-width="1.4"/>
            <text x="38" y="24" text-anchor="middle" font-family="JetBrains Mono Variable, monospace" font-size="9" font-weight="800" fill="#1d1b18">API Pods</text>
          </g>
          <!-- Packets -->
          <circle cx="122" cy="179" r="5" fill="#e8834d" stroke="#1d1b18" stroke-width="1.3"/>
          <circle cx="186" cy="144" r="5" fill="#e5534b" stroke="#1d1b18" stroke-width="1.3"/>
          <circle cx="122" cy="134" r="5" fill="#4caf50" stroke="#1d1b18" stroke-width="1.3"/>
        </g>
      </svg>`;

    case 'trace-explorer':
      return `
      <svg viewBox="0 0 600 315" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Internals and Trace Explorer">
        <defs>
          <pattern id="te-grid" width="28" height="16" patternUnits="userSpaceOnUse">
            <path d="M14 0 L28 8 L14 16 L0 8 Z" fill="none" stroke="#1d304e" stroke-width="0.8"/>
          </pattern>
        </defs>
        <rect width="600" height="315" fill="#0b1020"/>
        <rect width="600" height="315" fill="url(#te-grid)"/>
        <!-- Corner CAD brackets -->
        <path d="M18 30 V18 H30 M570 18 H582 V30 M18 285 V297 H30 M570 297 H582 V285" fill="none" stroke="#3c649f" stroke-width="1.8"/>
        <!-- Left label -->
        <g transform="translate(36, 46)">
          <rect x="0" y="0" width="96" height="22" rx="2" fill="#0041b7"/>
          <text x="48" y="15" text-anchor="middle" font-family="Noto Sans Mono Variable, monospace" font-size="10" font-weight="800" fill="#ffffff" letter-spacing="0.08em">TRACE CAD</text>
          <text x="0" y="54" font-family="Noto Sans Mono Variable, monospace" font-size="22" font-weight="800" fill="#b7c6f3" letter-spacing="0.05em">INTERNALS</text>
          <text x="0" y="80" font-family="Noto Sans Mono Variable, monospace" font-size="22" font-weight="800" fill="#00ef98" letter-spacing="0.05em">EXPLORER</text>
          <text x="0" y="108" font-family="Noto Sans Mono Variable, monospace" font-size="11" fill="#859cc9">Soi từng frame SQL, Lock,</text>
          <text x="0" y="125" font-family="Noto Sans Mono Variable, monospace" font-size="11" fill="#859cc9">SIGTERM &amp; Payload theo byte.</text>
          <!-- Mini Hex box -->
          <g transform="translate(0, 152)">
            <rect x="0" y="0" width="222" height="72" rx="2" fill="#0f1628" stroke="#3c649f" stroke-width="1"/>
            <text x="10" y="18" font-family="Noto Sans Mono Variable, monospace" font-size="9.5" font-weight="700" fill="#00ef98">FRAME 04 · LOCK_WAIT · 84 B</text>
            <text x="10" y="38" font-family="Noto Sans Mono Variable, monospace" font-size="9" fill="#afc4f2">0000  53 45 4c 45 43 54 20 46  SELECT F</text>
            <text x="10" y="54" font-family="Noto Sans Mono Variable, monospace" font-size="9" fill="#f8b900">0010  4f 52 20 55 50 44 41 54  OR UPDAT</text>
          </g>
        </g>
        <!-- Right Blueprint Isometric Topology -->
        <g transform="translate(292, 42)">
          <!-- Dashed lanes -->
          <path d="M56 178 L142 128 L230 82" stroke="#00ef98" stroke-width="1.8" stroke-dasharray="5 4" fill="none"/>
          <path d="M142 128 L224 186" stroke="#1f6fe8" stroke-width="1.6" stroke-dasharray="5 4" fill="none"/>
          <!-- Isometric Wireframe Client -->
          <g transform="translate(22, 154)">
            <polygon points="34,0 68,18 34,36 0,18" fill="#13203d" stroke="#76a3f0" stroke-width="1.5"/>
            <polygon points="0,18 34,36 34,54 0,36" fill="#0e1830" stroke="#76a3f0" stroke-width="1.5"/>
            <polygon points="68,18 34,36 34,54 68,36" fill="#17274a" stroke="#76a3f0" stroke-width="1.5"/>
            <text x="34" y="70" text-anchor="middle" font-family="Noto Sans Mono Variable, monospace" font-size="9.5" font-weight="700" fill="#afc4f2">TX_A :5432</text>
          </g>
          <!-- Center Router/Proxy -->
          <g transform="translate(108, 96)">
            <polygon points="34,0 68,18 34,36 0,18" fill="#16284d" stroke="#00ef98" stroke-width="1.6"/>
            <polygon points="0,18 34,36 34,56 0,38" fill="#0f1d38" stroke="#00ef98" stroke-width="1.6"/>
            <polygon points="68,18 34,36 34,56 68,38" fill="#1a315e" stroke="#00ef98" stroke-width="1.6"/>
            <text x="34" y="72" text-anchor="middle" font-family="Noto Sans Mono Variable, monospace" font-size="9.5" font-weight="700" fill="#00ef98">LOCK MGR</text>
          </g>
          <!-- Right DB Node -->
          <g transform="translate(194, 42)">
            <polygon points="34,0 68,18 34,36 0,18" fill="#251620" stroke="#e2626b" stroke-width="1.6"/>
            <polygon points="0,18 34,36 34,62 0,44" fill="#1a111a" stroke="#e2626b" stroke-width="1.6"/>
            <polygon points="68,18 34,36 34,62 68,44" fill="#2f1926" stroke="#e2626b" stroke-width="1.6"/>
            <text x="34" y="78" text-anchor="middle" font-family="Noto Sans Mono Variable, monospace" font-size="9.5" font-weight="700" fill="#e2626b">DEADLOCK!</text>
          </g>
          <!-- Floating Packet Card -->
          <g transform="translate(166, 178)">
            <rect x="0" y="0" width="118" height="44" rx="2" fill="#0f1628" stroke="#0e95a3" stroke-width="1.5"/>
            <rect x="0" y="0" width="118" height="16" fill="#0e95a3"/>
            <text x="8" y="11.5" font-family="Noto Sans Mono Variable, monospace" font-size="8.5" font-weight="800" fill="#0b1020">ROW_LOCK XID=402</text>
            <text x="8" y="33" font-family="Noto Sans Mono Variable, monospace" font-size="8.5" fill="#afc4f2">WAIT FOR XID=401</text>
          </g>
        </g>
      </svg>`;

    case 'db-pain':
      return `
      <svg viewBox="0 0 600 315" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Database Pain Points">
        <rect width="600" height="315" fill="#f7f4ee"/>
        <g transform="translate(32, 54)">
          <rect x="0" y="0" width="96" height="22" rx="4" fill="#e7ddf5" stroke="#1d1b18" stroke-width="1.2"/>
          <text x="48" y="14.5" text-anchor="middle" font-family="JetBrains Mono Variable, monospace" font-size="10" font-weight="800" fill="#1d1b18">DATABASE</text>
          <text x="0" y="56" font-family="Inter Variable, sans-serif" font-weight="800" font-size="27" fill="#1d1b18">Pool, Locks &amp;</text>
          <rect x="-4" y="66" width="218" height="34" rx="6" fill="#fcdcbd"/>
          <text x="2" y="91" font-family="Inter Variable, sans-serif" font-weight="800" font-size="25" fill="#1d1b18">Zero-Downtime</text>
          <text x="0" y="128" font-family="Inter Variable, sans-serif" font-size="12.5" fill="#596168">Connection Pool Exhaustion, MVCC</text>
          <text x="0" y="146" font-family="Inter Variable, sans-serif" font-size="12.5" fill="#596168">Bloat, Index Traps &amp; Expand-Contract.</text>
        </g>
        <!-- Isometric stacked DB layers -->
        <g transform="translate(335, 58)">
          <rect x="0" y="0" width="225" height="200" rx="12" fill="#ffffff" stroke="#e4ddd2" stroke-width="1.2"/>
          <!-- Stack blocks -->
          <g transform="translate(68, 122)">
            <polygon points="44,0 88,22 44,44 0,22" fill="#e7ddf5" stroke="#1d1b18" stroke-width="1.5"/>
            <polygon points="0,22 44,44 44,62 0,40" fill="#c7b5ea" stroke="#1d1b18" stroke-width="1.5"/>
            <polygon points="88,22 44,44 44,62 88,40" fill="#b39ddb" stroke="#1d1b18" stroke-width="1.5"/>
          </g>
          <g transform="translate(68, 86)">
            <polygon points="44,0 88,22 44,44 0,22" fill="#fcdcbd" stroke="#1d1b18" stroke-width="1.5"/>
            <polygon points="0,22 44,44 44,62 0,40" fill="#f3b47f" stroke="#1d1b18" stroke-width="1.5"/>
            <polygon points="88,22 44,44 44,62 88,40" fill="#e2705a" stroke="#1d1b18" stroke-width="1.5"/>
          </g>
          <g transform="translate(68, 50)">
            <polygon points="44,0 88,22 44,44 0,22" fill="#cfe3b2" stroke="#1d1b18" stroke-width="1.5"/>
            <polygon points="0,22 44,44 44,62 0,40" fill="#9fd28f" stroke="#1d1b18" stroke-width="1.5"/>
            <polygon points="88,22 44,44 44,62 88,40" fill="#7fc278" stroke="#1d1b18" stroke-width="1.5"/>
          </g>
          <rect x="16" y="16" width="114" height="22" rx="6" fill="#fde3df" stroke="#c0392b" stroke-width="1.2"/>
          <text x="73" y="30.5" text-anchor="middle" font-family="JetBrains Mono Variable, monospace" font-size="9.5" font-weight="800" fill="#c0392b">ACCESS EXCLUSIVE</text>
        </g>
      </svg>`;

    case 'practice':
      return `
      <svg viewBox="0 0 600 315" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Incident Simulator">
        <rect width="600" height="315" fill="#f9f2e8"/>
        <g transform="translate(32, 52)">
          <rect x="0" y="0" width="128" height="22" rx="11" fill="#fde3df" stroke="#c0392b" stroke-width="1.3"/>
          <text x="64" y="14.5" text-anchor="middle" font-family="JetBrains Mono Variable, monospace" font-size="9.5" font-weight="800" fill="#c0392b">INCIDENT ACTIVE</text>
          <text x="0" y="56" font-family="JetBrains Mono Variable, monospace" font-weight="800" font-size="22" fill="#1d1b18">Cứu Hệ Thống</text>
          <text x="0" y="84" font-family="JetBrains Mono Variable, monospace" font-weight="800" font-size="22" fill="#d0683a">Lúc 2 Giờ Sáng</text>
          <text x="0" y="116" font-family="JetBrains Mono Variable, monospace" font-size="11" fill="#4b453e">Click trực tiếp vào SPOF hoặc</text>
          <text x="0" y="134" font-family="JetBrains Mono Variable, monospace" font-size="11" fill="#4b453e">chọn bản vá xem P99 hồi xanh.</text>
          <g transform="translate(0, 158)">
            <rect x="0" y="0" width="220" height="36" rx="8" fill="#cfe3b2" stroke="#1d1b18" stroke-width="1.5"/>
            <text x="110" y="22" text-anchor="middle" font-family="JetBrains Mono Variable, monospace" font-size="11" font-weight="800" fill="#1d1b18">✓ B. Bật Singleflight + Jitter</text>
          </g>
        </g>
        <g transform="translate(310, 48)">
          <path d="M56 176 L130 132 L212 88" stroke="#c0392b" stroke-width="2" stroke-dasharray="5 4" fill="none"/>
          <g transform="translate(94, 96)">
            <polygon points="38,0 76,20 76,46 38,66 0,46 0,20" fill="#d9a59c" stroke="#c0392b" stroke-width="2"/>
            <polygon points="38,0 76,20 38,40 0,20" fill="#f5cfc9" stroke="#c0392b" stroke-width="1.5"/>
            <path d="M28 13 L48 27 M48 13 L28 27" stroke="#c0392b" stroke-width="2.6" stroke-linecap="round"/>
            <rect x="10" y="58" width="56" height="18" rx="9" fill="#fde3df" stroke="#c0392b" stroke-width="1.3"/>
            <text x="38" y="70" text-anchor="middle" font-family="JetBrains Mono Variable, monospace" font-size="9" font-weight="800" fill="#c0392b">DOWN</text>
          </g>
          <g transform="translate(178, 42)">
            <polygon points="36,0 72,18 72,44 36,62 0,44 0,18" fill="#9bc3eb" stroke="#1d1b18" stroke-width="1.6"/>
            <polygon points="36,0 72,18 36,36 0,18" fill="#cde1f7" stroke="#1d1b18" stroke-width="1.4"/>
            <text x="36" y="22" text-anchor="middle" font-family="JetBrains Mono Variable, monospace" font-size="8.5" font-weight="800" fill="#1d1b18">502 ERR</text>
          </g>
        </g>
      </svg>`;

    default:
      return `
      <svg viewBox="0 0 600 315" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Scale Blueprints">
        <rect width="600" height="315" fill="#f4ebe0"/>
        <g transform="translate(32, 54)">
          <rect x="0" y="0" width="118" height="22" rx="11" fill="#cfe3b2" stroke="#1d1b18" stroke-width="1.3"/>
          <text x="59" y="14.5" text-anchor="middle" font-family="JetBrains Mono Variable, monospace" font-size="9.5" font-weight="800" fill="#1d1b18">100 -> 100K RPS</text>
          <text x="0" y="58" font-family="JetBrains Mono Variable, monospace" font-weight="800" font-size="22" fill="#1d1b18">Scale Blueprints</text>
          <text x="0" y="86" font-family="JetBrains Mono Variable, monospace" font-size="11.5" fill="#4b453e">Kéo thanh tải để thấy hệ thống</text>
          <text x="0" y="104" font-family="JetBrains Mono Variable, monospace" font-size="11.5" fill="#4b453e">Flash Sale &amp; Payment tiến hóa.</text>
          <!-- Slider mockup -->
          <g transform="translate(0, 148)">
            <line x1="8" y1="12" x2="220" y2="12" stroke="#1d1b18" stroke-width="2.5"/>
            <circle cx="8" cy="12" r="5" fill="#1d1b18"/>
            <circle cx="78" cy="12" r="5" fill="#1d1b18"/>
            <circle cx="148" cy="12" r="5" fill="#1d1b18"/>
            <circle cx="220" cy="12" r="8" fill="#cfe3b2" stroke="#1d1b18" stroke-width="2"/>
            <text x="0" y="34" font-family="JetBrains Mono Variable, monospace" font-size="9.5" font-weight="700" fill="#6f6961">100</text>
            <text x="68" y="34" font-family="JetBrains Mono Variable, monospace" font-size="9.5" font-weight="700" fill="#6f6961">1K</text>
            <text x="136" y="34" font-family="JetBrains Mono Variable, monospace" font-size="9.5" font-weight="700" fill="#6f6961">10K</text>
            <text x="200" y="34" font-family="JetBrains Mono Variable, monospace" font-size="9.5" font-weight="800" fill="#1d1b18">100K</text>
          </g>
        </g>
        <g transform="translate(310, 44)">
          <g transform="translate(34, 96)">
            <polygon points="34,0 68,18 68,42 34,60 0,42 0,18" fill="#9fd28f" stroke="#1d1b18" stroke-width="1.5"/>
            <polygon points="34,0 68,18 34,36 0,18" fill="#cfe3b2" stroke="#1d1b18" stroke-width="1.4"/>
            <text x="34" y="21" text-anchor="middle" font-family="JetBrains Mono Variable, monospace" font-size="8.5" font-weight="800" fill="#1d1b18">Queue</text>
          </g>
          <g transform="translate(120, 56)">
            <polygon points="34,0 68,18 68,42 34,60 0,42 0,18" fill="#c7b5ea" stroke="#1d1b18" stroke-width="1.5"/>
            <polygon points="34,0 68,18 34,36 0,18" fill="#e7ddf5" stroke="#1d1b18" stroke-width="1.4"/>
            <text x="34" y="21" text-anchor="middle" font-family="JetBrains Mono Variable, monospace" font-size="8.5" font-weight="800" fill="#1d1b18">Shard A</text>
          </g>
          <g transform="translate(178, 128)">
            <polygon points="34,0 68,18 68,42 34,60 0,42 0,18" fill="#f3b47f" stroke="#1d1b18" stroke-width="1.5"/>
            <polygon points="34,0 68,18 34,36 0,18" fill="#fcdcbd" stroke="#1d1b18" stroke-width="1.4"/>
            <text x="34" y="21" text-anchor="middle" font-family="JetBrains Mono Variable, monospace" font-size="8.5" font-weight="800" fill="#1d1b18">Outbox</text>
          </g>
        </g>
      </svg>`;
  }
}
