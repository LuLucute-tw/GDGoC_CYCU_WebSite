/*
 * script.js
 * 遊戲核心：切換頁面、動畫、題目流程。
 *
 * 目前先維持 Vanilla JS，方便直接雙擊 index.html / Live Server 預覽。
 * 之後如果要升級 React，可以把這些 UI 模組拆成 React components。
 */

const app = document.getElementById("app");

const state = {
  screen: "home",
  openingIndex: 0,
  topic: null,
  questionIndex: 0,
  score: 0,
  introSkipped: false
};

const topicOrder = ["python", "ai", "godot", "web"];

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function renderHome() {
  state.screen = "home";

  app.innerHTML = `
    <div class="home-page">
      <div class="home-noise"></div>

      <header class="site-header">
        <div class="brand-mark">
          <span class="brand-dot"></span>
          GDGoC
          <span class="brand-muted">OPEN SOURCE</span>
        </div>

        <nav class="top-nav">
          <span>ABOUT</span>
          <span>PROJECTS</span>
          <span>COMMUNITY</span>
        </nav>
      </header>

      <main class="home-main">
        <section class="hero">
          <div class="hero-copy">
            <div class="hero-kicker">${PLOT.home.eyebrow}</div>

            <h1>${PLOT.home.title.replaceAll("\n", "<br>")}</h1>

            <p>${PLOT.home.subtitle.replaceAll("\n", "<br>")}</p>
          </div>

          <button class="project-card" id="enter-game">
            <div class="project-card-top">
              <span>PROJECT 001</span>
              <span class="status-dot">● ONLINE</span>
            </div>

            <div class="project-card-center">
              <div class="orbit">
                <div class="orbit-core">GD</div>
              </div>
            </div>

            <div class="project-card-bottom">
              <div>
                <small>EXPERIENCE</small>
                <strong>${PLOT.home.gameCardTitle}</strong>
                <span>${PLOT.home.gameCardText}</span>
              </div>

              <span class="enter-arrow">↗</span>
            </div>

            <div class="card-grid"></div>
          </button>
        </section>

        <section class="home-meta">
          <div>01 / OPEN SOURCE</div>
          <div>INTERACTIVE WEB GAME</div>
          <div>STATUS: PROTOTYPE</div>
        </section>
      </main>
    </div>
  `;

  document.getElementById("enter-game").addEventListener("click", startGame);
}

function startGame() {
  state.score = 0;
  state.topic = null;
  state.questionIndex = 0;

  const hasPlayedIntro = localStorage.getItem("gdgoc_intro_played") === "true";

  if (hasPlayedIntro) {
    renderGameIntro();
    return;
  }

  state.openingIndex = 0;
  renderOpening();
}

function renderOpening() {
  state.screen = "opening";

  const item = PLOT.opening[state.openingIndex];

  app.innerHTML = `
    <div class="game-page opening-page">
      <button class="skip-button" id="skip-opening">SKIP ↗</button>

      <div class="hud-corner hud-tl"></div>
      <div class="hud-corner hud-tr"></div>
      <div class="hud-corner hud-bl"></div>
      <div class="hud-corner hud-br"></div>

      <div class="opening-content">
        <div class="opening-label">INITIALIZING EXPERIENCE</div>
        <div id="opening-stage"></div>
      </div>
    </div>
  `;

  document.getElementById("skip-opening").addEventListener("click", skipOpening);

  renderOpeningItem(item);
}

function renderOpeningItem(item) {
  const stage = document.getElementById("opening-stage");

  if (item.type === "terminal") {
    stage.innerHTML = `
      <div class="terminal-window large-terminal">
        <div class="terminal-bar">
          <span></span><span></span><span></span>
          <label>root@gdgoc:~</label>
        </div>
        <pre id="opening-terminal"></pre>
      </div>
      <button class="continue-button" id="opening-next">CONTINUE</button>
    `;

    typeTerminalLines(item.lines, document.getElementById("opening-terminal"), () => {
      document.getElementById("opening-next").focus();
    });
  } else {
    stage.innerHTML = `
      <div class="dialogue-box">
        <div class="dialogue-speaker">${escapeHtml(item.speaker)}</div>
        <div class="dialogue-text" id="opening-dialogue"></div>
      </div>
      <button class="continue-button" id="opening-next">CONTINUE</button>
    `;

    typeText(item.text, document.getElementById("opening-dialogue"));
  }

  document.getElementById("opening-next").addEventListener("click", nextOpening);
}

function nextOpening() {
  state.openingIndex++;

  if (state.openingIndex >= PLOT.opening.length) {
    localStorage.setItem("gdgoc_intro_played", "true");
    renderGameIntro();
    return;
  }

  renderOpening();
}

function skipOpening() {
  localStorage.setItem("gdgoc_intro_played", "true");
  renderGameIntro();
}

function renderGameIntro() {
  state.screen = "story";

  app.innerHTML = `
    <div class="game-page">
      <div class="game-topbar">
        <span>GDGoC_CYCU // PROJECT UNKNOWN</span>
        <span>MODULES 0 / 4</span>
      </div>

      <main class="story-layout">
        <section class="story-visual">
          <div class="system-radar">
            <div class="radar-ring ring-1"></div>
            <div class="radar-ring ring-2"></div>
            <div class="radar-ring ring-3"></div>
            <div class="radar-sweep"></div>
            <div class="radar-point"></div>
          </div>

          <div class="visual-code">
            PROJECT: UNKNOWN<br>
            CORE: MISSING<br>
            ACCESS: DENIED
          </div>
        </section>

        <section class="story-panel">
          <div class="panel-kicker">SYSTEM MESSAGE</div>
          <h1>THE PROJECT IS BROKEN.</h1>
          <p>
            你醒來後發現自己身處一個陌生的開發環境。
            一個失控的開源專案缺少四個核心模組。
          </p>
          <p>
            沒有人知道原本的開發者去了哪裡。
            而系統現在把你當成唯一可用的使用者。
          </p>

          <button class="cyber-button" id="begin-project">
            ACCEPT TASK
          </button>
        </section>
      </main>
    </div>
  `;

  document.getElementById("begin-project").addEventListener("click", () => {
    renderTopicIntro(0);
  });
}

function renderTopicIntro(topicIndex) {
  const topic = topicOrder[topicIndex];
  const data = PLOT.scenes[topic];

  state.topic = topic;
  state.questionIndex = 0;

  app.innerHTML = `
    <div class="game-page">
      <div class="game-topbar">
        <span>PROJECT / ${topic.toUpperCase()}</span>
        <span>MODULE ${topicIndex + 1} / ${topicOrder.length}</span>
      </div>

      <main class="module-layout">
        <section class="terminal-column">
          <div class="terminal-window">
            <div class="terminal-bar">
              <span></span><span></span><span></span>
              <label>root@project:~/${topic}</label>
            </div>
            <pre id="module-terminal"></pre>
          </div>
        </section>

        <section class="dialogue-box module-dialogue">
          <div class="dialogue-speaker">SYSTEM</div>
          <h1>${escapeHtml(data.title)}</h1>
          <p id="module-description"></p>
          <button class="cyber-button" id="enter-module">
            OPEN MODULE
          </button>
        </section>
      </main>
    </div>
  `;

  typeText(data.description, document.getElementById("module-description"));
  typeTerminalLines(data.terminal, document.getElementById("module-terminal"));

  document.getElementById("enter-module").addEventListener("click", () => {
    renderQuiz(topicIndex);
  });
}

function renderQuiz(topicIndex) {
  const topic = topicOrder[topicIndex];
  const questions = QUESTIONS[topic];
  const question = questions[state.questionIndex];

  app.innerHTML = `
    <div class="game-page quiz-page">
      <div class="game-topbar">
        <span>MODULE / ${topic.toUpperCase()}</span>
        <span>QUERY ${state.questionIndex + 1} / ${questions.length}</span>
      </div>

      <main class="quiz-event">
        <div class="glass-orb orb-one"></div>
        <div class="glass-orb orb-two"></div>

        <section class="glass-card">
          <div class="glass-kicker">SPECIAL EVENT // VERIFICATION</div>
          <h1>${escapeHtml(question.question)}</h1>

          <div class="answer-grid">
            ${question.options.map((option, index) => `
              <button class="answer-option" data-index="${index}">
                <span>${String.fromCharCode(65 + index)}</span>
                ${escapeHtml(option)}
              </button>
            `).join("")}
          </div>

          <div class="quiz-hint">
            SELECT ONE RESPONSE
          </div>
        </section>
      </main>
    </div>
  `;

  document.querySelectorAll(".answer-option").forEach((button) => {
    button.addEventListener("click", () => {
      handleAnswer(topicIndex, Number(button.dataset.index));
    });
  });
}

function handleAnswer(topicIndex, selectedIndex) {
  const topic = topicOrder[topicIndex];
  const question = QUESTIONS[topic][state.questionIndex];

  if (selectedIndex === question.answer) {
    state.score++;
    showFeedback(true, question.correctText, topicIndex);
    return;
  }

  showFeedback(false, question.wrongText, topicIndex);
}

function showFeedback(correct, text, topicIndex) {
  const topic = topicOrder[topicIndex];
  const question = QUESTIONS[topic][state.questionIndex];

  app.innerHTML = `
    <div class="game-page feedback-page ${correct ? "feedback-correct" : "feedback-wrong"}">
      <div class="feedback-panel">
        <div class="feedback-icon">${correct ? "✓" : "!"}</div>
        <div class="feedback-label">${correct ? "VERIFICATION PASSED" : "VERIFICATION FAILED"}</div>
        <h1>${correct ? "MODULE RESPONSE ACCEPTED" : "SYSTEM REJECTED THE RESPONSE"}</h1>
        <p>${escapeHtml(text)}</p>
        <button class="cyber-button" id="feedback-next">
          ${correct ? "CONTINUE" : "TRY AGAIN"}
        </button>
      </div>
    </div>
  `;

  document.getElementById("feedback-next").addEventListener("click", () => {
    if (correct) {
      const questions = QUESTIONS[topic];

      if (state.questionIndex < questions.length - 1) {
        state.questionIndex++;
        renderQuiz(topicIndex);
      } else {
        renderModuleRestored(topicIndex);
      }
    } else {
      renderQuiz(topicIndex);
    }
  });
}

function renderModuleRestored(topicIndex) {
  const topic = topicOrder[topicIndex];

  app.innerHTML = `
    <div class="game-page restored-page">
      <div class="restore-core">
        <div class="restore-icon">+</div>
        <div class="panel-kicker">SYSTEM UPDATE</div>
        <h1>${topic.toUpperCase()} MODULE RESTORED</h1>
        <p>
          模組已重新連線。導航系統已解鎖下一個區域。
        </p>

        <div class="restore-progress">
          ${topicOrder.map((item, index) => `
            <span class="${index <= topicIndex ? "done" : ""}">
              ${item.toUpperCase()}
            </span>
          `).join("")}
        </div>

        <button class="cyber-button" id="next-module">
          CONTINUE
        </button>
      </div>
    </div>
  `;

  document.getElementById("next-module").addEventListener("click", () => {
    if (topicIndex < topicOrder.length - 1) {
      renderTopicIntro(topicIndex + 1);
    } else {
      renderEnding();
    }
  });
}

function renderEnding() {
  app.innerHTML = `
    <div class="game-page ending-page">
      <div class="ending-terminal terminal-window">
        <div class="terminal-bar">
          <span></span><span></span><span></span>
          <label>root@gdgoc:~/project</label>
        </div>
        <pre id="ending-terminal"></pre>
      </div>

      <button class="cyber-button ending-button" id="publish">
        PUBLISH PROJECT ↗
      </button>
    </div>
  `;

  typeTerminalLines(PLOT.ending, document.getElementById("ending-terminal"));

  document.getElementById("publish").addEventListener("click", renderHome);
}

function typeText(text, element, speed = 28) {
  element.textContent = "";
  let index = 0;

  const timer = setInterval(() => {
    element.textContent += text[index];
    index++;

    if (index >= text.length) {
      clearInterval(timer);
    }
  }, speed);
}

function typeTerminalLines(lines, element, speed = 22, done) {
  element.textContent = "";
  let lineIndex = 0;
  let charIndex = 0;

  function tick() {
    if (lineIndex >= lines.length) {
      if (done) done();
      return;
    }

    const line = lines[lineIndex];

    if (charIndex < line.length) {
      element.textContent += line[charIndex];
      charIndex++;
      setTimeout(tick, speed);
      return;
    }

    element.textContent += "\n";
    lineIndex++;
    charIndex = 0;
    setTimeout(tick, speed * 2);
  }

  tick();
}

renderHome();
