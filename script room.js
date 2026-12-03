// ================= Game content =================
    const ROOMS = [
      {
        id: 1,
        kicker: "Room I",
        name: "The Cipher Study",
        story: "You wake beside a cold fireplace. Numbers are scratched into the walls, each one twice as deep as the last. The door's brass dial waits for the next mark.",
        question: "What number comes next?",
        clue: "1, 1, 2, 3, 5, 8,... ?",
        answer: "13",
        placeholder: "Enter a number",
        hint: "Each number is combined with it's predecessor.",
        success: "The dial clicks into place. A hidden door groans open…",
        wrong: "The dial refuses to turn. Look at how each number grows from the one before it.",
      },
      {
        id: 2,
        kicker: "Room II",
        name: "The Clockmaker's Hall",
        story: "A hundred clocks tick out of rhythm. Carved above the exit, a riddle glows faintly in green light.",
        question: "I move forward and and never back, and measured without touch .what am I?",
        clue: null,
        answer: "time",
        placeholder: "Type your answer",
        hint: "watch the ticking counter at the top of the screen.",
        success: "Every clock stops at once. In the silence, the lock releases.",
        wrong: "The ticking grows louder. Think about what slips away every second",
      },
      {
        id: 3,
        kicker: "Room III",
        name: "The Silent Conservatory",
        story: "Velvet curtains, dust, and moonlight. A locked gate stands at the far end, and a final riddle is written in faded ink.",
        question: "I have citied with no houses, mountained with no trees, and rivers with no water. what am I?",
        clue: null,
        answer: "map",
        placeholder: "Type your answer",
        hint: "travelers unfold me to find their way without taking a step.",
        success: "a faint chime echoes through the hall .the final gate swings wide.",
        wrong: "Silence answers you. look closer at what show the world on paper…",
      },
      {
      id: 4,
      kicker: "Room IV",
      name: "The Shadow Vault",
      story: "A heavy iron door blocks the final stairs. One last riddle guards the key to the night air.",
      question: "What gets wetter the more it dries?",
      clue: null,
      answer: "towel",
      placeholder: "Type your answer",
      hint: "You reach for it after a shower or washing your hands.",
      success: "The key turns with a deep click. The final door swings open!",
      wrong: "The lock stays firm. Think about what absorbs water as it dries things…",
      },
    ];

    // ================= Helpers =================
    // Ignores capital letters, extra spaces and a leading "a", "an" or "the".
    function normalizeAnswer(text) {
      return String(text).trim().toLowerCase().replace(/\s+/g, " ").replace(/^(a|an|the) /, "");
    }
    function isCorrectAnswer(playerAnswer, correctAnswer) {
      return normalizeAnswer(playerAnswer) === normalizeAnswer(correctAnswer);
    }
    // Turns seconds into "mm:ss".
    function formatTime(totalSeconds) {
      const m = Math.floor(totalSeconds / 60);
      const s = totalSeconds % 60;
      return String(m).padStart(2, "0") + ":" + String(s).padStart(2, "0");
    }
    const $ = (id) => document.getElementById(id);

    // ================= Game state =================
    let roomIndex = 0;
    let solvedCount = 0;
    let startTime = 0;
    let timerId = null;
    let roomSolved = false;
    let wrongAttempts = 0;
    let isMuted = false;
    let typewriterTimer = null;
    let candleCrackleTimer = null;
    
    // ================= Room drawings =================
    function cipherArt(solved) {
      const numbers = ["1", "1", "2", "3", "5", "8", solved ? "13" : "?"];
      return '<div class="cipher" aria-hidden="true">' +
        numbers.map((n, i) =>
          '<span class="cipher-digit' + (i === numbers.length - 1 ? " cipher-mystery" : "") +
          '" style="animation-delay:' + i * 0.4 + 's">' + n + "</span>"
        ).join("") + "</div>";
    }
    function hourglassArt(solved) {
      return (
        '<svg viewBox="0 0 120 140" class="hourglass' + (solved ? " solved" : "") + '" aria-hidden="true">' +
          '<line x1="25" y1="14" x2="95" y2="14" stroke="currentColor" stroke-width="5" stroke-linecap="round" />' +
          '<line x1="25" y1="126" x2="95" y2="126" stroke="currentColor" stroke-width="5" stroke-linecap="round" />' +
          '<path d="M32 18 L88 18 L60 70 Z" fill="color-mix(in oklab, currentColor 16%, transparent)" stroke="currentColor" stroke-width="2.5" stroke-linejoin="round" />' +
          '<path d="M60 70 L88 122 L32 122 Z" fill="color-mix(in oklab, currentColor 16%, transparent)" stroke="currentColor" stroke-width="2.5" stroke-linejoin="round" />' +
          (solved
            ? '<polygon points="40,118 80,118 60,86" fill="currentColor" opacity="0.85" />'
            : '<polygon points="44,34 76,34 60,64" fill="currentColor" opacity="0.75" />' +
              '<line x1="60" y1="64" x2="60" y2="118" stroke="currentColor" stroke-width="2" stroke-dasharray="3 3" />' +
              '<polygon points="46,118 74,118 60,98" fill="currentColor" opacity="0.75" />') +
        '</svg>'
        );
    }
    function mapArt(solved) {
       return (
        '<svg viewBox="0 0 160 110" class="map-art' + (solved ? " solved" : "") + '" aria-hidden="true">' +
          '<polygon points="18,22 56,14 104,26 142,16 142,88 104,98 56,86 18,96" ' +
            'fill="color-mix(in oklab, currentColor 14%, transparent)" stroke="currentColor" stroke-width="2.5" stroke-linejoin="round" />' +
          '<line x1="56" y1="14" x2="56" y2="86" stroke="currentColor" stroke-opacity="0.45" stroke-width="1.5" stroke-dasharray="4 3" />' +
          '<line x1="104" y1="26" x2="104" y2="98" stroke="currentColor" stroke-opacity="0.45" stroke-width="1.5" stroke-dasharray="4 3" />' +
          '<path d="M32 68 Q55 45 80 58 T128 38" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" />' +
          '<circle cx="32" cy="68" r="4" fill="currentColor" />' +
          '<circle cx="128" cy="38" r="4.5" fill="currentColor" />' +
        '</svg>'
       );
    }
    function towelArt(solved) {
       return (
        '<svg viewBox="0 0 150 115" class="towel-art' + (solved ? " solved" : "") + '" aria-hidden="true">' +
          '<rect x="28" y="34" width="94" height="56" rx="10" ' +
            'fill="color-mix(in oklab, currentColor 16%, transparent)" stroke="currentColor" stroke-width="2.6" />' +
          '<line x1="42" y1="34" x2="42" y2="90" stroke="currentColor" stroke-width="2" stroke-opacity="0.55" />' +
          '<line x1="108" y1="34" x2="108" y2="90" stroke="currentColor" stroke-width="2" stroke-opacity="0.55" />' +
          '<path d="M52 54 Q75 48 98 54" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" opacity="0.7" />' +
          '<path d="M52 68 Q75 62 98 68" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" opacity="0.7" />' +
          '<path d="M124 22 C124 22 117 31 117 36 A7 7 0 0 0 131 36 C131 31 124 22 124 22 Z" ' +
            'fill="currentColor" opacity="' + (solved ? "0.95" : "0.65") + '" />' +
        '</svg>'
       );
    } 
    function drawRoomArt() {
    const room = ROOMS[roomIndex];
    const id = Number(room.id);
    let art;

    if (id === 1) {
      art = cipherArt;
    } else if (id === 2) {
      art = hourglassArt;
    } else if (id === 3){
      art = mapArt;
    } else {
      art = towelArt;
    }

    $("room-art").innerHTML = art(roomSolved);
    }

    // ================= Screens =================
    function showScreen(name) {
      $("welcome-screen").classList.toggle("hidden", name !== "welcome");
      $("game-screen").classList.toggle("hidden", name !== "playing");
      $("win-screen").classList.toggle("hidden", name !== "won");
      $("scene").dataset.room = name === "playing" ? String(ROOMS[roomIndex].id) : name;
    }

    function updateHeader() {
      $("room-number").textContent = roomIndex + 1;
      $("solved-count").textContent = solvedCount;
      $("progress").setAttribute("aria-valuenow", solvedCount);
      $("progress-fill").style.width = Math.round((solvedCount / ROOMS.length) * 100) + "%";
    }

    function updateTimer() {
      $("timer").textContent = formatTime(Math.floor((Date.now() - startTime) / 1000));
    }

    function typeStory(text) {
  clearInterval(typewriterTimer);
  const el = $("room-story");
  el.textContent = "";
  let i = 0;

  typewriterTimer = setInterval(() => {
    const ch = text.charAt(i);
    el.textContent += ch;

    if (ch.trim() !== "" && i % 2 === 0) {
      playTypeSound();
    }

    i++;
    if (i >= text.length) {
      clearInterval(typewriterTimer);
      typewriterTimer = null;
    }
  }, 24);
}

    function finishStoryNow() {
      if (typewriterTimer) {
        clearInterval(typewriterTimer);
        typewriterTimer = null;
        $("room-story").textContent = ROOMS[roomIndex].story;
      }
    }

    function loadRoom() {
      const room = ROOMS[roomIndex];
      roomSolved = false;
      wrongAttempts = 0;

      $("room-kicker").textContent = room.kicker;
      $("room-name").textContent = room.name;
      typeStory(room.story);
      $("room-question").textContent = room.question;
      $("room-clue").textContent = room.clue || "";
      $("room-clue").classList.toggle("hidden", !room.clue);
      $("hint-text").textContent = room.hint;

      const input = $("answer-input");
      input.value = "";
      input.placeholder = room.placeholder;
      input.disabled = false;
      $("submit-btn").disabled = false;

      $("feedback").classList.add("hidden");
      $("hint").classList.add("hidden");
      $("hint-btn").textContent = "Hint";
      $("hint-btn").setAttribute("aria-expanded", "false");
      $("next-btn").classList.add("hidden");
      $("next-btn").textContent = roomIndex === ROOMS.length - 1 ? "Open the Final Door" : "Enter Next Room →";

      // Replay the entrance animation
      const panel = $("room-panel");
      panel.classList.remove("fade-up");
      void panel.offsetWidth;
      panel.classList.add("fade-up");

      drawRoomArt();
      updateHeader();
      showScreen("playing");
      input.focus();
    }

    function showFeedback(type, text) {
      const box = $("feedback");
      box.textContent = text;
      box.className = "feedback fade-in " + type;
    }

    function shake() {
      const row = $("answer-row");
      row.classList.remove("shake");
      void row.offsetWidth;
      row.classList.add("shake");
    }

    // ================= Actions =================
    function startGame() {
      startCandleAmbient();
      roomIndex = 0;
      solvedCount = 0;
      startTime = Date.now();
      clearInterval(timerId);
      updateTimer();
      timerId = setInterval(updateTimer, 250);
      loadRoom();
    }

    function handleSubmit(event) {
      event.preventDefault();
      if (roomSolved) return;
      const room = ROOMS[roomIndex];
      const answer = $("answer-input").value;

      if (answer.trim() === "") {
        showFeedback("error", "Write an answer before you try the lock.");
        shake();
        return;
      }

      if (isCorrectAnswer(answer, room.answer)) {
        playSound("success");
        roomSolved = true;
        solvedCount = roomIndex + 1;
        showFeedback("success", room.success);
        $("answer-input").disabled = true;
        $("submit-btn").disabled = true;
        $("next-btn").classList.remove("hidden");
        $("next-btn").focus();
        drawRoomArt();
        updateHeader();
        
        const panel = $("room-panel");
        panel.classList.remove("solved-flash");
        void panel.offsetWidth;
        panel.classList.add("solved-flash");
        
        // Last room solved: stop the clock right away.
        if (roomIndex === ROOMS.length - 1) {
          clearInterval(timerId);
          updateTimer();
        }
      } else {
        wrongAttempts++;
        playSound("wrong");
        showFeedback("error", room.wrong + "(Wrong attempts: "+ wrongAttempts + ")");
        shake();
      }
    }

    function toggleHint() {
      const hint = $("hint");
      const willShow = hint.classList.contains("hidden");
      hint.classList.toggle("hidden", !willShow);
      hint.classList.add("fade-in");
      $("hint-btn").textContent = willShow ? "Hide Hint" : "Hint";
      $("hint-btn").setAttribute("aria-expanded", String(willShow));
    }

    function goToNextRoom() {
      if (roomIndex === ROOMS.length - 1) {
        $("final-time").textContent = $("timer").textContent;
        stopCandleAmbient();
        playWinSound();
        showScreen("won");
      } else {
        roomIndex++;
        loadRoom();
      }
    }

    // ================= Floating dust =================
    for (let i = 0; i < 22; i++) {
      const speck = document.createElement("span");
      const size = 2 + (i % 3);
      speck.className = "dust";
      speck.style.left = ((i * 37) % 100) + "%";
      speck.style.width = size + "px";
      speck.style.height = size + "px";
      speck.style.animationDelay = ((i * 1.7) % 14) + "s";
      speck.style.animationDuration = 14 + (i % 5) * 3 + "s";
      $("dust").appendChild(speck);
    }
    // ================= Simple sound effects =================
function playSound(type) {
  if (isMuted) return;
  const AudioCtx = window.AudioContext || window.AudioContext;
  if (!AudioCtx) return;

  const ctx = new AudioCtx();
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.connect(gain);
  gain.connect(ctx.destination);

  if (type === "success") {
    // نغمة لطيفة مرتفعة عند الجواب الصحيح
    osc.type = "sine";
    osc.frequency.setValueAtTime(523.25, ctx.currentTime); // نغمة Do
    osc.frequency.setValueAtTime(659.25, ctx.currentTime + 0.12); // نغمة Mi
    gain.gain.setValueAtTime(0.15, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.35);
    osc.start();
    osc.stop(ctx.currentTime + 0.35);
  } else if (type === "wrong") {
    // صوت منخفض قصير عند الجواب الخاطئ
    osc.type = "triangle";
    osc.frequency.setValueAtTime(180, ctx.currentTime);
    osc.frequency.linearRampToValueAtTime(120, ctx.currentTime + 0.25);
    gain.gain.setValueAtTime(0.18, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.25);
    osc.start();
    osc.stop(ctx.currentTime + 0.25);
  }
  else if (type === "click") {
    // نقرة خفيفة وناعمة عند الضغط على الأزرار
    osc.type = "sine";
    osc.frequency.setValueAtTime(320, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(160, ctx.currentTime + 0.06);
    gain.gain.setValueAtTime(0.08, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.06);
    osc.start();
    osc.stop(ctx.currentTime + 0.06);
  }
}

   let candleNoiseSource = null;
let candleNoiseGain = null;

function ensureAudioContext() {
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) return null;

  if (!window.__escapeAudioCtx) {
    window.__escapeAudioCtx = new AudioCtx();
  }
  const ctx = window.__escapeAudioCtx;
  if (ctx.state === "suspended") {
    ctx.resume().catch(() => {});
  }
  return ctx;
}

// همس لهب مستمر يشبه أجواء الصوت المرفق
function startFlameHiss() {
  if (isMuted || candleNoiseSource) return;
  const ctx = ensureAudioContext();
  if (!ctx) return;

  const bufferSize = ctx.sampleRate * 2;
  const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const data = buffer.getChannelData(0);

  for (let i = 0; i < bufferSize; i++) {
    data[i] = Math.random() * 2 - 1;
  }

  const noise = ctx.createBufferSource();
  noise.buffer = buffer;
  noise.loop = true;

  const filter = ctx.createBiquadFilter();
  filter.type = "bandpass";
  filter.frequency.value = 650;
  filter.Q.value = 0.85;

  const gain = ctx.createGain();
  gain.gain.value = 0.035;

  noise.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);
  noise.start();

  candleNoiseSource = noise;
  candleNoiseGain = gain;
}

function stopFlameHiss() {
  if (candleNoiseSource) {
    try {
      candleNoiseSource.stop();
      candleNoiseSource.disconnect();
    } catch (_) {}
    candleNoiseSource = null;
  }
  if (candleNoiseGain) {
    try {
      candleNoiseGain.disconnect();
    } catch (_) {}
    candleNoiseGain = null;
  }
}

// طقطقة خفيفة متفرقة مع صوت الاحتراق
function playCrackleSpark() {
  if (isMuted) return;
  const ctx = ensureAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const duration = 0.05 + Math.random() * 0.04;
  const bufferSize = Math.max(1, Math.floor(ctx.sampleRate * duration));
  const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const data = buffer.getChannelData(0);

  for (let i = 0; i < bufferSize; i++) {
    const env = Math.pow(1 - i / bufferSize, 2.4);
    data[i] = (Math.random() * 2 - 1) * env;
  }

  const noise = ctx.createBufferSource();
  noise.buffer = buffer;

  const filter = ctx.createBiquadFilter();
  filter.type = "bandpass";
  filter.frequency.setValueAtTime(950 + Math.random() * 1100, now);
  filter.Q.setValueAtTime(1.6, now);

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.09 + Math.random() * 0.06, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

  noise.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);

  noise.start(now);
  noise.stop(now + duration);
}

// صوت نقرة خفيفة أثناء كتابة أحرف القصة
function playTypeSound() {
  if (isMuted) return;
  const ctx = ensureAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = "triangle";
  osc.frequency.setValueAtTime(520 + Math.random() * 140, now);
  osc.frequency.exponentialRampToValueAtTime(180, now + 0.025);

  gain.gain.setValueAtTime(0.035, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.025);

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.start(now);
  osc.stop(now + 0.025);
}

// نغمة فوز هادئة ودافئة عند نهاية اللعبة
function playWinSound() {
  if (isMuted) return;
  const ctx = ensureAudioContext();
  if (!ctx) return;

  const notes = [523.25, 659.25, 783.99, 1046.5];
  const startAt = ctx.currentTime + 0.05;

  notes.forEach((freq, idx) => {
    const t = startAt + idx * 0.14;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = "triangle";
    osc.frequency.setValueAtTime(freq, t);

    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.linearRampToValueAtTime(0.08, t + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.0008, t + 0.55);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(t);
    osc.stop(t + 0.58);
  });
}

function startCandleAmbient() {
  stopCandleAmbient();
  startFlameHiss();
  playCrackleSpark();

  candleCrackleTimer = setInterval(() => {
    if (!isMuted) {
      if (!candleNoiseSource) startFlameHiss();
      if (Math.random() < 0.65) {
        playCrackleSpark();
      }
    }
  }, 750);
}

function stopCandleAmbient() {
  if (candleCrackleTimer) {
    clearInterval(candleCrackleTimer);
    candleCrackleTimer = null;
  }
  stopFlameHiss();
}

    // ================= Wire up buttons =================
    $("answer-form").addEventListener("submit", handleSubmit);
   
    $("start-btn").addEventListener("click", () => {
     playSound("click");
     startGame();
    });

    $("play-again-btn").addEventListener("click", () => {
    playSound("click");
    startGame();
    });

    $("hint-btn").addEventListener("click", () => {
      playSound("click");
      toggleHint();
    });

    $("next-btn").addEventListener("click", () => {
      playSound("click");
      goToNextRoom();
    });

    $("room-story").addEventListener("click",finishStoryNow);

    const soundBtn = $("sound-toggle-btn");
        if (soundBtn) {
          soundBtn.addEventListener("click", () => {
            isMuted = !isMuted;
            soundBtn.textContent = isMuted ? "Sound: Off" : "Sound: On";
            soundBtn.classList.toggle("muted", isMuted);
            soundBtn.setAttribute("aria-pressed", String(isMuted));
            if (isMuted) {
              stopFlameHiss();
            } else {
              if (candleCrackleTimer) {
                startFlameHiss();
              }
              playSound("click");
            }
          });
        }