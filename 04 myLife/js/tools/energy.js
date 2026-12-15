/**
 * my life — Tool 05: My Energy Map (에너지 지도 · 라벨 겹침 자동 방지 적용)
 * Created by Monk studio · v1.0.0
 */

(function () {
  const QUADRANT_META = {
    core_fuel: {
      key: "core_fuel",
      label: "핵심 원동력 (충전 · 높은 중요도)",
      short: "핵심 원동력",
      color: "#82cbbd",
      printColor: "#265c4b",
      desc: "나를 살리고 의미도 큰 영역 · 의도적으로 우선 배정"
    },
    light_recharge: {
      key: "light_recharge",
      label: "가벼운 쉼표 (충전 · 낮은 중요도)",
      short: "가벼운 쉼표",
      color: "#8ab8e6",
      printColor: "#3d5a80",
      desc: "부담 없이 기분을 환기해 주는 일상 속 충전 자원"
    },
    strategic_load: {
      key: "strategic_load",
      label: "에너지 관리 구간 (방전 · 높은 중요도)",
      short: "에너지 관리",
      color: "#e6c68a",
      printColor: "#9c671d",
      desc: "중요하지만 소모가 큰 일 · 회복 루틴 및 경계 설정 필요"
    },
    energy_leak: {
      key: "energy_leak",
      label: "에너지 누수 구간 (방전 · 낮은 중요도)",
      short: "에너지 누수",
      color: "#e58b84",
      printColor: "#b0433b",
      desc: "의미도 적고 기운만 빼앗는 요소 · 축소·위임·멈춤 후보"
    }
  };

  const DEFAULT_ITEMS = [
    { id: "e1", label: "깊이 몰입하는 R&D·기획 대화", energy: 4, importance: 9, note: "새로운 해결책이 보일 때 에너지가 솟음" },
    { id: "e2", label: "아침 산책과 조용한 커피 타임", energy: 4, importance: 4, note: "하루를 시작하기 전 머리가 맑아짐" },
    { id: "e3", label: "연속되는 보고 및 일정 조율", energy: -3, importance: 8, note: "의미는 있으나 전환 비용이 커서 피로함" },
    { id: "e4", label: "목적 없는 스마트폰·뉴스 스크롤", energy: -4, importance: 2, note: "시간은 가는데 오히려 머리가 무거워짐" },
    { id: "e5", label: "가족·신뢰하는 동료와의 식사", energy: 3, importance: 8, note: "마음이 놓이고 정서적 안정감을 얻음" }
  ];

  const QUESTION_BANK = [
    "에너지 누수 구간(방전 · 낮은 중요도)에 놓인 항목 중, 이번 주 당장 절반으로 줄이거나 멈출 수 있는 것은 무엇인가요?",
    "에너지 관리 구간(방전 · 높은 중요도)의 일을 해낸 뒤, 나에게 꼭 선물해 주고 싶은 회복 의식(Ritual)은 무엇인가요?",
    "핵심 원동력(충전 · 높은 중요도)의 시간을 일주일 캘린더에 가장 먼저 블록으로 잡아둔다면 언제인가요?",
    "방전되는 활동들 속에 혹시 내가 중요하게 여기는 '핵심 가치(My Value)'가 침해받고 있는 지점이 있나요?",
    "요즘 나를 가장 빠르게 방전시키는 '사람·환경·습관' 한 가지를 꼽는다면 무엇이고, 어떤 경계선이 필요할까요?",
    "에너지 지도를 보며 '의외로 나를 충전시켜 주고 있었구나' 하고 새롭게 발견한 요소가 있다면 무엇인가요?"
  ];

  let state = {
    sessionId: null,
    items: structuredClone(DEFAULT_ITEMS),
    selectedId: "e1",
    questionIdx: 0,
    reflectionNote: "",
    discovery: "",
    smallStep: "",
    coachNote: ""
  };

  function getQuadrant(item) {
    const isCharged = item.energy >= 0;
    const isImportant = item.importance >= 6;
    if (isCharged && isImportant) return QUADRANT_META.core_fuel;
    if (isCharged && !isImportant) return QUADRANT_META.light_recharge;
    if (!isCharged && isImportant) return QUADRANT_META.strategic_load;
    return QUADRANT_META.energy_leak;
  }

  function getLinkedValues() {
    if (!window.MyLifeStorage || !AppState.userName) return [];
    const latestValueSession = MyLifeStorage.getLatestByUserAndTool(AppState.userName, "value");
    if (latestValueSession?.data?.top3 && Array.isArray(latestValueSession.data.top3)) {
      return latestValueSession.data.top3.map((v) => v.word);
    }
    return [];
  }

  /* ---------------------------------------------------------
     1. 자동 관찰 & 에너지 수지 인사이트 분석 엔진
  --------------------------------------------------------- */
  function analyzeEnergyMap(items) {
    if (!items || items.length === 0) {
      return {
        netScore: 0,
        counts: { core_fuel: 0, light_recharge: 0, strategic_load: 0, energy_leak: 0 },
        insights: ["아직 배치된 항목이 없습니다. 최근 일주일간 에너지를 쓰거나 얻었던 활동·사람을 4~6개 추가해 보세요."]
      };
    }

    const netSum = items.reduce((s, it) => s + it.energy, 0);
    const netScore = +(netSum / items.length).toFixed(1);

    const counts = { core_fuel: 0, light_recharge: 0, strategic_load: 0, energy_leak: 0 };
    items.forEach((it) => {
      const q = getQuadrant(it);
      counts[q.key] += 1;
    });

    const topCharger = [...items].sort((a, b) => b.energy - a.energy)[0];
    const topDrainer = [...items].sort((a, b) => a.energy - b.energy)[0];
    const leaks = items.filter((it) => getQuadrant(it).key === "energy_leak");

    const insights = [];

    insights.push(
      `전체 평균 에너지 수지는 ${netScore > 0 ? "+" + netScore : netScore}점입니다. (충전 영역 ${counts.core_fuel + counts.light_recharge}개 / 방전 영역 ${counts.strategic_load + counts.energy_leak}개)`
    );

    if (topCharger && topDrainer) {
      insights.push(
        `최대 충전원: '${topCharger.label}' (${topCharger.energy > 0 ? "+" + topCharger.energy : topCharger.energy}) / 최대 소모원: '${topDrainer.label}' (${topDrainer.energy})`
      );
    }

    if (leaks.length > 0) {
      const leakNames = leaks.map((l) => `'${l.label}'`).join(", ");
      insights.push(
        `코칭 팁: 중요도는 낮고 방전만 일으키는 '에너지 누수' 항목(${leakNames})이 감지되었습니다. 이 중 1가지만 줄여도 즉각적인 여유 에너지가 확보됩니다.`
      );
    } else if (counts.strategic_load >= 2 && counts.light_recharge === 0) {
      insights.push(
        "코칭 팁: 중요하지만 소모가 큰 일(관리 구간)이 많은 반면 가벼운 휴식 자원이 비어 있습니다. 15분 단위의 짧은 충전 루틴을 의도적으로 배치해 보세요."
      );
    } else {
      insights.push(
        "코칭 팁: '핵심 원동력' 항목들이 방전 일정에 밀리지 않도록 주간 일정표에 먼저 고정해 두는 전략을 추천합니다."
      );
    }

    return { netScore, counts, topCharger, topDrainer, insights };
  }

  /* ---------------------------------------------------------
     2. 라벨 겹침 자동 회피(Collision Avoidance) 레이아웃 계산기
  --------------------------------------------------------- */
  function computeNonOverlappingLabels(rawNodes, bounds) {
    const labelW = 128;
    const labelH = 26;
    const placedBoxes = [];

    // 다른 점 자체도 텍스트와 겹치지 않도록 장애물 박스로 등록
    const dotBoxes = rawNodes.map((n) => ({
      x1: n.cx - 13,
      y1: n.cy - 13,
      x2: n.cx + 13,
      y2: n.cy + 13
    }));

    const overlaps = (a, b) =>
      !(a.x2 + 4 < b.x1 || a.x1 - 4 > b.x2 || a.y2 + 3 < b.y1 || a.y1 - 3 > b.y2);

    return rawNodes.map((node, idx) => {
      // 점 주위로 시도할 후보 오프셋 목록 (기본 위쪽 -> 아래쪽 -> 좌우 -> 다단 상하 이동)
      const candidates = [
        { dx: 0, dy: -22 },
        { dx: 0, dy: 24 },
        { dx: 0, dy: -44 },
        { dx: 0, dy: 46 },
        { dx: -52, dy: -20 },
        { dx: 52, dy: -20 },
        { dx: -52, dy: 22 },
        { dx: 52, dy: 22 },
        { dx: 0, dy: -66 },
        { dx: 0, dy: 68 }
      ];

      let chosen = null;

      for (const cand of candidates) {
        let lx = node.cx + cand.dx;
        let ly = node.cy + cand.dy;

        // 차트 좌우 경계 안으로 클램핑
        lx = Math.max(bounds.left + labelW / 2 + 4, Math.min(bounds.right - labelW / 2 - 4, lx));
        ly = Math.max(bounds.top + 14, Math.min(bounds.bottom - 16, ly));

        const box = {
          x1: lx - labelW / 2,
          y1: ly - 11,
          x2: lx + labelW / 2,
          y2: ly + 15
        };

        const hitLabel = placedBoxes.some((b) => overlaps(box, b));
        const hitOtherDot = dotBoxes.some((d, dIdx) => dIdx !== idx && overlaps(box, d));

        if (!hitLabel && !hitOtherDot) {
          chosen = { lx, ly, box };
          break;
        }
      }

      // 모든 후보가 찼을 경우에도 가장 덜 겹치는 위치로 강제 분산
      if (!chosen) {
        const fallbackDy = idx % 2 === 0 ? -24 - (idx % 3) * 18 : 26 + (idx % 3) * 18;
        const lx = Math.max(bounds.left + labelW / 2 + 4, Math.min(bounds.right - labelW / 2 - 4, node.cx));
        const ly = Math.max(bounds.top + 14, Math.min(bounds.bottom - 16, node.cy + fallbackDy));
        chosen = {
          lx,
          ly,
          box: { x1: lx - labelW / 2, y1: ly - 11, x2: lx + labelW / 2, y2: ly + 15 }
        };
      }

      placedBoxes.push(chosen.box);
      const dist = Math.hypot(chosen.lx - node.cx, chosen.ly - node.cy);
      return {
        ...node,
        lx: +chosen.lx.toFixed(1),
        ly: +chosen.ly.toFixed(1),
        needsLeader: dist > 27
      };
    });
  }

  /* ---------------------------------------------------------
     3. 2x2 사분면 에너지 지도 SVG 생성 (화면 & A4 인쇄 공용)
  --------------------------------------------------------- */
  function buildEnergyMapSVG(items, options = { isPrint: false, selectedId: null }) {
    const isPrint = options.isPrint;
    const width = 640;
    const height = 455;
    const padL = 56;
    const padR = 36;
    const padT = 54;   // 상단 사분면 헤더 전용 여백 확보
    const padB = 56;   // 하단 사분면 헤더 전용 여백 확보
    const plotW = width - padL - padR;
    const plotH = height - padT - padB;

    const midX = padL + plotW * 0.5;
    const midY = padT + plotH * 0.5;

    const toX = (imp) => +(padL + ((Math.max(1, Math.min(10, imp)) - 1) / 9) * plotW).toFixed(1);
    const toY = (eng) => +(midY - (Math.max(-5, Math.min(5, eng)) / 5) * (plotH / 2)).toFixed(1);

    const axisStroke = isPrint ? "#4f5b57" : "rgba(255, 255, 255, 0.3)";
    const textColor = isPrint ? "#18201e" : "#f3f7f9";
    const subColor = isPrint ? "#5a6561" : "#9fb2bc";
    const haloColor = isPrint ? "#fafcfb" : "#111e27";

    const qBg = isPrint
      ? {
          tl: "rgba(61, 90, 128, 0.05)",
          tr: "rgba(38, 92, 75, 0.08)",
          bl: "rgba(176, 67, 59, 0.06)",
          br: "rgba(156, 103, 29, 0.06)"
        }
      : {
          tl: "rgba(138, 184, 230, 0.07)",
          tr: "rgba(130, 203, 189, 0.11)",
          bl: "rgba(229, 139, 132, 0.08)",
          br: "rgba(230, 198, 138, 0.07)"
        };

    const rawNodes = items.map((it, idx) => {
      const q = getQuadrant(it);
      return {
        ...it,
        num: idx + 1,
        q,
        cx: toX(it.importance),
        cy: toY(it.energy),
        color: isPrint ? q.printColor : q.color
      };
    });

    const layoutNodes = computeNonOverlappingLabels(rawNodes, {
      left: padL,
      right: padL + plotW,
      top: padT,
      bottom: padT + plotH
    });

    const nodes = layoutNodes
      .map((it) => {
        const isSelected = !isPrint && options.selectedId === it.id;
        const engText = it.energy > 0 ? `+${it.energy}` : `${it.energy}`;
        const shortLabel = it.label.length > 11 ? it.label.slice(0, 10) + "…" : it.label;

        return `
          <g class="energy-node" data-id="${it.id}" style="cursor:${isPrint ? "default" : "grab"};">
            ${
              it.needsLeader
                ? `<line x1="${it.cx}" y1="${it.cy}" x2="${it.lx}" y2="${it.ly}"
                         stroke="${it.color}" stroke-opacity="0.55" stroke-width="1" stroke-dasharray="2,2" />`
                : ""
            }
            ${
              isSelected
                ? `<circle cx="${it.cx}" cy="${it.cy}" r="14" fill="none" stroke="#ffffff" stroke-width="1.6" stroke-dasharray="3,2" />`
                : ""
            }
            <circle cx="${it.cx}" cy="${it.cy}" r="9.5" fill="${it.color}" stroke="${isPrint ? "#ffffff" : "#0e1a22"}" stroke-width="2" />
            <text x="${it.cx}" y="${it.cy + 0.5}" text-anchor="middle" dominant-baseline="middle"
                  font-size="9.5" font-weight="800" fill="${isPrint ? "#ffffff" : "#0d1a22"}">
              ${it.num}
            </text>

            <!-- 텍스트 겹침 방지용 외곽선(Halo) 적용 라벨 -->
            <text x="${it.lx}" y="${it.ly}" text-anchor="middle" font-size="10.2" font-weight="700"
                  fill="${textColor}" stroke="${haloColor}" stroke-width="3" paint-order="stroke">
              ${it.num}. ${escapeHTML(shortLabel)}
            </text>
            <text x="${it.lx}" y="${it.ly + 12}" text-anchor="middle" font-size="8.8" font-weight="600"
                  fill="${subColor}" stroke="${haloColor}" stroke-width="2.6" paint-order="stroke">
              (${engText} / 중요 ${it.importance})
            </text>
          </g>
        `;
      })
      .join("");

    return `
      <svg id="${isPrint ? "energy-print-svg" : "energy-live-svg"}" viewBox="0 0 ${width} ${height}"
           width="100%" style="max-width:${width}px; height:auto; display:block; margin:0 auto; touch-action:none; user-select:none;">
        <!-- 4사분면 영역 -->
        <rect x="${padL}" y="${padT}" width="${plotW / 2}" height="${plotH / 2}" fill="${qBg.tl}" />
        <rect x="${midX}" y="${padT}" width="${plotW / 2}" height="${plotH / 2}" fill="${qBg.tr}" />
        <rect x="${padL}" y="${midY}" width="${plotW / 2}" height="${plotH / 2}" fill="${qBg.bl}" />
        <rect x="${midX}" y="${midY}" width="${plotW / 2}" height="${plotH / 2}" fill="${qBg.br}" />

        <!-- 외곽 테두리 & 십자 축선 -->
        <rect x="${padL}" y="${padT}" width="${plotW}" height="${plotH}" fill="none" stroke="${axisStroke}" stroke-width="1" />
        <line x1="${midX}" y1="${padT}" x2="${midX}" y2="${padT + plotH}" stroke="${axisStroke}" stroke-width="1.4" stroke-dasharray="4,3" />
        <line x1="${padL}" y1="${midY}" x2="${padL + plotW}" y2="${midY}" stroke="${axisStroke}" stroke-width="1.6" />

        <!-- 사분면 타이틀 (차트 박스 바깥쪽 상·하단 여백에 분리 배치하여 점과 겹침 원천 차단) -->
        <text x="${padL + 4}" y="${padT - 8}" font-size="9.5" font-weight="700" fill="${isPrint ? "#3d5a80" : "#8ab8e6"}">
          ② 가벼운 쉼표 (충전 · 낮음)
        </text>
        <text x="${padL + plotW - 4}" y="${padT - 8}" text-anchor="end" font-size="9.5" font-weight="700" fill="${isPrint ? "#265c4b" : "#82cbbd"}">
          ① 핵심 원동력 (충전 · 높음)
        </text>
        <text x="${padL + 4}" y="${padT + plotH + 15}" font-size="9.5" font-weight="700" fill="${isPrint ? "#b0433b" : "#e58b84"}">
          ④ 에너지 누수 (방전 · 낮음)
        </text>
        <text x="${padL + plotW - 4}" y="${padT + plotH + 15}" text-anchor="end" font-size="9.5" font-weight="700" fill="${isPrint ? "#9c671d" : "#e6c68a"}">
          ③ 에너지 관리 구간 (방전 · 높음)
        </text>

        <!-- 축 방향 텍스트 -->
        <text x="${midX}" y="22" text-anchor="middle" font-size="10.5" font-weight="700" fill="${isPrint ? "#265c4b" : "#82cbbd"}">
          ▲ 에너지 충전 (+5)
        </text>
        <text x="${midX}" y="${height - 12}" text-anchor="middle" font-size="10.5" font-weight="700" fill="${isPrint ? "#b0433b" : "#e58b84"}">
          ▼ 에너지 방전 (-5)
        </text>
        <text x="16" y="${midY}" text-anchor="middle" font-size="9.5" fill="${subColor}" transform="rotate(-90 16 ${midY})">
          낮은 중요도 ◀ ── ▶ 높은 중요도
        </text>

        <!-- 항목 노드 -->
        ${nodes}
      </svg>
    `;
  }

  /* ---------------------------------------------------------
     4. 워크스페이스 렌더링 및 인터랙션
  --------------------------------------------------------- */
  function mount(container) {
    state = {
      sessionId: null,
      items: structuredClone(DEFAULT_ITEMS),
      selectedId: DEFAULT_ITEMS[0].id,
      questionIdx: 0,
      reflectionNote: "",
      discovery: "",
      smallStep: "",
      coachNote: ""
    };

    const isCoaching = AppState.mode === "coaching";
    const linkedValues = getLinkedValues();

    container.innerHTML = `
      <div class="energy-workspace">
        <!-- 상단 타이틀 & 스마트 연결 배지 -->
        <div style="display:flex; flex-wrap:wrap; justify-content:space-between; align-items:flex-end; gap:12px; padding-bottom:18px; border-bottom:1px solid var(--border); margin-bottom:24px;">
          <div>
            <span style="font-size:0.75rem; font-weight:700; letter-spacing:0.12em; color:var(--accent);">02 · REFLECTION</span>
            <h2 class="serif-heading" style="font-size:1.65rem; margin-top:4px;">My Energy Map (에너지 지도)</h2>
            <p style="color:var(--text-muted); font-size:0.9rem; margin-top:4px;">
              일상의 활동·사람·상황을 <strong>충전/방전(Y축)</strong>과 <strong>중요도(X축)</strong> 4사분면에 배치해 에너지 흐름을 점검합니다.
            </p>
          </div>

          ${
            linkedValues.length > 0
              ? `<div style="padding:8px 14px; border-radius:12px; background:var(--accent-light); border:1px solid rgba(130,203,189,0.35); font-size:0.82rem;">
                   <span style="color:var(--accent); font-weight:700;">🧭 연결된 핵심 가치:</span>
                   <strong>${escapeHTML(linkedValues.join(" · "))}</strong>
                 </div>`
              : ""
          }
        </div>

        <!-- 메인 2단 그리드: 좌측 4사분면 지도 + 인사이트 / 우측 항목 추가 및 목록 -->
        <div style="display:grid; grid-template-columns: repeat(auto-fit, minmax(340px, 1fr)); gap:26px; align-items:start;">
          <!-- 좌측 컬럼 -->
          <div>
            <div id="energy-canvas-box" style="padding:12px; border-radius:16px; background:rgba(10,18,25,0.42); border:1px solid var(--border);"></div>

            <div style="margin-top:18px; padding:18px 20px; border-radius:16px; background:var(--accent-light); border:1px solid rgba(130,203,189,0.35);">
              <strong style="display:block; font-size:0.9rem; color:var(--accent); margin-bottom:8px;">💡 에너지 수지 &amp; 사분면 관찰 포인트</strong>
              <ul id="energy-insight-list" style="padding-left:18px; font-size:0.88rem; color:var(--text-main); display:grid; gap:6px;"></ul>
            </div>
          </div>

          <!-- 우측 컬럼 -->
          <div style="display:grid; gap:16px;">
            <div style="padding:18px; border-radius:16px; background:var(--bg-subtle); border:1px solid var(--border);">
              <strong style="display:block; font-size:0.94rem; margin-bottom:12px;">+ 활동 · 사람 · 상황 추가</strong>

              <div style="display:grid; gap:10px;">
                <input type="text" id="em-new-label" class="text-input" placeholder="예: 독서, 불필요한 회의, 야근, 멘토와 대화" />

                <div style="display:grid; grid-template-columns: 1fr 1fr; gap:12px;">
                  <div>
                    <label style="display:block; font-size:0.8rem; color:var(--text-muted); margin-bottom:4px;">
                      에너지 변화: <strong id="em-new-eng-val" style="color:var(--accent);">+2</strong> (-5~+5)
                    </label>
                    <input type="range" id="em-new-eng" min="-5" max="5" value="2" style="width:100%; accent-color:#82cbbd;" />
                  </div>
                  <div>
                    <label style="display:block; font-size:0.8rem; color:var(--text-muted); margin-bottom:4px;">
                      삶의 중요도: <strong id="em-new-imp-val" style="color:var(--warm-gold);">6</strong> / 10
                    </label>
                    <input type="range" id="em-new-imp" min="1" max="10" value="6" style="width:100%; accent-color:#e6c68a;" />
                  </div>
                </div>

                <input type="text" id="em-new-note" class="text-input" placeholder="왜 충전되거나 방전되는지 한 줄 메모 (선택)" />

                <button type="button" id="btn-add-energy" class="btn btn-primary btn-sm" style="width:100%; padding:11px;">
                  에너지 지도에 배치하기
                </button>
              </div>
            </div>

            <div>
              <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px;">
                <strong style="font-size:0.9rem;">배치된 항목 목록 (<span id="em-count">0</span>개)</strong>
                <span style="font-size:0.78rem; color:var(--text-muted);">차트 점을 드래그해도 이동됨</span>
              </div>
              <div id="em-item-list" style="display:grid; gap:10px; max-height:360px; overflow-y:auto; padding-right:4px;"></div>
            </div>
          </div>
        </div>

        <!-- 하단 성찰 질문 은행 & 대화 메모 -->
        <div style="margin-top:28px; padding-top:24px; border-top:1px solid var(--border); display:grid; gap:18px;">
          <div style="padding:18px 20px; border-radius:16px; background:var(--bg-subtle); border:1px solid var(--border);">
            <div style="display:flex; flex-wrap:wrap; justify-content:space-between; align-items:center; gap:10px; margin-bottom:8px;">
              <span style="font-size:0.8rem; font-weight:700; color:var(--warm-gold);">🧭 성찰 &amp; 코칭 질문 카드</span>
              <button type="button" id="btn-next-em-q" class="btn btn-outline btn-sm">다른 질문 카드 뽑기 ↻</button>
            </div>
            <p id="em-active-question" class="serif-heading" style="font-size:1.05rem; color:var(--text-main);">
              “${QUESTION_BANK[0]}”
            </p>
          </div>

          <div>
            <label for="em-reflection-note" style="display:block; font-size:0.9rem; font-weight:600; margin-bottom:8px;">
              대화 및 성찰 메모
            </label>
            <textarea id="em-reflection-note" rows="3" class="text-input"
              placeholder="나를 살리는 충전원과 에너지를 갉아먹는 누수 요인을 보며 나눈 생각과 다짐을 기록하세요."></textarea>
          </div>

          <div style="display:grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap:14px;">
            <div>
              <label for="em-discovery" style="display:block; font-size:0.88rem; font-weight:600; margin-bottom:6px;">
                ✨ 오늘의 핵심 발견 (1줄 요약)
              </label>
              <input type="text" id="em-discovery" class="text-input" placeholder="예: 나를 지치게 한 것은 일의 양보다 목적 없는 자투리 소모였음" />
            </div>
            <div>
              <label for="em-small-step" style="display:block; font-size:0.88rem; font-weight:600; margin-bottom:6px;">
                🌱 다음 회기까지 해볼 작은 실험 (Small Step)
              </label>
              <input type="text" id="em-small-step" class="text-input" placeholder="예: 취침 1시간 전 스마트폰 거실에 두고 15분 독서하기" />
            </div>
          </div>

          ${
            isCoaching
              ? `<div style="padding:16px 18px; border-radius:14px; background:rgba(230,198,138,0.1); border:1px dashed rgba(230,198,138,0.45);">
                   <label for="em-coach-note" style="display:block; font-size:0.86rem; font-weight:700; color:var(--warm-gold); margin-bottom:6px;">
                     🔒 코치 관찰 메모 (비공개 · PDF 출력 시 포함 여부 선택 가능)
                   </label>
                   <textarea id="em-coach-note" rows="2" class="text-input"
                     placeholder="내담자가 에너지 방전 요인을 언급할 때의 표정, 방어기제, 회복 자원을 기록하세요."></textarea>
                 </div>`
              : ""
          }
        </div>
      </div>
    `;

    refreshAll();
    bindWorkspaceEvents();
  }

  function refreshAll() {
    renderCanvas();
    renderItemList();
    renderInsights();
  }

  function renderCanvas() {
    const box = document.getElementById("energy-canvas-box");
    box.innerHTML = buildEnergyMapSVG(state.items, { isPrint: false, selectedId: state.selectedId });
    attachDragHandlers();
  }

  /* ---------------------------------------------------------
     5. 사분면 좌표 마우스/터치 드래그 이동
  --------------------------------------------------------- */
  function attachDragHandlers() {
    const svg = document.getElementById("energy-live-svg");
    if (!svg) return;

    let draggingItem = null;
    const padL = 56;
    const padR = 36;
    const padT = 54;
    const padB = 56;
    const plotW = 640 - padL - padR;
    const plotH = 455 - padT - padB;
    const midY = padT + plotH * 0.5;

    svg.querySelectorAll(".energy-node").forEach((nodeEl) => {
      nodeEl.addEventListener("pointerdown", (e) => {
        e.preventDefault();
        const id = nodeEl.dataset.id;
        state.selectedId = id;
        draggingItem = state.items.find((it) => it.id === id) || null;
        nodeEl.setPointerCapture(e.pointerId);
        renderItemList();
      });

      nodeEl.addEventListener("pointermove", (e) => {
        if (!draggingItem) return;
        const rect = svg.getBoundingClientRect();
        const svgX = ((e.clientX - rect.left) / rect.width) * 640;
        const svgY = ((e.clientY - rect.top) / rect.height) * 455;

        const newImp = Math.round(((svgX - padL) / plotW) * 9 + 1);
        const newEng = Math.round(((midY - svgY) / (plotH / 2)) * 5);

        draggingItem.importance = Math.max(1, Math.min(10, newImp));
        draggingItem.energy = Math.max(-5, Math.min(5, newEng));

        renderCanvas();
        renderInsights();
      });

      nodeEl.addEventListener("pointerup", () => {
        if (draggingItem) {
          draggingItem = null;
          renderItemList();
        }
      });
    });
  }

  function renderItemList() {
    const listEl = document.getElementById("em-item-list");
    document.getElementById("em-count").textContent = state.items.length;

    listEl.innerHTML = state.items
      .map((it, idx) => {
        const q = getQuadrant(it);
        const isSelected = state.selectedId === it.id;
        const engText = it.energy > 0 ? `+${it.energy}` : `${it.energy}`;

        return `
          <div style="padding:12px 14px; border-radius:12px; background:var(--bg-subtle); border:1.5px solid ${isSelected ? q.color : "var(--border)"};">
            <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; margin-bottom:6px;">
              <div style="display:flex; align-items:center; gap:8px;">
                <span style="display:inline-flex; align-items:center; justify-content:center; width:20px; height:20px; border-radius:50%; background:${q.color}; color:#0d1a22; font-size:0.75rem; font-weight:800;">
                  ${idx + 1}
                </span>
                <span style="font-size:0.74rem; font-weight:700; padding:2px 8px; border-radius:999px; background:rgba(255,255,255,0.1); color:${q.color};">
                  ${q.short}
                </span>
                <strong style="font-size:0.93rem;">${escapeHTML(it.label)}</strong>
              </div>
              <button type="button" class="btn-del-em btn-text" data-id="${it.id}" style="color:#e58b84; text-decoration:none;">삭제</button>
            </div>

            <div style="display:grid; grid-template-columns: 1fr 1fr; gap:10px; font-size:0.78rem; color:var(--text-muted); margin-bottom:6px;">
              <div>
                에너지: <strong style="color:${it.energy >= 0 ? "var(--accent)" : "#e58b84"};">${engText}</strong>
                <input type="range" min="-5" max="5" value="${it.energy}" data-id="${it.id}" class="em-item-eng"
                  style="width:100%; accent-color:${q.color}; cursor:pointer;" />
              </div>
              <div>
                중요도: <strong style="color:var(--text-main);">${it.importance}</strong>
                <input type="range" min="1" max="10" value="${it.importance}" data-id="${it.id}" class="em-item-imp"
                  style="width:100%; accent-color:#e6c68a; cursor:pointer;" />
              </div>
            </div>

            <input type="text" value="${escapeHTML(it.note)}" data-id="${it.id}" class="text-input em-item-note"
              placeholder="충전/방전 이유 메모" style="padding:6px 10px; font-size:0.83rem;" />
          </div>
        `;
      })
      .join("");

    listEl.querySelectorAll(".em-item-eng").forEach((slider) => {
      slider.addEventListener("input", (e) => {
        const target = state.items.find((it) => it.id === e.target.dataset.id);
        if (target) {
          target.energy = Number(e.target.value);
          renderCanvas();
          renderInsights();
        }
      });
      slider.addEventListener("change", () => renderItemList());
    });

    listEl.querySelectorAll(".em-item-imp").forEach((slider) => {
      slider.addEventListener("input", (e) => {
        const target = state.items.find((it) => it.id === e.target.dataset.id);
        if (target) {
          target.importance = Number(e.target.value);
          renderCanvas();
          renderInsights();
        }
      });
      slider.addEventListener("change", () => renderItemList());
    });

    listEl.querySelectorAll(".em-item-note").forEach((input) => {
      input.addEventListener("input", (e) => {
        const target = state.items.find((it) => it.id === e.target.dataset.id);
        if (target) target.note = e.target.value;
      });
    });

    listEl.querySelectorAll(".btn-del-em").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.items = state.items.filter((it) => it.id !== btn.dataset.id);
        refreshAll();
      });
    });
  }

  function renderInsights() {
    const analysis = analyzeEnergyMap(state.items);
    document.getElementById("energy-insight-list").innerHTML = analysis.insights
      .map((txt) => `<li>${escapeHTML(txt)}</li>`)
      .join("");
  }

  function bindWorkspaceEvents() {
    const engSlider = document.getElementById("em-new-eng");
    const engVal = document.getElementById("em-new-eng-val");
    const impSlider = document.getElementById("em-new-imp");
    const impVal = document.getElementById("em-new-imp-val");

    engSlider.addEventListener("input", () => {
      const v = Number(engSlider.value);
      engVal.textContent = v > 0 ? `+${v}` : `${v}`;
    });
    impSlider.addEventListener("input", () => {
      impVal.textContent = impSlider.value;
    });

    const addItem = () => {
      const labelInput = document.getElementById("em-new-label");
      const noteInput = document.getElementById("em-new-note");
      const label = labelInput.value.trim();

      if (!label) {
        labelInput.focus();
        return;
      }

      const newItem = {
        id: "em_" + Date.now(),
        label,
        energy: Number(engSlider.value),
        importance: Number(impSlider.value),
        note: noteInput.value.trim()
      };

      state.items.push(newItem);
      state.selectedId = newItem.id;

      labelInput.value = "";
      noteInput.value = "";
      refreshAll();
    };

    document.getElementById("btn-add-energy").addEventListener("click", addItem);
    document.getElementById("em-new-label").addEventListener("keydown", (e) => {
      if (e.key === "Enter") addItem();
    });

    document.getElementById("btn-next-em-q").addEventListener("click", () => {
      state.questionIdx = (state.questionIdx + 1) % QUESTION_BANK.length;
      document.getElementById("em-active-question").textContent = `“${QUESTION_BANK[state.questionIdx]}”`;
    });

    document.getElementById("em-reflection-note").addEventListener("input", (e) => {
      state.reflectionNote = e.target.value;
    });
    document.getElementById("em-discovery").addEventListener("input", (e) => {
      state.discovery = e.target.value;
    });
    document.getElementById("em-small-step").addEventListener("input", (e) => {
      state.smallStep = e.target.value;
    });

    const coachEl = document.getElementById("em-coach-note");
    if (coachEl) {
      coachEl.addEventListener("input", (e) => {
        state.coachNote = e.target.value;
      });
    }
  }

  /* ---------------------------------------------------------
     6. A4 PDF 출력용 HTML 생성 (export.js 연동)
  --------------------------------------------------------- */
  function getPrintVisualHTML(session) {
    const items = session?.data?.items || state.items;
    const svgHTML = buildEnergyMapSVG(items, { isPrint: true });

    const rowsHTML = items
      .map((it, idx) => {
        const q = getQuadrant(it);
        const engText = it.energy > 0 ? `+${it.energy}` : `${it.energy}`;
        return `
          <tr>
            <td style="text-align:center; font-weight:700;">${idx + 1}</td>
            <td><strong>${escapeHTML(it.label)}</strong></td>
            <td style="text-align:center; color:${q.printColor}; font-weight:700;">${q.short}</td>
            <td style="text-align:center;">${engText} / ${it.importance}</td>
            <td>${escapeHTML(it.note || "—")}</td>
          </tr>
        `;
      })
      .join("");

    return `
      <div>
        <div style="margin-bottom:10pt;">${svgHTML}</div>
        <table class="print-data-table">
          <thead>
            <tr style="background:#eef3f1;">
              <th style="width:7%; text-align:center;">No</th>
              <th style="width:25%;">활동 · 사람 · 상황</th>
              <th style="width:15%; text-align:center;">영역 구분</th>
              <th style="width:15%; text-align:center;">에너지 / 중요</th>
              <th>배경 메모</th>
            </tr>
          </thead>
          <tbody>${rowsHTML}</tbody>
        </table>
      </div>
    `;
  }

  /* ---------------------------------------------------------
     7. 로컬 DB 저장용 페이로드 반환
  --------------------------------------------------------- */
  function getSessionPayload() {
    const analysis = analyzeEnergyMap(state.items);
    return {
      sessionId: state.sessionId,
      userName: AppState.userName,
      mode: AppState.mode,
      emotion: AppState.selectedEmotion,
      toolType: "energy",
      toolLabel: "My Energy Map (에너지 지도)",
      data: {
        items: structuredClone(state.items),
        netScore: analysis.netScore
      },
      insightSummary: analysis.insights,
      reflection: {
        prompt: QUESTION_BANK[state.questionIdx],
        note: state.reflectionNote
      },
      takeaway: {
        discovery: state.discovery,
        smallStep: state.smallStep
      },
      coachNote: state.coachNote,
      printVisualHTML: getPrintVisualHTML({ data: { items: state.items } })
    };
  }

  window.MyLifeTools = window.MyLifeTools || {};
  window.MyLifeTools.energy = {
    toolType: "energy",
    mount,
    getSessionPayload,
    getPrintVisualHTML
  };
})();