/**
 * my life — A4 PDF 리포트 생성 및 출력 옵션 제어 모듈 (Step 2)
 * Created by Monk studio · v1.0.0
 */

const MyLifeExport = (() => {
  let pendingSession = null;

  function ensurePrintElements() {
    // 1. A4 출력 전용 루트 컨테이너 생성
    if (!document.getElementById("print-report-container")) {
      const reportDiv = document.createElement("div");
      reportDiv.id = "print-report-container";
      reportDiv.setAttribute("aria-hidden", "true");
      document.body.appendChild(reportDiv);
    }

    // 2. 출력 옵션 선택 모달 생성
    if (!document.getElementById("pdf-export-modal")) {
      const modal = document.createElement("div");
      modal.id = "pdf-export-modal";
      modal.className = "hidden";
      Object.assign(modal.style, {
        position: "fixed",
        inset: "0",
        zIndex: "9000",
        background: "rgba(6, 12, 18, 0.72)",
        backdropFilter: "blur(6px)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "20px"
      });

      modal.innerHTML = `
        <div style="width:100%; max-width:440px; background:#172834; border:1px solid rgba(255,255,255,0.22); border-radius:20px; padding:28px; color:#f3f7f9; box-shadow:0 24px 60px rgba(0,0,0,0.5);">
          <p style="font-size:0.75rem; font-weight:700; letter-spacing:0.12em; color:#82cbbd; margin-bottom:6px;">A4 PDF REPORT EXPORT</p>
          <h3 class="serif-heading" style="font-size:1.35rem; margin-bottom:8px;">A4 성찰 리포트 저장 옵션</h3>
          <p style="font-size:0.88rem; color:#b5c6d0; margin-bottom:20px;">
            인쇄 창에서 대상 프린터를 <strong>‘PDF로 저장’</strong>으로 선택하시면 A4 규격 파일로 저장됩니다.
          </p>

          <div style="display:grid; gap:10px; margin-bottom:18px;">
            <label style="display:flex; align-items:flex-start; gap:10px; padding:13px; border-radius:12px; background:rgba(255,255,255,0.06); border:1px solid rgba(255,255,255,0.16); cursor:pointer;">
              <input type="radio" name="pdf-scope" value="client" checked style="margin-top:4px; accent-color:#82cbbd;" />
              <div>
                <strong style="display:block; font-size:0.94rem;">내담자 공유용 (기본)</strong>
                <span style="font-size:0.8rem; color:#b5c6d0;">시각화 차트, 성찰 메모, 실행 약속 포함 (코치 비공개 메모 제외)</span>
              </div>
            </label>

            <label style="display:flex; align-items:flex-start; gap:10px; padding:13px; border-radius:12px; background:rgba(255,255,255,0.06); border:1px solid rgba(255,255,255,0.16); cursor:pointer;">
              <input type="radio" name="pdf-scope" value="coach" style="margin-top:4px; accent-color:#e6c68a;" />
              <div>
                <strong style="display:block; font-size:0.94rem;">코치 보관용 (전체 포함)</strong>
                <span style="font-size:0.8rem; color:#b5c6d0;">코칭 세션 중 기록한 비공개 관찰 메모까지 모두 포함</span>
              </div>
            </label>
          </div>

          <label style="display:flex; align-items:center; gap:8px; font-size:0.88rem; color:#dce6ec; margin-bottom:22px; cursor:pointer;">
            <input type="checkbox" id="chk-include-insights" checked style="accent-color:#82cbbd;" />
            <span>자동 관찰 인사이트 및 성찰 질문 가이드 함께 출력</span>
          </label>

          <div style="display:flex; gap:10px; justify-content:flex-end;">
            <button type="button" id="btn-cancel-pdf" class="btn btn-ghost">취소</button>
            <button type="button" id="btn-confirm-pdf" class="btn btn-primary">A4 PDF 미리보기 / 저장</button>
          </div>
        </div>
      `;

      document.body.appendChild(modal);

      document.getElementById("btn-cancel-pdf").addEventListener("click", closePrintModal);
      modal.addEventListener("click", (e) => {
        if (e.target === modal) closePrintModal();
      });

      document.getElementById("btn-confirm-pdf").addEventListener("click", () => {
        const scope = modal.querySelector('input[name="pdf-scope"]:checked')?.value || "client";
        const includeInsights = document.getElementById("chk-include-insights").checked;
        closePrintModal();
        executePrint(pendingSession, { scope, includeInsights });
      });
    }
  }

  function openPrintModal(sessionObj) {
    ensurePrintElements();
    pendingSession = sessionObj;
    const modal = document.getElementById("pdf-export-modal");
    modal.classList.remove("hidden");
  }

  function closePrintModal() {
    const modal = document.getElementById("pdf-export-modal");
    if (modal) modal.classList.add("hidden");
  }

  /**
   * A4 리포트 HTML 조립 후 브라우저 인쇄(PDF 저장) 호출
   */
  function executePrint(session, options = { scope: "client", includeInsights: true }) {
    ensurePrintElements();
    const container = document.getElementById("print-report-container");
    const dtText = formatDateTimeKR(session.createdAt || new Date().toISOString());
    const modeText = session.mode === "coaching" ? "코칭 세션 (Coaching Session)" : "자기 성찰 (Self-Reflection)";

    // 각 도구 모듈이 전용 인쇄 HTML(visualHTML)을 제공하면 사용, 없으면 기본 요약 테이블 출력
    let visualBlockHTML = "";
    if (
      window.ActiveToolModule &&
      window.ActiveToolModule.toolType === session.toolType &&
      typeof window.ActiveToolModule.getPrintVisualHTML === "function"
    ) {
      visualBlockHTML = window.ActiveToolModule.getPrintVisualHTML(session);
    } else if (session.printVisualHTML) {
      visualBlockHTML = session.printVisualHTML;
    } else {
      visualBlockHTML = renderGenericDataSummary(session.data);
    }

    const insightsHTML =
      options.includeInsights && session.insightSummary && session.insightSummary.length > 0
        ? `
          <section class="print-section">
            <h3 class="print-section-title">관찰 포인트 &amp; 자동 인사이트</h3>
            <ul class="print-insight-list">
              ${session.insightSummary.map((line) => `<li>${escapeHTML(line)}</li>`).join("")}
            </ul>
          </section>
        `
        : "";

    const coachNoteHTML =
      options.scope === "coach" && session.coachNote
        ? `
          <section class="print-section print-coach-box">
            <h3 class="print-section-title">코치 관찰 메모 (비공개 보관용)</h3>
            <p class="print-body-text">${escapeHTML(session.coachNote).replace(/\n/g, "<br/>")}</p>
          </section>
        `
        : "";

    container.innerHTML = `
      <div class="print-sheet">
        <!-- 상단 헤더: 앱명, 도구명, 작성자, 작성일시 -->
        <header class="print-header">
          <div class="print-header-left">
            <div class="print-app-badge">my life · DIGITAL REFLECTION NOTE</div>
            <h1 class="print-tool-title">${escapeHTML(session.toolLabel)}</h1>
          </div>
          <table class="print-meta-table">
            <tr>
              <th>작성자</th>
              <td><strong>${escapeHTML(session.userName)}</strong></td>
            </tr>
            <tr>
              <th>작성일시</th>
              <td>${dtText}</td>
            </tr>
            <tr>
              <th>진행 구분</th>
              <td>${modeText}${session.emotion ? ` · ${escapeHTML(session.emotion)}` : ""}</td>
            </tr>
          </table>
        </header>

        <!-- 본문 1: 시각화 결과 및 핵심 데이터 -->
        <section class="print-section">
          <h3 class="print-section-title">탐색 결과 시각화 및 기록 요약</h3>
          <div class="print-visual-box">
            ${visualBlockHTML}
          </div>
        </section>

        <!-- 본문 2: 자동 인사이트 (옵션) -->
        ${insightsHTML}

        <!-- 본문 3: 핵심 질문 & 성찰 대화 메모 -->
        <section class="print-section">
          <h3 class="print-section-title">성찰 &amp; 코칭 대화 메모</h3>
          ${
            session.reflection?.prompt
              ? `<p class="print-prompt-quote">Q. ${escapeHTML(session.reflection.prompt)}</p>`
              : ""
          }
          <div class="print-note-box">
            ${
              session.reflection?.note
                ? escapeHTML(session.reflection.note).replace(/\n/g, "<br/>")
                : "<span class='print-placeholder'>(기록된 대화 메모가 없습니다)</span>"
            }
          </div>
        </section>

        <!-- 본문 4: 오늘의 발견 & 작은 실험 (Takeaway) -->
        <section class="print-section print-takeaway-grid">
          <div class="print-takeaway-card">
            <span class="print-takeaway-label">오늘의 핵심 발견 (Key Takeaway)</span>
            <p>${escapeHTML(session.takeaway?.discovery || "—")}</p>
          </div>
          <div class="print-takeaway-card">
            <span class="print-takeaway-label">다음 걸음 / 작은 실험 (Small Step)</span>
            <p>${escapeHTML(session.takeaway?.smallStep || "—")}</p>
          </div>
        </section>

        <!-- 본문 5: 코치 비공개 메모 (코치 보관용 선택 시만 출력) -->
        ${coachNoteHTML}

        <!-- 하단 푸터: 앱 이름, 제작자(Monk studio), 버전 표기 -->
        <footer class="print-footer">
          <span>Generated by <strong>my life</strong></span>
          <span>Created by <strong>Monk studio</strong> · Version <strong>v1.0.0</strong></span>
        </footer>
      </div>
    `;

    // 브라우저 인쇄 대화상자 호출 (PDF 저장 지원)
    setTimeout(() => {
      window.print();
    }, 120);
  }

  function renderGenericDataSummary(data) {
    if (!data || typeof data !== "object" || Object.keys(data).length === 0) {
      return `<p class="print-placeholder">입력된 세부 데이터가 없습니다.</p>`;
    }
    const entries = Object.entries(data);
    return `
      <table class="print-data-table">
        <tbody>
          ${entries
            .map(
              ([k, v]) => `
              <tr>
                <th>${escapeHTML(k)}</th>
                <td>${escapeHTML(typeof v === "object" ? JSON.stringify(v) : String(v))}</td>
              </tr>
            `
            )
            .join("")}
        </tbody>
      </table>
    `;
  }

  return {
    openPrintModal,
    executePrint
  };
})();

document.addEventListener("DOMContentLoaded", () => {
  const btnExportPdf = document.getElementById("btn-export-pdf");
  if (btnExportPdf) {
    btnExportPdf.addEventListener("click", () => {
      const payload = buildCurrentWorkspacePayload();
      // 출력 시 자동으로 로컬 DB에도 최신 상태로 저장
      const saved = MyLifeStorage.saveSession(payload) || payload;
      MyLifeExport.openPrintModal(saved);
    });
  }
});