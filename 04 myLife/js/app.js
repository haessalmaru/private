/**
 * my life — 메인 애플리케이션 컨트롤러
 * (시안 A 새벽 호수 + 시안 C 명조 서체 + 페이드인·아웃 무한 반복 피아노 엔진)
 * Created by Monk studio · v1.0.0
 */

const AppState = {
  appMeta: {
    name: "my life",
    creator: "Monk studio",
    version: "v1.0.0"
  },
  mode: "self",          // "self" | "coaching"
  userName: "",
  selectedEmotion: "",
  activeTool: null,
  soundPlaying: false
};

const TOOL_LABELS = {
  wheel: "Life Balance Wheel (삶의 수레바퀴)",
  mindmap: "Mind Map (두뇌 구조도)",
  graph: "Life Graph (인생 곡선)",
  value: "My Value (핵심 가치)",
  energy: "My Energy Map (에너지 지도)",
  future: "My Future Self (미래의 나)"
};

document.addEventListener("DOMContentLoaded", () => {
  initLakeRipples();
  initContemplationPiano();
  initBreathingText();
  initIntroEvents();
  initNavigationEvents();
});

/* ---------------------------------------------------------
   1. 새벽 호수의 동심원 물결 (Lake Ripples)
--------------------------------------------------------- */
function initLakeRipples() {
  const canvas = document.getElementById("ambient-canvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  let width = (canvas.width = window.innerWidth);
  let height = (canvas.height = window.innerHeight);

  window.addEventListener("resize", () => {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
  });

  const ripples = Array.from({ length: 6 }, (_, i) => ({
    x: width * (0.15 + Math.random() * 0.7),
    y: height * (0.15 + Math.random() * 0.7),
    radius: i * 48,
    maxRadius: 260 + Math.random() * 140,
    speed: 0.34 + Math.random() * 0.18
  }));

  function render() {
    ctx.clearRect(0, 0, width, height);

    ripples.forEach((rp) => {
      rp.radius += rp.speed;
      if (rp.radius > rp.maxRadius) {
        rp.radius = 4;
        rp.x = width * (0.12 + Math.random() * 0.76);
        rp.y = height * (0.12 + Math.random() * 0.76);
      }

      const progress = rp.radius / rp.maxRadius;
      const alpha = Math.sin(progress * Math.PI) * 0.24;

      ctx.strokeStyle = `rgba(148, 214, 202, ${alpha.toFixed(3)})`;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(rp.x, rp.y, rp.radius, 0, Math.PI * 2);
      ctx.stroke();

      if (rp.radius > 28) {
        ctx.strokeStyle = `rgba(148, 214, 202, ${(alpha * 0.45).toFixed(3)})`;
        ctx.lineWidth = 0.9;
        ctx.beginPath();
        ctx.arc(rp.x, rp.y, rp.radius - 18, 0, Math.PI * 2);
        ctx.stroke();
      }
    });

    requestAnimationFrame(render);
  }

  render();
}

/* ---------------------------------------------------------
   2. 사색용 피아노 연주 엔진 (페이드인·페이드아웃 무한 반복)
--------------------------------------------------------- */
function initContemplationPiano() {
  const btnIntroSound = document.getElementById("btn-intro-sound");
  const btnHeaderSound = document.getElementById("btn-header-sound");
  const soundLabel = document.getElementById("sound-label");
  const externalAudio = document.getElementById("bg-piano-audio");

  let audioCtx = null;
  let scheduledTimers = [];
  let autoStopTimer = null;
  let mp3FadeInterval = null;
  let waitingFirstGesture = false;

  const pianoScore = [
    [0.0, 174.61, 3.6, 0.032], [0.5, 261.63, 3.0, 0.024], [1.0, 329.63, 2.6, 0.024],
    [1.4, 523.25, 2.2, 0.042], [2.4, 493.88, 1.4, 0.036], [3.1, 440.00, 1.8, 0.040],
    [4.2, 164.81, 3.6, 0.030], [4.7, 246.94, 3.0, 0.022], [5.2, 392.00, 2.5, 0.024],
    [5.6, 392.00, 2.2, 0.040], [6.8, 329.63, 1.8, 0.035],
    [8.4, 146.83, 3.8, 0.032], [8.9, 220.00, 3.2, 0.024], [9.4, 329.63, 2.8, 0.024],
    [9.8, 349.23, 2.0, 0.040], [10.8, 392.00, 1.4, 0.036], [11.5, 440.00, 2.0, 0.042],
    [12.8, 130.81, 4.0, 0.032], [13.3, 196.00, 3.4, 0.022], [13.8, 293.66, 3.0, 0.024],
    [14.2, 392.00, 3.2, 0.038],
    [17.2, 174.61, 3.6, 0.030], [17.7, 261.63, 3.0, 0.022], [18.2, 349.23, 2.6, 0.022],
    [18.5, 587.33, 2.0, 0.038], [19.6, 523.25, 1.5, 0.035], [20.4, 493.88, 1.8, 0.036],
    [21.6, 110.00, 3.8, 0.030], [22.1, 220.00, 3.2, 0.022], [22.6, 329.63, 2.8, 0.022],
    [23.0, 440.00, 2.4, 0.036], [24.4, 392.00, 2.6, 0.032],
    [25.8, 130.81, 4.2, 0.028], [26.3, 196.00, 3.8, 0.020], [26.8, 246.94, 3.5, 0.020],
    [27.2, 329.63, 3.8, 0.032]
  ];

  function createWarmReverb(ctx) {
    const convolver = ctx.createConvolver();
    const rate = ctx.sampleRate;
    const length = rate * 2.2;
    const impulse = ctx.createBuffer(2, length, rate);
    for (let ch = 0; ch < 2; ch++) {
      const data = impulse.getChannelData(ch);
      for (let i = 0; i < length; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / length, 2.6);
      }
    }
    convolver.buffer = impulse;
    return convolver;
  }

  function triggerPianoKey(ctx, reverbNode, freq, duration, velocity) {
    const now = ctx.currentTime;
    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const dryGain = ctx.createGain();
    const wetGain = ctx.createGain();

    osc1.type = "sine";
    osc1.frequency.setValueAtTime(freq, now);
    osc2.type = "triangle";
    osc2.frequency.setValueAtTime(freq * 2, now);

    filter.type = "lowpass";
    filter.frequency.setValueAtTime(780, now);
    filter.frequency.exponentialRampToValueAtTime(320, now + duration);

    const overtoneGain = ctx.createGain();
    overtoneGain.gain.setValueAtTime(0.07, now);

    dryGain.gain.setValueAtTime(0.0001, now);
    dryGain.gain.linearRampToValueAtTime(velocity, now + 0.06);
    dryGain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    wetGain.gain.setValueAtTime(0.35, now);

    osc1.connect(filter);
    osc2.connect(overtoneGain);
    overtoneGain.connect(filter);
    filter.connect(dryGain);
    dryGain.connect(ctx.destination);
    dryGain.connect(wetGain);
    wetGain.connect(reverbNode);

    osc1.start(now);
    osc2.start(now);
    osc1.stop(now + duration + 0.1);
    osc2.stop(now + duration + 0.1);
  }

  function startSynthesizedPiano() {
    if (!audioCtx) {
      audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }
    if (audioCtx.state === "suspended") {
      audioCtx.resume();
    }
    const reverb = createWarmReverb(audioCtx);
    reverb.connect(audioCtx.destination);

    const playLoop = () => {
      if (!AppState.soundPlaying) return;
      pianoScore.forEach(([timeSec, freq, dur, vel]) => {
        const t = setTimeout(() => {
          if (AppState.soundPlaying) {
            triggerPianoKey(audioCtx, reverb, freq, dur, vel);
          }
        }, timeSec * 1000);
        scheduledTimers.push(t);
      });
      autoStopTimer = setTimeout(playLoop, 31000);
    };

    playLoop();
  }

  function stopAllSound() {
    AppState.soundPlaying = false;
    scheduledTimers.forEach((t) => clearTimeout(t));
    scheduledTimers = [];
    clearTimeout(autoStopTimer);
    clearInterval(mp3FadeInterval);

    if (externalAudio) {
      externalAudio.ontimeupdate = null;
      externalAudio.onended = null;
      externalAudio.pause();
      externalAudio.currentTime = 0;
    }
    updateSoundUI();
  }

  function updateSoundUI() {
    if (AppState.soundPlaying) {
      btnIntroSound.classList.add("playing");
      soundLabel.textContent = "피아노 연주 중 (반복)";
      btnHeaderSound.textContent = "🎵 연주 중";
    } else {
      btnIntroSound.classList.remove("playing");
      soundLabel.textContent = "피아노 반복 듣기";
      btnHeaderSound.textContent = "🎵 피아노 듣기";
    }
  }

  function removeFirstGestureListener() {
    if (!waitingFirstGesture) return;
    waitingFirstGesture = false;
    document.removeEventListener("click", handleFirstGesture);
  }

  function handleFirstGesture(e) {
    if (btnIntroSound.contains(e.target) || btnHeaderSound.contains(e.target)) {
      removeFirstGestureListener();
      return;
    }
    removeFirstGestureListener();
    startSound(false);
  }

  function startSound(isAutoAttempt = false) {
    if (AppState.soundPlaying) return;

    const maxVolume = 0.85;
    externalAudio.volume = 0.05;
    externalAudio.currentTime = 0;

    // 시작 1.5초 페이드인 & 종료 3초 전 페이드아웃 자동 조절
    externalAudio.ontimeupdate = () => {
      if (!AppState.soundPlaying) return;
      const cur = externalAudio.currentTime;
      const dur = externalAudio.duration;
      if (!Number.isFinite(dur) || dur <= 5) return;

      if (cur < 1.5) {
        externalAudio.volume = Math.min(maxVolume, Math.max(0.05, (cur / 1.5) * maxVolume));
      } else if (dur - cur <= 3.0) {
        externalAudio.volume = Math.max(0.01, ((dur - cur) / 3.0) * maxVolume);
      } else {
        externalAudio.volume = maxVolume;
      }
    };

    // 페이드아웃 후 곡이 끝나면 사용자가 끄기 전까지 자연스럽게 다시 시작
    externalAudio.onended = () => {
      if (!AppState.soundPlaying) return;
      externalAudio.volume = 0.05;
      externalAudio.currentTime = 0;
      externalAudio.play().catch(() => stopAllSound());
    };

    const playPromise = externalAudio.play();

    if (playPromise !== undefined) {
      playPromise
        .then(() => {
          removeFirstGestureListener();
          AppState.soundPlaying = true;
          updateSoundUI();
        })
        .catch(() => {
          if (isAutoAttempt) {
            waitingFirstGesture = true;
            document.addEventListener("click", handleFirstGesture);
          } else {
            removeFirstGestureListener();
            AppState.soundPlaying = true;
            updateSoundUI();
            startSynthesizedPiano();
          }
        });
    }
  }

  function toggleSound() {
    removeFirstGestureListener();
    if (AppState.soundPlaying) {
      stopAllSound();
    } else {
      startSound(false);
    }
  }

  btnIntroSound.addEventListener("click", toggleSound);
  btnHeaderSound.addEventListener("click", toggleSound);

  // 진입 시 자동 재생 시도
  startSound(true);
}

/* ---------------------------------------------------------
   3. 미니멀 호흡 텍스트 사이클
--------------------------------------------------------- */
function initBreathingText() {
  const breathText = document.getElementById("breath-text");
  const phases = [
    { text: "잔잔한 물결을 바라보며 숨을 들이마십니다", duration: 4500 },
    { text: "지금 내 안의 감각에 잠시 머뭅니다", duration: 2000 },
    { text: "어깨의 힘을 풀고 천천히 내쉽니다", duration: 4000 }
  ];

  let idx = 0;
  function run() {
    breathText.textContent = phases[idx].text;
    const wait = phases[idx].duration;
    idx = (idx + 1) % phases.length;
    setTimeout(run, wait);
  }
  run();
}

/* ---------------------------------------------------------
   4. 도입 화면 이벤트
--------------------------------------------------------- */
function initIntroEvents() {
  const modeBtns = document.querySelectorAll(".mode-btn");
  const labelUsername = document.getElementById("label-username");
  const inputUsername = document.getElementById("input-username");
  const emotionChips = document.querySelectorAll(".emotion-chip");
  const btnStart = document.getElementById("btn-start");

  modeBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      modeBtns.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      AppState.mode = btn.dataset.mode;

      if (AppState.mode === "coaching") {
        labelUsername.textContent = "내담자 이름 (코칭 대상)";
        inputUsername.placeholder = "예: 김민수 님";
      } else {
        labelUsername.textContent = "오늘 이야기를 나눌 이름";
        inputUsername.placeholder = "예: 홍길동 (또는 닉네임)";
      }
    });
  });

  emotionChips.forEach((chip) => {
    chip.addEventListener("click", () => {
      const already = chip.classList.contains("selected");
      emotionChips.forEach((c) => c.classList.remove("selected"));
      if (!already) {
        chip.classList.add("selected");
        AppState.selectedEmotion = chip.dataset.emotion;
      } else {
        AppState.selectedEmotion = "";
      }
    });
  });

  btnStart.addEventListener("click", () => {
    const rawName = inputUsername.value.trim();
    if (!rawName) {
      inputUsername.focus();
      inputUsername.style.borderColor = "#e07a73";
      setTimeout(() => (inputUsername.style.borderColor = ""), 1200);
      return;
    }
    AppState.userName = rawName;
    enterHub();
  });

  inputUsername.addEventListener("keydown", (e) => {
    if (e.key === "Enter") btnStart.click();
  });
}

/* ---------------------------------------------------------
   5. 화면 전환 및 허브 진입
--------------------------------------------------------- */
function showView(viewId) {
  document.querySelectorAll(".view").forEach((v) => v.classList.remove("active"));
  document.getElementById(viewId).classList.add("active");

  const header = document.getElementById("app-header");
  if (viewId === "view-intro") {
    header.classList.add("hidden");
  } else {
    header.classList.remove("hidden");
  }
}

function enterHub() {
  const badgeMode = document.getElementById("badge-mode");
  const badgeUser = document.getElementById("badge-user");
  const hubTitle = document.getElementById("hub-title");

  if (AppState.mode === "coaching") {
    badgeMode.textContent = "코칭 세션";
    badgeMode.className = "badge badge-coaching";
    hubTitle.textContent = `${AppState.userName} 님과 함께하는 탐색 공간`;
  } else {
    badgeMode.textContent = "혼자 성찰";
    badgeMode.className = "badge badge-self";
    hubTitle.textContent = `${AppState.userName} 님, 오늘 어떤 이야기를 펼쳐볼까요?`;
  }

  badgeUser.textContent = AppState.selectedEmotion
    ? `${AppState.userName} · ${AppState.selectedEmotion}`
    : AppState.userName;

  showView("view-hub");
}

function initNavigationEvents() {
  document.getElementById("btn-home").addEventListener("click", () => showView("view-hub"));

  document.getElementById("btn-new-session").addEventListener("click", () => {
    AppState.userName = "";
    AppState.selectedEmotion = "";
    AppState.activeTool = null;
    document.getElementById("input-username").value = "";
    document.querySelectorAll(".emotion-chip").forEach((c) => c.classList.remove("selected"));
    showView("view-intro");
  });

  document.querySelectorAll(".tool-item").forEach((item) => {
    item.addEventListener("click", () => openToolWorkspace(item.dataset.tool));
  });

  document.getElementById("btn-back-hub").addEventListener("click", () => showView("view-hub"));
  document.getElementById("btn-archive").addEventListener("click", () => showView("view-archive"));
  document.getElementById("btn-archive-back").addEventListener("click", () => showView("view-hub"));
}

function openToolWorkspace(toolKey) {
  AppState.activeTool = toolKey;
  const mount = document.getElementById("workspace-mount");

  if (window.MyLifeTools && window.MyLifeTools[toolKey]) {
    window.ActiveToolModule = window.MyLifeTools[toolKey];
    window.MyLifeTools[toolKey].mount(mount);
  } else {
    window.ActiveToolModule = null;
    mount.innerHTML = `
      <div style="text-align:center; padding: 60px 20px;">
        <p style="color: var(--accent); font-weight:700; font-size:0.82rem; letter-spacing:0.1em;">TOOL WORKSPACE READY</p>
        <h2 class="serif-heading" style="margin: 8px 0 12px;">${TOOL_LABELS[toolKey] || toolKey}</h2>
        <p style="color: var(--text-muted); max-width: 460px; margin: 0 auto;">
          작성자: <strong>${AppState.userName}</strong> (${AppState.mode === "coaching" ? "코칭 세션" : "혼자 성찰"})<br/>
          다음 단계에서 이 도구의 인터랙티브 캔버스가 연결됩니다.
        </p>
      </div>
    `;
  }

  showView("view-workspace");
}