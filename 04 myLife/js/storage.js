/**
 * my life — 로컬 DB 저장, 다회기 추적 관찰 및 아카이브 모듈 (Step 2)
 * Created by Monk studio · v1.0.0
 */

const MyLifeStorage = (() => {
  const DB_KEY = "mylife_db_v1";

  const defaultDB = {
    appMeta: {
      name: "my life",
      creator: "Monk studio",
      version: "v1.0.0"
    },
    coachPin: null, // 4자리 숫자 문자열 (설정 시 아카이브 잠금 활성화)
    sessions: []
  };

  function loadDB() {
    try {
      const raw = localStorage.getItem(DB_KEY);
      if (!raw) return structuredClone(defaultDB);
      const parsed = JSON.parse(raw);
      return {
        ...structuredClone(defaultDB),
        ...parsed,
        sessions: Array.isArray(parsed.sessions) ? parsed.sessions : []
      };
    } catch (e) {
      console.error("DB 로드 오류:", e);
      return structuredClone(defaultDB);
    }
  }

  function saveDB(db) {
    try {
      localStorage.setItem(DB_KEY, JSON.stringify(db));
      return true;
    } catch (e) {
      console.error("DB 저장 오류:", e);
      showToast("저장 공간이 부족하거나 브라우저 저장이 차단되었습니다.", "error");
      return false;
    }
  }

  function generateSessionId() {
    const now = new Date();
    const pad = (n) => String(n).padStart(2, "0");
    const stamp = `${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}-${pad(now.getHours())}${pad(now.getMinutes())}${pad(now.getSeconds())}`;
    const rand = Math.floor(100 + Math.random() * 900);
    return `${stamp}-${rand}`;
  }

  /**
   * 세션 저장
   */
  function saveSession(payload) {
    const db = loadDB();
    const record = {
      sessionId: payload.sessionId || generateSessionId(),
      userName: (payload.userName || AppState.userName || "이름 없음").trim(),
      mode: payload.mode || AppState.mode || "self",
      emotion: payload.emotion !== undefined ? payload.emotion : (AppState.selectedEmotion || ""),
      createdAt: payload.createdAt || new Date().toISOString(),
      toolType: payload.toolType || AppState.activeTool || "unknown",
      toolLabel: payload.toolLabel || TOOL_LABELS[payload.toolType || AppState.activeTool] || "성찰 도구",
      data: payload.data || {},
      insightSummary: Array.isArray(payload.insightSummary) ? payload.insightSummary : [],
      reflection: {
        prompt: payload.reflection?.prompt || "",
        note: payload.reflection?.note || ""
      },
      takeaway: {
        discovery: payload.takeaway?.discovery || "",
        smallStep: payload.takeaway?.smallStep || ""
      },
      coachNote: payload.coachNote || ""
    };

    const existingIdx = db.sessions.findIndex((s) => s.sessionId === record.sessionId);
    if (existingIdx >= 0) {
      db.sessions[existingIdx] = record;
    } else {
      db.sessions.unshift(record);
    }

    if (saveDB(db)) {
      showToast(`'${record.userName}' 님의 기록이 저장되었습니다.`);
      return record;
    }
    return null;
  }

  function getAllSessions() {
    return loadDB().sessions;
  }

  function getSessionsByUser(userName) {
    const target = (userName || "").trim();
    return getAllSessions().filter((s) => s.userName === target);
  }

  /**
   * 도구 간 스마트 연결(Smart Linking)용: 특정 인물의 특정 도구 최신 기록 조회
   */
  function getLatestByUserAndTool(userName, toolType) {
    return getSessionsByUser(userName).find((s) => s.toolType === toolType) || null;
  }

  function deleteSession(sessionId) {
    const db = loadDB();
    db.sessions = db.sessions.filter((s) => s.sessionId !== sessionId);
    saveDB(db);
  }

  function getCoachPin() {
    return loadDB().coachPin;
  }

  function setCoachPin(pin) {
    const db = loadDB();
    db.coachPin = pin || null;
    saveDB(db);
  }

  /**
   * JSON 전체 백업 내보내기
   */
  function exportBackupJSON() {
    const db = loadDB();
    const blob = new Blob([JSON.stringify(db, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    const dateStr = new Date().toISOString().slice(0, 10);
    a.href = url;
    a.download = `mylife_backup_${dateStr}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast("전체 기록이 JSON 백업 파일로 다운로드되었습니다.");
  }

  /**
   * JSON 백업 복원 (기존 세션과 병합)
   */
  function importBackupJSON(file, callback) {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const imported = JSON.parse(e.target.result);
        if (!imported || !Array.isArray(imported.sessions)) {
          showToast("올바른 my life 백업 파일이 아닙니다.", "error");
          return;
        }
        const db = loadDB();
        const existingIds = new Set(db.sessions.map((s) => s.sessionId));
        let addedCount = 0;

        imported.sessions.forEach((s) => {
          if (s.sessionId && !existingIds.has(s.sessionId)) {
            db.sessions.push(s);
            addedCount += 1;
          }
        });

        db.sessions.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        saveDB(db);
        showToast(`${addedCount}건의 기록을 복원했습니다.`);
        if (callback) callback();
      } catch (err) {
        console.error(err);
        showToast("백업 파일을 읽는 중 오류가 발생했습니다.", "error");
      }
    };
    reader.readAsText(file);
  }

  return {
    saveSession,
    getAllSessions,
    getSessionsByUser,
    getLatestByUserAndTool,
    deleteSession,
    getCoachPin,
    setCoachPin,
    exportBackupJSON,
    importBackupJSON
  };
})();

/* ---------------------------------------------------------
   공통 토스트 알림 UI
--------------------------------------------------------- */
function showToast(message, type = "info") {
  let toast = document.getElementById("mylife-toast");
  if (!toast) {
    toast = document.createElement("div");
    toast.id = "mylife-toast";
    Object.assign(toast.style, {
      position: "fixed",
      bottom: "26px",
      left: "50%",
      transform: "translateX(-50%) translateY(16px)",
      padding: "12px 22px",
      borderRadius: "999px",
      fontSize: "0.92rem",
      fontWeight: "600",
      zIndex: "9999",
      opacity: "0",
      pointerEvents: "none",
      transition: "all 0.25s ease",
      boxShadow: "0 10px 28px rgba(0, 0, 0, 0.35)"
    });
    document.body.appendChild(toast);
  }

  toast.textContent = message;
  toast.style.background = type === "error" ? "#c95850" : "#82cbbd";
  toast.style.color = type === "error" ? "#ffffff" : "#0d1a22";
  toast.style.opacity = "1";
  toast.style.transform = "translateX(-50%) translateY(0)";

  clearTimeout(toast._hideTimer);
  toast._hideTimer = setTimeout(() => {
    toast.style.opacity = "0";
    toast.style.transform = "translateX(-50%) translateY(16px)";
  }, 2600);
}

/* ---------------------------------------------------------
   워크스페이스 저장 버튼 & 아카이브 화면 초기화
--------------------------------------------------------- */
document.addEventListener("DOMContentLoaded", () => {
  const btnSave = document.getElementById("btn-save-session");
  if (btnSave) {
    btnSave.addEventListener("click", () => {
      const payload = buildCurrentWorkspacePayload();
      if (payload) {
        MyLifeStorage.saveSession(payload);
      }
    });
  }

  const btnArchive = document.getElementById("btn-archive");
  if (btnArchive) {
    btnArchive.addEventListener("click", () => {
      renderArchiveView();
    });
  }
});

/**
 * 현재 열려 있는 도구 모듈(window.ActiveToolModule)에서 데이터를 수집하거나
 * 아직 연결 전인 경우 기본 메타데이터를 반환
 */
function buildCurrentWorkspacePayload() {
  if (window.ActiveToolModule && typeof window.ActiveToolModule.getSessionPayload === "function") {
    return window.ActiveToolModule.getSessionPayload();
  }
  return {
    userName: AppState.userName,
    mode: AppState.mode,
    emotion: AppState.selectedEmotion,
    toolType: AppState.activeTool,
    toolLabel: TOOL_LABELS[AppState.activeTool] || AppState.activeTool,
    data: { note: "도구 캔버스 연결 전 테스트 저장" },
    insightSummary: ["기본 세션 프레임이 정상 동작하고 있습니다."],
    reflection: { prompt: "오늘 가장 먼저 떠오르는 생각은 무엇인가요?", note: "" },
    takeaway: { discovery: "", smallStep: "" },
    coachNote: ""
  };
}

/* ---------------------------------------------------------
   아카이브 뷰 렌더링 (PIN 잠금 + 필터 + 다회기 추적 비교)
--------------------------------------------------------- */
let archiveUnlocked = false;
let archiveFilterUser = "ALL";
let archiveFilterTool = "ALL";

function renderArchiveView() {
  const mount = document.getElementById("archive-mount");
  if (!mount) return;

  const savedPin = MyLifeStorage.getCoachPin();

  // 코칭 모드이거나 PIN이 설정된 경우 잠금 화면 표시
  if (savedPin && !archiveUnlocked) {
    mount.innerHTML = `
      <div style="max-width:380px; margin:40px auto; text-align:center;">
        <p style="font-size:2rem; margin-bottom:8px;">🔒</p>
        <h3 class="serif-heading" style="margin-bottom:8px;">아카이브 보호 잠금</h3>
        <p style="color:var(--text-muted); font-size:0.9rem; margin-bottom:20px;">
          내담자 기록 보호를 위해 설정된 4자리 PIN 번호를 입력하세요.
        </p>
        <input type="password" id="input-unlock-pin" maxlength="4" inputmode="numeric"
          class="text-input" placeholder="••••" style="text-align:center; font-size:1.4rem; letter-spacing:0.4em; margin-bottom:14px;" />
        <button id="btn-submit-pin" class="btn btn-primary btn-full" type="button">잠금 해제</button>
      </div>
    `;

    const pinInput = document.getElementById("input-unlock-pin");
    const submitPin = () => {
      if (pinInput.value === savedPin) {
        archiveUnlocked = true;
        renderArchiveView();
      } else {
        showToast("PIN 번호가 일치하지 않습니다.", "error");
        pinInput.value = "";
        pinInput.focus();
      }
    };
    document.getElementById("btn-submit-pin").addEventListener("click", submitPin);
    pinInput.addEventListener("keydown", (e) => {
      if (e.key === "Enter") submitPin();
    });
    return;
  }

  const allSessions = MyLifeStorage.getAllSessions();
  const uniqueUsers = [...new Set(allSessions.map((s) => s.userName))];

  const filtered = allSessions.filter((s) => {
    const matchUser = archiveFilterUser === "ALL" || s.userName === archiveFilterUser;
    const matchTool = archiveFilterTool === "ALL" || s.toolType === archiveFilterTool;
    return matchUser && matchTool;
  });

  // 동일 인물 + 동일 도구 2회 이상 기록 여부 (다회기 추적 관찰)
  const canCompare =
    archiveFilterUser !== "ALL" &&
    archiveFilterTool !== "ALL" &&
    filtered.length >= 2;

  mount.innerHTML = `
    <div style="display:flex; flex-wrap:wrap; justify-content:space-between; align-items:center; gap:12px; padding-bottom:18px; border-bottom:1px solid var(--border); margin-bottom:20px;">
      <div style="display:flex; flex-wrap:wrap; gap:10px; align-items:center;">
        <select id="filter-user" class="text-input" style="width:auto; padding:9px 14px; font-size:0.9rem; background:rgba(255,255,255,0.12);">
          <option value="ALL" style="color:#111;">전체 대상자 (${allSessions.length}건)</option>
          ${uniqueUsers.map((u) => `<option value="${u}" ${archiveFilterUser === u ? "selected" : ""} style="color:#111;">${u}</option>`).join("")}
        </select>

        <select id="filter-tool" class="text-input" style="width:auto; padding:9px 14px; font-size:0.9rem; background:rgba(255,255,255,0.12);">
          <option value="ALL" style="color:#111;">전체 도구</option>
          ${Object.entries(TOOL_LABELS).map(([k, label]) => `<option value="${k}" ${archiveFilterTool === k ? "selected" : ""} style="color:#111;">${label}</option>`).join("")}
        </select>

        ${canCompare ? `<button id="btn-compare-sessions" class="btn btn-primary btn-sm" type="button">📊 다회기 변화 비교 (${filtered.length}회기)</button>` : ""}
      </div>

      <div style="display:flex; flex-wrap:wrap; gap:8px;">
        <button id="btn-pin-setting" class="btn btn-ghost btn-sm" type="button">${savedPin ? "🔐 PIN 변경/해제" : "🔓 PIN 잠금 설정"}</button>
        <button id="btn-export-json" class="btn btn-outline btn-sm" type="button">JSON 백업</button>
        <label class="btn btn-outline btn-sm" style="cursor:pointer;">
          JSON 복원
          <input type="file" id="input-import-json" accept=".json" style="display:none;" />
        </label>
      </div>
    </div>

    <div id="compare-panel" class="hidden" style="margin-bottom:22px; padding:20px; border-radius:14px; background:var(--accent-light); border:1px solid var(--accent);"></div>

    ${
      filtered.length === 0
        ? `<div style="text-align:center; padding:54px 20px; color:var(--text-muted);">
             저장된 성찰 및 코칭 기록이 없습니다.<br/>
             도구 화면에서 작업을 마친 뒤 <strong>[기록 저장]</strong>을 누르면 이곳에 누적됩니다.
           </div>`
        : `<div style="display:grid; gap:14px;">
             ${filtered
               .map((s) => {
                 const dt = formatDateTimeKR(s.createdAt);
                 const modeBadge =
                   s.mode === "coaching"
                     ? `<span class="badge badge-coaching">코칭 세션</span>`
                     : `<span class="badge badge-self">혼자 성찰</span>`;
                 return `
                   <div style="padding:18px 20px; border-radius:14px; background:var(--bg-subtle); border:1px solid var(--border); display:flex; flex-wrap:wrap; justify-content:space-between; align-items:center; gap:14px;">
                     <div style="flex:1; min-width:240px;">
                       <div style="display:flex; align-items:center; gap:8px; margin-bottom:6px;">
                         ${modeBadge}
                         <strong style="font-size:1rem;">${escapeHTML(s.userName)}</strong>
                         <span style="color:var(--text-muted); font-size:0.84rem;">· ${dt}</span>
                       </div>
                       <div class="serif-heading" style="font-size:1.08rem; color:var(--accent); font-weight:600;">
                         ${escapeHTML(s.toolLabel)}
                       </div>
                       ${
                         s.takeaway?.discovery || s.reflection?.note
                           ? `<p style="font-size:0.88rem; color:var(--text-muted); margin-top:6px;">
                                “${escapeHTML(s.takeaway?.discovery || s.reflection?.note)}”
                              </p>`
                           : ""
                       }
                     </div>
                     <div style="display:flex; gap:8px;">
                       <button type="button" class="btn btn-outline btn-sm btn-reprint" data-id="${s.sessionId}">A4 PDF 출력</button>
                       <button type="button" class="btn btn-ghost btn-sm btn-del-session" data-id="${s.sessionId}" style="color:#e58b84;">삭제</button>
                     </div>
                   </div>
                 `;
               })
               .join("")}
           </div>`
    }
  `;

  // 필터 이벤트
  document.getElementById("filter-user").addEventListener("change", (e) => {
    archiveFilterUser = e.target.value;
    renderArchiveView();
  });
  document.getElementById("filter-tool").addEventListener("change", (e) => {
    archiveFilterTool = e.target.value;
    renderArchiveView();
  });

  // 백업 & 복원
  document.getElementById("btn-export-json").addEventListener("click", () => MyLifeStorage.exportBackupJSON());
  document.getElementById("input-import-json").addEventListener("change", (e) => {
    if (e.target.files?.[0]) {
      MyLifeStorage.importBackupJSON(e.target.files[0], () => renderArchiveView());
    }
  });

  // PIN 설정
  document.getElementById("btn-pin-setting").addEventListener("click", () => {
    const newPin = prompt("새 4자리 숫자 PIN을 입력하세요 (해제하려면 빈칸으로 확인):");
    if (newPin === null) return;
    if (newPin === "") {
      MyLifeStorage.setCoachPin(null);
      showToast("아카이브 PIN 잠금이 해제되었습니다.");
      renderArchiveView();
    } else if (/^\d{4}$/.test(newPin)) {
      MyLifeStorage.setCoachPin(newPin);
      archiveUnlocked = true;
      showToast("4자리 PIN 잠금이 설정되었습니다.");
      renderArchiveView();
    } else {
      showToast("숫자 4자리를 정확히 입력해 주세요.", "error");
    }
  });

  // 다회기 비교 패널
  const btnCompare = document.getElementById("btn-compare-sessions");
  if (btnCompare) {
    btnCompare.addEventListener("click", () => {
      const panel = document.getElementById("compare-panel");
      panel.classList.remove("hidden");
      const chronological = [...filtered].reverse(); // 과거 -> 최신 순
      panel.innerHTML = `
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:12px;">
          <strong class="serif-heading" style="font-size:1.05rem;">📈 ${escapeHTML(archiveFilterUser)} 님 · ${escapeHTML(TOOL_LABELS[archiveFilterTool])} 회기별 변화 흐름</strong>
          <button type="button" class="btn-text" onclick="document.getElementById('compare-panel').classList.add('hidden')">닫기</button>
        </div>
        <div style="display:grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap:12px;">
          ${chronological
            .map(
              (item, idx) => `
              <div style="padding:14px; border-radius:10px; background:rgba(12,22,30,0.45); border:1px solid var(--border);">
                <div style="font-size:0.78rem; color:var(--accent); font-weight:700;">${idx + 1}회기 · ${formatDateTimeKR(item.createdAt)}</div>
                <div style="font-size:0.86rem; margin-top:6px;">
                  <strong>주요 발견:</strong> ${escapeHTML(item.takeaway?.discovery || "-")}
                </div>
                <div style="font-size:0.84rem; color:var(--text-muted); margin-top:4px;">
                  <strong>실행 실험:</strong> ${escapeHTML(item.takeaway?.smallStep || "-")}
                </div>
              </div>
            `
            )
            .join("")}
        </div>
      `;
    });
  }

  // 개별 A4 PDF 재출력 & 삭제
  mount.querySelectorAll(".btn-reprint").forEach((btn) => {
    btn.addEventListener("click", () => {
      const target = allSessions.find((s) => s.sessionId === btn.dataset.id);
      if (target && window.MyLifeExport) {
        window.MyLifeExport.openPrintModal(target);
      }
    });
  });

  mount.querySelectorAll(".btn-del-session").forEach((btn) => {
    btn.addEventListener("click", () => {
      if (confirm("이 기록을 삭제하시겠습니까?")) {
        MyLifeStorage.deleteSession(btn.dataset.id);
        showToast("기록이 삭제되었습니다.");
        renderArchiveView();
      }
    });
  });
}

function formatDateTimeKR(isoString) {
  const d = new Date(isoString);
  if (Number.isNaN(d.getTime())) return isoString;
  const pad = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function escapeHTML(str) {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}