/**
 * my life — Tool 03: Life Graph (인생 곡선 · 0~100세 나이 축 버전)
 * Created by Monk studio · v1.0.0
 */

(function () {
  const PHASE_META = {
    past: { label: "과거", color: "#82cbbd", printColor: "#265c4b" },
    present: { label: "현재", color: "#ffffff", printColor: "#161d1b" },
    future: { label: "미래", color: "#e6c68a", printColor: "#9c671d" }
  };

  const DEFAULT_CURRENT_AGE = 45;

  const DEFAULT_POINTS = [
    { id: "p1", age: 8, title: "가족과 함께한 어린 시절", phase: "past", score: 3, strength: "조건 없는 따뜻함과 호기심" },
    { id: "p2", age: 24, title: "새로운 도전과 첫 성취", phase: "past", score: 4, strength: "밤새워 몰입하던 열정과 동료들" },
    { id: "p3", age: 36, title: "일과 삶의 균형이 흔들린 시기", phase: "past", score: -3, strength: "버티며 내면의 기준을 다시 세운 힘" },
    { id: "p4", age: 45, title: "나를 돌아보며 방향을 다듬는 지금", phase: "present", score: 2, strength: "경험에서 우러나온 성찰과 여유" },
    { id: "p5", age: 55, title: "나다운 속도로 기여하는 삶", phase: "future", score: 4, strength: "핵심 가치에 맞춘 선택과 실행" },
    { id: "p6", age: 70, title: "지혜와 온기를 나누는 인생 후반", phase: "future", score: 4, strength: "건강한 루틴과 깊이 있는 관계" }
  ];

  const QUESTION_BANK = [
    "인생 곡선에서 가장 높았던 순간(Peak)과 가장 낮았던 순간(Low)에 공통적으로 자리하고 있던 나의 가치는 무엇인가요?",
    "가장 깊게 내려갔던 지점에서 다시 곡선을 위로 끌어올릴 수 있었던 '나만의 회복 탄력성(자원)'은 무엇이었나요?",
    "현재 나이에서 미래 나이로 이어지는 곡선이 현실이 되기 위해, 지금 가장 먼저 붙잡아야 할 한 가지는 무엇인가요?",
    "0세부터 100세까지의 굴곡을 한 걸음 떨어져 전체 풍경으로 바라볼 때, 내 인생 그래프에 어떤 제목을 붙여주고 싶나요?",
    "점수가 낮았지만 지금 돌아보니 내 삶의 중요한 전환점이 되어준 '고마운 변곡점'이 있다면 몇 살 때였나요?",
    "미래 나이에 찍은 행복 점수에 도달해 있는 미래의 나는, 오늘의 나에게 어떤 조언을 건네고 있을까요?"
  ];

  let state = {
    sessionId: null,
    currentAge: DEFAULT_CURRENT_AGE,
    points: structuredClone(DEFAULT_POINTS),
    selectedId: "p4",
    questionIdx: 0,
    reflectionNote: "",
    discovery: "",
    smallStep: "",
    coachNote: ""
  };

  function getPointAge(pt) {
    if (typeof pt.age === "number") return pt.age;
    if (typeof pt.pos === "number") return pt.pos;
    return 30;
  }

  /* ---------------------------------------------------------
     1. 자동 관찰 & 회복 탄력성 인사이트 분석 엔진
  --------------------------------------------------------- */
  function analyzeLifeGraph(points, currentAge) {
    if (!points || points.length === 0) {
      return {
        peak: null,
        low: null,
        rebound: null,
        insights: ["아직 기록된 인생 변곡점이 없습니다. 삶의 주요 장면을 4~6개 정도 추가해 보세요."]
      };
    }

    const normalized = points.map((p) => ({ ...p, age: getPointAge(p) }));
    const sortedByAge = [...normalized].sort((a, b) => a.age - b.age);
    const peak = [...sortedByAge].sort((a, b) => b.score - a.score)[0];
    const low = [...sortedByAge].sort((a, b) => a.score - b.score)[0];

    // 가장 가파른 V자 반등 구간 계산
    let bestRebound = null;
    for (let i = 0; i < sortedByAge.length - 1; i++) {
      const curr = sortedByAge[i];
      const next = sortedByAge[i + 1];
      const diff = next.score - curr.score;
      if (diff > 0 && (!bestRebound || diff > bestRebound.diff)) {
        bestRebound = { from: curr, to: next, diff };
      }
    }

    const insights = [];

    insights.push(
      `최고점(Peak): '${peak.age}세 · ${peak.title}' (+${peak.score}점) / 최저점(Low): '${low.age}세 · ${low.title}' (${low.score > 0 ? "+" + low.score : low.score}점)`
    );

    if (bestRebound) {
      const resourceNote = bestRebound.to.strength ? ` (작동한 힘: ${bestRebound.to.strength})` : "";
      insights.push(
        `회복 탄력성 구간: '${bestRebound.from.age}세(${bestRebound.from.score}점)'에서 '${bestRebound.to.age}세(+${bestRebound.to.score}점)'로 +${bestRebound.diff}점 반등한 흐름이 돋보입니다.${resourceNote}`
      );
    }

    const futurePts = sortedByAge.filter((p) => p.phase === "future" || p.age > currentAge);
    const presentPt =
      sortedByAge.find((p) => p.phase === "present") ||
      sortedByAge.filter((p) => p.age <= currentAge).slice(-1)[0];

    if (futurePts.length > 0 && presentPt) {
      const lastFuture = futurePts[futurePts.length - 1];
      const delta = lastFuture.score - presentPt.score;
      if (delta > 0) {
        insights.push(
          `코칭 팁: 현재(${presentPt.age}세, ${presentPt.score}점)에서 미래('${lastFuture.age}세', +${lastFuture.score}점)로 +${delta}점 상승하는 방향을 그리고 있습니다. 이 상승을 만들 첫 연결고리를 아래 '작은 실험'에 적어보세요.`
        );
      } else {
        insights.push(
          "코칭 팁: 미래 나이 구간의 행복도를 한 단계 더 높인다면 어떤 장면이 추가될까요? 원하는 미래의 모습을 자유롭게 위로 끌어올려 보세요."
        );
      }
    } else {
      insights.push(
        `코칭 팁: 현재 나이(${currentAge}세) 이후의 '미래' 변곡점 1~2개를 추가하면 내가 바라는 인생 후반의 방향이 더욱 선명해집니다.`
      );
    }

    return { peak, low, rebound: bestRebound, insights };
  }

  /* ---------------------------------------------------------
     2. 인터랙티브 SVG 인생 곡선 생성 (0세 ~ 100세 기준)
  --------------------------------------------------------- */
  function buildLifeGraphSVG(points, currentAge = DEFAULT_CURRENT_AGE, options = { isPrint: false, selectedId: null }) {
    const isPrint = options.isPrint;
    const width = 660;
    const height = 400;
    const padL = 52;
    const padR = 38;
    const padT = 40;
    const padB = 54;
    const plotW = width - padL - padR;
    const plotH = height - padT - padB;
    const zeroY = padT + plotH / 2;

    const axisColor = isPrint ? "#4f5b57" : "rgba(255, 255, 255, 0.28)";
    const gridColor = isPrint ? "#e1e7e4" : "rgba(255, 255, 255, 0.09)";
    const textColor = isPrint ? "#1c2220" : "#e9f1f4";
    const subColor = isPrint ? "#5a6561" : "#9fb2bc";
    const curveColor = isPrint ? "#265c4b" : "#82cbbd";
    const haloColor = isPrint ? "#fafcfb" : "#111e27";

    const toX = (age) => +(padL + (Math.max(0, Math.min(100, age)) / 100) * plotW).toFixed(1);
    const toY = (score) => +(zeroY - (Math.max(-5, Math.min(5, score)) / 5) * (plotH / 2)).toFixed(1);

    // Y축 눈금 (-5 ~ +5)
    const yTicks = [5, 3, 1, 0, -1, -3, -5]
      .map((val) => {
        const y = toY(val);
        const isZero = val === 0;
        const label = val > 0 ? `+${val}` : `${val}`;
        return `
          <line x1="${padL}" y1="${y}" x2="${width - padR}" y2="${y}"
                stroke="${isZero ? axisColor : gridColor}"
                stroke-width="${isZero ? 1.5 : 0.9}"
                ${isZero ? "" : 'stroke-dasharray="3,3"'} />
          <text x="${padL - 10}" y="${y}" text-anchor="end" dominant-baseline="middle"
                font-size="10" font-weight="${isZero ? "700" : "500"}" fill="${subColor}">
            ${label}
          </text>
        `;
      })
      .join("");

    // X축 나이 눈금 (0세 ~ 100세, 20세 간격)
    const xAgeTicks = [0, 20, 40, 60, 80, 100]
      .map((age) => {
        const x = toX(age);
        return `
          <line x1="${x}" y1="${padT}" x2="${x}" y2="${height - padB}"
                stroke="${gridColor}" stroke-width="0.9" stroke-dasharray="3,3" />
          <text x="${x}" y="${height - padB + 16}" text-anchor="middle" font-size="10" font-weight="600" fill="${subColor}">
            ${age}세
          </text>
        `;
      })
      .join("");

    // 현재 나이 기준 미래 영역 음영 표시
    const clampedCurAge = Math.max(5, Math.min(95, currentAge));
    const futureStartX = toX(clampedCurAge);
    const futureZone = `
      <rect x="${futureStartX}" y="${padT}" width="${width - padR - futureStartX}" height="${plotH}"
            fill="${isPrint ? "rgba(181,124,42,0.06)" : "rgba(230,198,138,0.07)"}" />
      <line x1="${futureStartX}" y1="${padT}" x2="${futureStartX}" y2="${height - padB}"
            stroke="${isPrint ? "#9c671d" : "rgba(230,198,138,0.45)"}" stroke-width="1.2" stroke-dasharray="4,3" />
      <text x="${futureStartX + 6}" y="${padT - 10}" font-size="9.5" font-weight="700"
            fill="${isPrint ? "#9c671d" : "#e6c68a"}">
        현재(${clampedCurAge}세) 이후 FUTURE HORIZON →
      </text>
    `;

    // 나이순 정렬 후 부드러운 곡선 경로 생성
    const sorted = [...points]
      .map((p) => ({ ...p, age: getPointAge(p) }))
      .sort((a, b) => a.age - b.age);
    const coords = sorted.map((p) => ({ ...p, cx: toX(p.age), cy: toY(p.score) }));

    let curvePath = "";
    let areaPath = "";
    if (coords.length > 0) {
      curvePath = `M ${coords[0].cx} ${coords[0].cy}`;
      for (let i = 0; i < coords.length - 1; i++) {
        const p0 = coords[i];
        const p1 = coords[i + 1];
        const midX = +((p0.cx + p1.cx) / 2).toFixed(1);
        curvePath += ` C ${midX} ${p0.cy}, ${midX} ${p1.cy}, ${p1.cx} ${p1.cy}`;
      }
      areaPath = `${curvePath} L ${coords[coords.length - 1].cx} ${zeroY} L ${coords[0].cx} ${zeroY} Z`;
    }

    // 변곡점 노드 & 라벨 (좌우 경계 클램핑 및 상하 교차 배치)
    const nodeMarks = coords
      .map((pt, idx) => {
        const meta = PHASE_META[pt.phase] || PHASE_META.past;
        const fill = isPrint ? meta.printColor : meta.color;
        const isSelected = !isPrint && options.selectedId === pt.id;

        const placeAbove = pt.score >= 3 ? false : pt.score <= -3 ? true : idx % 2 === 0;
        const labelY = placeAbove ? pt.cy - 22 : pt.cy + 18;
        const scoreText = pt.score > 0 ? `+${pt.score}` : `${pt.score}`;
        const shortTitle = pt.title.length > 10 ? pt.title.slice(0, 9) + "…" : pt.title;

        // 좌우 끝(0세, 100세 근처)에서 글자가 그래프 바깥으로 잘리지 않도록 정렬 보정
        let anchor = "middle";
        let lx = pt.cx;
        if (pt.age <= 10) {
          anchor = "start";
          lx = Math.max(padL, pt.cx - 4);
        } else if (pt.age >= 90) {
          anchor = "end";
          lx = Math.min(width - padR, pt.cx + 4);
        }

        return `
          <g class="graph-node" data-id="${pt.id}" style="cursor:${isPrint ? "default" : "grab"};">
            <line x1="${pt.cx}" y1="${zeroY}" x2="${pt.cx}" y2="${pt.cy}"
                  stroke="${fill}" stroke-opacity="0.32" stroke-width="1" stroke-dasharray="2,2" />
            ${
              isSelected
                ? `<circle cx="${pt.cx}" cy="${pt.cy}" r="11" fill="none" stroke="#ffffff" stroke-width="1.6" stroke-dasharray="3,2" />`
                : ""
            }
            <circle cx="${pt.cx}" cy="${pt.cy}" r="6.5" fill="${fill}" stroke="${isPrint ? "#fff" : "#0e1a22"}" stroke-width="2" />
            <text x="${lx}" y="${labelY}" text-anchor="${anchor}" font-size="10.2" font-weight="700"
                  fill="${textColor}" stroke="${haloColor}" stroke-width="2.8" paint-order="stroke">
              ${pt.age}세 (${scoreText})
            </text>
            <text x="${lx}" y="${labelY + 12}" text-anchor="${anchor}" font-size="9.2"
                  fill="${subColor}" stroke="${haloColor}" stroke-width="2.5" paint-order="stroke">
              ${escapeHTML(shortTitle)}
            </text>
          </g>
        `;
      })
      .join("");

    return `
      <svg id="${isPrint ? "graph-print-svg" : "graph-live-svg"}" viewBox="0 0 ${width} ${height}"
           width="100%" style="max-width:${width}px; height:auto; display:block; margin:0 auto; touch-action:none; user-select:none;">
        <defs>
          <linearGradient id="lifeAreaGrad-${isPrint ? "p" : "l"}" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="${curveColor}" stop-opacity="0.28" />
            <stop offset="100%" stop-color="${curveColor}" stop-opacity="0.02" />
          </linearGradient>
        </defs>

        ${futureZone}
        ${xAgeTicks}
        ${yTicks}

        <!-- X축 기준선 -->
        <line x1="${padL}" y1="${height - padB}" x2="${width - padR}" y2="${height - padB}" stroke="${axisColor}" stroke-width="1.2" />
        <text x="${(padL + width - padR) / 2}" y="${height - 12}" text-anchor="middle" font-size="9.8" fill="${subColor}">
          나이 흐름 (0세 ~ 100세 · 점을 드래그하여 나이·행복도 조절 가능)
        </text>

        <!-- 곡선 면적 & 선 -->
        ${areaPath ? `<path d="${areaPath}" fill="url(#lifeAreaGrad-${isPrint ? "p" : "l"})" />` : ""}
        ${curvePath ? `<path d="${curvePath}" fill="none" stroke="${curveColor}" stroke-width="2.8" stroke-linecap="round" />` : ""}

        <!-- 변곡점 마커 -->
        ${nodeMarks}
      </svg>
    `;
  }

  /* ---------------------------------------------------------
     3. 워크스페이스 렌더링 및 인터랙션
  --------------------------------------------------------- */
  function mount(container) {
    state = {
      sessionId: null,
      currentAge: DEFAULT_CURRENT_AGE,
      points: structuredClone(DEFAULT_POINTS),
      selectedId: DEFAULT_POINTS[3].id,
      questionIdx: 0,
      reflectionNote: "",
      discovery: "",
      smallStep: "",
      coachNote: ""
    };

    const isCoaching = AppState.mode === "coaching";

    container.innerHTML = `
      <div class="graph-workspace">
        <!-- 상단 타이틀 & 현재 나이 설정 / 범례 -->
        <div style="display:flex; flex-wrap:wrap; justify-content:space-between; align-items:flex-end; gap:12px; padding-bottom:18px; border-bottom:1px solid var(--border); margin-bottom:24px;">
          <div>
            <span style="font-size:0.75rem; font-weight:700; letter-spacing:0.12em; color:var(--accent);">02 · REFLECTION</span>
            <h2 class="serif-heading" style="font-size:1.65rem; margin-top:4px;">Life Graph (인생 곡선)</h2>
            <p style="color:var(--text-muted); font-size:0.9rem; margin-top:4px;">
              <strong>0세부터 100세까지의 나이 축(X)</strong> 위에 <strong>행복도(-5 ~ +5, Y)</strong>를 찍어 삶의 굴곡과 회복의 힘을 탐색합니다.
            </p>
          </div>

          <div style="display:flex; flex-wrap:wrap; gap:14px; align-items:center; font-size:0.84rem;">
            <label style="display:inline-flex; align-items:center; gap:6px; padding:6px 12px; border-radius:999px; background:var(--bg-subtle); border:1px solid var(--border);">
              <span style="color:var(--text-muted);">현재 나이:</span>
              <input type="number" id="lg-current-age" min="1" max="99" value="${state.currentAge}"
                style="width:48px; background:transparent; border:none; border-bottom:1px solid var(--accent); color:var(--accent); font-weight:700; text-align:center; font-size:0.92rem;" />
              <span>세</span>
            </label>

            ${Object.entries(PHASE_META)
              .map(
                ([, meta]) => `
                <span style="display:inline-flex; align-items:center; gap:6px;">
                  <i style="width:11px; height:11px; border-radius:50%; background:${meta.color}; border:1px solid rgba(255,255,255,0.4); display:inline-block;"></i>
                  ${meta.label}
                </span>
              `
              )
              .join("")}
          </div>
        </div>

        <!-- 메인 2단 그리드: 좌측 인생 곡선 + 인사이트 / 우측 변곡점 추가 및 편집 -->
        <div style="display:grid; grid-template-columns: repeat(auto-fit, minmax(340px, 1fr)); gap:26px; align-items:start;">
          <!-- 좌측 컬럼 -->
          <div>
            <div id="graph-canvas-box" style="padding:12px; border-radius:16px; background:rgba(10,18,25,0.42); border:1px solid var(--border);"></div>

            <div style="margin-top:18px; padding:18px 20px; border-radius:16px; background:var(--accent-light); border:1px solid rgba(130,203,189,0.35);">
              <strong style="display:block; font-size:0.9rem; color:var(--accent); margin-bottom:8px;">💡 인생 곡선 패턴 &amp; 회복 탄력성 분석</strong>
              <ul id="graph-insight-list" style="padding-left:18px; font-size:0.88rem; color:var(--text-main); display:grid; gap:6px;"></ul>
            </div>
          </div>

          <!-- 우측 컬럼: 새 변곡점 추가 & 목록 -->
          <div style="display:grid; gap:16px;">
            <div style="padding:18px; border-radius:16px; background:var(--bg-subtle); border:1px solid var(--border);">
              <strong style="display:block; font-size:0.94rem; margin-bottom:12px;">+ 새로운 인생 변곡점 추가</strong>

              <div style="display:grid; gap:10px;">
                <div style="display:grid; grid-template-columns: 115px 1fr; gap:8px;">
                  <div style="position:relative;">
                    <input type="number" id="lg-new-age" min="0" max="100" value="30" class="text-input"
                      placeholder="나이" style="padding-right:28px; font-weight:700;" />
                    <span style="position:absolute; right:10px; top:50%; transform:translateY(-50%); font-size:0.84rem; color:var(--text-muted);">세</span>
                  </div>
                  <input type="text" id="lg-new-title" class="text-input" placeholder="장면 / 사건 제목 (예: 첫 직장 입사)" />
                </div>

                <div style="display:grid; grid-template-columns: 1fr 1fr 105px; gap:10px; align-items:end;">
                  <div>
                    <label style="display:block; font-size:0.78rem; color:var(--text-muted); margin-bottom:4px;">
                      나이 슬라이더: <strong id="lg-new-age-label" style="color:var(--text-main);">30세</strong>
                    </label>
                    <input type="range" id="lg-new-age-slider" min="0" max="100" value="30" style="width:100%; accent-color:#82cbbd;" />
                  </div>
                  <div>
                    <label style="display:block; font-size:0.78rem; color:var(--text-muted); margin-bottom:4px;">
                      행복도: <strong id="lg-new-score-val" style="color:var(--accent);">+2</strong>
                    </label>
                    <input type="range" id="lg-new-score" min="-5" max="5" value="2" style="width:100%; accent-color:#e6c68a;" />
                  </div>
                  <div>
                    <label style="display:block; font-size:0.78rem; color:var(--text-muted); margin-bottom:4px;">구분</label>
                    <select id="lg-new-phase" class="text-input" style="padding:8px; font-size:0.86rem; background:rgba(255,255,255,0.12);">
                      <option value="past" style="color:#111;">과거</option>
                      <option value="present" style="color:#111;">현재</option>
                      <option value="future" style="color:#111;">미래</option>
                    </select>
                  </div>
                </div>

                <input type="text" id="lg-new-strength" class="text-input" placeholder="그때 나를 지탱한 힘 / 얻은 배움 (선택)" />

                <button type="button" id="btn-add-point" class="btn btn-primary btn-sm" style="width:100%; padding:11px;">
                  곡선에 변곡점 추가하기
                </button>
              </div>
            </div>

            <div>
              <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px;">
                <strong style="font-size:0.9rem;">나이순 변곡점 목록 (<span id="lg-count">0</span>개)</strong>
                <span style="font-size:0.78rem; color:var(--text-muted);">나이·행복도·배움 즉시 수정 가능</span>
              </div>
              <div id="lg-point-list" style="display:grid; gap:10px; max-height:360px; overflow-y:auto; padding-right:4px;"></div>
            </div>
          </div>
        </div>

        <!-- 하단 성찰 질문 은행 & 대화 메모 -->
        <div style="margin-top:28px; padding-top:24px; border-top:1px solid var(--border); display:grid; gap:18px;">
          <div style="padding:18px 20px; border-radius:16px; background:var(--bg-subtle); border:1px solid var(--border);">
            <div style="display:flex; flex-wrap:wrap; justify-content:space-between; align-items:center; gap:10px; margin-bottom:8px;">
              <span style="font-size:0.8rem; font-weight:700; color:var(--warm-gold);">🧭 성찰 &amp; 코칭 질문 카드</span>
              <button type="button" id="btn-next-lg-q" class="btn btn-outline btn-sm">다른 질문 카드 뽑기 ↻</button>
            </div>
            <p id="lg-active-question" class="serif-heading" style="font-size:1.05rem; color:var(--text-main);">
              “${QUESTION_BANK[0]}”
            </p>
          </div>

          <div>
            <label for="lg-reflection-note" style="display:block; font-size:0.9rem; font-weight:600; margin-bottom:8px;">
              대화 및 성찰 메모
            </label>
            <textarea id="lg-reflection-note" rows="3" class="text-input"
              placeholder="곡선의 상승과 하강을 바라보며 발견한 나만의 패턴, 감정, 전환점 이야기를 기록하세요."></textarea>
          </div>

          <div style="display:grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap:14px;">
            <div>
              <label for="lg-discovery" style="display:block; font-size:0.88rem; font-weight:600; margin-bottom:6px;">
                ✨ 오늘의 핵심 발견 (1줄 요약)
              </label>
              <input type="text" id="lg-discovery" class="text-input" placeholder="예: 나는 자율성과 의미가 연결될 때 가장 큰 에너지를 내는 사람임" />
            </div>
            <div>
              <label for="lg-small-step" style="display:block; font-size:0.88rem; font-weight:600; margin-bottom:6px;">
                🌱 다음 회기까지 해볼 작은 실험 (Small Step)
              </label>
              <input type="text" id="lg-small-step" class="text-input" placeholder="예: 과거 위기를 넘겼던 나만의 강점 3가지를 책상 앞에 적어두기" />
            </div>
          </div>

          ${
            isCoaching
              ? `<div style="padding:16px 18px; border-radius:14px; background:rgba(230,198,138,0.1); border:1px dashed rgba(230,198,138,0.45);">
                   <label for="lg-coach-note" style="display:block; font-size:0.86rem; font-weight:700; color:var(--warm-gold); margin-bottom:6px;">
                     🔒 코치 관찰 메모 (비공개 · PDF 출력 시 포함 여부 선택 가능)
                   </label>
                   <textarea id="lg-coach-note" rows="2" class="text-input"
                     placeholder="내담자가 특정 나이를 설명할 때의 목소리 톤, 자부심이 느껴진 지점을 기록하세요."></textarea>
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
    renderPointList();
    renderInsights();
  }

  function renderCanvas() {
    const box = document.getElementById("graph-canvas-box");
    box.innerHTML = buildLifeGraphSVG(state.points, state.currentAge, { isPrint: false, selectedId: state.selectedId });
    attachDragHandlers();
  }

  /* ---------------------------------------------------------
     4. 변곡점 드래그 이동 (X축 나이 0~100세 & Y축 행복도 동시 조절)
  --------------------------------------------------------- */
  function attachDragHandlers() {
    const svg = document.getElementById("graph-live-svg");
    if (!svg) return;

    let draggingPt = null;
    const padL = 52;
    const padR = 38;
    const padT = 40;
    const padB = 54;
    const plotW = 660 - padL - padR;
    const plotH = 400 - padT - padB;
    const zeroY = padT + plotH / 2;

    svg.querySelectorAll(".graph-node").forEach((nodeEl) => {
      nodeEl.addEventListener("pointerdown", (e) => {
        e.preventDefault();
        const id = nodeEl.dataset.id;
        state.selectedId = id;
        draggingPt = state.points.find((p) => p.id === id) || null;
        nodeEl.setPointerCapture(e.pointerId);
        renderPointList();
      });

      nodeEl.addEventListener("pointermove", (e) => {
        if (!draggingPt) return;
        const rect = svg.getBoundingClientRect();
        const svgX = ((e.clientX - rect.left) / rect.width) * 660;
        const svgY = ((e.clientY - rect.top) / rect.height) * 400;

        const newAge = Math.round(((svgX - padL) / plotW) * 100);
        const newScore = Math.round(((zeroY - svgY) / (plotH / 2)) * 5);

        draggingPt.age = Math.max(0, Math.min(100, newAge));
        draggingPt.score = Math.max(-5, Math.min(5, newScore));
        draggingPt.phase =
          draggingPt.age < state.currentAge
            ? "past"
            : draggingPt.age === state.currentAge
            ? "present"
            : "future";

        renderCanvas();
        renderInsights();
      });

      nodeEl.addEventListener("pointerup", () => {
        if (draggingPt) {
          draggingPt = null;
          renderPointList();
        }
      });
    });
  }

  function renderPointList() {
    const listEl = document.getElementById("lg-point-list");
    const countEl = document.getElementById("lg-count");
    const sorted = [...state.points]
      .map((p) => ({ ...p, age: getPointAge(p) }))
      .sort((a, b) => a.age - b.age);
    countEl.textContent = sorted.length;

    listEl.innerHTML = sorted
      .map((pt) => {
        const meta = PHASE_META[pt.phase] || PHASE_META.past;
        const isSelected = state.selectedId === pt.id;
        const scoreLabel = pt.score > 0 ? `+${pt.score}` : `${pt.score}`;

        return `
          <div style="padding:12px 14px; border-radius:12px; background:var(--bg-subtle); border:1.5px solid ${isSelected ? meta.color : "var(--border)"};">
            <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; margin-bottom:8px;">
              <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
                <span style="font-size:0.75rem; font-weight:700; padding:2px 8px; border-radius:999px; background:rgba(255,255,255,0.1); color:${meta.color};">
                  ${meta.label}
                </span>
                <label style="display:inline-flex; align-items:center; gap:3px; font-size:0.86rem; font-weight:700; color:var(--text-main);">
                  <input type="number" min="0" max="100" value="${pt.age}" data-id="${pt.id}" class="lg-item-age"
                    style="width:46px; padding:2px 4px; border-radius:6px; border:1px solid var(--border-strong); background:rgba(255,255,255,0.08); color:var(--text-main); font-weight:700; text-align:center;" />
                  <span>세</span>
                </label>
                <strong style="font-size:0.93rem;">${escapeHTML(pt.title)}</strong>
              </div>
              <button type="button" class="btn-del-pt btn-text" data-id="${pt.id}" style="color:#e58b84; text-decoration:none;">삭제</button>
            </div>

            <div style="display:grid; grid-template-columns: 120px 1fr; gap:10px; align-items:center;">
              <div style="font-size:0.78rem; color:var(--text-muted);">
                행복도: <strong style="color:${pt.score >= 0 ? "var(--accent)" : "#e58b84"};">${scoreLabel}</strong>
                <input type="range" min="-5" max="5" value="${pt.score}" data-id="${pt.id}" class="lg-item-score"
                  style="width:100%; accent-color:${meta.color}; cursor:pointer;" />
              </div>
              <input type="text" value="${escapeHTML(pt.strength)}" data-id="${pt.id}" class="text-input lg-item-strength"
                placeholder="나를 지탱한 힘 / 배운 점" style="padding:7px 10px; font-size:0.84rem;" />
            </div>
          </div>
        `;
      })
      .join("");

    listEl.querySelectorAll(".lg-item-age").forEach((inp) => {
      inp.addEventListener("change", (e) => {
        const target = state.points.find((p) => p.id === e.target.dataset.id);
        if (target) {
          const v = Math.max(0, Math.min(100, Number(e.target.value) || 0));
          target.age = v;
          target.phase =
            v < state.currentAge ? "past" : v === state.currentAge ? "present" : "future";
          refreshAll();
        }
      });
    });

    listEl.querySelectorAll(".lg-item-score").forEach((slider) => {
      slider.addEventListener("input", (e) => {
        const target = state.points.find((p) => p.id === e.target.dataset.id);
        if (target) {
          target.score = Number(e.target.value);
          renderCanvas();
          renderInsights();
        }
      });
      slider.addEventListener("change", () => renderPointList());
    });

    listEl.querySelectorAll(".lg-item-strength").forEach((input) => {
      input.addEventListener("input", (e) => {
        const target = state.points.find((p) => p.id === e.target.dataset.id);
        if (target) target.strength = e.target.value;
      });
    });

    listEl.querySelectorAll(".btn-del-pt").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.points = state.points.filter((p) => p.id !== btn.dataset.id);
        refreshAll();
      });
    });
  }

  function renderInsights() {
    const analysis = analyzeLifeGraph(state.points, state.currentAge);
    document.getElementById("graph-insight-list").innerHTML = analysis.insights
      .map((txt) => `<li>${escapeHTML(txt)}</li>`)
      .join("");
  }

  function bindWorkspaceEvents() {
    const curAgeInput = document.getElementById("lg-current-age");
    curAgeInput.addEventListener("input", () => {
      const val = Math.max(1, Math.min(99, Number(curAgeInput.value) || DEFAULT_CURRENT_AGE));
      state.currentAge = val;
      renderCanvas();
      renderInsights();
    });

    const ageNumInput = document.getElementById("lg-new-age");
    const ageSlider = document.getElementById("lg-new-age-slider");
    const ageLabel = document.getElementById("lg-new-age-label");
    const phaseSelect = document.getElementById("lg-new-phase");
    const scoreSlider = document.getElementById("lg-new-score");
    const scoreVal = document.getElementById("lg-new-score-val");

    const syncNewAge = (rawVal) => {
      const age = Math.max(0, Math.min(100, Number(rawVal) || 0));
      ageNumInput.value = age;
      ageSlider.value = age;
      ageLabel.textContent = `${age}세`;
      phaseSelect.value =
        age < state.currentAge ? "past" : age === state.currentAge ? "present" : "future";
    };

    ageNumInput.addEventListener("input", () => syncNewAge(ageNumInput.value));
    ageSlider.addEventListener("input", () => syncNewAge(ageSlider.value));

    scoreSlider.addEventListener("input", () => {
      const v = Number(scoreSlider.value);
      scoreVal.textContent = v > 0 ? `+${v}` : `${v}`;
    });

    const addPoint = () => {
      const titleInput = document.getElementById("lg-new-title");
      const strengthInput = document.getElementById("lg-new-strength");
      const age = Math.max(0, Math.min(100, Number(ageNumInput.value) || 0));
      const title = titleInput.value.trim();

      if (!title) {
        titleInput.focus();
        return;
      }

      const newPt = {
        id: "pt_" + Date.now(),
        age,
        title,
        phase: phaseSelect.value,
        score: Number(scoreSlider.value),
        strength: strengthInput.value.trim()
      };

      state.points.push(newPt);
      state.selectedId = newPt.id;

      titleInput.value = "";
      strengthInput.value = "";
      refreshAll();
    };

    document.getElementById("btn-add-point").addEventListener("click", addPoint);
    document.getElementById("lg-new-title").addEventListener("keydown", (e) => {
      if (e.key === "Enter") addPoint();
    });

    document.getElementById("btn-next-lg-q").addEventListener("click", () => {
      state.questionIdx = (state.questionIdx + 1) % QUESTION_BANK.length;
      document.getElementById("lg-active-question").textContent = `“${QUESTION_BANK[state.questionIdx]}”`;
    });

    document.getElementById("lg-reflection-note").addEventListener("input", (e) => {
      state.reflectionNote = e.target.value;
    });
    document.getElementById("lg-discovery").addEventListener("input", (e) => {
      state.discovery = e.target.value;
    });
    document.getElementById("lg-small-step").addEventListener("input", (e) => {
      state.smallStep = e.target.value;
    });

    const coachEl = document.getElementById("lg-coach-note");
    if (coachEl) {
      coachEl.addEventListener("input", (e) => {
        state.coachNote = e.target.value;
      });
    }
  }

  /* ---------------------------------------------------------
     5. A4 PDF 출력용 HTML 생성 (export.js 연동)
  --------------------------------------------------------- */
  function getPrintVisualHTML(session) {
    const points = session?.data?.points || state.points;
    const curAge = session?.data?.currentAge ?? state.currentAge;
    const svgHTML = buildLifeGraphSVG(points, curAge, { isPrint: true });

    const rowsHTML = [...points]
      .map((p) => ({ ...p, age: getPointAge(p) }))
      .sort((a, b) => a.age - b.age)
      .map((pt) => {
        const meta = PHASE_META[pt.phase] || PHASE_META.past;
        const scoreLabel = pt.score > 0 ? `+${pt.score}` : `${pt.score}`;
        return `
          <tr>
            <td style="text-align:center;">${meta.label}</td>
            <td style="text-align:center;"><strong>${pt.age}세</strong></td>
            <td>${escapeHTML(pt.title)}</td>
            <td style="text-align:center; font-weight:700; color:${pt.score >= 0 ? "#265c4b" : "#b0433b"};">${scoreLabel}</td>
            <td>${escapeHTML(pt.strength || "—")}</td>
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
              <th style="width:10%; text-align:center;">구분</th>
              <th style="width:12%; text-align:center;">나이</th>
              <th style="width:30%;">장면 / 사건</th>
              <th style="width:12%; text-align:center;">행복도</th>
              <th>나를 지탱한 힘 / 배움</th>
            </tr>
          </thead>
          <tbody>${rowsHTML}</tbody>
        </table>
      </div>
    `;
  }

  /* ---------------------------------------------------------
     6. 로컬 DB 저장용 페이로드 반환
  --------------------------------------------------------- */
  function getSessionPayload() {
    const analysis = analyzeLifeGraph(state.points, state.currentAge);
    return {
      sessionId: state.sessionId,
      userName: AppState.userName,
      mode: AppState.mode,
      emotion: AppState.selectedEmotion,
      toolType: "graph",
      toolLabel: "Life Graph (인생 곡선)",
      data: {
        currentAge: state.currentAge,
        points: structuredClone(state.points)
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
      printVisualHTML: getPrintVisualHTML({ data: { points: state.points, currentAge: state.currentAge } })
    };
  }

  window.MyLifeTools = window.MyLifeTools || {};
  window.MyLifeTools.graph = {
    toolType: "graph",
    mount,
    getSessionPayload,
    getPrintVisualHTML
  };
})();