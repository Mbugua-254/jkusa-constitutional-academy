(() => {
  const app = document.querySelector("#app"),
    title = document.querySelector("#pageTitle");
  let data = null,
    view = "home",
    current = null,
    quizChoice = null;
  const KEY = "jca_progress_v1";
  let state = JSON.parse(
    localStorage.getItem(KEY) ||
      '{"completed":[],"scores":{},"streak":0,"lastActive":""}',
  );
  const save = () => localStorage.setItem(KEY, JSON.stringify(state));
  const esc = (s) =>
    String(s).replace(
      /[&<>"']/g,
      (c) =>
        ({
          "&": "&amp;",
          "<": "&lt;",
          ">": "&gt;",
          '"': "&quot;",
          "'": "&#39;",
        })[c],
    );
  const done = () => state.completed.length;
  const pct = () => Math.round((done() / data.lessons.length) * 100);
  const nav = (v) => {
    view = v;
    document
      .querySelectorAll(".nav")
      .forEach((n) => n.classList.toggle("active", n.dataset.view === v));
    const names = {
      home: "Your learning dashboard",
      learn: "Your learning path",
      tutor: "Constitution Tutor",
      progress: "Your learning progress",
      sources: "Source library",
    };
    title.textContent = names[v] || "Learning";
    render();
  };
  document
    .querySelectorAll(".nav")
    .forEach((n) => n.addEventListener("click", () => nav(n.dataset.view)));
  document.querySelector("#menuBtn").onclick = () =>
    document.querySelector(".sidebar").classList.toggle("open");
  const lessonCard = (l) =>
    `<article class="lesson-card" data-lesson="${l.id}"><div class="lesson-number">${String(l.id).padStart(2, "0")}</div><div><h3>${esc(l.title)}</h3><p>${esc(l.summary)}</p><div class="meta">DAY ${l.day} · ${esc(l.category)} · ${l.duration}</div><div class="progress-track"><span style="width:${state.completed.includes(l.id) ? 100 : 0}%"></span></div></div></article>`;
  function bindLessons() {
    document
      .querySelectorAll("[data-lesson]")
      .forEach((el) => (el.onclick = () => openLesson(+el.dataset.lesson)));
  }
  function renderHome() {
    const next =
      data.lessons.find((l) => !state.completed.includes(l.id)) ||
      data.lessons[data.lessons.length - 1];
    app.innerHTML = `<section class="hero"><div><span class="eyebrow">WELCOME TO YOUR ACADEMY</span><h1>Understand your Constitution. Know your power.</h1><p>A practical learning space for understanding JKUSA governance, student representation and parliamentary procedure — grounded in the documents available to the Academy.</p><button class="btn" id="continue">${done() ? "Continue learning" : "Start learning"} →</button></div><div class="hero-stat"><div class="ring"><div><b>${pct()}%</b><small>COMPLETE</small></div></div><small>14-DAY LEARNING PATH</small></div></section><section class="stats"><div class="stat"><span>Lessons completed</span><b>${done()} <small style="font-size:12px;color:#8994a2">/ 14</small></b></div><div class="stat"><span>Learning progress</span><b>${pct()}%</b></div><div class="stat"><span>Knowledge checks</span><b>${Object.keys(state.scores).length}</b></div><div class="stat"><span>Certificate threshold</span><b>70%</b></div></section><div class="notice"><b>Source status:</b> ${esc(data.meta.source_status)} <br>Pass mark is provisional and requires formal approval. This is a learning prototype, not an official JKUSA interpretation service.</div><div class="section-head"><div><h2>Pick up where you left off</h2><p>Your next recommended lesson</p></div><button class="text-link" id="allLessons">View all lessons →</button></div>${lessonCard(next)}<div class="section-head"><div><h2>Your 14-day learning path</h2><p>Move at your own pace — the schedule is a target, not an expiry date.</p></div></div><div class="lesson-grid">${data.lessons.slice(0, 4).map(lessonCard).join("")}</div>`;
    document.querySelector("#continue").onclick = () => openLesson(next.id);
    document.querySelector("#allLessons").onclick = () => nav("learn");
    bindLessons();
  }
  function renderLearn() {
    app.innerHTML = `<div class="section-head"><div><h2>14-day learning path</h2><p>Fourteen focused modules. Complete them in your own time.</p></div><span class="pill">${done()} / 14 COMPLETED</span></div><div class="notice"><b>How it works:</b> Read the source-based lesson, complete its knowledge check, then mark it complete. Your progress is saved on this device.</div><div class="lesson-grid">${data.lessons.map(lessonCard).join("")}</div>`;
    bindLessons();
  }
  function openLesson(id) {
    current = data.lessons.find((l) => l.id === id);
    quizChoice = null;
    view = "lesson";
    title.textContent = "Day " + current.day + " · Learning module";
    document
      .querySelectorAll(".nav")
      .forEach((n) => n.classList.remove("active"));
    renderLesson();
  }
  function renderLesson() {
    const l = current;
    app.innerHTML = `<div class="section-head"><div><button class="text-link" id="backLearn">← Back to learning path</button><div class="meta">DAY ${l.day} · ${esc(l.category)} · ${l.duration}</div><h2 style="font:800 24px Manrope;margin:8px 0">${esc(l.title)}</h2></div><span class="pill">${state.completed.includes(l.id) ? "COMPLETED" : "IN PROGRESS"}</span></div><div class="lesson-layout"><article class="lesson-main"><span class="eyebrow">SOURCE-BASED LESSON</span><h1>${esc(l.title)}</h1><p class="lead">${esc(l.summary)}</p>${l.sections.map((s) => `<section class="lesson-section"><h3>${esc(s[0])}</h3><p>${esc(s[1])}</p></section>`).join("")}<section class="lesson-section" id="knowledge"><h3>Knowledge check</h3><p>${esc(l.quiz[0].q)}</p><div id="options">${l.quiz[0].options.map((o, i) => `<button class="quiz-option" data-choice="${i}">${String.fromCharCode(65 + i)}. ${esc(o)}</button>`).join("")}</div><div id="feedback"></div></section><div style="display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap;margin-top:20px"><button class="btn secondary" id="prevLesson">← Previous</button><button class="btn" id="markDone">${state.completed.includes(l.id) ? "Completed ✓" : "Mark lesson complete"}</button><button class="btn secondary" id="nextLesson">Next lesson →</button></div></article><aside class="lesson-aside"><div class="panel"><h3>Source reference</h3><p>${esc(l.source)}</p><button class="text-link" id="askTutor">Ask the tutor about this →</button></div><div class="panel"><h3>Your progress</h3><p>${done()} of 14 lessons completed</p><div class="progress-track"><span style="width:${pct()}%"></span></div><p style="font-size:11px">Progress is stored locally on this device.</p></div><div class="panel"><h3>Study principle</h3><p>Distinguish the exact source text from a plain-language explanation, interpretation or hypothetical example.</p></div></aside></div>`;
    document.querySelector("#backLearn").onclick = () => nav("learn");
    document.querySelector("#prevLesson").onclick = () =>
      openLesson(Math.max(1, l.id - 1));
    document.querySelector("#nextLesson").onclick = () =>
      openLesson(Math.min(14, l.id + 1));
    document.querySelector("#markDone").onclick = () => {
      if (!state.completed.includes(l.id)) state.completed.push(l.id);
      save();
      renderLesson();
    };
    document.querySelector("#askTutor").onclick = () => {
      nav("tutor");
      setTimeout(() => {
        const input = document.querySelector("#question");
        input.value = `Explain ${l.source} in relation to ${l.title}.`;
        input.focus();
      }, 30);
    };
    document.querySelectorAll("[data-choice]").forEach(
      (b) =>
        (b.onclick = () => {
          quizChoice = +b.dataset.choice;
          const q = l.quiz[0],
            correct = quizChoice === q.a;
          document.querySelectorAll("[data-choice]").forEach((x) => {
            x.disabled = true;
            if (+x.dataset.choice === q.a) x.classList.add("correct");
            else if (+x.dataset.choice === quizChoice) x.classList.add("wrong");
          });
          document.querySelector("#feedback").innerHTML =
            `<div class="answer"><b>${correct ? "Correct." : "Not quite."}</b> ${esc(q.why)}</div>`;
          state.scores[l.id] = correct ? 1 : 0;
          save();
        }),
    );
  }
  function renderTutor() {
    app.innerHTML = `<div class="section-head"><div><h2>Constitution Tutor</h2><p>Ask about articles, schedules, appendices and parliamentary procedure.</p></div><span class="pill">SOURCE-AWARE</span></div><div class="notice"><b>Important:</b> The tutor must distinguish constitutional text from explanation and interpretation. The 2019 Standing Orders refer to the 2017 Constitution; their compatibility with the supplied 2022 document is unverified. For high-stakes or disputed questions, consult the authorised JKUSA body or University office.</div><div class="chat"><div class="chat-head">✳ Ask the JKUSA Constitutional Tutor</div><div class="chat-log" id="chatLog"><div class="bubble bot">Hello. I can help you study the supplied JKUSA Constitution and Standing Orders. Try asking: “What rights does Article 3 give ordinary members?” or “What does the 2019 Standing Orders say about electing the Speaker?” I will identify the source and flag uncertainty.</div></div><form class="chat-form" id="chatForm"><input id="question" placeholder="Ask a constitutional question…" autocomplete="off" required><button class="btn">Ask</button></form></div><p class="meta">AI answers require an API key configured by the project administrator. Without it, the tutor provides source-matched study guidance only.</p>`;
    document.querySelector("#chatForm").onsubmit = async (e) => {
      e.preventDefault();
      const input = document.querySelector("#question"),
        q = input.value.trim();
      if (!q) return;
      const log = document.querySelector("#chatLog");
      log.insertAdjacentHTML(
        "beforeend",
        `<div class="bubble user">${esc(q)}</div><div class="bubble bot" id="reply">Checking the Academy sources…</div>`,
      );
      input.value = "";
      log.scrollTop = log.scrollHeight;
      try {
        const r = await fetch("/api/tutor", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ question: q }),
        });
        const j = await r.json();
        document.querySelector("#reply").textContent =
          j.answer || j.error || "No response.";
      } catch (err) {
        document.querySelector("#reply").textContent = localTutor(q);
      }
      log.scrollTop = log.scrollHeight;
    };
  }
  function localTutor(q) {
    const lower = q.toLowerCase();
    let hits = data.lessons.filter((l) =>
      (
        l.title +
        " " +
        l.source +
        " " +
        l.sections.map((s) => s.join(" ")).join(" ")
      )
        .toLowerCase()
        .split(/\W+/)
        .filter((w) => w.length > 4)
        .some((w) => lower.includes(w)),
    );
    if (!hits.length) hits = data.lessons.slice(0, 3);
    return (
      "I could not reach the AI tutor service. Relevant Academy modules: " +
      hits
        .slice(0, 3)
        .map((l) => `Day ${l.day}: ${l.title} (${l.source})`)
        .join("; ") +
      ". Open the lesson for the source-based explanation. This fallback is not a legal interpretation."
    );
  }
  function renderProgress() {
    const scored = Object.values(state.scores),
      accuracy = scored.length
        ? Math.round((scored.reduce((a, b) => a + b, 0) / scored.length) * 100)
        : 0;
    app.innerHTML = `<div class="section-head"><div><h2>My learning progress</h2><p>Your progress is stored in this browser on this device.</p></div></div><div class="stats"><div class="stat"><span>Lessons completed</span><b>${done()} / 14</b></div><div class="stat"><span>Path completion</span><b>${pct()}%</b></div><div class="stat"><span>Knowledge checks</span><b>${scored.length}</b></div><div class="stat"><span>Correct answers</span><b>${accuracy}%</b></div></div><div class="panel"><h3>Learning record</h3><div class="progress-track"><span style="width:${pct()}%"></span></div><p>${done() === 14 ? "You have completed the learning path." : "Complete lessons and knowledge checks to build your learning record."}</p><button class="btn secondary" id="reset">Reset local progress</button></div><div class="notice"><b>Certification:</b> Certificates are not issued by this prototype. The 70% pass mark is provisional and has not been approved. Any official certificate requires an approved assessment policy and authorised issuer.</div>`;
    document.querySelector("#reset").onclick = () => {
      if (confirm("Reset all progress saved in this browser?")) {
        state = { completed: [], scores: {}, streak: 0, lastActive: "" };
        save();
        renderProgress();
      }
    };
  }
  function renderSources() {
    app.innerHTML = `<div class="section-head"><div><h2>Source library</h2><p>What the Academy uses — and what each document can establish.</p></div></div><div class="source-list">${data.meta.source_documents.map((s, i) => `<article class="source-card"><small>SOURCE ${String(i + 1).padStart(2, "0")} · ${esc(s.role)}</small><h3>${esc(s.name)}</h3><p>${esc(s.status)}</p></article>`).join("")}</div><div class="notice"><b>Source hierarchy and limitations</b><br>1. The supplied 2022 Reviewed Constitution is the primary learning text. The file alone does not establish adoption or Senate approval.<br>2. The supplied 2019 Standing Orders are supplementary procedure. They expressly refer to the 2017 Constitution; amendment or replacement status is unknown.<br>3. The supplied JKUSA Magazine is for historical case studies only. It is not a constitutional or legal authority. Verify factual claims against approved budgets, minutes, resolutions and audit records.</div><div class="panel"><h3>Known source issues requiring verification</h3><p>• Article 6 and Appendix 3 describe constitution-review pathways and commissions in different terms.<br>• The Standing Orders refer to a 2017 Constitution while the main source is marked Reviewed 2022.<br>• Article 8 makes commencement conditional on JKUSA adoption and University Senate approval; evidence of those steps has not been supplied.<br>• The contents page and placement of Appendix 4 appear inconsistent in the supplied PDF.<br>• Some cross-references and wording in the source documents should be checked against official adopted copies.</p></div>`;
  }
  function render() {
    if (!data) return;
    (
      ({
        home: renderHome,
        learn: renderLearn,
        tutor: renderTutor,
        progress: renderProgress,
        sources: renderSources,
        lesson: renderLesson,
      })[view] || renderHome
    )();
  }
  fetch("/content.json")
    .then((r) => r.json())
    .then((d) => {
      data = d;
      render();
    })
    .catch(() => {
      app.innerHTML =
        '<div class="empty">Could not load Academy content. Please refresh.</div>';
    });
})();
