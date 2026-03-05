const modules = [
  {
    id: "english-rhetoric",
    title: "English: Rhetorical Skills",
    objective: "Coach students to prioritize clarity, purpose, and transitions.",
    misconceptions: [
      "Choosing the shortest answer is always best.",
      "Grammar rules alone solve rhetorical questions.",
      "Transition words are interchangeable."
    ]
  },
  {
    id: "math-strategy",
    title: "Math: Strategy and Pacing",
    objective: "Teach strategic skipping, plugging in values, and time triage.",
    misconceptions: [
      "Students should solve every question from first to last.",
      "Calculator usage replaces conceptual understanding.",
      "Hardest questions should be attempted first."
    ]
  },
  {
    id: "reading-evidence",
    title: "Reading: Evidence-Based Reasoning",
    objective: "Train annotation and answer-justification habits.",
    misconceptions: [
      "The best answer is the one that sounds most educated.",
      "Outside knowledge helps resolve unclear passages.",
      "Skimming means reading first and last sentence only."
    ]
  },
  {
    id: "science-graphs",
    title: "Science: Data and Experiment Analysis",
    objective: "Model fast graph reading and variable-tracking approaches.",
    misconceptions: [
      "Science questions require memorized content first.",
      "Every figure must be read in full detail.",
      "Conflicting viewpoints demand full passage rereads."
    ]
  },
  {
    id: "writing-workshop",
    title: "Writing: Thesis and Development",
    objective: "Develop argument quality, evidence use, and organization.",
    misconceptions: [
      "Advanced vocabulary guarantees a high score.",
      "Counterarguments weaken the student position.",
      "Long intros matter more than body paragraphs."
    ]
  }
];

const scenarios = [
  {
    prompt:
      "A student keeps missing ACT Reading inference questions and says, 'I just pick what sounds right.' What is your best coaching move?",
    choices: [
      "Tell them to trust their gut but read faster.",
      "Require each answer choice to be tied to a specific line from the passage.",
      "Have them memorize common inference vocabulary."
    ],
    correctIndex: 1,
    rationale:
      "Inference items still rely on text evidence. Line-proof habits reduce guessing and improve transfer."
  },
  {
    prompt:
      "During math review, a student spends 4 minutes on one difficult question and runs out of time. What do you train first?",
    choices: [
      "A timing checkpoint every 15 questions with planned skips.",
      "Solving the hardest items before easy ones.",
      "Doing all problems mentally for speed."
    ],
    correctIndex: 0,
    rationale:
      "Pacing routines are foundational on ACT Math. Strategic skips preserve points on accessible items."
  },
  {
    prompt:
      "In English, a student chooses an answer with flashy wording over concise clarity. How should you respond?",
    choices: [
      "Reward variety in diction regardless of precision.",
      "Emphasize that concise, precise language that matches purpose is preferred.",
      "Ignore style questions and focus only on punctuation."
    ],
    correctIndex: 1,
    rationale:
      "ACT English rewards purpose-driven choices. Precision beats decoration when answers are compared."
  }
];

const quiz = [
  {
    question: "Which instructor move best supports ACT Science data questions?",
    options: [
      "Teach students to summarize every paragraph first.",
      "Train students to identify axes, trend direction, and variable relationships quickly.",
      "Have students memorize science formulas before every practice set."
    ],
    answer: 1
  },
  {
    question: "For ACT Writing, strongest coaching emphasizes:",
    options: [
      "Template intros with no adaptation.",
      "A clear claim, developed reasons, and specific examples.",
      "Using as many complex words as possible."
    ],
    answer: 1
  },
  {
    question: "The most reliable way to reduce careless ACT errors is:",
    options: [
      "Increase speed and avoid checking work.",
      "Use a brief error log with recurring mistake categories.",
      "Do only untimed sets."
    ],
    answer: 1
  }
];

const storageKey = "actInstructorStudioState";
const defaultState = {
  completedModules: [],
  scenarioResults: [],
  quizScore: null
};

const state = loadState();

function loadState() {
  try {
    const raw = localStorage.getItem(storageKey);
    if (!raw) return { ...defaultState };
    const parsed = JSON.parse(raw);
    return { ...defaultState, ...parsed };
  } catch {
    return { ...defaultState };
  }
}

function saveState() {
  localStorage.setItem(storageKey, JSON.stringify(state));
}

function renderModules() {
  const container = document.getElementById("module-list");
  container.innerHTML = "";

  modules.forEach((mod) => {
    const isDone = state.completedModules.includes(mod.id);
    const block = document.createElement("article");
    block.className = "module";
    block.innerHTML = `
      <h3>${mod.title}</h3>
      <p><strong>Objective:</strong> ${mod.objective}</p>
      <p><strong>Common misconceptions:</strong></p>
      <ul>${mod.misconceptions.map((item) => `<li>${item}</li>`).join("")}</ul>
      <div class="module-actions">
        <button class="secondary" data-module-id="${mod.id}">
          ${isDone ? "Completed" : "Mark Complete"}
        </button>
        ${
          isDone ? '<span class="status-pill">Ready to teach</span>' : ""
        }
      </div>
    `;
    container.appendChild(block);
  });

  container.querySelectorAll("button[data-module-id]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = btn.getAttribute("data-module-id");
      if (!state.completedModules.includes(id)) {
        state.completedModules.push(id);
        saveState();
        renderModules();
        renderDashboard();
      }
    });
  });
}

function renderScenarios() {
  const container = document.getElementById("scenario-container");
  container.innerHTML = "";

  scenarios.forEach((scenario, index) => {
    const block = document.createElement("article");
    block.className = "scenario";
    block.innerHTML = `
      <p><strong>Scenario ${index + 1}:</strong> ${scenario.prompt}</p>
      <div class="answers">
        ${scenario.choices
          .map(
            (choice, choiceIndex) => `
            <button class="ghost" data-scenario="${index}" data-choice="${choiceIndex}">
              ${choice}
            </button>
          `
          )
          .join("")}
      </div>
      <div class="feedback" id="scenario-feedback-${index}" style="display:none;"></div>
    `;
    container.appendChild(block);
  });

  container.querySelectorAll("button[data-scenario]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const scenarioIndex = Number(btn.getAttribute("data-scenario"));
      const selected = Number(btn.getAttribute("data-choice"));
      const target = scenarios[scenarioIndex];
      const isCorrect = selected === target.correctIndex;
      state.scenarioResults[scenarioIndex] = isCorrect ? 1 : 0;
      saveState();
      const feedback = document.getElementById(`scenario-feedback-${scenarioIndex}`);
      feedback.style.display = "block";
      feedback.className = `feedback${isCorrect ? "" : " warn"}`;
      feedback.textContent = `${isCorrect ? "Strong call." : "Revise this move."} ${
        target.rationale
      }`;
      renderDashboard();
    });
  });
}

function renderQuiz() {
  const container = document.getElementById("quiz-container");
  container.innerHTML = "";
  const form = document.createElement("form");
  form.innerHTML = quiz
    .map(
      (item, qIndex) => `
      <article class="quiz-question">
        <p><strong>Q${qIndex + 1}.</strong> ${item.question}</p>
        <div class="quiz-options">
          ${item.options
            .map(
              (option, opIndex) => `
              <label>
                <input type="radio" name="q-${qIndex}" value="${opIndex}" />
                ${option}
              </label>`
            )
            .join("")}
        </div>
      </article>
    `
    )
    .join("");

  const submit = document.createElement("button");
  submit.type = "submit";
  submit.textContent = "Grade Checkpoint";
  form.appendChild(submit);

  const result = document.createElement("div");
  result.className = "feedback";
  result.style.display = "none";
  form.appendChild(result);

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    let correct = 0;
    quiz.forEach((item, i) => {
      const selected = form.querySelector(`input[name="q-${i}"]:checked`);
      if (selected && Number(selected.value) === item.answer) correct += 1;
    });
    state.quizScore = Math.round((correct / quiz.length) * 100);
    saveState();
    renderDashboard();
    result.style.display = "block";
    result.className = `feedback${state.quizScore >= 70 ? "" : " warn"}`;
    result.textContent =
      state.quizScore >= 70
        ? `Checkpoint passed at ${state.quizScore}%. You are ready for live rehearsal.`
        : `Checkpoint score: ${state.quizScore}%. Review modules and retry for at least 70%.`;
  });

  if (state.quizScore !== null) {
    result.style.display = "block";
    result.className = `feedback${state.quizScore >= 70 ? "" : " warn"}`;
    result.textContent = `Last recorded checkpoint: ${state.quizScore}%.`;
  }

  const reset = document.createElement("button");
  reset.type = "button";
  reset.className = "secondary";
  reset.textContent = "Reset Progress";
  reset.style.marginLeft = "0.5rem";
  reset.addEventListener("click", () => {
    state.completedModules = [];
    state.scenarioResults = [];
    state.quizScore = null;
    saveState();
    renderAll();
  });
  form.appendChild(reset);

  container.appendChild(form);
}

function renderDashboard() {
  document.getElementById("modules-completed").textContent = `${state.completedModules.length} / ${modules.length}`;
  const attempted = state.scenarioResults.filter((val) => val === 0 || val === 1);
  const totalCorrect = attempted.reduce((sum, val) => sum + val, 0);
  const accuracy =
    attempted.length > 0 ? Math.round((totalCorrect / attempted.length) * 100) : 0;
  document.getElementById("scenario-accuracy").textContent = `${accuracy}%`;
  document.getElementById("quiz-score").textContent =
    state.quizScore === null ? "Not started" : `${state.quizScore}%`;
}

function renderAll() {
  renderModules();
  renderScenarios();
  renderQuiz();
  renderDashboard();
}

renderAll();
