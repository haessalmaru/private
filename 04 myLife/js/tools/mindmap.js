/**
 * my life — Tool 02: Mind Map (뇌 구조도 버전)
 * Created by Monk studio · v1.0.0
 */

(function () {
  const TAG_META = {
    energizing: {
      label: "충전·기대",
      color: "#82cbbd",
      fill: "rgba(130, 203, 189, 0.24)",
      printColor: "#265c4b",
      printFill: "rgba(38, 92, 75, 0.14)"
    },
    neutral: {
      label: "중립·일상",
      color: "#e6c68a",
      fill: "rgba(230, 198, 138, 0.22)",
      printColor: "#9c671d",
      printFill: "rgba(156, 103, 29, 0.12)"
    },
    draining: {
      label: "부담·걱정",
      color: "#e58b84",
      fill: "rgba(229, 139, 132, 0.24)",
      printColor: "#b0433b",
      printFill: "rgba(176, 67, 59, 0.14)"
    }
  };

  // 뇌 실루엣 내부(x: 185~435, y: 95~315)에 자연스럽게 배치된 초기 생각 구획
  const DEFAULT_BUBBLES = [
    { id: "b1", label: "새로운 프로젝트 방향", weight: 5, tag: "energizing", reason: "의미 있는 성과를 만들고 싶은 기대감", x: 305, y: 195 },
    { id: "b2", label: "건강·체력 관리", weight: 2, tag: "draining", reason: "운동 시간을 꾸준히 확보하지 못해 신경 쓰임", x: 392, y: 145 },
    { id: "b3", label: "가족과의 주말 시간", weight: 4, tag: "energizing", reason: "함께 대화하고 쉬는 시간이 필요함", x: 222, y: 175 },
    { id: "b4", label: "일정·업무 조율", weight: 3, tag: "neutral", reason: "우선순위를 정리해 여유를 만들고 싶음", x: 345, y: 278 }
  ];

  const QUESTION_BANK = [
    "뇌 구조도에서 가장 넓은 면적을 차지한 영역은 지금 나의 에너지를 채워주고 있나요, 아니면 소모시키고 있나요?",
    "부담·걱정으로 표시된 생각 중 '내가 직접 통제할 수 있는 부분'과 '내려놓아야 할 부분'은 어떻게 나뉘나요?",
    "뇌의 한구석에 작게 자리 잡았거나, 아예 빠져 있어서 챙겨주고 싶은 주제는 무엇인가요?",
    "머릿속 공간을 가장 많이 차지하는 생각 하나를 잠시 옆으로 비켜둔다면, 어떤 새로운 생각이 떠오를까요?",
    "이 뇌 구조도를 내가 원하는 이상적인 비율로 다시 그린다면, 어떤 영역을 넓히고 어떤 영역을 줄이고 싶나요?",
    "지금 이 사람의 뇌 구조도를 제3자의 시선으로 바라볼 때, 가장 먼저 건네고 싶은 한마디는 무엇인가요?"
  ];

  let state = {
    sessionId: null,
    bubbles: structuredClone(DEFAULT_BUBBLES),
    selectedId: null,
    questionIdx: 0,
    reflectionNote: "",
    discovery: "",
    smallStep: "",
    coachNote: ""
  };

  /* ---------------------------------------------------------
     1. 몽글몽글한 뇌 주름(구름 모양) SVG Path 생성기
  --------------------------------------------------------- */
  function createBrainLobePath(cx, cy, baseR, seedNum = 1) {
    const bumps = baseR >= 44 ? 12 : 9;
    const steps = bumps * 4;
    const pts = [];

    for (let i = 0; i < steps; i++) {
      const theta = (Math.PI * 2 * i) / steps;
      // 몽글몽글한 구름/뇌 주름 굴곡 계산
      const lobeWave = Math.abs(Math.sin((bumps / 2) * theta + seedNum));
      const organicJitter = Math.cos(3 * theta + seedNum * 1.7) * 0.06;
      const r = baseR * (0.86 + 0.18 * lobeWave + organicJitter);
      // 뇌 형태에 어울리도록 가로로 살짝 넓게(1.12배)
      const px = cx + r * 1.12 * Math.cos(theta);
      const py = cy + r * 0.94 * Math.sin(theta);
      pts.push([+px.toFixed(1), +py.toFixed(1)]);
    }

    let d = `M ${pts[0][0]} ${pts[0][1]}`;
    for (let i = 0; i < pts.length; i++) {
      const curr = pts[i];
      const next = pts[(i + 1) % pts.length];
      const midX = +((curr[0] + next[0]) / 2).toFixed(1);
      const midY = +((curr[1] + next[1]) / 2).toFixed(1);
      d += ` Q ${curr[0]} ${curr[1]} ${midX} ${midY}`;
    }
    d += " Z";
    return d;
  }

  /* ---------------------------------------------------------
     2. 자동 관찰 & 인사이트 분석 엔진
  --------------------------------------------------------- */
  function analyzeMindMap(bubbles) {
    if (!bubbles || bubbles.length === 0) {
      return {
        totalWeight: 0,
        ranked: [],
        tagRatio: { energizing: 0, neutral: 0, draining: 0 },
        insights: ["아직 추가된 생각 영역이 없습니다. 머릿속에 떠오르는 키워드를 3~6개 정도 추가해 보세요."]
      };
    }

    const totalWeight = bubbles.reduce((sum, b) => sum + b.weight, 0);
    const ranked = bubbles
      .map((b) => ({
        ...b,
        share: Math.round((b.weight / totalWeight) * 100)
      }))
      .sort((a, b) => b.weight - a.weight);

    const tagSums = { energizing: 0, neutral: 0, draining: 0 };
    bubbles.forEach((b) => {
      tagSums[b.tag] = (tagSums[b.tag] || 0) + b.weight;
    });

    const tagRatio = {
      energizing: Math.round((tagSums.energizing / totalWeight) * 100),
      neutral: Math.round((tagSums.neutral / totalWeight) * 100),
      draining: Math.round((tagSums.draining / totalWeight) * 100)
    };

    const insights = [];
    const top1 = ranked[0];
    const top2 = ranked[1];

    if (top2) {
      insights.push(
        `현재 뇌 공간의 약 ${top1.share + top2.share}%를 '${top1.label}(${top1.share}%)'과 '${top2.label}(${top2.share}%)'이 점유하고 있습니다.`
      );
    } else {
      insights.push(`현재 머릿속 생각의 중심은 '${top1.label}(${top1.share}%)'에 자리하고 있습니다.`);
    }

    insights.push(
      `에너지 성격 분포: 충전·기대 ${tagRatio.energizing}% / 중립·일상 ${tagRatio.neutral}% / 부담·걱정 ${tagRatio.draining}%`
    );

    if (tagRatio.draining >= 50) {
      insights.push(
        "코칭 팁: 부담·걱정 영역이 뇌의 절반 이상을 차지하고 있습니다. 각 항목 옆의 '이유'를 보며 오늘 통제할 수 있는 작은 행동 1가지만 분리해 보세요."
      );
    } else if (bubbles.length >= 7) {
      insights.push(
        `코칭 팁: 총 ${bubbles.length}개의 생각이 동시에 활성화되어 있습니다. 이번 주에 잠시 보류해 둘 영역 2개를 골라 머릿속 여백을 만들어 보세요.`
      );
    } else {
      insights.push(
        "코칭 팁: 각 생각 구획이 내 머릿속에 자리 잡은 '이유'를 소리 내어 읽어보며, 진짜 내 욕구가 담긴 핵심 키워드를 연결해 보세요."
      );
    }

    return { totalWeight, ranked, tagRatio, insights };
  }

  /* ---------------------------------------------------------
     3. 옆모습 두상 + 뇌 주름 구조도 SVG 생성 (화면 & A4 인쇄 공용)
  --------------------------------------------------------- */
  function buildMindMapSVG(bubbles, options = { isPrint: false, selectedId: null }) {
    const isPrint = options.isPrint;
    const width = 640;
    const height = 430;
    const totalWeight = bubbles.reduce((s, b) => s + b.weight, 0) || 1;
    const userName = escapeHTML(AppState.userName || "나");

    const headStroke = isPrint ? "#232a28" : "rgba(235, 244, 247, 0.78)";
    const brainOutline = isPrint ? "#4d5c57" : "rgba(130, 203, 189, 0.42)";
    const brainBgFill = isPrint ? "#f4f7f6" : "rgba(255, 255, 255, 0.04)";
    const titleFill = isPrint ? "#161d1b" : "#f3f7f9";
    const subFill = isPrint ? "#4a5753" : "#b8cad3";

    // 옆모습 두상 외곽선 (왼쪽을 바라보는 얼굴 실루엣)
    const headSilhouettePath = `
      M 185 385
      L 196 318
      C 172 315, 152 308, 148 292
      C 146 283, 152 276, 150 270
      C 144 264, 145 256, 151 251
      C 142 246, 128 242, 126 232
      C 124 222, 142 204, 152 186
      C 148 164, 154 134, 174 106
      C 206 62, 272 44, 342 54
      C 418 65, 466 122, 464 198
      C 462 254, 434 298, 392 324
      L 398 385
    `;

    // 뇌 주름 구획들이 담기는 내부 뇌 영역 경로
    const brainCavityPath = `
      M 176 184
      C 168 136, 204 76, 286 68
      C 368 60, 442 104, 444 186
      C 446 246, 404 294, 346 306
      C 312 313, 284 300, 266 284
      C 242 288, 210 276, 194 250
      C 182 230, 179 206, 176 184 Z
    `;

    const lobesAndLabels = bubbles
      .map((b, idx) => {
        const meta = TAG_META[b.tag] || TAG_META.neutral;
        const baseR = 20 + b.weight * 7.2;
        const share = Math.round((b.weight / totalWeight) * 100);
        const isSelected = !isPrint && options.selectedId === b.id;

        const stroke = isPrint ? meta.printColor : meta.color;
        const fill = isPrint ? meta.printFill : meta.fill;
        const lobePath = createBrainLobePath(b.x, b.y, baseR, idx + 1.5);

        // 크기가 작으면(1~2) 바깥쪽 여백으로 지시선(Callout)을 빼서 표기, 크면(3~5) 구획 내부에 표기
        const useCallout = b.weight <= 2;

        let labelMarkup = "";
        if (!useCallout) {
          const lines = splitLabelLines(b.label, b.weight >= 4 ? 9 : 7);
          const line1 = lines[0];
          const line2 = lines[1] || "";
          labelMarkup = `
            <text x="${b.x}" y="${line2 ? b.y - 10 : b.y - 3}" text-anchor="middle" dominant-baseline="middle"
                  font-size="${b.weight >= 4 ? "12" : "10.5"}" font-weight="700" fill="${titleFill}">
              ${escapeHTML(line1)}
            </text>
            ${
              line2
                ? `<text x="${b.x}" y="${b.y + 4}" text-anchor="middle" dominant-baseline="middle"
                         font-size="${b.weight >= 4 ? "11.5" : "10"}" font-weight="700" fill="${titleFill}">
                     ${escapeHTML(line2)}
                   </text>`
                : ""
            }
            <text x="${b.x}" y="${line2 ? b.y + 18 : b.y + 12}" text-anchor="middle" dominant-baseline="middle"
                  font-size="9.5" font-weight="600" fill="${subFill}">
              ${share}%
            </text>
          `;
        } else {
          // 두상 중심(310) 기준 왼쪽/오른쪽 바깥 여백으로 지시선 뻗기
          const goRight = b.x >= 305;
          const endX = goRight ? 495 : 115;
          const endY = Math.max(68, Math.min(355, b.y + (b.y < 190 ? -18 : 18)));
          const ctrlX = goRight ? b.x + 55 : b.x - 55;
          const anchor = goRight ? "start" : "end";
          const textX = goRight ? endX + 6 : endX - 6;

          labelMarkup = `
            <circle cx="${b.x}" cy="${b.y}" r="3.2" fill="${stroke}" />
            <path d="M ${b.x} ${b.y} Q ${ctrlX} ${endY} ${endX} ${endY}"
                  fill="none" stroke="${stroke}" stroke-width="1.3" stroke-dasharray="3,2" />
            <text x="${textX}" y="${endY - 5}" text-anchor="${anchor}" dominant-baseline="middle"
                  font-size="11" font-weight="700" fill="${titleFill}">
              ${escapeHTML(b.label)}
            </text>
            <text x="${textX}" y="${endY + 9}" text-anchor="${anchor}" dominant-baseline="middle"
                  font-size="9.5" font-weight="600" fill="${subFill}">
              크기 ${b.weight} (${share}%)
            </text>
          `;
        }

        return `
          <g class="mind-node" data-id="${b.id}" style="cursor:${isPrint ? "default" : "grab"};">
            <path d="${lobePath}" fill="${fill}" stroke="${stroke}"
                  stroke-width="${isSelected ? 2.8 : 1.8}"
                  ${isSelected ? 'stroke-dasharray="5,3"' : ""} />
            ${labelMarkup}
          </g>
        `;
      })
      .join("");

    return `
      <svg id="${isPrint ? "mindmap-print-svg" : "mindmap-live-svg"}" viewBox="0 0 ${width} ${height}"
           width="100%" style="max-width:${width}px; height:auto; display:block; margin:0 auto; touch-action:none; user-select:none;">
        <!-- 제목 타이틀 배지 -->
        <text x="24" y="34" font-family="Noto Serif KR, Georgia, serif" font-size="15" font-weight="700" fill="${titleFill}">
          ${userName}의 두뇌 구조도
        </text>
        <text x="24" y="52" font-size="10" fill="${subFill}">
          드래그하여 생각 구획 위치 이동 가능
        </text>

        <!-- 옆모습 두상 외곽선 -->
        <path d="${headSilhouettePath}" fill="none" stroke="${headStroke}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" />

        <!-- 뇌 내부 배경 영역 -->
        <path d="${brainCavityPath}" fill="${brainBgFill}" stroke="${brainOutline}" stroke-width="1.4" stroke-dasharray="4,3" />

        <!-- 유기적 뇌 주름 구획 + 지시선 라벨 -->
        ${lobesAndLabels}
      </svg>
    `;
  }

  function splitLabelLines(text, maxChars) {
    if (text.length <= maxChars) return [text];
    const spaceIdx = text.lastIndexOf(" ", maxChars);
    if (spaceIdx > 2) {
      return [text.slice(0, spaceIdx), text.slice(spaceIdx + 1)];
    }
    return [text.slice(0, maxChars), text.slice(maxChars, maxChars * 2)];
  }

  /* ---------------------------------------------------------
     4. 워크스페이스 렌더링 및 인터랙션
  --------------------------------------------------------- */
  function mount(container) {
    state = {
      sessionId: null,
      bubbles: structuredClone(DEFAULT_BUBBLES),
      selectedId: DEFAULT_BUBBLES[0].id,
      questionIdx: 0,
      reflectionNote: "",
      discovery: "",
      smallStep: "",
      coachNote: ""
    };

    const isCoaching = AppState.mode === "coaching";

    container.innerHTML = `
      <div class="mindmap-workspace">
        <!-- 상단 헤더 & 범례 -->
        <div style="display:flex; flex-wrap:wrap; justify-content:space-between; align-items:flex-end; gap:12px; padding-bottom:18px; border-bottom:1px solid var(--border); margin-bottom:24px;">
          <div>
            <span style="font-size:0.75rem; font-weight:700; letter-spacing:0.12em; color:var(--accent);">01 · AWARENESS</span>
            <h2 class="serif-heading" style="font-size:1.65rem; margin-top:4px;">Mind Map (두뇌 구조도)</h2>
            <p style="color:var(--text-muted); font-size:0.9rem; margin-top:4px;">
              지금 머릿속을 차지한 생각의 <strong>면면적(크기 1~5)</strong>과 <strong>이유</strong>를 뇌 구조도로 펼쳐 봅니다. 작은 생각(1~2)은 바깥 지시선으로 표시됩니다.
            </p>
          </div>
          <div style="display:flex; flex-wrap:wrap; gap:12px; font-size:0.84rem;">
            ${Object.entries(TAG_META)
              .map(
                ([, meta]) => `
                <span style="display:inline-flex; align-items:center; gap:6px;">
                  <i style="width:11px; height:11px; border-radius:50%; background:${meta.color}; display:inline-block;"></i>
                  ${meta.label}
                </span>
              `
              )
              .join("")}
          </div>
        </div>

        <!-- 메인 2단 그리드 -->
        <div style="display:grid; grid-template-columns: repeat(auto-fit, minmax(340px, 1fr)); gap:26px; align-items:start;">
          <!-- 좌측 컬럼: 두뇌 구조도 캔버스 + 인사이트 -->
          <div>
            <div id="mindmap-canvas-box" style="padding:12px; border-radius:16px; background:rgba(10,18,25,0.42); border:1px solid var(--border);"></div>

            <div style="margin-top:18px; padding:18px 20px; border-radius:16px; background:var(--accent-light); border:1px solid rgba(130,203,189,0.35);">
              <strong style="display:block; font-size:0.9rem; color:var(--accent); margin-bottom:8px;">💡 실시간 두뇌 점유율 &amp; 에너지 관찰</strong>
              <ul id="mindmap-insight-list" style="padding-left:18px; font-size:0.88rem; color:var(--text-main); display:grid; gap:6px;"></ul>
            </div>
          </div>

          <!-- 우측 컬럼: 새 생각 추가 & 목록 -->
          <div style="display:grid; gap:16px;">
            <div style="padding:18px; border-radius:16px; background:var(--bg-subtle); border:1px solid var(--border);">
              <strong style="display:block; font-size:0.94rem; margin-bottom:12px;">+ 새로운 생각 영역 추가</strong>

              <div style="display:grid; gap:10px;">
                <input type="text" id="mm-new-label" class="text-input" placeholder="생각 키워드 (예: 이직 준비, 부모님 건강, 수면 부족)" />

                <div style="display:grid; grid-template-columns: 1fr 1fr; gap:10px;">
                  <div>
                    <label style="display:block; font-size:0.8rem; color:var(--text-muted); margin-bottom:4px;">
                      생각의 크기: <strong id="mm-new-weight-val" style="color:var(--accent);">3</strong> / 5
                    </label>
                    <input type="range" id="mm-new-weight" min="1" max="5" value="3" style="width:100%; accent-color:#82cbbd;" />
                  </div>
                  <div>
                    <label style="display:block; font-size:0.8rem; color:var(--text-muted); margin-bottom:4px;">에너지 성격</label>
                    <select id="mm-new-tag" class="text-input" style="padding:8px 10px; font-size:0.88rem; background:rgba(255,255,255,0.12);">
                      <option value="energizing" style="color:#111;">🌿 충전·기대</option>
                      <option value="neutral" style="color:#111;">☀️ 중립·일상</option>
                      <option value="draining" style="color:#111;">🌫️ 부담·걱정</option>
                    </select>
                  </div>
                </div>

                <input type="text" id="mm-new-reason" class="text-input" placeholder="이 생각이 머릿속에 자리 잡은 이유 (선택)" />

                <button type="button" id="btn-add-bubble" class="btn btn-primary btn-sm" style="width:100%; padding:11px;">
                  두뇌 구조도에 추가하기
                </button>
              </div>
            </div>

            <div>
              <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px;">
                <strong style="font-size:0.9rem;">현재 머릿속 생각 목록 (<span id="mm-count">0</span>개)</strong>
                <span style="font-size:0.78rem; color:var(--text-muted);">크기·이유 즉시 수정 가능</span>
              </div>
              <div id="mm-bubble-list" style="display:grid; gap:10px; max-height:360px; overflow-y:auto; padding-right:4px;"></div>
            </div>
          </div>
        </div>

        <!-- 하단 성찰 질문 은행 & 대화 메모 -->
        <div style="margin-top:28px; padding-top:24px; border-top:1px solid var(--border); display:grid; gap:18px;">
          <div style="padding:18px 20px; border-radius:16px; background:var(--bg-subtle); border:1px solid var(--border);">
            <div style="display:flex; flex-wrap:wrap; justify-content:space-between; align-items:center; gap:10px; margin-bottom:8px;">
              <span style="font-size:0.8rem; font-weight:700; color:var(--warm-gold);">🧭 성찰 &amp; 코칭 질문 카드</span>
              <button type="button" id="btn-next-mm-q" class="btn btn-outline btn-sm">다른 질문 카드 뽑기 ↻</button>
            </div>
            <p id="mm-active-question" class="serif-heading" style="font-size:1.05rem; color:var(--text-main);">
              “${QUESTION_BANK[0]}”
            </p>
          </div>

          <div>
            <label for="mm-reflection-note" style="display:block; font-size:0.9rem; font-weight:600; margin-bottom:8px;">
              대화 및 성찰 메모
            </label>
            <textarea id="mm-reflection-note" rows="3" class="text-input"
              placeholder="가장 넓은 뇌 영역을 보며 느낀 점, 각 생각이 연결되는 흐름, 대화에서 나온 통찰을 적어보세요."></textarea>
          </div>

          <div style="display:grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap:14px;">
            <div>
              <label for="mm-discovery" style="display:block; font-size:0.88rem; font-weight:600; margin-bottom:6px;">
                ✨ 오늘의 핵심 발견 (1줄 요약)
              </label>
              <input type="text" id="mm-discovery" class="text-input" placeholder="예: 걱정이라 여겼던 일의 본질이 사실은 성장에 대한 기대였음" />
            </div>
            <div>
              <label for="mm-small-step" style="display:block; font-size:0.88rem; font-weight:600; margin-bottom:6px;">
                🌱 다음 회기까지 해볼 작은 실험 (Small Step)
              </label>
              <input type="text" id="mm-small-step" class="text-input" placeholder="예: 매일 아침 10분 가장 큰 영역의 첫 실행 과제만 종이에 적기" />
            </div>
          </div>

          ${
            isCoaching
              ? `<div style="padding:16px 18px; border-radius:14px; background:rgba(230,198,138,0.1); border:1px dashed rgba(230,198,138,0.45);">
                   <label for="mm-coach-note" style="display:block; font-size:0.86rem; font-weight:700; color:var(--warm-gold); margin-bottom:6px;">
                     🔒 코치 관찰 메모 (비공개 · PDF 출력 시 포함 여부 선택 가능)
                   </label>
                   <textarea id="mm-coach-note" rows="2" class="text-input"
                     placeholder="내담자가 영역 크기를 키우거나 줄일 때 보인 반응, 반복된 언어를 기록하세요."></textarea>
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
    renderBubbleList();
    renderInsights();
  }

  function renderCanvas() {
    const box = document.getElementById("mindmap-canvas-box");
    box.innerHTML = buildMindMapSVG(state.bubbles, { isPrint: false, selectedId: state.selectedId });
    attachDragHandlers();
  }

  /* ---------------------------------------------------------
     5. 뇌 주름 구획 드래그 이동 (뇌 영역 내부 범위 제한)
  --------------------------------------------------------- */
  function attachDragHandlers() {
    const svg = document.getElementById("mindmap-live-svg");
    if (!svg) return;

    let draggingBubble = null;

    const toSVGCoords = (clientX, clientY) => {
      const rect = svg.getBoundingClientRect();
      return {
        x: Math.max(195, Math.min(420, ((clientX - rect.left) / rect.width) * 640)),
        y: Math.max(95, Math.min(295, ((clientY - rect.top) / rect.height) * 430))
      };
    };

    svg.querySelectorAll(".mind-node").forEach((nodeEl) => {
      nodeEl.addEventListener("pointerdown", (e) => {
        e.preventDefault();
        const id = nodeEl.dataset.id;
        state.selectedId = id;
        draggingBubble = state.bubbles.find((b) => b.id === id) || null;
        nodeEl.setPointerCapture(e.pointerId);
        renderBubbleList();
      });

      nodeEl.addEventListener("pointermove", (e) => {
        if (!draggingBubble) return;
        const pt = toSVGCoords(e.clientX, e.clientY);
        draggingBubble.x = Math.round(pt.x);
        draggingBubble.y = Math.round(pt.y);
        renderCanvas();
      });

      nodeEl.addEventListener("pointerup", () => {
        draggingBubble = null;
      });
    });
  }

  function renderBubbleList() {
    const listEl = document.getElementById("mm-bubble-list");
    const countEl = document.getElementById("mm-count");
    countEl.textContent = state.bubbles.length;

    const totalWeight = state.bubbles.reduce((s, b) => s + b.weight, 0) || 1;

    listEl.innerHTML = state.bubbles
      .map((b) => {
        const meta = TAG_META[b.tag] || TAG_META.neutral;
        const share = Math.round((b.weight / totalWeight) * 100);
        const isSelected = state.selectedId === b.id;

        return `
          <div style="padding:12px 14px; border-radius:12px; background:var(--bg-subtle); border:1.5px solid ${isSelected ? meta.color : "var(--border)"};">
            <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; margin-bottom:6px;">
              <div style="display:flex; align-items:center; gap:8px;">
                <span style="width:10px; height:10px; border-radius:50%; background:${meta.color};"></span>
                <strong style="font-size:0.93rem;">${escapeHTML(b.label)}</strong>
                <span style="font-size:0.76rem; color:var(--text-muted);">(${meta.label} · ${share}%)</span>
              </div>
              <button type="button" class="btn-del-bubble btn-text" data-id="${b.id}" style="color:#e58b84; text-decoration:none;">삭제</button>
            </div>

            <div style="display:grid; grid-template-columns: 110px 1fr; gap:10px; align-items:center;">
              <div style="font-size:0.78rem; color:var(--text-muted);">
                크기: <strong style="color:var(--text-main);">${b.weight}</strong>
                <input type="range" min="1" max="5" value="${b.weight}" data-id="${b.id}" class="mm-item-weight"
                  style="width:100%; accent-color:${meta.color}; cursor:pointer;" />
              </div>
              <input type="text" value="${escapeHTML(b.reason)}" data-id="${b.id}" class="text-input mm-item-reason"
                placeholder="이유를 입력하세요" style="padding:7px 10px; font-size:0.84rem;" />
            </div>
          </div>
        `;
      })
      .join("");

    listEl.querySelectorAll(".mm-item-weight").forEach((slider) => {
      slider.addEventListener("input", (e) => {
        const target = state.bubbles.find((b) => b.id === e.target.dataset.id);
        if (target) {
          target.weight = Number(e.target.value);
          renderCanvas();
          renderInsights();
        }
      });
      slider.addEventListener("change", () => renderBubbleList());
    });

    listEl.querySelectorAll(".mm-item-reason").forEach((input) => {
      input.addEventListener("input", (e) => {
        const target = state.bubbles.find((b) => b.id === e.target.dataset.id);
        if (target) target.reason = e.target.value;
      });
    });

    listEl.querySelectorAll(".btn-del-bubble").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.bubbles = state.bubbles.filter((b) => b.id !== btn.dataset.id);
        refreshAll();
      });
    });
  }

  function renderInsights() {
    const analysis = analyzeMindMap(state.bubbles);
    document.getElementById("mindmap-insight-list").innerHTML = analysis.insights
      .map((txt) => `<li>${escapeHTML(txt)}</li>`)
      .join("");
  }

  function bindWorkspaceEvents() {
    const newWeightSlider = document.getElementById("mm-new-weight");
    const newWeightVal = document.getElementById("mm-new-weight-val");
    newWeightSlider.addEventListener("input", () => {
      newWeightVal.textContent = newWeightSlider.value;
    });

    const addBubble = () => {
      const labelInput = document.getElementById("mm-new-label");
      const reasonInput = document.getElementById("mm-new-reason");
      const tagSelect = document.getElementById("mm-new-tag");
      const label = labelInput.value.trim();

      if (!label) {
        labelInput.focus();
        return;
      }

      // 뇌 윤곽 내부에 고르게 배치
      const angle = (state.bubbles.length * 1.25) % (Math.PI * 2);
      const x = Math.round(310 + Math.cos(angle) * 75);
      const y = Math.round(190 + Math.sin(angle) * 65);

      const newItem = {
        id: "b_" + Date.now(),
        label,
        weight: Number(newWeightSlider.value),
        tag: tagSelect.value,
        reason: reasonInput.value.trim(),
        x,
        y
      };

      state.bubbles.push(newItem);
      state.selectedId = newItem.id;

      labelInput.value = "";
      reasonInput.value = "";
      refreshAll();
    };

    document.getElementById("btn-add-bubble").addEventListener("click", addBubble);
    document.getElementById("mm-new-label").addEventListener("keydown", (e) => {
      if (e.key === "Enter") addBubble();
    });

    document.getElementById("btn-next-mm-q").addEventListener("click", () => {
      state.questionIdx = (state.questionIdx + 1) % QUESTION_BANK.length;
      document.getElementById("mm-active-question").textContent = `“${QUESTION_BANK[state.questionIdx]}”`;
    });

    document.getElementById("mm-reflection-note").addEventListener("input", (e) => {
      state.reflectionNote = e.target.value;
    });
    document.getElementById("mm-discovery").addEventListener("input", (e) => {
      state.discovery = e.target.value;
    });
    document.getElementById("mm-small-step").addEventListener("input", (e) => {
      state.smallStep = e.target.value;
    });

    const coachEl = document.getElementById("mm-coach-note");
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
    const bubbles = session?.data?.bubbles || state.bubbles;
    const totalWeight = bubbles.reduce((s, b) => s + b.weight, 0) || 1;
    const svgHTML = buildMindMapSVG(bubbles, { isPrint: true });

    const rowsHTML = [...bubbles]
      .sort((a, b) => b.weight - a.weight)
      .map((b) => {
        const meta = TAG_META[b.tag] || TAG_META.neutral;
        const share = Math.round((b.weight / totalWeight) * 100);
        return `
          <tr>
            <td><strong>${escapeHTML(b.label)}</strong></td>
            <td style="text-align:center;">${meta.label}</td>
            <td style="text-align:center;">${b.weight} / 5 (${share}%)</td>
            <td>${escapeHTML(b.reason || "—")}</td>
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
              <th style="width:24%;">생각 영역</th>
              <th style="width:14%; text-align:center;">성격</th>
              <th style="width:18%; text-align:center;">크기 (점유율)</th>
              <th>머릿속에 자리 잡은 이유</th>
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
    const analysis = analyzeMindMap(state.bubbles);
    return {
      sessionId: state.sessionId,
      userName: AppState.userName,
      mode: AppState.mode,
      emotion: AppState.selectedEmotion,
      toolType: "mindmap",
      toolLabel: "Mind Map (두뇌 구조도)",
      data: {
        bubbles: structuredClone(state.bubbles),
        tagRatio: analysis.tagRatio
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
      printVisualHTML: getPrintVisualHTML({ data: { bubbles: state.bubbles } })
    };
  }

  window.MyLifeTools = window.MyLifeTools || {};
  window.MyLifeTools.mindmap = {
    toolType: "mindmap",
    mount,
    getSessionPayload,
    getPrintVisualHTML
  };
})();