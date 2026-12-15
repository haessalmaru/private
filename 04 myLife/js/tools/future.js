/**
 * my life — Tool 06: My Future Self (미래의 나)
 * Created by Monk studio · v1.0.0
 */

(function () {
  const HORIZON_META = {
    y1: { key: "y1", label: "1년 후", sub: "가까운 전환점", color: "#82cbbd", printColor: "#265c4b" },
    y3: { key: "y3", label: "3년 후", sub: "단단해진 궤도", color: "#8ab8e6", printColor: "#3d5a80" },
    y10: { key: "y10", label: "10년 후", sub: "깊어진 삶의 풍경", color: "#e6c68a", printColor: "#9c671d" }
  };

  const DEFAULT_HORIZONS = {
    y1: {
      keywords: ["리듬 회복", "작은 실행", "여백"],
      scene: "일과 쉼의 경계가 분명해지고, 매주 나를 채우는 루틴이 자연스럽게 자리 잡은 모습"
    },
    y3: {
      keywords: ["전문성과 깊이", "건강한 관계", "자율성"],
      scene: "나만의 강점으로 타인에게 실질적인 도움을 주며, 소중한 사람들과 충분한 시간을 나누는 모습"
    },
    y10: {
      keywords: ["지혜", "온기", "나다운 길"],
      scene: "조급함 대신 단단한 평온 속에서, 후배와 이웃에게 좋은 영감을 건네는 어른으로 살아가는 모습"
    }
  };

  const QUESTION_BANK = [
    "10년 후의 내가 오늘의 나를 따뜻한 미소로 바라본다면, 가장 먼저 어떤 말로 격려해 줄까요?",
    "3년 후의 내가 지금의 나에게 '이것만큼은 지금 당장 내려놓아도 괜찮다'고 말해준다면 무엇일까요?",
    "미래의 내가 살아가고 있는 하루의 풍경 중, 오늘 당장 10분이라도 미리 앞당겨 경험해 볼 수 있는 장면은 무엇인가요?",
    "실행 확신도를 1점 더 높이기 위해, 지금 적어둔 첫 걸음을 절반 크기의 더 가벼운 행동으로 줄인다면 어떤 모양이 될까요?",
    "앞서 탐색한 나의 핵심 가치(My Value)가 미래의 삶에서는 구체적으로 어떤 선택과 습관으로 나타나고 있나요?",
    "1년 뒤 오늘 다시 이 리포트를 펼쳐보았을 때, 어떤 변화가 적혀 있다면 스스로를 진심으로 칭찬해 주고 싶나요?"
  ];

  let state = {
    sessionId: null,
    activeHorizon: "y1",
    horizons: structuredClone(DEFAULT_HORIZONS),
    letterFromFuture: "",
    confidence: 7,
    questionIdx: 0,
    reflectionNote: "",
    discovery: "",
    smallStep: "",
    coachNote: ""
  };

  /* ---------------------------------------------------------
     1. Smart Linking: 이전 도구(My Value, Balance Wheel) 결과 조회
  --------------------------------------------------------- */
  function getLinkedContext() {
    const context = { values: [], topGaps: [] };
    if (!window.MyLifeStorage || !AppState.userName) return context;

    const valSession = MyLifeStorage.getLatestByUserAndTool(AppState.userName, "value");
    if (valSession?.data?.top3 && Array.isArray(valSession.data.top3)) {
      context.values = valSession.data.top3.map((v) => v.word);
    }

    const wheelSession = MyLifeStorage.getLatestByUserAndTool(AppState.userName, "wheel");
    if (wheelSession?.data?.items && Array.isArray(wheelSession.data.items)) {
      context.topGaps = wheelSession.data.items
        .map((it) => ({ label: it.label, gap: it.desired - it.current }))
        .filter((it) => it.gap > 0)
        .sort((a, b) => b.gap - a.gap)
        .slice(0, 2)
        .map((it) => `${it.label}(+${it.gap})`);
    }

    return context;
  }

  /* ---------------------------------------------------------
     2. 자동 관찰 & 실행 마찰도 인사이트 분석 엔진
  --------------------------------------------------------- */
  function analyzeFutureSelf(horizons, confidence, smallStep, linked) {
    const allKeywords = [
      ...horizons.y1.keywords,
      ...horizons.y3.keywords,
      ...horizons.y10.keywords
    ].filter(Boolean);

    const insights = [];

    if (allKeywords.length > 0) {
      insights.push(
        `미래 시간축(1·3·10년)을 관통하는 핵심 키워드: ${allKeywords.slice(0, 6).join(", ")}${allKeywords.length > 6 ? " 등" : ""}`
      );
    }

    if (linked.values.length > 0 || linked.topGaps.length > 0) {
      const parts = [];
      if (linked.values.length > 0) parts.push(`핵심 가치(${linked.values.join("·")})`);
      if (linked.topGaps.length > 0) parts.push(`변화 희망 영역(${linked.topGaps.join(", ")})`);
      insights.push(
        `이전 탐색과 연결됨: ${parts.join(" 및 ")}의 방향성이 미래 설계의 나침반으로 반영되어 있습니다.`
      );
    }

    if (confidence < 7) {
      insights.push(
        `실행 마찰도 점검 (확신도 ${confidence}/10점): 아직 행동의 문턱이 다소 높게 느껴질 수 있습니다. 성공 확률을 높이기 위해 오늘 당장 5분 안에 시작할 수 있는 '1/2 크기의 행동'으로 더 작게 쪼개보세요.`
      );
    } else {
      insights.push(
        `실행 마찰도 점검 (확신도 ${confidence}/10점): 첫 걸음에 대한 실행 준비도가 높습니다. 언제·어디서 실행할지 구체적인 시간표(Trigger)만 연결하면 바로 움직일 수 있습니다.`
      );
    }

    if (!smallStep || !smallStep.trim()) {
      insights.push(
        "코칭 팁: 미래의 상이 선명해졌다면, 아래 '다음 회기까지 해볼 작은 실험' 칸에 오늘 바로 실행할 1% 행동을 적어 현실과 연결해 보세요."
      );
    }

    return { allKeywords, insights };
  }

  /* ---------------------------------------------------------
     3. 미래 시간축 로드맵 SVG 생성 (화면 & A4 인쇄 공용)
  --------------------------------------------------------- */
  function buildFutureHorizonSVG(horizons, confidence, options = { isPrint: false }) {
    const isPrint = options.isPrint;
    const width = 660;
    const height = 270;

    const lineStroke = isPrint ? "#8fa39c" : "rgba(255, 255, 255, 0.24)";
    const textColor = isPrint ? "#18201e" : "#f3f7f9";
    const subColor = isPrint ? "#5a6561" : "#9fb2bc";
    const cardFill = isPrint ? "#ffffff" : "rgba(255, 255, 255, 0.06)";

    const stages = [
      { key: "now", x: 75, title: "오늘 (NOW)", sub: `실행 확신도 ${confidence}/10`, color: isPrint ? "#4f5b57" : "#dce6ec", keywords: ["출발점"] },
      { key: "y1", x: 245, title: "1년 후", sub: HORIZON_META.y1.sub, color: isPrint ? HORIZON_META.y1.printColor : HORIZON_META.y1.color, keywords: horizons.y1.keywords },
      { key: "y3", x: 425, title: "3년 후", sub: HORIZON_META.y3.sub, color: isPrint ? HORIZON_META.y3.printColor : HORIZON_META.y3.color, keywords: horizons.y3.keywords },
      { key: "y10", x: 595, title: "10년 후", sub: HORIZON_META.y10.sub, color: isPrint ? HORIZON_META.y10.printColor : HORIZON_META.y10.color, keywords: horizons.y10.keywords }
    ];

    const timelineY = 64;

    const nodesHTML = stages
      .map((st, idx) => {
        const kwList = (st.keywords || []).filter(Boolean).slice(0, 3);
        const badges = kwList
          .map((kw, kIdx) => {
            const by = 114 + kIdx * 34;
            const shortKw = kw.length > 10 ? kw.slice(0, 9) + "…" : kw;
            return `
              <rect x="${st.x - 56}" y="${by}" width="112" height="25" rx="12.5"
                    fill="${cardFill}" stroke="${st.color}" stroke-width="1.2" />
              <text x="${st.x}" y="${by + 13}" text-anchor="middle" dominant-baseline="middle"
                    font-size="10" font-weight="600" fill="${textColor}">
                ${escapeHTML(shortKw)}
              </text>
            `;
          })
          .join("");

        return `
          <g>
            <circle cx="${st.x}" cy="${timelineY}" r="${idx === 0 ? 9 : 12}"
                    fill="${st.color}" stroke="${isPrint ? "#ffffff" : "#0e1a22"}" stroke-width="2.2" />
            <text x="${st.x}" y="${timelineY - 22}" text-anchor="middle" font-size="11.5" font-weight="700" fill="${st.color}">
              ${st.title}
            </text>
            <text x="${st.x}" y="${timelineY + 26}" text-anchor="middle" font-size="9" fill="${subColor}">
              ${st.sub}
            </text>
            ${badges}
          </g>
        `;
      })
      .join("");

    return `
      <svg viewBox="0 0 ${width} ${height}" width="100%" style="max-width:${width}px; height:auto; display:block; margin:0 auto;">
        <defs>
          <linearGradient id="futureLineGrad-${isPrint ? "p" : "l"}" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stop-color="${isPrint ? "#4f5b57" : "#9fb2bc"}" />
            <stop offset="35%" stop-color="${isPrint ? "#265c4b" : "#82cbbd"}" />
            <stop offset="70%" stop-color="${isPrint ? "#3d5a80" : "#8ab8e6"}" />
            <stop offset="100%" stop-color="${isPrint ? "#9c671d" : "#e6c68a"}" />
          </linearGradient>
        </defs>

        <!-- 시간축 연결선 -->
        <line x1="75" y1="${timelineY}" x2="595" y2="${timelineY}"
              stroke="url(#futureLineGrad-${isPrint ? "p" : "l"})" stroke-width="3" stroke-linecap="round" />
        <line x1="75" y1="${timelineY + 38}" x2="595" y2="${timelineY + 38}"
              stroke="${lineStroke}" stroke-width="0.8" stroke-dasharray="3,3" />

        ${nodesHTML}
      </svg>
    `;
  }

  /* ---------------------------------------------------------
     4. 워크스페이스 렌더링 및 인터랙션
  --------------------------------------------------------- */
  function mount(container) {
    state = {
      sessionId: null,
      activeHorizon: "y1",
      horizons: structuredClone(DEFAULT_HORIZONS),
      letterFromFuture: "",
      confidence: 7,
      questionIdx: 0,
      reflectionNote: "",
      discovery: "",
      smallStep: "",
      coachNote: ""
    };

    const isCoaching = AppState.mode === "coaching";
    const linked = getLinkedContext();
    const userName = escapeHTML(AppState.userName || "나");

    container.innerHTML = `
      <div class="future-workspace">
        <!-- 상단 타이틀 & 스마트 연결(Smart Linking) 패널 -->
        <div style="display:flex; flex-wrap:wrap; justify-content:space-between; align-items:flex-end; gap:12px; padding-bottom:18px; border-bottom:1px solid var(--border); margin-bottom:24px;">
          <div>
            <span style="font-size:0.75rem; font-weight:700; letter-spacing:0.12em; color:var(--accent);">03 · DIRECTION</span>
            <h2 class="serif-heading" style="font-size:1.65rem; margin-top:4px;">My Future Self (미래의 나)</h2>
            <p style="color:var(--text-muted); font-size:0.9rem; margin-top:4px;">
              1년·3년·10년 후의 모습을 선명히 그려보고, 미래의 내가 오늘의 나에게 건네는 편지와 <strong>실행 확신도</strong>를 점검합니다.
            </p>
          </div>

          ${
            linked.values.length > 0 || linked.topGaps.length > 0
              ? `<div style="padding:10px 14px; border-radius:12px; background:var(--accent-light); border:1px solid rgba(130,203,189,0.35); font-size:0.82rem; display:grid; gap:3px;">
                   ${linked.values.length > 0 ? `<div><span style="color:var(--accent); font-weight:700;">🧭 핵심 가치:</span> <strong>${escapeHTML(linked.values.join(" · "))}</strong></div>` : ""}
                   ${linked.topGaps.length > 0 ? `<div><span style="color:var(--warm-gold); font-weight:700;">🎡 핵심 Gap:</span> <strong>${escapeHTML(linked.topGaps.join(", "))}</strong></div>` : ""}
                 </div>`
              : ""
          }
        </div>

        <!-- 상단 비전 로드맵 SVG -->
        <div id="future-roadmap-box" style="padding:14px; border-radius:16px; background:rgba(10,18,25,0.42); border:1px solid var(--border); margin-bottom:24px;"></div>

        <!-- 메인 2단 그리드: 좌측 1·3·10년 비전 설계 / 우측 미래의 나에게서 온 편지 & 실행 확신도 -->
        <div style="display:grid; grid-template-columns: repeat(auto-fit, minmax(330px, 1fr)); gap:24px; align-items:start;">
          <!-- 좌측 컬럼: 시점별 키워드 & 풍경 -->
          <div style="padding:20px; border-radius:16px; background:var(--bg-subtle); border:1px solid var(--border);">
            <div style="display:flex; gap:8px; margin-bottom:16px;">
              ${Object.values(HORIZON_META)
                .map(
                  (h) => `
                  <button type="button" class="future-tab-btn" data-horizon="${h.key}"
                    style="flex:1; padding:10px 8px; border-radius:10px; font-size:0.88rem; font-weight:700; cursor:pointer;
                           border:1.5px solid ${state.activeHorizon === h.key ? h.color : "var(--border)"};
                           background:${state.activeHorizon === h.key ? "rgba(255,255,255,0.12)" : "transparent"};
                           color:${state.activeHorizon === h.key ? h.color : "var(--text-muted)"};">
                    ${h.label}
                  </button>
                `
                )
                .join("")}
            </div>

            <div id="future-horizon-editor"></div>
          </div>

          <!-- 우측 컬럼: 미래의 내가 보내는 편지 + 실행 확신도 체크 -->
          <div style="display:grid; gap:16px;">
            <div style="padding:20px; border-radius:16px; background:var(--bg-subtle); border:1px solid var(--border);">
              <label for="future-letter" class="serif-heading" style="display:block; font-size:1.02rem; font-weight:700; color:var(--warm-gold); margin-bottom:6px;">
                ✉️ 미래의 ${userName} 님이 오늘의 나에게 보내는 편지
              </label>
              <p style="font-size:0.8rem; color:var(--text-muted); margin-bottom:10px;">
                바라는 모습을 이미 살아가고 있는 미래의 내가 되어, 지금의 나에게 따뜻한 격려와 조언을 건네보세요.
              </p>
              <textarea id="future-letter" rows="5" class="text-input"
                placeholder="예: 안녕, 지금도 충분히 잘 걸어오고 있어. 너무 모든 것을 한꺼번에 해결하려 애쓰지 않아도 괜찮아. 오늘 네가 시작한 작은 루틴이 결국 지금의 나를 만들어 주었단다..."></textarea>
            </div>

            <!-- 실행 마찰도(확신도) 점검 카드 -->
            <div style="padding:18px 20px; border-radius:16px; background:var(--accent-light); border:1px solid rgba(130,203,189,0.35);">
              <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px;">
                <strong style="font-size:0.9rem; color:var(--accent);">⚡ 첫 걸음 실행 확신도 점검</strong>
                <span style="font-size:0.95rem; font-weight:700; color:var(--text-main);">
                  <strong id="future-conf-val" style="color:var(--accent); font-size:1.1rem;">7</strong> / 10점
                </span>
              </div>
              <input type="range" id="future-conf-slider" min="1" max="10" value="7"
                style="width:100%; accent-color:#82cbbd; cursor:pointer; margin-bottom:8px;" />
              <p id="future-conf-feedback" style="font-size:0.84rem; color:var(--text-main);"></p>
            </div>
          </div>
        </div>

        <!-- 자동 관찰 인사이트 박스 -->
        <div style="margin-top:22px; padding:18px 20px; border-radius:16px; background:rgba(255,255,255,0.05); border:1px solid var(--border);">
          <strong style="display:block; font-size:0.9rem; color:var(--accent); margin-bottom:8px;">💡 방향성 &amp; 실행 연결 관찰 포인트</strong>
          <ul id="future-insight-list" style="padding-left:18px; font-size:0.88rem; color:var(--text-main); display:grid; gap:6px;"></ul>
        </div>

        <!-- 하단 성찰 질문 은행 & 대화 메모 -->
        <div style="margin-top:26px; padding-top:24px; border-top:1px solid var(--border); display:grid; gap:18px;">
          <div style="padding:18px 20px; border-radius:16px; background:var(--bg-subtle); border:1px solid var(--border);">
            <div style="display:flex; flex-wrap:wrap; justify-content:space-between; align-items:center; gap:10px; margin-bottom:8px;">
              <span style="font-size:0.8rem; font-weight:700; color:var(--warm-gold);">🧭 성찰 &amp; 코칭 질문 카드</span>
              <button type="button" id="btn-next-fut-q" class="btn btn-outline btn-sm">다른 질문 카드 뽑기 ↻</button>
            </div>
            <p id="fut-active-question" class="serif-heading" style="font-size:1.05rem; color:var(--text-main);">
              “${QUESTION_BANK[0]}”
            </p>
          </div>

          <div>
            <label for="fut-reflection-note" style="display:block; font-size:0.9rem; font-weight:600; margin-bottom:8px;">
              대화 및 성찰 메모
            </label>
            <textarea id="fut-reflection-note" rows="3" class="text-input"
              placeholder="미래의 모습을 그리며 떠오른 감정, 걸림돌을 넘는 방법, 대화에서 나눈 통찰을 기록하세요."></textarea>
          </div>

          <div style="display:grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap:14px;">
            <div>
              <label for="fut-discovery" style="display:block; font-size:0.88rem; font-weight:600; margin-bottom:6px;">
                ✨ 오늘의 핵심 발견 (1줄 요약)
              </label>
              <input type="text" id="fut-discovery" class="text-input" placeholder="예: 내가 바라는 10년 후의 핵심은 외적 규모가 아니라 '지혜와 온기'였음" />
            </div>
            <div>
              <label for="fut-small-step" style="display:block; font-size:0.88rem; font-weight:600; margin-bottom:6px;">
                🌱 오늘 당장 시작할 작은 실험 (Small Step)
              </label>
              <input type="text" id="fut-small-step" class="text-input" placeholder="예: 오늘 저녁 15분 동안 1년 후 목표의 첫 단계 3줄 적기" />
            </div>
          </div>

          ${
            isCoaching
              ? `<div style="padding:16px 18px; border-radius:14px; background:rgba(230,198,138,0.1); border:1px dashed rgba(230,198,138,0.45);">
                   <label for="fut-coach-note" style="display:block; font-size:0.86rem; font-weight:700; color:var(--warm-gold); margin-bottom:6px;">
                     🔒 코치 관찰 메모 (비공개 · PDF 출력 시 포함 여부 선택 가능)
                   </label>
                   <textarea id="fut-coach-note" rows="2" class="text-input"
                     placeholder="내담자가 미래를 묘사할 때의 표정 변화, 실행 확신도 점수의 이면을 기록하세요."></textarea>
                 </div>`
              : ""
          }
        </div>
      </div>
    `;

    renderHorizonEditor();
    refreshVisualAndInsights(linked);
    bindWorkspaceEvents(linked);
  }

  function renderHorizonEditor() {
    const hKey = state.activeHorizon;
    const meta = HORIZON_META[hKey];
    const data = state.horizons[hKey];
    const box = document.getElementById("future-horizon-editor");

    box.innerHTML = `
      <div style="display:grid; gap:14px;">
        <div>
          <span style="font-size:0.8rem; font-weight:700; color:${meta.color};">${meta.label} · ${meta.sub}</span>
          <p style="font-size:0.82rem; color:var(--text-muted); margin-top:2px;">
            이 시기의 나를 대표하는 핵심 키워드 3가지를 적어보세요.
          </p>
        </div>

        <div style="display:grid; grid-template-columns: repeat(3, 1fr); gap:8px;">
          ${[0, 1, 2]
            .map(
              (idx) => `
              <input type="text" class="text-input fut-kw-input" data-idx="${idx}"
                value="${escapeHTML(data.keywords[idx] || "")}"
                placeholder="키워드 ${idx + 1}" style="padding:9px 10px; font-size:0.88rem; text-align:center;" />
            `
            )
            .join("")}
        </div>

        <div>
          <label style="display:block; font-size:0.85rem; font-weight:600; margin-bottom:6px;">
            ${meta.label}의 내가 살아가는 구체적인 장면
          </label>
          <textarea id="fut-scene-input" rows="4" class="text-input"
            placeholder="그 시기의 나는 어디에서, 누구와, 어떤 마음으로 하루를 보내고 있나요?">${escapeHTML(data.scene || "")}</textarea>
        </div>
      </div>
    `;

    const linked = getLinkedContext();

    box.querySelectorAll(".fut-kw-input").forEach((inp) => {
      inp.addEventListener("input", (e) => {
        const idx = Number(e.target.dataset.idx);
        state.horizons[hKey].keywords[idx] = e.target.value;
        refreshVisualAndInsights(linked);
      });
    });

    document.getElementById("fut-scene-input").addEventListener("input", (e) => {
      state.horizons[hKey].scene = e.target.value;
    });
  }

  function refreshVisualAndInsights(linked) {
    document.getElementById("future-roadmap-box").innerHTML = buildFutureHorizonSVG(
      state.horizons,
      state.confidence,
      { isPrint: false }
    );

    const feedbackEl = document.getElementById("future-conf-feedback");
    if (state.confidence < 7) {
      feedbackEl.innerHTML = `<span style="color:var(--warm-gold); font-weight:700;">💡 1/2 크기 제안:</span> 확신도가 7점 미만입니다. 성공 경험을 먼저 쌓을 수 있도록 오늘 할 행동을 절반 크기로 줄여볼까요?`;
    } else {
      feedbackEl.innerHTML = `<span style="color:var(--accent); font-weight:700;">✅ 실행 준비 완료:</span> 충분히 해낼 수 있는 크기입니다. 실행할 요일과 시간만 정해 보세요.`;
    }

    const analysis = analyzeFutureSelf(state.horizons, state.confidence, state.smallStep, linked);
    document.getElementById("future-insight-list").innerHTML = analysis.insights
      .map((txt) => `<li>${escapeHTML(txt)}</li>`)
      .join("");
  }

  function bindWorkspaceEvents(linked) {
    document.querySelectorAll(".future-tab-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.activeHorizon = btn.dataset.horizon;
        document.querySelectorAll(".future-tab-btn").forEach((b) => {
          const h = HORIZON_META[b.dataset.horizon];
          const active = b.dataset.horizon === state.activeHorizon;
          b.style.borderColor = active ? h.color : "var(--border)";
          b.style.background = active ? "rgba(255,255,255,0.12)" : "transparent";
          b.style.color = active ? h.color : "var(--text-muted)";
        });
        renderHorizonEditor();
      });
    });

    document.getElementById("future-letter").addEventListener("input", (e) => {
      state.letterFromFuture = e.target.value;
    });

    const confSlider = document.getElementById("future-conf-slider");
    confSlider.addEventListener("input", () => {
      state.confidence = Number(confSlider.value);
      document.getElementById("future-conf-val").textContent = state.confidence;
      refreshVisualAndInsights(linked);
    });

    document.getElementById("btn-next-fut-q").addEventListener("click", () => {
      state.questionIdx = (state.questionIdx + 1) % QUESTION_BANK.length;
      document.getElementById("fut-active-question").textContent = `“${QUESTION_BANK[state.questionIdx]}”`;
    });

    document.getElementById("fut-reflection-note").addEventListener("input", (e) => {
      state.reflectionNote = e.target.value;
    });
    document.getElementById("fut-discovery").addEventListener("input", (e) => {
      state.discovery = e.target.value;
    });
    document.getElementById("fut-small-step").addEventListener("input", (e) => {
      state.smallStep = e.target.value;
      refreshVisualAndInsights(linked);
    });

    const coachEl = document.getElementById("fut-coach-note");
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
    const horizons = session?.data?.horizons || state.horizons;
    const confidence = session?.data?.confidence ?? state.confidence;
    const letter = session?.data?.letterFromFuture ?? state.letterFromFuture;
    const svgHTML = buildFutureHorizonSVG(horizons, confidence, { isPrint: true });

    const horizonRows = ["y1", "y3", "y10"]
      .map((key) => {
        const meta = HORIZON_META[key];
        const h = horizons[key] || { keywords: [], scene: "" };
        const kws = (h.keywords || []).filter(Boolean).join(" · ") || "—";
        return `
          <tr>
            <td style="font-weight:700; color:${meta.printColor};">${meta.label}</td>
            <td><strong>${escapeHTML(kws)}</strong></td>
            <td>${escapeHTML(h.scene || "—")}</td>
          </tr>
        `;
      })
      .join("");

    const letterBlock = letter
      ? `
        <div style="margin-top:8pt; padding:8pt 10pt; border-radius:6pt; background:#f7f5ef; border:1pt solid #dfd6c3;">
          <div style="font-size:8pt; font-weight:700; color:#8c6628; margin-bottom:3pt;">✉️ 미래의 내가 오늘의 나에게 보낸 편지</div>
          <div style="font-size:8.8pt; line-height:1.5; color:#232826;">${escapeHTML(letter).replace(/\n/g, "<br/>")}</div>
        </div>
      `
      : "";

    return `
      <div>
        <div style="margin-bottom:8pt;">${svgHTML}</div>
        <table class="print-data-table">
          <thead>
            <tr style="background:#eef3f1;">
              <th style="width:14%;">시점</th>
              <th style="width:28%;">핵심 키워드</th>
              <th>바라는 미래의 장면</th>
            </tr>
          </thead>
          <tbody>${horizonRows}</tbody>
        </table>
        ${letterBlock}
      </div>
    `;
  }

  /* ---------------------------------------------------------
     6. 로컬 DB 저장용 페이로드 반환
  --------------------------------------------------------- */
  function getSessionPayload() {
    const linked = getLinkedContext();
    const analysis = analyzeFutureSelf(state.horizons, state.confidence, state.smallStep, linked);
    return {
      sessionId: state.sessionId,
      userName: AppState.userName,
      mode: AppState.mode,
      emotion: AppState.selectedEmotion,
      toolType: "future",
      toolLabel: "My Future Self (미래의 나)",
      data: {
        horizons: structuredClone(state.horizons),
        letterFromFuture: state.letterFromFuture,
        confidence: state.confidence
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
      printVisualHTML: getPrintVisualHTML({
        data: {
          horizons: state.horizons,
          confidence: state.confidence,
          letterFromFuture: state.letterFromFuture
        }
      })
    };
  }

  window.MyLifeTools = window.MyLifeTools || {};
  window.MyLifeTools.future = {
    toolType: "future",
    mount,
    getSessionPayload,
    getPrintVisualHTML
  };
})();