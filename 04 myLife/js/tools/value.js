/**
 * my life — Tool 04: My Value (핵심 가치)
 * Created by Monk studio · v1.0.0
 */

(function () {
  const VALUE_DICTIONARY = [
    {
      category: "성취·탁월성",
      color: "#82cbbd",
      words: ["성장", "탁월함", "전문성", "도전", "몰입", "창의성", "책임감", "실행력", "배움"]
    },
    {
      category: "관계·연결",
      color: "#e6c68a",
      words: ["사랑", "가족", "신뢰", "공감", "존중", "우정", "소통", "화합", "배려"]
    },
    {
      category: "자유·자율",
      color: "#8ab8e6",
      words: ["자유", "자율성", "독립", "주체성", "유연함", "모험", "다양성", "여유", "선택권"]
    },
    {
      category: "내면·평온",
      color: "#b7a6e6",
      words: ["평온", "진정성", "정직", "감사", "균형", "건강", "지혜", "단순함", "자기이해"]
    },
    {
      category: "기여·의미",
      color: "#e59d84",
      words: ["기여", "이타심", "정의", "영향력", "나눔", "사명감", "리더십", "봉사", "유산"]
    }
  ];

  const QUESTION_BANK = [
    "선별한 Top 3 핵심 가치는 최근 한 달간 내가 쓴 '시간'과 '에너지'에 얼마나 충실히 반영되어 있나요?",
    "두 가지 핵심 가치가 현실에서 서로 충돌할 때(예: 성취 vs 가족, 자유 vs 안정), 나는 주로 어떤 기준으로 선택하나요?",
    "Top 3 가치 중 현재 일상 일치도 점수가 가장 낮은 항목을 내일 당장 +1점 올린다면 어떤 행동을 하게 될까요?",
    "이 3가지 가치가 내 삶의 나침반이 되어주었던 과거의 결정적인 순간이 있다면 언제였나요?",
    "후보군에서 마지막까지 고민하다 내려놓은 가치가 있다면 무엇이고, 그 가치는 지금 내 삶에서 어떤 의미를 갖나요?",
    "10년 뒤 사람들이 나를 어떤 가치를 살아낸 사람으로 기억해 주길 바라나요?"
  ];

  let state = {
    sessionId: null,
    candidates: ["성장", "가족", "자율성", "평온", "기여", "진정성"],
    top3: [
      { word: "성장", definition: "어제보다 깊어지고 새로운 시야를 넓혀가는 과정", alignment: 7 },
      { word: "가족", definition: "서로의 존재를 지지하며 따뜻한 시간을 나누는 울타리", alignment: 6 },
      { word: "평온", definition: "외부의 속도 속에서도 내면의 중심을 잃지 않는 상태", alignment: 5 }
    ],
    questionIdx: 0,
    reflectionNote: "",
    discovery: "",
    smallStep: "",
    coachNote: ""
  };

  function findCategoryForWord(word) {
    for (const group of VALUE_DICTIONARY) {
      if (group.words.includes(word)) return group;
    }
    return { category: "나만의 가치", color: "#82cbbd" };
  }

  /* ---------------------------------------------------------
     1. 자동 관찰 & 가치 정렬도 인사이트 분석 엔진
  --------------------------------------------------------- */
  function analyzeValues(top3, candidates) {
    if (!top3 || top3.length === 0) {
      return {
        avgAlignment: 0,
        insights: ["아직 핵심 가치 Top 3가 지정되지 않았습니다. 후보 단어 중 나를 가장 잘 설명하는 3가지를 선택해 주세요."]
      };
    }

    const avgAlignment = +(top3.reduce((s, item) => s + item.alignment, 0) / top3.length).toFixed(1);
    const sorted = [...top3].sort((a, b) => b.alignment - a.alignment);
    const highest = sorted[0];
    const lowest = sorted[sorted.length - 1];

    const categories = top3.map((it) => findCategoryForWord(it.word).category);
    const uniqueCats = [...new Set(categories)];

    const insights = [];

    insights.push(
      `핵심 가치 Top 3의 평균 일상 실천도(정렬도)는 ${avgAlignment} / 10점입니다.`
    );

    if (highest && lowest && highest.word !== lowest.word) {
      const gap = highest.alignment - lowest.alignment;
      if (gap >= 3) {
        insights.push(
          `가장 잘 살아내고 있는 가치는 '${highest.word}(${highest.alignment}점)'인 반면, '${lowest.word}(${lowest.alignment}점)'은 갈증이 큰 상태입니다(편차 ${gap}점).`
        );
      } else {
        insights.push(
          `Top 3 가치('${top3.map((v) => v.word).join(", ")}')가 비교적 고른 수준(${lowest.alignment}~${highest.alignment}점)으로 일상에 반영되고 있습니다.`
        );
      }
    }

    if (uniqueCats.length === 1) {
      insights.push(
        `코칭 팁: 3가지 핵심 가치가 모두 '${uniqueCats[0]}' 영역에 모여 있습니다. 그만큼 방향성이 선명하다는 강점이자, 다른 삶의 영역이 소외되지 않는지 함께 점검해 볼 시점입니다.`
      );
    } else if (lowest && lowest.alignment <= 5) {
      insights.push(
        `코칭 팁: '${lowest.word}' 가치가 일상에서 충분히 채워지지 못할 때 내면의 피로감이 커질 수 있습니다. 이번 주 이 가치를 지키는 최소한의 시간 블록을 확보해 보세요.`
      );
    } else {
      insights.push(
        `코칭 팁: 총 ${candidates.length}개의 후보 중 압축된 Top 3가 내면의 중요한 결정 기준이 됩니다. 각 가치 옆에 '나만의 정의'를 문장으로 완성해 보세요.`
      );
    }

    return { avgAlignment, highest, lowest, insights };
  }

  /* ---------------------------------------------------------
     2. 핵심 가치 나침반 SVG 시각화 (화면 & A4 인쇄 공용)
  --------------------------------------------------------- */
  function buildValueCompassSVG(top3, candidates, options = { isPrint: false }) {
    const isPrint = options.isPrint;
    const size = isPrint ? 340 : 400;
    const cx = size / 2;
    const cy = size / 2;
    const outerR = isPrint ? 136 : 162;
    const coreR = isPrint ? 96 : 114;

    const textColor = isPrint ? "#18201e" : "#f3f7f9";
    const subColor = isPrint ? "#5a6561" : "#9fb2bc";
    const ringStroke = isPrint ? "#cfd8d4" : "rgba(255, 255, 255, 0.16)";

    // 바깥 궤도: 후보 가치 배지 (Top 3 제외)
    const topWords = new Set(top3.map((t) => t.word));
    const orbitWords = candidates.filter((w) => !topWords.has(w)).slice(0, 10);
    const orbitItems = orbitWords
      .map((w, idx) => {
        const angle = (Math.PI * 2 * idx) / Math.max(1, orbitWords.length) - Math.PI / 2;
        const x = +(cx + outerR * Math.cos(angle)).toFixed(1);
        const y = +(cy + outerR * Math.sin(angle)).toFixed(1);
        return `
          <g>
            <rect x="${x - 28}" y="${y - 10}" width="56" height="20" rx="10"
                  fill="${isPrint ? "#f2f5f4" : "rgba(255,255,255,0.07)"}"
                  stroke="${ringStroke}" stroke-width="0.9" />
            <text x="${x}" y="${y + 1}" text-anchor="middle" dominant-baseline="middle"
                  font-size="9.5" fill="${subColor}">
              ${escapeHTML(w)}
            </text>
          </g>
        `;
      })
      .join("");

    // 안쪽 3개 핵심 가치 코어 원형 배치
    const coreColors = isPrint
      ? ["#265c4b", "#9c671d", "#3d5a80"]
      : ["#82cbbd", "#e6c68a", "#8ab8e6"];
    const coreFills = isPrint
      ? ["rgba(38,92,75,0.14)", "rgba(156,103,29,0.14)", "rgba(61,90,128,0.14)"]
      : ["rgba(130,203,189,0.22)", "rgba(230,198,138,0.20)", "rgba(138,184,230,0.20)"];

    const coreNodes = top3
      .map((item, idx) => {
        const angle = (Math.PI * 2 * idx) / Math.max(1, top3.length) - Math.PI / 2;
        const dist = top3.length === 1 ? 0 : isPrint ? 46 : 54;
        const x = +(cx + dist * Math.cos(angle)).toFixed(1);
        const y = +(cy + dist * Math.sin(angle)).toFixed(1);
        const r = (isPrint ? 34 : 40) + item.alignment * 1.1;
        const stroke = coreColors[idx % coreColors.length];
        const fill = coreFills[idx % coreFills.length];

        return `
          <g>
            <circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="2" />
            <text x="${x}" y="${y - 12}" text-anchor="middle" dominant-baseline="middle"
                  font-size="8.5" font-weight="700" fill="${stroke}">
              TOP ${idx + 1}
            </text>
            <text x="${x}" y="${y + 2}" text-anchor="middle" dominant-baseline="middle"
                  font-size="${isPrint ? "11.5" : "13"}" font-weight="700" fill="${textColor}">
              ${escapeHTML(item.word)}
            </text>
            <text x="${x}" y="${y + 17}" text-anchor="middle" dominant-baseline="middle"
                  font-size="9" font-weight="600" fill="${subColor}">
              일치도 ${item.alignment}/10
            </text>
          </g>
        `;
      })
      .join("");

    return `
      <svg viewBox="0 0 ${size} ${size}" width="100%" style="max-width:${size}px; height:auto; display:block; margin:0 auto;">
        <circle cx="${cx}" cy="${cy}" r="${outerR}" fill="none" stroke="${ringStroke}" stroke-width="1" stroke-dasharray="3,3" />
        <circle cx="${cx}" cy="${cy}" r="${coreR}" fill="none" stroke="${ringStroke}" stroke-width="1.2" />
        ${orbitItems}
        ${coreNodes}
      </svg>
    `;
  }

  /* ---------------------------------------------------------
     3. 워크스페이스 렌더링 및 인터랙션
  --------------------------------------------------------- */
  function mount(container) {
    state = {
      sessionId: null,
      candidates: ["성장", "가족", "자율성", "평온", "기여", "진정성"],
      top3: [
        { word: "성장", definition: "어제보다 깊어지고 새로운 시야를 넓혀가는 과정", alignment: 7 },
        { word: "가족", definition: "서로의 존재를 지지하며 따뜻한 시간을 나누는 울타리", alignment: 6 },
        { word: "평온", definition: "외부의 속도 속에서도 내면의 중심을 잃지 않는 상태", alignment: 5 }
      ],
      questionIdx: 0,
      reflectionNote: "",
      discovery: "",
      smallStep: "",
      coachNote: ""
    };

    const isCoaching = AppState.mode === "coaching";

    container.innerHTML = `
      <div class="value-workspace">
        <!-- 상단 타이틀 -->
        <div style="padding-bottom:18px; border-bottom:1px solid var(--border); margin-bottom:24px;">
          <span style="font-size:0.75rem; font-weight:700; letter-spacing:0.12em; color:var(--accent);">02 · REFLECTION</span>
          <h2 class="serif-heading" style="font-size:1.65rem; margin-top:4px;">My Value (핵심 가치)</h2>
          <p style="color:var(--text-muted); font-size:0.9rem; margin-top:4px;">
            가치 단어 사전에서 끌리는 단어를 후보(최대 10개)로 고른 뒤, 나를 움직이는 <strong>핵심 Top 3</strong>를 압축해 일상 일치도를 점검합니다.
          </p>
        </div>

        <!-- 1단계: 가치 단어 사전 & 직접 입력 -->
        <div style="padding:20px; border-radius:16px; background:var(--bg-subtle); border:1px solid var(--border); margin-bottom:24px;">
          <div style="display:flex; flex-wrap:wrap; justify-content:space-between; align-items:center; gap:10px; margin-bottom:14px;">
            <strong style="font-size:0.95rem;">STEP 1. 끌리는 가치 단어 고르기 (<span id="val-cand-count">0</span> / 10개)</strong>
            <div style="display:flex; gap:8px;">
              <input type="text" id="val-custom-input" class="text-input" placeholder="직접 입력 (예: 호기심)" style="padding:7px 12px; font-size:0.86rem; width:180px;" />
              <button type="button" id="btn-add-custom-val" class="btn btn-outline btn-sm">+ 추가</button>
            </div>
          </div>

          <div id="val-dictionary-grid" style="display:grid; gap:12px;"></div>
        </div>

        <!-- 2단계 & 3단계: 좌측 나침반 시각화 + 인사이트 / 우측 Top 3 압축 및 정의·일치도 -->
        <div style="display:grid; grid-template-columns: repeat(auto-fit, minmax(330px, 1fr)); gap:26px; align-items:start;">
          <!-- 좌측 컬럼 -->
          <div>
            <div id="val-compass-box" style="padding:14px; border-radius:16px; background:rgba(10,18,25,0.42); border:1px solid var(--border);"></div>

            <div style="margin-top:18px; padding:18px 20px; border-radius:16px; background:var(--accent-light); border:1px solid rgba(130,203,189,0.35);">
              <strong style="display:block; font-size:0.9rem; color:var(--accent); margin-bottom:8px;">💡 핵심 가치 정렬도 &amp; 균형 관찰</strong>
              <ul id="val-insight-list" style="padding-left:18px; font-size:0.88rem; color:var(--text-main); display:grid; gap:6px;"></ul>
            </div>
          </div>

          <!-- 우측 컬럼: 후보에서 Top 3 선택 + Top 3 정의 카드 -->
          <div style="display:grid; gap:16px;">
            <div style="padding:16px 18px; border-radius:16px; background:var(--bg-subtle); border:1px solid var(--border);">
              <strong style="display:block; font-size:0.92rem; margin-bottom:4px;">STEP 2. 후보 중 핵심 Top 3 압축하기</strong>
              <p style="font-size:0.8rem; color:var(--text-muted); margin-bottom:10px;">
                아래 후보 칩을 클릭해 Top 3에 넣거나 뺄 수 있습니다.
              </p>
              <div id="val-candidate-chips" style="display:flex; flex-wrap:wrap; gap:8px;"></div>
            </div>

            <div>
              <strong style="display:block; font-size:0.92rem; margin-bottom:10px;">STEP 3. 핵심 Top 3 나만의 정의 &amp; 현재 일상 일치도</strong>
              <div id="val-top3-cards" style="display:grid; gap:12px;"></div>
            </div>
          </div>
        </div>

        <!-- 하단 성찰 질문 은행 & 대화 메모 -->
        <div style="margin-top:28px; padding-top:24px; border-top:1px solid var(--border); display:grid; gap:18px;">
          <div style="padding:18px 20px; border-radius:16px; background:var(--bg-subtle); border:1px solid var(--border);">
            <div style="display:flex; flex-wrap:wrap; justify-content:space-between; align-items:center; gap:10px; margin-bottom:8px;">
              <span style="font-size:0.8rem; font-weight:700; color:var(--warm-gold);">🧭 성찰 &amp; 코칭 질문 카드</span>
              <button type="button" id="btn-next-val-q" class="btn btn-outline btn-sm">다른 질문 카드 뽑기 ↻</button>
            </div>
            <p id="val-active-question" class="serif-heading" style="font-size:1.05rem; color:var(--text-main);">
              “${QUESTION_BANK[0]}”
            </p>
          </div>

          <div>
            <label for="val-reflection-note" style="display:block; font-size:0.9rem; font-weight:600; margin-bottom:8px;">
              대화 및 성찰 메모
            </label>
            <textarea id="val-reflection-note" rows="3" class="text-input"
              placeholder="Top 3 가치를 고르며 망설였던 지점, 가치 간의 우선순위, 일상에서 더 살리고 싶은 모습을 기록하세요."></textarea>
          </div>

          <div style="display:grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap:14px;">
            <div>
              <label for="val-discovery" style="display:block; font-size:0.88rem; font-weight:600; margin-bottom:6px;">
                ✨ 오늘의 핵심 발견 (1줄 요약)
              </label>
              <input type="text" id="val-discovery" class="text-input" placeholder="예: 나에게 가장 중요한 나침반은 '성장·가족·평온' 세 기둥임" />
            </div>
            <div>
              <label for="val-small-step" style="display:block; font-size:0.88rem; font-weight:600; margin-bottom:6px;">
                🌱 다음 회기까지 해볼 작은 실험 (Small Step)
              </label>
              <input type="text" id="val-small-step" class="text-input" placeholder="예: 일요일 오후 2시간은 업무 알림을 끄고 가족·평온 가치에 온전히 쓰기" />
            </div>
          </div>

          ${
            isCoaching
              ? `<div style="padding:16px 18px; border-radius:14px; background:rgba(230,198,138,0.1); border:1px dashed rgba(230,198,138,0.45);">
                   <label for="val-coach-note" style="display:block; font-size:0.86rem; font-weight:700; color:var(--warm-gold); margin-bottom:6px;">
                     🔒 코치 관찰 메모 (비공개 · PDF 출력 시 포함 여부 선택 가능)
                   </label>
                   <textarea id="val-coach-note" rows="2" class="text-input"
                     placeholder="내담자가 가치를 정의할 때 눈빛이 살아난 단어, 갈등하던 가치 쌍을 기록하세요."></textarea>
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
    renderDictionary();
    renderCandidateChips();
    renderTop3Cards();
    renderCompassAndInsights();
  }

  function renderDictionary() {
    const grid = document.getElementById("val-dictionary-grid");
    document.getElementById("val-cand-count").textContent = state.candidates.length;

    grid.innerHTML = VALUE_DICTIONARY.map((group) => {
      const chipsHTML = group.words
        .map((w) => {
          const isSelected = state.candidates.includes(w);
          return `
            <button type="button" class="val-dict-chip" data-word="${escapeHTML(w)}"
              style="padding:5px 11px; border-radius:999px; font-size:0.83rem; cursor:pointer; transition:all 0.15s;
                     border:1px solid ${isSelected ? group.color : "var(--border)"};
                     background:${isSelected ? "rgba(130,203,189,0.22)" : "rgba(255,255,255,0.04)"};
                     color:${isSelected ? "#ffffff" : "var(--text-muted)"}; font-weight:${isSelected ? "600" : "400"};">
              ${escapeHTML(w)}
            </button>
          `;
        })
        .join("");

      return `
        <div style="display:flex; flex-wrap:wrap; align-items:center; gap:8px;">
          <span style="min-width:86px; font-size:0.78rem; font-weight:700; color:${group.color};">${group.category}</span>
          <div style="display:flex; flex-wrap:wrap; gap:6px; flex:1;">${chipsHTML}</div>
        </div>
      `;
    }).join("");

    grid.querySelectorAll(".val-dict-chip").forEach((btn) => {
      btn.addEventListener("click", () => {
        const word = btn.dataset.word;
        if (state.candidates.includes(word)) {
          state.candidates = state.candidates.filter((c) => c !== word);
          state.top3 = state.top3.filter((t) => t.word !== word);
        } else {
          if (state.candidates.length >= 10) {
            showToast("후보 가치는 최대 10개까지 선택할 수 있습니다.", "error");
            return;
          }
          state.candidates.push(word);
        }
        refreshAll();
      });
    });
  }

  function renderCandidateChips() {
    const box = document.getElementById("val-candidate-chips");
    if (state.candidates.length === 0) {
      box.innerHTML = `<span style="font-size:0.84rem; color:var(--text-muted);">위 사전에서 단어를 먼저 선택해 주세요.</span>`;
      return;
    }

    box.innerHTML = state.candidates
      .map((w) => {
        const topIdx = state.top3.findIndex((t) => t.word === w);
        const isTop = topIdx >= 0;
        return `
          <button type="button" class="val-cand-chip" data-word="${escapeHTML(w)}"
            style="padding:7px 13px; border-radius:999px; font-size:0.86rem; cursor:pointer; font-weight:600;
                   border:1.5px solid ${isTop ? "var(--accent)" : "var(--border-strong)"};
                   background:${isTop ? "var(--accent)" : "rgba(255,255,255,0.06)"};
                   color:${isTop ? "#0d1a22" : "var(--text-main)"};">
            ${isTop ? `★ ${topIdx + 1}순위 · ` : ""}${escapeHTML(w)}
          </button>
        `;
      })
      .join("");

    box.querySelectorAll(".val-cand-chip").forEach((btn) => {
      btn.addEventListener("click", () => {
        const word = btn.dataset.word;
        const existIdx = state.top3.findIndex((t) => t.word === word);
        if (existIdx >= 0) {
          state.top3.splice(existIdx, 1);
        } else {
          if (state.top3.length >= 3) {
            showToast("핵심 가치는 최대 3개까지 지정할 수 있습니다. 기존 항목을 해제 후 선택해 주세요.", "error");
            return;
          }
          state.top3.push({ word, definition: "", alignment: 6 });
        }
        refreshAll();
      });
    });
  }

  function renderTop3Cards() {
    const container = document.getElementById("val-top3-cards");
    if (state.top3.length === 0) {
      container.innerHTML = `
        <div style="padding:20px; border-radius:12px; border:1px dashed var(--border); text-align:center; color:var(--text-muted); font-size:0.88rem;">
          위 후보 칩을 눌러 핵심 가치 3가지를 지정해 주세요.
        </div>
      `;
      return;
    }

    const rankColors = ["#82cbbd", "#e6c68a", "#8ab8e6"];

    container.innerHTML = state.top3
      .map((item, idx) => {
        const accent = rankColors[idx % rankColors.length];
        return `
          <div style="padding:14px 16px; border-radius:14px; background:var(--bg-subtle); border:1.5px solid ${accent};">
            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px;">
              <div style="display:flex; align-items:center; gap:8px;">
                <span style="font-size:0.75rem; font-weight:700; padding:2px 8px; border-radius:999px; background:${accent}; color:#0d1a22;">
                  TOP ${idx + 1}
                </span>
                <strong class="serif-heading" style="font-size:1.08rem;">${escapeHTML(item.word)}</strong>
              </div>
              <span style="font-size:0.82rem; color:${accent}; font-weight:700;">
                현재 실천도: <strong id="val-align-label-${idx}">${item.alignment}</strong> / 10
              </span>
            </div>

            <input type="text" value="${escapeHTML(item.definition)}" data-idx="${idx}" class="text-input val-def-input"
              placeholder="나에게 '${escapeHTML(item.word)}'이란 어떤 의미인가요?"
              style="padding:8px 11px; font-size:0.86rem; margin-bottom:8px;" />

            <input type="range" min="1" max="10" value="${item.alignment}" data-idx="${idx}" class="val-align-slider"
              style="width:100%; accent-color:${accent}; cursor:pointer;" />
          </div>
        `;
      })
      .join("");

    container.querySelectorAll(".val-def-input").forEach((inp) => {
      inp.addEventListener("input", (e) => {
        const i = Number(e.target.dataset.idx);
        if (state.top3[i]) state.top3[i].definition = e.target.value;
      });
    });

    container.querySelectorAll(".val-align-slider").forEach((slider) => {
      slider.addEventListener("input", (e) => {
        const i = Number(e.target.dataset.idx);
        const val = Number(e.target.value);
        if (state.top3[i]) {
          state.top3[i].alignment = val;
          document.getElementById(`val-align-label-${i}`).textContent = val;
          renderCompassAndInsights();
        }
      });
    });
  }

  function renderCompassAndInsights() {
    document.getElementById("val-compass-box").innerHTML = buildValueCompassSVG(state.top3, state.candidates, {
      isPrint: false
    });
    const analysis = analyzeValues(state.top3, state.candidates);
    document.getElementById("val-insight-list").innerHTML = analysis.insights
      .map((txt) => `<li>${escapeHTML(txt)}</li>`)
      .join("");
  }

  function bindWorkspaceEvents() {
    const addCustom = () => {
      const inp = document.getElementById("val-custom-input");
      const word = inp.value.trim();
      if (!word) return;
      if (state.candidates.includes(word)) {
        showToast("이미 후보 목록에 있는 가치입니다.", "error");
        return;
      }
      if (state.candidates.length >= 10) {
        showToast("후보 가치는 최대 10개까지 선택할 수 있습니다.", "error");
        return;
      }
      state.candidates.push(word);
      inp.value = "";
      refreshAll();
    };

    document.getElementById("btn-add-custom-val").addEventListener("click", addCustom);
    document.getElementById("val-custom-input").addEventListener("keydown", (e) => {
      if (e.key === "Enter") addCustom();
    });

    document.getElementById("btn-next-val-q").addEventListener("click", () => {
      state.questionIdx = (state.questionIdx + 1) % QUESTION_BANK.length;
      document.getElementById("val-active-question").textContent = `“${QUESTION_BANK[state.questionIdx]}”`;
    });

    document.getElementById("val-reflection-note").addEventListener("input", (e) => {
      state.reflectionNote = e.target.value;
    });
    document.getElementById("val-discovery").addEventListener("input", (e) => {
      state.discovery = e.target.value;
    });
    document.getElementById("val-small-step").addEventListener("input", (e) => {
      state.smallStep = e.target.value;
    });

    const coachEl = document.getElementById("val-coach-note");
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
    const top3 = session?.data?.top3 || state.top3;
    const candidates = session?.data?.candidates || state.candidates;
    const svgHTML = buildValueCompassSVG(top3, candidates, { isPrint: true });

    const rowsHTML = top3
      .map(
        (item, idx) => `
        <tr>
          <td style="text-align:center; font-weight:700;">TOP ${idx + 1}</td>
          <td><strong>${escapeHTML(item.word)}</strong></td>
          <td>${escapeHTML(item.definition || "—")}</td>
          <td style="text-align:center; font-weight:700; color:#265c4b;">${item.alignment} / 10</td>
        </tr>
      `
      )
      .join("");

    return `
      <div style="display:grid; grid-template-columns: 0.92fr 1.08fr; gap:14pt; align-items:center;">
        <div>${svgHTML}</div>
        <div>
          <table class="print-data-table">
            <thead>
              <tr style="background:#eef3f1;">
                <th style="width:14%; text-align:center;">순위</th>
                <th style="width:20%;">핵심 가치</th>
                <th>나만의 가치 정의</th>
                <th style="width:16%; text-align:center;">일치도</th>
              </tr>
            </thead>
            <tbody>${rowsHTML}</tbody>
          </table>
          <p style="font-size:8.3pt; color:#5a6561; margin-top:6pt;">
            <strong>함께 탐색한 가치 후보:</strong> ${escapeHTML(candidates.join(", "))}
          </p>
        </div>
      </div>
    `;
  }

  /* ---------------------------------------------------------
     5. 로컬 DB 저장용 페이로드 반환
  --------------------------------------------------------- */
  function getSessionPayload() {
    const analysis = analyzeValues(state.top3, state.candidates);
    return {
      sessionId: state.sessionId,
      userName: AppState.userName,
      mode: AppState.mode,
      emotion: AppState.selectedEmotion,
      toolType: "value",
      toolLabel: "My Value (핵심 가치)",
      data: {
        candidates: structuredClone(state.candidates),
        top3: structuredClone(state.top3),
        avgAlignment: analysis.avgAlignment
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
      printVisualHTML: getPrintVisualHTML({ data: { top3: state.top3, candidates: state.candidates } })
    };
  }

  window.MyLifeTools = window.MyLifeTools || {};
  window.MyLifeTools.value = {
    toolType: "value",
    mount,
    getSessionPayload,
    getPrintVisualHTML
  };
})();