/**
 * my life — Tool 01: Life Balance Wheel (삶의 수레바퀴)
 * Created by Monk studio · v1.0.0
 */

(function () {
  const DEFAULT_CATEGORIES = [
    { id: "career", label: "직장/경력", current: 6, desired: 8 },
    { id: "finance", label: "재정상태", current: 5, desired: 8 },
    { id: "physical", label: "건강(육체)", current: 5, desired: 8 },
    { id: "mental", label: "건강(정신/감정)", current: 6, desired: 9 },
    { id: "family", label: "가족", current: 7, desired: 9 },
    { id: "social", label: "사회관계/친구", current: 6, desired: 7 },
    { id: "growth", label: "개인성장", current: 7, desired: 9 },
    { id: "vision", label: "비전", current: 5, desired: 8 },
    { id: "leisure", label: "여가활동/즐거움", current: 4, desired: 8 },
    { id: "environment", label: "환경(시공간)", current: 6, desired: 8 }
  ];

  const QUESTION_BANK = [
    "Gap이 가장 큰 영역 중 단 하나만 1점 올린다면, 다른 영역까지 함께 좋아질 '지렛대 영역'은 어디인가요?",
    "현재 점수가 가장 높은 영역에서 내가 이미 잘 작동시키고 있는 강점이나 습관은 무엇인가요?",
    "만약 바퀴의 모든 항목이 '원하는 점수'에 도달해 있다면, 6개월 뒤 나의 평범한 하루는 어떤 모습일까요?",
    "점수가 낮지만 의외로 지금 당장 건드리지 않아도 괜찮은 영역이 있다면 무엇이고, 그 이유는 무엇인가요?",
    "가장 에너지를 많이 쏟고 있는 영역과 실제 만족도(점수) 사이에 어긋남이 느껴지는 부분이 있나요?",
    "이번 주 안에 원하는 상태 쪽으로 0.5점만 움직이기 위해 덜어내거나 멈출 수 있는 한 가지는 무엇인가요?"
  ];

  let state = {
    sessionId: null,
    items: structuredClone(DEFAULT_CATEGORIES),
    questionIdx: 0,
    reflectionNote: "",
    discovery: "",
    smallStep: "",
    coachNote: "",
    showPrevOverlay: false
  };

  function getPreviousWheelSession() {
    if (!window.MyLifeStorage || !AppState.userName) return null;
    const history = MyLifeStorage.getSessionsByUser(AppState.userName).filter(
      (s) => s.toolType === "wheel" && s.data && Array.isArray(s.data.items)
    );
    return history.length > 0 ? history[0] : null;
  }

  /* ---------------------------------------------------------
     1. 자동 관찰 & 인사이트 분석 엔진
  --------------------------------------------------------- */
  function analyzeWheel(items) {
    const n = items.length;
    const curSum = items.reduce((acc, it) => acc + it.current, 0);
    const desSum = items.reduce((acc, it) => acc + it.desired, 0);
    const curAvg = +(curSum / n).toFixed(1);
    const desAvg = +(desSum / n).toFixed(1);

    // 표준편차 (바퀴의 둥근 정도 / 편중도)
    const variance = items.reduce((acc, it) => acc + Math.pow(it.current - curAvg, 2), 0) / n;
    const stdDev = +Math.sqrt(variance).toFixed(2);

    // Gap 순위 계산
    const rankedGaps = items
      .map((it) => ({ ...it, gap: it.desired - it.current }))
      .sort((a, b) => b.gap - a.gap);

    const topGaps = rankedGaps.filter((g) => g.gap > 0).slice(0, 2);
    const strongest = [...items].sort((a, b) => b.current - a.current)[0];

    const insights = [];

    // 균형도 코멘트
    if (stdDev >= 2.0) {
      insights.push(
        `현재 영역 간 편차(표준편차 ${stdDev})가 큰 편입니다. 특정 영역에 에너지가 집중되어 바퀴가 한쪽으로 기울어져 있을 수 있습니다.`
      );
    } else {
      insights.push(
        `현재 평균 만족도는 ${curAvg}점(목표 평균 ${desAvg}점)이며, 영역 간 편차(${stdDev})가 비교적 고른 편입니다.`
      );
    }

    // Top Gap 하이라이트
    if (topGaps.length > 0) {
      const gapDesc = topGaps
        .map((g) => `${g.label}(현재 ${g.current} → 목표 ${g.desired}, Gap +${g.gap})`)
        .join(", ");
      insights.push(`변화 욕구가 가장 큰 핵심 Gap 영역은 ${gapDesc}입니다.`);
    } else {
      insights.push("모든 영역에서 현재 상태가 목표치에 도달해 있습니다. 다음 단계의 새로운 비전 확장을 탐색해 보세요.");
    }

    // 전반적 에너지 상태별 코칭 팁
    if (curAvg <= 4.5) {
      insights.push(
        `코칭 팁: 전반적 에너지가 낮은 구간(평균 ${curAvg}점)입니다. 여러 항목을 동시에 올리기보다 '건강·환경·여가' 중 회복의 기반이 될 1개 영역부터 다지는 것이 효과적입니다.`
      );
    } else if (strongest) {
      insights.push(
        `코칭 팁: 현재 가장 단단한 영역은 '${strongest.label}(${strongest.current}점)'입니다. 이 영역에서 발휘하는 나만의 방식을 Gap 영역에 어떻게 이식할 수 있을지 연결해 보세요.`
      );
    }

    return { curAvg, desAvg, stdDev, topGaps, strongest, insights };
  }

  /* ---------------------------------------------------------
     2. 고해상도 SVG 방사형 차트 생성 (화면 & A4 인쇄 공용)
  --------------------------------------------------------- */
  function buildWheelSVG(items, options = { isPrint: false, prevItems: null }) {
    const isPrint = options.isPrint;
    const size = isPrint ? 360 : 420;
    const cx = size / 2;
    const cy = size / 2;
    const maxR = isPrint ? 122 : 148;
    const labelR = maxR + (isPrint ? 26 : 30);
    const count = items.length;

    const textColor = isPrint ? "#1f2926" : "#e9f1f4";
    const gridColor = isPrint ? "#cfd8d4" : "rgba(255, 255, 255, 0.16)";
    const curStroke = isPrint ? "#265c4b" : "#82cbbd";
    const curFill = isPrint ? "rgba(38, 92, 75, 0.24)" : "rgba(130, 203, 189, 0.28)";
    const desStroke = isPrint ? "#b57c2a" : "#e6c68a";
    const desFill = isPrint ? "rgba(181, 124, 42, 0.10)" : "rgba(230, 198, 138, 0.12)";

    const getPoint = (index, score) => {
      const angle = (Math.PI * 2 * index) / count - Math.PI / 2;
      const r = (Math.max(0, Math.min(10, score)) / 10) * maxR;
      return {
        x: +(cx + r * Math.cos(angle)).toFixed(1),
        y: +(cy + r * Math.sin(angle)).toFixed(1)
      };
    };

    // 동심원 눈금 (2, 4, 6, 8, 10)
    const rings = [2, 4, 6, 8, 10]
      .map((level) => {
        const r = (level / 10) * maxR;
        return `
          <circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${gridColor}" stroke-width="${level === 10 ? 1.3 : 0.8}" />
          <text x="${cx + 4}" y="${cy - r + 10}" font-size="9" fill="${isPrint ? "#667" : "rgba(255,255,255,0.45)"}">${level}</text>
        `;
      })
      .join("");

    // 방사형 축선 & 항목 라벨
    const axes = items
      .map((item, idx) => {
        const outer = getPoint(idx, 10);
        const angle = (Math.PI * 2 * idx) / count - Math.PI / 2;
        const lx = +(cx + labelR * Math.cos(angle)).toFixed(1);
        const ly = +(cy + labelR * Math.sin(angle)).toFixed(1);

        let anchor = "middle";
        if (Math.cos(angle) > 0.25) anchor = "start";
        else if (Math.cos(angle) < -0.25) anchor = "end";

        return `
          <line x1="${cx}" y1="${cy}" x2="${outer.x}" y2="${outer.y}" stroke="${gridColor}" stroke-width="0.9" />
          <text x="${lx}" y="${ly}" text-anchor="${anchor}" dominant-baseline="middle"
                font-size="${isPrint ? "9.5" : "11"}" font-weight="600" fill="${textColor}">
            ${escapeHTML(item.label)}
          </text>
        `;
      })
      .join("");

    // 이전 회기 비교 다각형 (옵션)
    let prevPolygon = "";
    if (options.prevItems && options.prevItems.length === count) {
      const prevPts = options.prevItems.map((it, i) => getPoint(i, it.current));
      const prevStr = prevPts.map((p) => `${p.x},${p.y}`).join(" ");
      prevPolygon = `
        <polygon points="${prevStr}" fill="none" stroke="#9aa8b2" stroke-width="1.5" stroke-dasharray="3,3" />
      `;
    }

    // 원하는 상태 다각형
    const desPts = items.map((it, i) => getPoint(i, it.desired));
    const desStr = desPts.map((p) => `${p.x},${p.y}`).join(" ");

    // 현재 상태 다각형
    const curPts = items.map((it, i) => getPoint(i, it.current));
    const curStr = curPts.map((p) => `${p.x},${p.y}`).join(" ");

    const dots = curPts
      .map(
        (p, i) => `
        <circle cx="${desPts[i].x}" cy="${desPts[i].y}" r="3.2" fill="${desStroke}" />
        <circle cx="${p.x}" cy="${p.y}" r="4.2" fill="${curStroke}" />
      `
      )
      .join("");

    return `
      <svg viewBox="0 0 ${size} ${size}" width="100%" style="max-width:${size}px; height:auto; display:block; margin:0 auto;">
        ${rings}
        ${axes}
        ${prevPolygon}
        <polygon points="${desStr}" fill="${desFill}" stroke="${desStroke}" stroke-width="2" stroke-dasharray="5,4" />
        <polygon points="${curStr}" fill="${curFill}" stroke="${curStroke}" stroke-width="2.4" />
        ${dots}
      </svg>
    `;
  }

  /* ---------------------------------------------------------
     3. 워크스페이스 렌더링 및 인터랙션 바인딩
  --------------------------------------------------------- */
  function mount(container) {
    // 새 진입 시 상태 초기화 (작성자 이름은 유지)
    state = {
      sessionId: null,
      items: structuredClone(DEFAULT_CATEGORIES),
      questionIdx: 0,
      reflectionNote: "",
      discovery: "",
      smallStep: "",
      coachNote: "",
      showPrevOverlay: false
    };

    const prevSession = getPreviousWheelSession();
    const isCoaching = AppState.mode === "coaching";

    container.innerHTML = `
      <div class="wheel-workspace">
        <!-- 상단 타이틀 & 범례 -->
        <div style="display:flex; flex-wrap:wrap; justify-content:space-between; align-items:flex-end; gap:12px; padding-bottom:18px; border-bottom:1px solid var(--border); margin-bottom:24px;">
          <div>
            <span style="font-size:0.75rem; font-weight:700; letter-spacing:0.12em; color:var(--accent);">01 · AWARENESS</span>
            <h2 class="serif-heading" style="font-size:1.65rem; margin-top:4px;">Life Balance Wheel (삶의 수레바퀴)</h2>
            <p style="color:var(--text-muted); font-size:0.9rem; margin-top:4px;">
              10개 영역에서 <strong>현재 만족도</strong>와 <strong>원하는 수준</strong>을 조절해 삶의 균형과 Gap을 탐색합니다.
            </p>
          </div>
          <div style="display:flex; flex-wrap:wrap; gap:12px; align-items:center; font-size:0.84rem;">
            <span style="display:inline-flex; align-items:center; gap:6px;">
              <i style="width:12px; height:12px; border-radius:3px; background:var(--accent); display:inline-block;"></i> 현재 상태
            </span>
            <span style="display:inline-flex; align-items:center; gap:6px;">
              <i style="width:12px; height:12px; border-radius:3px; border:2px dashed var(--warm-gold); display:inline-block;"></i> 원하는 상태
            </span>
            ${
              prevSession
                ? `<label style="display:inline-flex; align-items:center; gap:6px; padding:5px 10px; border-radius:999px; background:var(--bg-subtle); border:1px solid var(--border); cursor:pointer;">
                     <input type="checkbox" id="chk-wheel-overlay" style="accent-color:var(--accent);" />
                     <span>이전 기록(${formatDateTimeKR(prevSession.createdAt).slice(0, 10)}) 겹쳐보기</span>
                   </label>`
                : ""
            }
          </div>
        </div>

        <!-- 메인 2단 그리드: 좌측 차트 + 인사이트 / 우측 10개 슬라이더 -->
        <div style="display:grid; grid-template-columns: repeat(auto-fit, minmax(320px, 1fr)); gap:26px; align-items:start;">
          <!-- 좌측 컬럼 -->
          <div>
            <div id="wheel-chart-box" style="padding:16px; border-radius:16px; background:rgba(10,18,25,0.38); border:1px solid var(--border);"></div>

            <!-- 자동 인사이트 카드 -->
            <div style="margin-top:18px; padding:18px 20px; border-radius:16px; background:var(--accent-light); border:1px solid rgba(130,203,189,0.35);">
              <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:10px;">
                <strong style="font-size:0.9rem; color:var(--accent);">💡 실시간 균형 &amp; Gap 관찰 포인트</strong>
                <span id="wheel-score-badge" style="font-size:0.8rem; font-weight:700; color:var(--text-main);"></span>
              </div>
              <ul id="wheel-insight-list" style="padding-left:18px; font-size:0.88rem; color:var(--text-main); display:grid; gap:6px;"></ul>
            </div>
          </div>

          <!-- 우측 컬럼: 10개 영역 컨트롤러 -->
          <div id="wheel-sliders-list" style="display:grid; gap:10px;"></div>
        </div>

        <!-- 하단 성찰 질문 은행 & 대화 메모 -->
        <div style="margin-top:28px; padding-top:24px; border-top:1px solid var(--border); display:grid; gap:18px;">
          <div style="padding:18px 20px; border-radius:16px; background:var(--bg-subtle); border:1px solid var(--border);">
            <div style="display:flex; flex-wrap:wrap; justify-content:space-between; align-items:center; gap:10px; margin-bottom:8px;">
              <span style="font-size:0.8rem; font-weight:700; color:var(--warm-gold);">🧭 성찰 &amp; 코칭 질문 카드</span>
              <button type="button" id="btn-next-wheel-q" class="btn btn-outline btn-sm">다른 질문 카드 뽑기 ↻</button>
            </div>
            <p id="wheel-active-question" class="serif-heading" style="font-size:1.05rem; color:var(--text-main);">
              “${QUESTION_BANK[0]}”
            </p>
          </div>

          <div>
            <label for="wheel-reflection-note" style="display:block; font-size:0.9rem; font-weight:600; margin-bottom:8px;">
              대화 및 성찰 메모
            </label>
            <textarea id="wheel-reflection-note" rows="3" class="text-input"
              placeholder="차트를 바라보며 떠오른 생각, Gap이 큰 영역의 배경, 나누고 싶은 이야기를 자유롭게 기록하세요."></textarea>
          </div>

          <div style="display:grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap:14px;">
            <div>
              <label for="wheel-discovery" style="display:block; font-size:0.88rem; font-weight:600; margin-bottom:6px;">
                ✨ 오늘의 핵심 발견 (1줄 요약)
              </label>
              <input type="text" id="wheel-discovery" class="text-input" placeholder="예: 일과 성장에 비해 여가와 육체 건강이 많이 비어 있음을 확인함" />
            </div>
            <div>
              <label for="wheel-small-step" style="display:block; font-size:0.88rem; font-weight:600; margin-bottom:6px;">
                🌱 다음 회기까지 해볼 작은 실험 (Small Step)
              </label>
              <input type="text" id="wheel-small-step" class="text-input" placeholder="예: 주 2회 퇴근 후 30분 산책 및 스마트폰 끄기" />
            </div>
          </div>

          ${
            isCoaching
              ? `<div style="padding:16px 18px; border-radius:14px; background:rgba(230,198,138,0.1); border:1px dashed rgba(230,198,138,0.45);">
                   <label for="wheel-coach-note" style="display:block; font-size:0.86rem; font-weight:700; color:var(--warm-gold); margin-bottom:6px;">
                     🔒 코치 관찰 메모 (비공개 · PDF 출력 시 포함 여부 선택 가능)
                   </label>
                   <textarea id="wheel-coach-note" rows="2" class="text-input"
                     placeholder="내담자의 에너지 변화, 머뭇거린 영역, 다음 세션 탐색 포인트를 기록하세요."></textarea>
                 </div>`
              : ""
          }
        </div>
      </div>
    `;

    renderSliders(prevSession);
    refreshVisualAndInsights(prevSession);
    bindEvents(prevSession);
  }

  function renderSliders(prevSession) {
    const listEl = document.getElementById("wheel-sliders-list");
    listEl.innerHTML = state.items
      .map((item, idx) => {
        const gap = item.desired - item.current;
        const gapBadge =
          gap > 0
            ? `<span style="color:var(--warm-gold); font-weight:700;">Gap +${gap}</span>`
            : gap < 0
            ? `<span style="color:#9ab0ba;">Gap ${gap}</span>`
            : `<span style="color:var(--accent);">균형 일치</span>`;

        return `
          <div style="padding:12px 15px; border-radius:12px; background:var(--bg-subtle); border:1px solid var(--border);">
            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px;">
              <strong style="font-size:0.94rem;">${idx + 1}. ${escapeHTML(item.label)}</strong>
              <span id="gap-label-${idx}" style="font-size:0.82rem;">${gapBadge}</span>
            </div>

            <div style="display:grid; grid-template-columns: 1fr 1fr; gap:12px; font-size:0.82rem;">
              <div>
                <div style="display:flex; justify-content:space-between; color:var(--accent); margin-bottom:3px;">
                  <span>현재</span>
                  <strong id="cur-val-${idx}">${item.current}</strong>
                </div>
                <input type="range" min="1" max="10" value="${item.current}" data-idx="${idx}" data-type="current"
                  class="wheel-range" style="width:100%; accent-color:#82cbbd; cursor:pointer;" />
              </div>

              <div>
                <div style="display:flex; justify-content:space-between; color:var(--warm-gold); margin-bottom:3px;">
                  <span>원함</span>
                  <strong id="des-val-${idx}">${item.desired}</strong>
                </div>
                <input type="range" min="1" max="10" value="${item.desired}" data-idx="${idx}" data-type="desired"
                  class="wheel-range" style="width:100%; accent-color:#e6c68a; cursor:pointer;" />
              </div>
            </div>
          </div>
        `;
      })
      .join("");

    listEl.querySelectorAll(".wheel-range").forEach((slider) => {
      slider.addEventListener("input", (e) => {
        const idx = Number(e.target.dataset.idx);
        const type = e.target.dataset.type;
        const val = Number(e.target.value);
        state.items[idx][type] = val;

        document.getElementById(`${type === "current" ? "cur" : "des"}-val-${idx}`).textContent = val;

        const gap = state.items[idx].desired - state.items[idx].current;
        const gapEl = document.getElementById(`gap-label-${idx}`);
        gapEl.innerHTML =
          gap > 0
            ? `<span style="color:var(--warm-gold); font-weight:700;">Gap +${gap}</span>`
            : gap < 0
            ? `<span style="color:#9ab0ba;">Gap ${gap}</span>`
            : `<span style="color:var(--accent);">균형 일치</span>`;

        refreshVisualAndInsights(prevSession);
      });
    });
  }

  function refreshVisualAndInsights(prevSession) {
    const chartBox = document.getElementById("wheel-chart-box");
    const prevItems = state.showPrevOverlay && prevSession ? prevSession.data.items : null;
    chartBox.innerHTML = buildWheelSVG(state.items, { isPrint: false, prevItems });

    const analysis = analyzeWheel(state.items);
    document.getElementById("wheel-score-badge").textContent = `평균 ${analysis.curAvg} / 목표 ${analysis.desAvg}`;
    document.getElementById("wheel-insight-list").innerHTML = analysis.insights
      .map((txt) => `<li>${escapeHTML(txt)}</li>`)
      .join("");
  }

  function bindEvents(prevSession) {
    const overlayChk = document.getElementById("chk-wheel-overlay");
    if (overlayChk) {
      overlayChk.addEventListener("change", (e) => {
        state.showPrevOverlay = e.target.checked;
        refreshVisualAndInsights(prevSession);
      });
    }

    document.getElementById("btn-next-wheel-q").addEventListener("click", () => {
      state.questionIdx = (state.questionIdx + 1) % QUESTION_BANK.length;
      document.getElementById("wheel-active-question").textContent = `“${QUESTION_BANK[state.questionIdx]}”`;
    });

    document.getElementById("wheel-reflection-note").addEventListener("input", (e) => {
      state.reflectionNote = e.target.value;
    });
    document.getElementById("wheel-discovery").addEventListener("input", (e) => {
      state.discovery = e.target.value;
    });
    document.getElementById("wheel-small-step").addEventListener("input", (e) => {
      state.smallStep = e.target.value;
    });

    const coachEl = document.getElementById("wheel-coach-note");
    if (coachEl) {
      coachEl.addEventListener("input", (e) => {
        state.coachNote = e.target.value;
      });
    }
  }

  /* ---------------------------------------------------------
     4. A4 PDF 출력용 HTML 생성 (export.js 연동)
  --------------------------------------------------------- */
  function getPrintVisualHTML(session) {
    const items = session?.data?.items || state.items;
    const svgHTML = buildWheelSVG(items, { isPrint: true, prevItems: null });

    const rowsHTML = items
      .map((it) => {
        const gap = it.desired - it.current;
        return `
          <tr>
            <td><strong>${escapeHTML(it.label)}</strong></td>
            <td style="text-align:center;">${it.current} / 10</td>
            <td style="text-align:center;">${it.desired} / 10</td>
            <td style="text-align:center; font-weight:700; color:${gap > 0 ? "#9c671d" : "#265c4b"};">
              ${gap > 0 ? `+${gap}` : gap}
            </td>
          </tr>
        `;
      })
      .join("");

    return `
      <div style="display:grid; grid-template-columns: 1.05fr 0.95fr; gap:14pt; align-items:center;">
        <div>${svgHTML}</div>
        <table class="print-data-table">
          <thead>
            <tr style="background:#eef3f1;">
              <th>삶의 영역</th>
              <th style="text-align:center;">현재</th>
              <th style="text-align:center;">원함</th>
              <th style="text-align:center;">Gap</th>
            </tr>
          </thead>
          <tbody>${rowsHTML}</tbody>
        </table>
      </div>
    `;
  }

  /* ---------------------------------------------------------
     5. 로컬 DB 저장용 페이로드 반환 (storage.js 연동)
  --------------------------------------------------------- */
  function getSessionPayload() {
    const analysis = analyzeWheel(state.items);
    const payload = {
      sessionId: state.sessionId,
      userName: AppState.userName,
      mode: AppState.mode,
      emotion: AppState.selectedEmotion,
      toolType: "wheel",
      toolLabel: "Life Balance Wheel (삶의 수레바퀴)",
      data: {
        items: structuredClone(state.items),
        curAvg: analysis.curAvg,
        desAvg: analysis.desAvg,
        stdDev: analysis.stdDev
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
    return payload;
  }

  window.MyLifeTools = window.MyLifeTools || {};
  window.MyLifeTools.wheel = {
    toolType: "wheel",
    mount,
    getSessionPayload,
    getPrintVisualHTML
  };
})();