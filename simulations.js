// Interactive OS Unit 3 Simulators & Exam Arena Renderers
(function () {
  let activeTimer = null;

  function clearSimTimer() {
    if (activeTimer) {
      clearInterval(activeTimer);
      activeTimer = null;
    }
  }

  function addLog(container, text, level = "") {
    if (!container) return;
    const div = document.createElement("div");
    div.className = "log-entry " + level;
    div.innerHTML = text;
    container.prepend(div);
    while (container.children.length > 35) {
      container.removeChild(container.lastChild);
    }
  }

  window.OSSims = {
    cleanup: clearSimTimer,

    render: function (simId, hostEl) {
      clearSimTimer();
      const map = {
        concurrency: renderConcurrencySim,
        race: renderRaceSim,
        csp: renderCSPSim,
        peterson: renderPetersonSim,
        testandset: renderTestAndSetSim,
        mutex: renderMutexSim,
        semaphore: renderSemaphoreSim,
        ipc: renderIPCSim,
        "producer-consumer": renderProducerConsumerSim,
        dining: renderDiningSim,
        barber: renderBarberSim,
        differences: renderDifferencesArena,
        exam: renderExamArena
      };
      const fn = map[simId];
      if (fn) fn(hostEl);
    }
  };

  /* 1. CONCURRENCY SIMULATOR */
  function renderConcurrencySim(host) {
    let mode = "interleaved";
    let step = 0;
    let running = true;

    const interleavedSeq = ["P1", "P2", "P3", "P1", "P2", "P3", "P1", "P2"];
    const simCpus = [
      ["P1", "P1", "P1", "P1", "P1", "P1", "P1", "P1"],
      ["P2", "P2", "P2", "P2", "P2", "P2", "P2", "P2"],
      ["P3", "P3", "P3", "P3", "P3", "P3", "P3", "P3"]
    ];

    host.innerHTML = `
      <div class="lab-card">
        <div class="lab-header">
          <div class="lab-title-group">
            <h2>CPU Execution Timeline</h2>
            <div class="lab-subtitle">Compare single-CPU time slicing against multi-CPU parallel execution</div>
          </div>
          <div class="lab-controls">
            <button id="cc-mode-int" class="btn btn-sm btn-primary">1 CPU (Interleaved)</button>
            <button id="cc-mode-sim" class="btn btn-sm btn-secondary">3 CPUs (Simultaneous)</button>
            <button id="cc-toggle" class="btn btn-sm btn-outline">Pause</button>
          </div>
        </div>
        <div class="lab-body">
          <div class="stat-row">
            <div class="stat-pill"><div class="label">Time Tick</div><div class="val" id="cc-tick">t = 1</div></div>
            <div class="stat-pill"><div class="label">Running</div><div class="val" id="cc-active">P1</div></div>
            <div class="stat-pill"><div class="label">Model</div><div class="val" id="cc-type" style="font-size:0.9rem;">Context Switching</div></div>
          </div>
          <div id="cc-lanes"></div>
          <p class="lab-subtitle" id="cc-caption" style="margin-top:10px;"></p>
        </div>
      </div>
    `;

    const lanesEl = host.querySelector("#cc-lanes");
    const tickEl = host.querySelector("#cc-tick");
    const activeEl = host.querySelector("#cc-active");
    const typeEl = host.querySelector("#cc-type");
    const captionEl = host.querySelector("#cc-caption");
    const btnInt = host.querySelector("#cc-mode-int");
    const btnSim = host.querySelector("#cc-mode-sim");
    const btnToggle = host.querySelector("#cc-toggle");

    function paint() {
      const idx = step % 8;
      tickEl.textContent = `t = ${idx + 1}`;
      if (mode === "interleaved") {
        const cur = interleavedSeq[idx];
        activeEl.textContent = cur;
        typeEl.textContent = "Time-Slicing (1 CPU)";
        captionEl.textContent = `At t = ${idx + 1}, only ${cur} executes on CPU 1 while the other processes wait for their time slice.`;
        lanesEl.innerHTML = `
          <div class="cpu-lane">
            <div class="cpu-label">CPU 1</div>
            <div class="lane-track">
              ${interleavedSeq
                .map((p, i) => `<div class="slice-block slice-${p.toLowerCase()} ${i === idx ? "slice-active" : ""}" style="opacity:${i <= idx ? 1 : 0.22}">${p}</div>`)
                .join("")}
            </div>
          </div>
        `;
      } else {
        activeEl.textContent = "P1, P2, P3";
        typeEl.textContent = "Parallel (3 CPUs)";
        captionEl.textContent = `At t = ${idx + 1}, P1, P2, and P3 execute simultaneously across three separate CPU cores.`;
        lanesEl.innerHTML = simCpus
          .map(
            (arr, cpuIdx) => `
            <div class="cpu-lane">
              <div class="cpu-label">CPU ${cpuIdx + 1}</div>
              <div class="lane-track">
                ${arr
                  .map((p, i) => `<div class="slice-block slice-${p.toLowerCase()} ${i === idx ? "slice-active" : ""}" style="opacity:${i <= idx ? 1 : 0.22}">${p}</div>`)
                  .join("")}
              </div>
            </div>`
          )
          .join("");
      }
    }

    btnInt.onclick = () => {
      mode = "interleaved";
      btnInt.className = "btn btn-sm btn-primary";
      btnSim.className = "btn btn-sm btn-secondary";
      step = 0;
      paint();
    };

    btnSim.onclick = () => {
      mode = "simultaneous";
      btnSim.className = "btn btn-sm btn-primary";
      btnInt.className = "btn btn-sm btn-secondary";
      step = 0;
      paint();
    };

    btnToggle.onclick = () => {
      running = !running;
      btnToggle.textContent = running ? "Pause" : "Play";
    };

    paint();
    activeTimer = setInterval(() => {
      if (running) {
        step = (step + 1) % 8;
        paint();
      }
    }, 850);
  }

  /* 2. RACE CONDITION SIMULATOR */
  function renderRaceSim(host) {
    let sharedX = 5;
    let p1Local = null;
    let p2Local = null;
    let p1Stage = 0;
    let p2Stage = 0;
    let useMutex = false;
    let lockOwner = null;

    host.innerHTML = `
      <div class="lab-card">
        <div class="lab-header">
          <div class="lab-title-group">
            <h2>Shared Variable Trace (X = 5)</h2>
            <div class="lab-subtitle">Step P1 and P2 manually or run presets to observe lost updates vs mutex protection</div>
          </div>
          <div class="lab-controls">
            <button id="rc-demo-bug" class="btn btn-sm btn-danger">Run Race Condition</button>
            <button id="rc-demo-safe" class="btn btn-sm btn-emerald">Run Synchronized</button>
            <button id="rc-reset" class="btn btn-sm btn-secondary">Reset</button>
          </div>
        </div>
        <div class="lab-body">
          <div class="lab-grid">
            <div class="sim-stage">
              <div class="stat-row">
                <div class="stat-pill"><div class="label">Shared X</div><div class="val" id="rc-x">5</div></div>
                <div class="stat-pill"><div class="label">Expected</div><div class="val" style="color:var(--ok)">7</div></div>
                <div class="stat-pill"><div class="label">Protection</div><div class="val" id="rc-sync" style="font-size:0.88rem;">None</div></div>
              </div>
              <div class="proc-cards">
                <div class="proc-card" id="rc-p1-card">
                  <div class="proc-head"><span>Process P1</span><span class="proc-state" id="rc-p1-st">READY</span></div>
                  <div style="font-size:0.82rem;color:var(--text-secondary);margin-bottom:8px;">Register: <code id="rc-p1-reg">-</code></div>
                  <button id="rc-step-p1" class="btn btn-sm btn-primary" style="width:100%">Step P1</button>
                </div>
                <div class="proc-card" id="rc-p2-card">
                  <div class="proc-head"><span>Process P2</span><span class="proc-state" id="rc-p2-st">READY</span></div>
                  <div style="font-size:0.82rem;color:var(--text-secondary);margin-bottom:8px;">Register: <code id="rc-p2-reg">-</code></div>
                  <button id="rc-step-p2" class="btn btn-sm btn-secondary" style="width:100%">Step P2</button>
                </div>
              </div>
              <label style="display:flex;align-items:center;gap:8px;font-size:0.82rem;color:var(--text-secondary);cursor:pointer;">
                <input type="checkbox" id="rc-mutex-chk" /> Guard X = X + 1 with a Mutex Lock
              </label>
            </div>
            <div class="sim-side">
              <div class="side-label">Execution Trace</div>
              <div class="event-log" id="rc-log"></div>
            </div>
          </div>
        </div>
      </div>
    `;

    const xEl = host.querySelector("#rc-x");
    const syncEl = host.querySelector("#rc-sync");
    const p1Card = host.querySelector("#rc-p1-card");
    const p2Card = host.querySelector("#rc-p2-card");
    const p1St = host.querySelector("#rc-p1-st");
    const p2St = host.querySelector("#rc-p2-st");
    const p1Reg = host.querySelector("#rc-p1-reg");
    const p2Reg = host.querySelector("#rc-p2-reg");
    const stepP1 = host.querySelector("#rc-step-p1");
    const stepP2 = host.querySelector("#rc-step-p2");
    const chk = host.querySelector("#rc-mutex-chk");
    const logEl = host.querySelector("#rc-log");

    function updateUI() {
      xEl.textContent = sharedX;
      syncEl.textContent = useMutex ? (lockOwner ? `Locked (${lockOwner})` : "Mutex Free") : "None";
      p1Reg.textContent = p1Local === null ? "-" : p1Local;
      p2Reg.textContent = p2Local === null ? "-" : p2Local;

      const labels = ["READY", "READ X", "DONE"];
      p1St.textContent = labels[p1Stage];
      p2St.textContent = labels[p2Stage];
      p1Card.className = "proc-card " + (p1Stage === 1 ? "state-cs" : "");
      p2Card.className = "proc-card " + (p2Stage === 1 ? "state-cs" : "");
      stepP1.disabled = p1Stage === 2;
      stepP2.disabled = p2Stage === 2;
    }

    function reset(mutexVal = chk.checked) {
      clearSimTimer();
      sharedX = 5;
      p1Local = null;
      p2Local = null;
      p1Stage = 0;
      p2Stage = 0;
      lockOwner = null;
      useMutex = mutexVal;
      chk.checked = mutexVal;
      logEl.innerHTML = "";
      addLog(logEl, `Initialized X = 5 (${useMutex ? "Mutex enabled" : "Unsynchronized"}).`);
      updateUI();
    }

    function doStep(who) {
      const isP1 = who === "P1";
      const stage = isP1 ? p1Stage : p2Stage;
      if (stage >= 2) return;

      if (useMutex && lockOwner && lockOwner !== who) {
        addLog(logEl, `${who} blocked: mutex currently held by ${lockOwner}.`, "warn");
        return;
      }

      if (stage === 0) {
        if (useMutex) lockOwner = who;
        if (isP1) {
          p1Local = sharedX;
          p1Stage = 1;
        } else {
          p2Local = sharedX;
          p2Stage = 1;
        }
        addLog(logEl, `${who} ${useMutex ? "acquired mutex and " : ""}read X -> local = ${isP1 ? p1Local : p2Local}`);
      } else if (stage === 1) {
        if (isP1) {
          sharedX = p1Local + 1;
          p1Stage = 2;
        } else {
          sharedX = p2Local + 1;
          p2Stage = 2;
        }
        if (useMutex) lockOwner = null;
        addLog(logEl, `${who} wrote X = ${sharedX}${useMutex ? " and released mutex" : ""}.`);
      }

      if (p1Stage === 2 && p2Stage === 2) {
        if (sharedX === 7) {
          addLog(logEl, `FINAL X = 7. Update preserved.`, "success");
        } else {
          addLog(logEl, `RACE CONDITION: Final X = ${sharedX} instead of 7.`, "danger");
        }
      }
      updateUI();
    }

    stepP1.onclick = () => doStep("P1");
    stepP2.onclick = () => doStep("P2");
    chk.onchange = () => reset(chk.checked);
    host.querySelector("#rc-reset").onclick = () => reset(chk.checked);

    host.querySelector("#rc-demo-bug").onclick = () => {
      reset(false);
      const seq = ["P1", "P2", "P1", "P2"];
      let i = 0;
      activeTimer = setInterval(() => {
        if (i >= seq.length) return clearSimTimer();
        doStep(seq[i++]);
      }, 650);
    };

    host.querySelector("#rc-demo-safe").onclick = () => {
      reset(true);
      const seq = ["P1", "P1", "P2", "P2"];
      let i = 0;
      activeTimer = setInterval(() => {
        if (i >= seq.length) return clearSimTimer();
        doStep(seq[i++]);
      }, 650);
    };

    reset(false);
  }

  /* 3. CRITICAL SECTION PROBLEM */
  function renderCSPSim(host) {
    let scenario = "valid";
    let states = ["Remainder", "Remainder", "Remainder"];
    let tick = 0;

    host.innerHTML = `
      <div class="lab-card">
        <div class="lab-header">
          <div class="lab-title-group">
            <h2>Critical Section Protocol Simulation</h2>
            <div class="lab-subtitle">Inspect valid synchronization vs Mutual Exclusion and Bounded Waiting failures</div>
          </div>
          <div class="lab-controls">
            <button id="csp-valid" class="btn btn-sm btn-emerald">Valid Protocol</button>
            <button id="csp-fail-me" class="btn btn-sm btn-danger">Break Mutual Exclusion</button>
            <button id="csp-fail-bw" class="btn btn-sm btn-amber">Break Bounded Waiting</button>
          </div>
        </div>
        <div class="lab-body">
          <div class="proc-cards" id="csp-cards"></div>
          <div id="csp-banner" class="info-box" style="margin-top:4px;font-size:0.88rem;color:var(--text-secondary);"></div>
        </div>
      </div>
    `;

    const cardsEl = host.querySelector("#csp-cards");
    const bannerEl = host.querySelector("#csp-banner");

    function renderStep() {
      tick++;
      let banner = "";
      if (scenario === "valid") {
        const phase = tick % 6;
        if (phase === 1) states = ["Entry", "Remainder", "Remainder"];
        if (phase === 2) states = ["Critical Section", "Waiting", "Remainder"];
        if (phase === 3) states = ["Exit", "Waiting", "Remainder"];
        if (phase === 4) states = ["Remainder", "Critical Section", "Waiting"];
        if (phase === 5) states = ["Remainder", "Exit", "Critical Section"];
        if (phase === 0) states = ["Remainder", "Remainder", "Exit"];
        banner = "<strong style='color:var(--ok)'>Valid Protocol:</strong> Only one process enters the Critical Section at a time, Progress holds, and every waiting process gets its turn.";
      } else if (scenario === "fail-me") {
        const phase = tick % 3;
        if (phase === 1) states = ["Entry", "Entry", "Remainder"];
        if (phase === 2) states = ["Critical Section", "Critical Section", "Remainder"];
        if (phase === 0) states = ["Remainder", "Remainder", "Remainder"];
        banner = "<strong style='color:var(--err)'>Mutual Exclusion Violated:</strong> P1 and P2 entered the Critical Section simultaneously, risking data corruption.";
      } else {
        const phase = tick % 4;
        if (phase === 1) states = ["Critical Section", "Waiting (Starved)", "Remainder"];
        if (phase === 2) states = ["Exit", "Waiting (Starved)", "Critical Section"];
        if (phase === 3) states = ["Critical Section", "Waiting (Starved)", "Exit"];
        if (phase === 0) states = ["Exit", "Waiting (Starved)", "Critical Section"];
        banner = "<strong style='color:var(--warn)'>Bounded Waiting Violated:</strong> P1 and P3 alternate entering the Critical Section while P2 waits indefinitely.";
      }

      cardsEl.innerHTML = states
        .map((st, i) => {
          let cls = "proc-card";
          if (st.includes("Critical")) cls += scenario === "fail-me" ? " state-deadlock" : " state-cs";
          else if (st.includes("Wait") || st.includes("Entry")) cls += " state-wait";
          return `
            <div class="${cls}">
              <div class="proc-head"><span>P${i + 1}</span><span class="proc-state">${st}</span></div>
              <div style="font-size:0.78rem;color:var(--text-secondary)">
                ${st.includes("Critical") ? "Accessing shared data" : st.includes("Wait") || st.includes("Entry") ? "Requesting entry permission" : "Executing remainder code"}
              </div>
            </div>`;
        })
        .join("");

      bannerEl.innerHTML = banner;
    }

    host.querySelector("#csp-valid").onclick = () => { scenario = "valid"; tick = 0; renderStep(); };
    host.querySelector("#csp-fail-me").onclick = () => { scenario = "fail-me"; tick = 0; renderStep(); };
    host.querySelector("#csp-fail-bw").onclick = () => { scenario = "fail-bw"; tick = 0; renderStep(); };

    renderStep();
    activeTimer = setInterval(renderStep, 1100);
  }

  /* 4. PETERSON'S ALGORITHM STEPPER */
  function renderPetersonSim(host) {
    let flag = [false, false];
    let turn = 0;
    let pc = [0, 0];

    const lines = [
      "Remainder Section (idle)",
      "flag[{i}] = true;",
      "turn = {j};",
      "while (flag[{j}] && turn == {j});",
      "/* CRITICAL SECTION */",
      "flag[{i}] = false;"
    ];

    host.innerHTML = `
      <div class="lab-card">
        <div class="lab-header">
          <div class="lab-title-group">
            <h2>Peterson's Algorithm Stepper</h2>
            <div class="lab-subtitle">Execute P0 and P1 line-by-line to see how flag[2] and turn break ties</div>
          </div>
          <div class="lab-controls">
            <button id="pet-p0" class="btn btn-sm btn-primary">Step P0</button>
            <button id="pet-p1" class="btn btn-sm btn-secondary">Step P1</button>
            <button id="pet-clash" class="btn btn-sm btn-amber">Auto Clash</button>
            <button id="pet-reset" class="btn btn-sm btn-outline">Reset</button>
          </div>
        </div>
        <div class="lab-body">
          <div class="stat-row">
            <div class="stat-pill"><div class="label">flag[0]</div><div class="val" id="pet-f0">false</div></div>
            <div class="stat-pill"><div class="label">flag[1]</div><div class="val" id="pet-f1">false</div></div>
            <div class="stat-pill"><div class="label">turn</div><div class="val" id="pet-turn">0</div></div>
          </div>
          <div class="lab-grid">
            <div class="sim-stage">
              <div class="proc-cards" style="margin-bottom:0;">
                <div class="proc-card" id="pet-card-0">
                  <div class="proc-head"><span>Process P0</span><span class="proc-state" id="pet-st-0">IDLE</span></div>
                  <pre class="code-panel" id="pet-code-0"></pre>
                </div>
                <div class="proc-card" id="pet-card-1">
                  <div class="proc-head"><span>Process P1</span><span class="proc-state" id="pet-st-1">IDLE</span></div>
                  <pre class="code-panel" id="pet-code-1"></pre>
                </div>
              </div>
            </div>
            <div class="sim-side">
              <div class="side-label">Trace Log</div>
              <div class="event-log" id="pet-log"></div>
            </div>
          </div>
        </div>
      </div>
    `;

    const f0El = host.querySelector("#pet-f0");
    const f1El = host.querySelector("#pet-f1");
    const turnEl = host.querySelector("#pet-turn");
    const logEl = host.querySelector("#pet-log");

    function paint() {
      f0El.textContent = String(flag[0]);
      f0El.style.color = flag[0] ? "var(--accent)" : "var(--text-muted)";
      f1El.textContent = String(flag[1]);
      f1El.style.color = flag[1] ? "var(--ok)" : "var(--text-muted)";
      turnEl.textContent = String(turn);

      [0, 1].forEach((i) => {
        const j = 1 - i;
        const card = host.querySelector(`#pet-card-${i}`);
        const st = host.querySelector(`#pet-st-${i}`);
        const code = host.querySelector(`#pet-code-${i}`);
        const p = pc[i];
        st.textContent = p === 4 ? "IN CS" : p === 3 ? "WAITING" : p === 0 ? "IDLE" : "ENTERING";
        card.className = "proc-card " + (p === 4 ? "state-cs" : p === 3 ? "state-wait" : "");
        code.innerHTML = lines
          .map((ln, idx) => {
            const text = ln.replaceAll("{i}", String(i)).replaceAll("{j}", String(j));
            const cls = idx === p ? (i === 0 ? "code-line active-line" : "code-line active-line-p1") : "code-line";
            return `<span class="${cls}">${text}</span>`;
          })
          .join("");
      });
    }

    function stepProc(i) {
      const j = 1 - i;
      const p = pc[i];
      if (p === 0) {
        pc[i] = 1;
        addLog(logEl, `P${i} prepares to enter Critical Section.`);
      } else if (p === 1) {
        flag[i] = true;
        pc[i] = 2;
        addLog(logEl, `P${i} sets flag[${i}] = true.`);
      } else if (p === 2) {
        turn = j;
        pc[i] = 3;
        addLog(logEl, `P${i} yields priority: turn = ${j}.`);
      } else if (p === 3) {
        if (flag[j] && turn === j) {
          addLog(logEl, `P${i} spins (flag[${j}] == true && turn == ${j}).`, "warn");
        } else {
          pc[i] = 4;
          addLog(logEl, `P${i} enters Critical Section (while condition false).`, "success");
        }
      } else if (p === 4) {
        pc[i] = 5;
        addLog(logEl, `P${i} exits Critical Section.`);
      } else if (p === 5) {
        flag[i] = false;
        pc[i] = 0;
        addLog(logEl, `P${i} resets flag[${i}] = false.`);
      }
      paint();
    }

    function reset() {
      clearSimTimer();
      flag = [false, false];
      turn = 0;
      pc = [0, 0];
      logEl.innerHTML = "";
      addLog(logEl, "Reset state. Use Step P0 / Step P1 or Auto Clash.");
      paint();
    }

    host.querySelector("#pet-p0").onclick = () => stepProc(0);
    host.querySelector("#pet-p1").onclick = () => stepProc(1);
    host.querySelector("#pet-reset").onclick = reset;
    host.querySelector("#pet-clash").onclick = () => {
      reset();
      const seq = [0, 1, 0, 1, 0, 1, 0, 1, 0, 0, 0, 1, 1, 1];
      let idx = 0;
      activeTimer = setInterval(() => {
        if (idx >= seq.length) return clearSimTimer();
        stepProc(seq[idx++]);
      }, 600);
    };

    reset();
  }

  /* 5. TEST-AND-SET HARDWARE LOCK */
  function renderTestAndSetSim(host) {
    let lock = false;
    let owner = null;
    let spins = [0, 0, 0];

    host.innerHTML = `
      <div class="lab-card">
        <div class="lab-header">
          <div class="lab-title-group">
            <h2>Test-and-Set Atomic Lock</h2>
            <div class="lab-subtitle">Observe indivisible hardware locking and spin-waiting across multiple processes</div>
          </div>
          <div class="lab-controls">
            <button id="tas-release" class="btn btn-sm btn-emerald">Release Lock</button>
            <button id="tas-reset" class="btn btn-sm btn-secondary">Reset</button>
          </div>
        </div>
        <div class="lab-body">
          <div class="lab-grid">
            <div class="sim-stage">
              <div class="stat-row">
                <div class="stat-pill"><div class="label">lock</div><div class="val" id="tas-lock">false</div></div>
                <div class="stat-pill"><div class="label">CS Owner</div><div class="val" id="tas-owner">None</div></div>
              </div>
              <div class="proc-cards" id="tas-procs" style="margin-bottom:0;"></div>
            </div>
            <div class="sim-side">
              <div class="side-label">Instruction Log</div>
              <div class="event-log" id="tas-log"></div>
            </div>
          </div>
        </div>
      </div>
    `;

    const lockEl = host.querySelector("#tas-lock");
    const ownerEl = host.querySelector("#tas-owner");
    const procsEl = host.querySelector("#tas-procs");
    const logEl = host.querySelector("#tas-log");

    function paint() {
      lockEl.textContent = String(lock);
      lockEl.style.color = lock ? "var(--err)" : "var(--ok)";
      ownerEl.textContent = owner === null ? "None" : `P${owner + 1}`;

      procsEl.innerHTML = [0, 1, 2]
        .map((i) => {
          const isOwner = owner === i;
          return `
            <div class="proc-card ${isOwner ? "state-cs" : ""}">
              <div class="proc-head"><span>P${i + 1}</span><span class="proc-state">${isOwner ? "IN CS" : "READY"}</span></div>
              <div style="font-size:0.78rem;color:var(--text-secondary);margin-bottom:8px;">Spin count: <code>${spins[i]}</code></div>
              <button class="btn btn-sm btn-primary tas-try" data-id="${i}" style="width:100%" ${isOwner ? "disabled" : ""}>
                TestAndSet(&amp;lock)
              </button>
            </div>`;
        })
        .join("");

      procsEl.querySelectorAll(".tas-try").forEach((btn) => {
        btn.onclick = () => {
          const i = Number(btn.dataset.id);
          const old = lock;
          lock = true;
          if (!old) {
            owner = i;
            addLog(logEl, `P${i + 1} TestAndSet(&lock): old=false, lock:=true -> Entered CS.`, "success");
          } else {
            spins[i]++;
            addLog(logEl, `P${i + 1} TestAndSet(&lock): old=true, lock stays true -> Spinning.`, "warn");
          }
          paint();
        };
      });
    }

    host.querySelector("#tas-release").onclick = () => {
      if (owner === null) {
        addLog(logEl, "Lock is already false.");
      } else {
        addLog(logEl, `P${owner + 1} exited CS and set lock = false.`);
        owner = null;
        lock = false;
      }
      paint();
    };

    host.querySelector("#tas-reset").onclick = () => {
      lock = false;
      owner = null;
      spins = [0, 0, 0];
      logEl.innerHTML = "";
      addLog(logEl, "Initialized lock = false.");
      paint();
    };

    addLog(logEl, "Initialized lock = false. Call TestAndSet from P1, then attempt P2.");
    paint();
  }

  /* 6. MUTEX LOCKS (OWNERSHIP) */
  function renderMutexSim(host) {
    let locked = false;
    let owner = null;

    host.innerHTML = `
      <div class="lab-card">
        <div class="lab-header">
          <div class="lab-title-group">
            <h2>Mutex Ownership Lab</h2>
            <div class="lab-subtitle">Acquire with one process and test what happens when a non-owner tries to release</div>
          </div>
          <div class="lab-controls">
            <button id="mx-reset" class="btn btn-sm btn-secondary">Reset</button>
          </div>
        </div>
        <div class="lab-body">
          <div class="lab-grid">
            <div class="sim-stage">
              <div class="stat-row">
                <div class="stat-pill"><div class="label">State</div><div class="val" id="mx-state">UNLOCKED</div></div>
                <div class="stat-pill"><div class="label">Owner</div><div class="val" id="mx-owner">None</div></div>
              </div>
              <div class="proc-cards" id="mx-cards" style="margin-bottom:0;"></div>
            </div>
            <div class="sim-side">
              <div class="side-label">Mutex Log</div>
              <div class="event-log" id="mx-log"></div>
            </div>
          </div>
        </div>
      </div>
    `;

    const stateEl = host.querySelector("#mx-state");
    const ownerEl = host.querySelector("#mx-owner");
    const cardsEl = host.querySelector("#mx-cards");
    const logEl = host.querySelector("#mx-log");

    function paint() {
      stateEl.textContent = locked ? "LOCKED" : "UNLOCKED";
      stateEl.style.color = locked ? "var(--err)" : "var(--ok)";
      ownerEl.textContent = owner || "None";

      cardsEl.innerHTML = ["P1", "P2"]
        .map((p) => {
          const isOwner = owner === p;
          return `
            <div class="proc-card ${isOwner ? "state-cs" : ""}">
              <div class="proc-head"><span>${p}</span><span class="proc-state">${isOwner ? "OWNER" : "OUTSIDE"}</span></div>
              <div style="display:flex;gap:6px;margin-top:10px;">
                <button class="btn btn-sm btn-primary mx-acq" data-p="${p}" style="flex:1">acquire()</button>
                <button class="btn btn-sm btn-outline mx-rel" data-p="${p}" style="flex:1">release()</button>
              </div>
            </div>`;
        })
        .join("");

      cardsEl.querySelectorAll(".mx-acq").forEach((b) => {
        b.onclick = () => {
          const p = b.dataset.p;
          if (!locked) {
            locked = true;
            owner = p;
            addLog(logEl, `${p} called acquire() -> Lock acquired.`, "success");
          } else if (owner === p) {
            addLog(logEl, `${p} already holds the lock (re-acquiring self-deadlocks).`, "danger");
          } else {
            addLog(logEl, `${p} blocked: mutex is owned by ${owner}.`, "warn");
          }
          paint();
        };
      });

      cardsEl.querySelectorAll(".mx-rel").forEach((b) => {
        b.onclick = () => {
          const p = b.dataset.p;
          if (!locked) {
            addLog(logEl, `Mutex is already unlocked.`);
          } else if (owner !== p) {
            addLog(logEl, `OWNERSHIP VIOLATION: ${p} cannot release mutex owned by ${owner}.`, "danger");
          } else {
            locked = false;
            owner = null;
            addLog(logEl, `${p} called release() -> Mutex unlocked.`);
          }
          paint();
        };
      });
    }

    host.querySelector("#mx-reset").onclick = () => {
      locked = false;
      owner = null;
      logEl.innerHTML = "";
      addLog(logEl, "Mutex reset (unlocked).");
      paint();
    };

    addLog(logEl, "Acquire with P1, then attempt release() from P2 to verify ownership.");
    paint();
  }

  /* 7. SEMAPHORES (BINARY & COUNTING) */
  function renderSemaphoreSim(host) {
    let type = "counting";
    let maxVal = 5;
    let S = 5;
    let nextPid = 1;
    let active = [];
    let blocked = [];

    host.innerHTML = `
      <div class="lab-card">
        <div class="lab-header">
          <div class="lab-title-group">
            <h2>Semaphore Pool Simulator</h2>
            <div class="lab-subtitle">Test wait()/P() and signal()/V() on a Binary lock (1) or Printer pool (5)</div>
          </div>
          <div class="lab-controls">
            <button id="sem-bin" class="btn btn-sm btn-secondary">Binary (mutex = 1)</button>
            <button id="sem-cnt" class="btn btn-sm btn-primary">Counting (printers = 5)</button>
          </div>
        </div>
        <div class="lab-body">
          <div class="lab-grid">
            <div class="sim-stage">
              <div class="stat-row">
                <div class="stat-pill"><div class="label">Semaphore S</div><div class="val" id="sem-val">5</div></div>
                <div class="stat-pill"><div class="label">In Use</div><div class="val" id="sem-act-cnt">0 / 5</div></div>
                <div class="stat-pill"><div class="label">Blocked Queue</div><div class="val" id="sem-blk-cnt">0</div></div>
              </div>
              <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:12px;">
                <button id="sem-wait" class="btn btn-sm btn-primary">Call wait() / P()</button>
                <button id="sem-signal" class="btn btn-sm btn-emerald">Call signal() / V()</button>
                <button id="sem-reset" class="btn btn-sm btn-outline">Reset</button>
              </div>
              <div class="side-label">Resource Slots</div>
              <div class="buffer-slots" id="sem-slots"></div>
              <div class="side-label" style="margin-top:8px;">Waiting Queue</div>
              <div id="sem-queue" style="display:flex;gap:6px;flex-wrap:wrap;min-height:28px;margin-top:6px;"></div>
            </div>
            <div class="sim-side">
              <div class="side-label">Semaphore Log</div>
              <div class="event-log" id="sem-log"></div>
            </div>
          </div>
        </div>
      </div>
    `;

    const valEl = host.querySelector("#sem-val");
    const actCntEl = host.querySelector("#sem-act-cnt");
    const blkCntEl = host.querySelector("#sem-blk-cnt");
    const slotsEl = host.querySelector("#sem-slots");
    const queueEl = host.querySelector("#sem-queue");
    const logEl = host.querySelector("#sem-log");
    const btnBin = host.querySelector("#sem-bin");
    const btnCnt = host.querySelector("#sem-cnt");

    function paint() {
      valEl.textContent = S;
      valEl.style.color = S > 0 ? "var(--ok)" : "var(--warn)";
      actCntEl.textContent = `${active.length} / ${maxVal}`;
      blkCntEl.textContent = blocked.length;

      slotsEl.innerHTML = Array.from({ length: maxVal })
        .map((_, idx) => {
          const holder = active[idx];
          const unit = type === "counting" ? `PRN ${idx + 1}` : "LOCK";
          return `
            <div class="buffer-slot ${holder ? "filled" : ""}">
              <span class="slot-tag">${unit}</span>
              <div>${holder || "Free"}</div>
            </div>`;
        })
        .join("");

      queueEl.innerHTML = blocked.length
        ? blocked.map((p) => `<span class="queue-pill">${p} (blocked)</span>`).join("")
        : `<span style="font-size:0.8rem;color:var(--text-muted);">Empty</span>`;
    }

    function reset(mode) {
      type = mode;
      maxVal = mode === "binary" ? 1 : 5;
      S = maxVal;
      nextPid = 1;
      active = [];
      blocked = [];
      btnBin.className = "btn btn-sm " + (mode === "binary" ? "btn-primary" : "btn-secondary");
      btnCnt.className = "btn btn-sm " + (mode === "counting" ? "btn-primary" : "btn-secondary");
      logEl.innerHTML = "";
      addLog(logEl, `Initialized ${mode === "binary" ? "Binary Semaphore = 1" : "Counting Semaphore = 5"}.`);
      paint();
    }

    host.querySelector("#sem-wait").onclick = () => {
      const p = `P${nextPid++}`;
      if (S > 0) {
        S--;
        active.push(p);
        addLog(logEl, `${p} wait(): S -> ${S}. Resource allocated.`, "success");
      } else {
        blocked.push(p);
        addLog(logEl, `${p} wait() with S = 0 -> Suspended in waiting queue.`, "warn");
      }
      paint();
    };

    host.querySelector("#sem-signal").onclick = () => {
      if (active.length === 0) {
        addLog(logEl, `No active process holding a resource.`, "warn");
        return;
      }
      const done = active.shift();
      if (blocked.length > 0) {
        const woken = blocked.shift();
        active.push(woken);
        addLog(logEl, `${done} signal() -> Woke ${woken} from waiting queue.`, "success");
      } else {
        S++;
        addLog(logEl, `${done} signal() -> S incremented to ${S}.`);
      }
      paint();
    };

    btnBin.onclick = () => reset("binary");
    btnCnt.onclick = () => reset("counting");
    host.querySelector("#sem-reset").onclick = () => reset(type);

    reset("counting");
  }

  /* 8. IPC MODELS LAB */
  function renderIPCSim(host) {
    let model = "shared";
    let memValue = "Empty";
    let msgQueue = [];
    let count = 1;

    host.innerHTML = `
      <div class="lab-card">
        <div class="lab-header">
          <div class="lab-title-group">
            <h2>IPC Models Simulator</h2>
            <div class="lab-subtitle">Switch between Shared Memory and OS Kernel Message Passing</div>
          </div>
          <div class="lab-controls">
            <button id="ipc-shm" class="btn btn-sm btn-primary">Shared Memory</button>
            <button id="ipc-msg" class="btn btn-sm btn-secondary">Message Passing</button>
          </div>
        </div>
        <div class="lab-body">
          <div class="ipc-diagram">
            <div class="ipc-node">
              <strong style="font-size:0.9rem;">Process P1</strong>
              <p style="font-size:0.78rem;color:var(--text-muted);margin:4px 0 10px;">User Space</p>
              <button id="ipc-p1-act" class="btn btn-sm btn-primary">Write to RAM</button>
            </div>
            <div class="ipc-channel" id="ipc-mid"></div>
            <div class="ipc-node">
              <strong style="font-size:0.9rem;">Process P2</strong>
              <p style="font-size:0.78rem;color:var(--text-muted);margin:4px 0 10px;">User Space</p>
              <button id="ipc-p2-act" class="btn btn-sm btn-emerald">Read from RAM</button>
            </div>
          </div>
          <div class="event-log" id="ipc-log" style="max-height:130px;"></div>
        </div>
      </div>
    `;

    const midEl = host.querySelector("#ipc-mid");
    const p1Btn = host.querySelector("#ipc-p1-act");
    const p2Btn = host.querySelector("#ipc-p2-act");
    const logEl = host.querySelector("#ipc-log");
    const btnShm = host.querySelector("#ipc-shm");
    const btnMsg = host.querySelector("#ipc-msg");

    function paint() {
      if (model === "shared") {
        p1Btn.textContent = "Write to Shared RAM";
        p2Btn.textContent = "Read Directly";
        midEl.innerHTML = `
          <div class="side-label">Shared Memory Region</div>
          <div class="packet-badge">${memValue}</div>
          <div style="font-size:0.74rem;color:var(--text-muted);">Direct RAM read/write (no kernel copy)</div>
        `;
      } else {
        p1Btn.textContent = "send(msg)";
        p2Btn.textContent = "receive(msg)";
        midEl.innerHTML = `
          <div class="side-label">OS Kernel Message Queue</div>
          <div style="display:flex;gap:5px;flex-wrap:wrap;justify-content:center;">
            ${msgQueue.length ? msgQueue.map((m) => `<span class="packet-badge">${m}</span>`).join("") : "<span style='font-size:0.78rem;color:var(--text-muted)'>Queue empty</span>"}
          </div>
          <div style="font-size:0.74rem;color:var(--text-muted);">Syscall mediated (isolated memory)</div>
        `;
      }
    }

    p1Btn.onclick = () => {
      const payload = `MSG_${count++}`;
      if (model === "shared") {
        memValue = payload;
        addLog(logEl, `P1 wrote ${payload} to Shared Memory.`, "success");
      } else {
        msgQueue.push(payload);
        addLog(logEl, `P1 called send(${payload}) -> Queued in kernel.`);
      }
      paint();
    };

    p2Btn.onclick = () => {
      if (model === "shared") {
        addLog(logEl, `P2 read ${memValue} directly from Shared Memory.`);
      } else {
        if (msgQueue.length === 0) {
          addLog(logEl, `P2 called receive() -> Queue empty (waiting).`, "warn");
        } else {
          const m = msgQueue.shift();
          addLog(logEl, `P2 called receive() -> Delivered ${m}.`, "success");
        }
      }
      paint();
    };

    btnShm.onclick = () => {
      model = "shared";
      btnShm.className = "btn btn-sm btn-primary";
      btnMsg.className = "btn btn-sm btn-secondary";
      addLog(logEl, "Switched to Shared Memory Model.");
      paint();
    };

    btnMsg.onclick = () => {
      model = "message";
      btnMsg.className = "btn btn-sm btn-primary";
      btnShm.className = "btn btn-sm btn-secondary";
      addLog(logEl, "Switched to Message Passing Model.");
      paint();
    };

    paint();
  }

  /* 9. PRODUCER-CONSUMER LAB */
  function renderProducerConsumerSim(host) {
    const N = 5;
    let buffer = [];
    let mutex = 1;
    let empty = N;
    let full = 0;
    let itemNum = 1;
    let autoOn = false;

    host.innerHTML = `
      <div class="lab-card">
        <div class="lab-header">
          <div class="lab-title-group">
            <h2>Bounded Buffer Simulation (N = 5)</h2>
            <div class="lab-subtitle">Track mutex, empty, and full semaphores across produce/consume cycles</div>
          </div>
          <div class="lab-controls">
            <button id="pc-prod" class="btn btn-sm btn-primary">Produce</button>
            <button id="pc-cons" class="btn btn-sm btn-emerald">Consume</button>
            <button id="pc-auto" class="btn btn-sm btn-outline">Auto Run</button>
            <button id="pc-reset" class="btn btn-sm btn-secondary">Reset</button>
          </div>
        </div>
        <div class="lab-body">
          <div class="lab-grid">
            <div class="sim-stage">
              <div class="stat-row">
                <div class="stat-pill"><div class="label">mutex</div><div class="val" id="pc-mutex">1</div></div>
                <div class="stat-pill"><div class="label">empty</div><div class="val" id="pc-empty">5</div></div>
                <div class="stat-pill"><div class="label">full</div><div class="val" id="pc-full">0</div></div>
              </div>
              <div class="side-label">Shared Buffer (5 Slots)</div>
              <div class="buffer-slots" id="pc-slots"></div>
              <div class="exam-tip" style="margin-top:8px;">
                <strong>Order rule:</strong> <code>wait(empty)</code> must run before <code>wait(mutex)</code>. Reversing them causes deadlock when the buffer is full.
              </div>
            </div>
            <div class="sim-side">
              <div class="side-label">Trace Log</div>
              <div class="event-log" id="pc-log"></div>
            </div>
          </div>
        </div>
      </div>
    `;

    const mutexEl = host.querySelector("#pc-mutex");
    const emptyEl = host.querySelector("#pc-empty");
    const fullEl = host.querySelector("#pc-full");
    const slotsEl = host.querySelector("#pc-slots");
    const logEl = host.querySelector("#pc-log");
    const autoBtn = host.querySelector("#pc-auto");

    function paint() {
      mutexEl.textContent = mutex;
      emptyEl.textContent = empty;
      fullEl.textContent = full;
      slotsEl.innerHTML = Array.from({ length: N })
        .map((_, idx) => {
          const item = buffer[idx];
          return `
            <div class="buffer-slot ${item ? "filled" : ""}">
              <span class="slot-tag">Slot ${idx}</span>
              <div>${item || "Empty"}</div>
            </div>`;
        })
        .join("");
    }

    function produce() {
      if (empty === 0) {
        addLog(logEl, `Buffer FULL (empty = 0). Producer waits on wait(empty).`, "warn");
        return;
      }
      empty--;
      mutex--;
      const label = `Item #${itemNum++}`;
      buffer.push(label);
      mutex++;
      full++;
      addLog(logEl, `Producer added ${label} -> empty=${empty}, full=${full}`, "success");
      paint();
    }

    function consume() {
      if (full === 0) {
        addLog(logEl, `Buffer EMPTY (full = 0). Consumer waits on wait(full).`, "warn");
        return;
      }
      full--;
      mutex--;
      const removed = buffer.shift();
      mutex++;
      empty++;
      addLog(logEl, `Consumer removed ${removed} -> empty=${empty}, full=${full}`);
      paint();
    }

    function reset() {
      clearSimTimer();
      autoOn = false;
      autoBtn.textContent = "Auto Run";
      buffer = [];
      mutex = 1;
      empty = N;
      full = 0;
      itemNum = 1;
      logEl.innerHTML = "";
      addLog(logEl, "Initialized mutex=1, empty=5, full=0.");
      paint();
    }

    host.querySelector("#pc-prod").onclick = produce;
    host.querySelector("#pc-cons").onclick = consume;
    host.querySelector("#pc-reset").onclick = reset;
    autoBtn.onclick = () => {
      autoOn = !autoOn;
      autoBtn.textContent = autoOn ? "Stop Auto" : "Auto Run";
      clearSimTimer();
      if (autoOn) {
        activeTimer = setInterval(() => {
          if (Math.random() < 0.55) produce();
          else consume();
        }, 750);
      }
    };

    reset();
  }

  /* 10. DINING PHILOSOPHERS SVG LAB */
  function renderDiningSim(host) {
    let pState = ["Think", "Think", "Think", "Think", "Think"];
    let forkOwner = [null, null, null, null, null];
    let deadlocked = false;

    host.innerHTML = `
      <div class="lab-card">
        <div class="lab-header">
          <div class="lab-title-group">
            <h2>Dining Philosophers Table</h2>
            <div class="lab-subtitle">Trigger simultaneous left-fork acquisition to observe Deadlock, then run the Waiter fix</div>
          </div>
          <div class="lab-controls">
            <button id="dp-deadlock" class="btn btn-sm btn-danger">Trigger Deadlock</button>
            <button id="dp-safe" class="btn btn-sm btn-emerald">Run Waiter Solution</button>
            <button id="dp-reset" class="btn btn-sm btn-secondary">Reset</button>
          </div>
        </div>
        <div class="lab-body">
          <div class="lab-grid">
            <div class="sim-stage">
              <div class="dining-wrap">
                <svg id="dp-svg" class="dining-svg" viewBox="0 0 360 360"></svg>
              </div>
              <div id="dp-alert"></div>
              <p class="lab-subtitle" style="text-align:center;margin-top:6px;">Click any philosopher node (P0–P4) to cycle Think -> Eat -> Release.</p>
            </div>
            <div class="sim-side">
              <div class="side-label">Table Log</div>
              <div class="event-log" id="dp-log"></div>
              <div class="info-box" style="padding:12px;">
                <strong style="font-size:0.82rem;">Coffman Deadlock Conditions</strong>
                <ul style="font-size:0.8rem;margin-top:6px;">
                  <li>Mutual Exclusion (1 holder per fork)</li>
                  <li>Hold &amp; Wait (holds left, waits right)</li>
                  <li>No Preemption (forks cannot be forced)</li>
                  <li>Circular Wait (P0 -> P1 -> P2 -> P3 -> P4 -> P0)</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    `;

    const svgEl = host.querySelector("#dp-svg");
    const alertEl = host.querySelector("#dp-alert");
    const logEl = host.querySelector("#dp-log");

    function paint() {
      const cx = 180, cy = 180, rPhil = 122, rFork = 78;
      let html = `<circle cx="${cx}" cy="${cy}" r="94" fill="var(--surface)" stroke="var(--border-strong)" stroke-width="1.5" />`;
      html += `<text x="${cx}" y="${cy}" text-anchor="middle" dominant-baseline="middle" fill="var(--text-muted)" font-size="11" font-family="var(--font-mono)" font-weight="600">SHARED TABLE</text>`;

      for (let f = 0; f < 5; f++) {
        const angle = ((f * 72 - 54) * Math.PI) / 180;
        const x = cx + rFork * Math.cos(angle);
        const y = cy + rFork * Math.sin(angle);
        const taken = forkOwner[f] !== null;
        html += `
          <g>
            <circle cx="${x}" cy="${y}" r="14" fill="${taken ? "var(--err-bg)" : "var(--surface-subtle)"}" stroke="${taken ? "var(--err)" : "var(--border-strong)"}" stroke-width="1.5"/>
            <text x="${x}" y="${y + 4}" text-anchor="middle" fill="${taken ? "var(--err)" : "var(--text-secondary)"}" font-family="var(--font-mono)" font-size="10" font-weight="600">F${f}</text>
          </g>`;
      }

      for (let i = 0; i < 5; i++) {
        const angle = ((i * 72 - 90) * Math.PI) / 180;
        const x = cx + rPhil * Math.cos(angle);
        const y = cy + rPhil * Math.sin(angle);
        const st = pState[i];
        const fill =
          st === "Eat" ? "var(--ok-bg)" : st === "Hungry" ? (deadlocked ? "var(--err-bg)" : "var(--warn-bg)") : "var(--surface)";
        const stroke =
          st === "Eat" ? "var(--ok)" : st === "Hungry" ? (deadlocked ? "var(--err)" : "var(--warn)") : "var(--border-strong)";
        const txtCol =
          st === "Eat" ? "var(--ok)" : st === "Hungry" ? (deadlocked ? "var(--err)" : "var(--warn)") : "var(--text)";

        html += `
          <g class="dp-node" data-id="${i}" style="cursor:pointer;">
            <circle cx="${x}" cy="${y}" r="29" fill="${fill}" stroke="${stroke}" stroke-width="2"/>
            <text x="${x}" y="${y - 3}" text-anchor="middle" fill="${txtCol}" font-family="var(--font-mono)" font-size="12" font-weight="700">P${i}</text>
            <text x="${x}" y="${y + 13}" text-anchor="middle" fill="var(--text-secondary)" font-family="var(--font-mono)" font-size="9.5">${st.toUpperCase()}</text>
          </g>`;
      }

      svgEl.innerHTML = html;
      svgEl.querySelectorAll(".dp-node").forEach((g) => {
        g.onclick = () => clickPhil(Number(g.dataset.id));
      });

      alertEl.innerHTML = deadlocked
        ? `<div class="deadlock-banner">DEADLOCK: All 5 philosophers hold their left fork and wait indefinitely for their right fork.</div>`
        : "";
    }

    function clickPhil(i) {
      if (deadlocked) return;
      const left = i;
      const right = (i + 4) % 5;
      if (pState[i] === "Think" || pState[i] === "Hungry") {
        if (forkOwner[left] === null && forkOwner[right] === null) {
          forkOwner[left] = i;
          forkOwner[right] = i;
          pState[i] = "Eat";
          addLog(logEl, `P${i} acquired F${left} (left) and F${right} (right) -> Eating.`, "success");
        } else {
          pState[i] = "Hungry";
          addLog(logEl, `P${i} waiting: F${left} or F${right} unavailable.`, "warn");
        }
      } else {
        forkOwner[left] = null;
        forkOwner[right] = null;
        pState[i] = "Think";
        addLog(logEl, `P${i} released F${left} and F${right} -> Thinking.`);
      }
      paint();
    }

    function reset() {
      clearSimTimer();
      pState = ["Think", "Think", "Think", "Think", "Think"];
      forkOwner = [null, null, null, null, null];
      deadlocked = false;
      logEl.innerHTML = "";
      addLog(logEl, "Table reset. All philosophers thinking.");
      paint();
    }

    host.querySelector("#dp-deadlock").onclick = () => {
      reset();
      pState = ["Hungry", "Hungry", "Hungry", "Hungry", "Hungry"];
      forkOwner = [0, 1, 2, 3, 4];
      deadlocked = true;
      addLog(logEl, "All 5 philosophers picked their LEFT fork simultaneously.", "danger");
      addLog(logEl, "Circular Wait: P0 waits F1, P1 waits F2 ... P4 waits F0 -> DEADLOCK.", "danger");
      paint();
    };

    host.querySelector("#dp-safe").onclick = () => {
      reset();
      addLog(logEl, "Waiter Solution active: philosophers acquire forks only when both are free.", "success");
      let step = 0;
      const pairs = [
        [0, 2],
        [1, 3],
        [4, 1]
      ];
      activeTimer = setInterval(() => {
        forkOwner = [null, null, null, null, null];
        pState = ["Think", "Think", "Think", "Think", "Think"];
        const [a, b] = pairs[step % pairs.length];
        [a, b].forEach((p) => {
          forkOwner[p] = p;
          forkOwner[(p + 4) % 5] = p;
          pState[p] = "Eat";
        });
        addLog(logEl, `Waiter grants both forks to P${a} and P${b}.`, "success");
        step++;
        paint();
      }, 1150);
    };

    host.querySelector("#dp-reset").onclick = reset;
    reset();
  }

  /* 11. SLEEPING BARBER LAB */
  function renderBarberSim(host) {
    const N = 4;
    let waitingList = [];
    let barberBusy = false;
    let currentCust = null;
    let customersSem = 0;
    let barberSem = 0;
    let custId = 1;
    let leftCount = 0;

    host.innerHTML = `
      <div class="lab-card">
        <div class="lab-header">
          <div class="lab-title-group">
            <h2>Sleeping Barber Shop (N = 4 Chairs)</h2>
            <div class="lab-subtitle">Simulate arrivals and completed haircuts to inspect sleep/wakeup semaphores</div>
          </div>
          <div class="lab-controls">
            <button id="sb-arrive" class="btn btn-sm btn-primary">Customer Arrives</button>
            <button id="sb-finish" class="btn btn-sm btn-emerald">Finish Haircut</button>
            <button id="sb-reset" class="btn btn-sm btn-secondary">Reset</button>
          </div>
        </div>
        <div class="lab-body">
          <div class="lab-grid">
            <div class="sim-stage">
              <div class="stat-row">
                <div class="stat-pill"><div class="label">customers</div><div class="val" id="sb-csem">0</div></div>
                <div class="stat-pill"><div class="label">barber</div><div class="val" id="sb-bsem">0</div></div>
                <div class="stat-pill"><div class="label">waiting</div><div class="val" id="sb-wait">0 / 4</div></div>
                <div class="stat-pill"><div class="label">Turned Away</div><div class="val" id="sb-left" style="color:var(--err)">0</div></div>
              </div>
              <div class="barber-shop">
                <div class="barber-chair-box" id="sb-chair"></div>
                <div class="waiting-room-box">
                  <div class="side-label">Waiting Room (4 Chairs)</div>
                  <div class="chairs-grid" id="sb-chairs"></div>
                </div>
              </div>
            </div>
            <div class="sim-side">
              <div class="side-label">Shop Log</div>
              <div class="event-log" id="sb-log"></div>
            </div>
          </div>
        </div>
      </div>
    `;

    const cSemEl = host.querySelector("#sb-csem");
    const bSemEl = host.querySelector("#sb-bsem");
    const waitEl = host.querySelector("#sb-wait");
    const leftEl = host.querySelector("#sb-left");
    const chairEl = host.querySelector("#sb-chair");
    const chairsEl = host.querySelector("#sb-chairs");
    const logEl = host.querySelector("#sb-log");

    function paint() {
      cSemEl.textContent = customersSem;
      bSemEl.textContent = barberSem;
      waitEl.textContent = `${waitingList.length} / ${N}`;
      leftEl.textContent = leftCount;

      chairEl.className = "barber-chair-box " + (barberBusy ? "cutting" : "sleeping");
      chairEl.innerHTML = barberBusy
        ? `<div class="side-label" style="color:var(--ok)">ACTIVE</div><strong style="font-size:0.95rem;">Cutting Hair</strong><div style="font-family:var(--font-mono);font-size:0.8rem;color:var(--ok)">Serving ${currentCust}</div>`
        : `<div class="side-label">IDLE</div><strong style="font-size:0.95rem;">Barber Sleeping</strong><div style="font-size:0.76rem;color:var(--text-muted)">Blocked on wait(customers)</div>`;

      chairsEl.innerHTML = Array.from({ length: N })
        .map((_, idx) => {
          const c = waitingList[idx];
          return `<div class="chair-slot ${c ? "occupied" : ""}">${c || "Empty"}</div>`;
        })
        .join("");
    }

    host.querySelector("#sb-arrive").onclick = () => {
      const c = `C${custId++}`;
      if (!barberBusy && waitingList.length === 0) {
        barberBusy = true;
        currentCust = c;
        barberSem = 0;
        addLog(logEl, `${c} arrived -> signal(customers) woke barber; barber signaled -> ${c} in chair.`, "success");
      } else if (waitingList.length < N) {
        waitingList.push(c);
        customersSem = waitingList.length;
        addLog(logEl, `${c} sat in waiting room (waiting = ${waitingList.length}).`);
      } else {
        leftCount++;
        addLog(logEl, `Shop FULL (waiting == ${N}). ${c} released mutex and left.`, "danger");
      }
      paint();
    };

    host.querySelector("#sb-finish").onclick = () => {
      if (!barberBusy) {
        addLog(logEl, `Barber is already sleeping.`);
        return;
      }
      const done = currentCust;
      if (waitingList.length > 0) {
        currentCust = waitingList.shift();
        customersSem = waitingList.length;
        addLog(logEl, `Finished ${done}. Barber calls ${currentCust} via signal(barber).`, "success");
      } else {
        barberBusy = false;
        currentCust = null;
        barberSem = 0;
        addLog(logEl, `Finished ${done}. Waiting room empty -> Barber sleeps.`, "warn");
      }
      paint();
    };

    function reset() {
      waitingList = [];
      barberBusy = false;
      currentCust = null;
      customersSem = 0;
      barberSem = 0;
      custId = 1;
      leftCount = 0;
      logEl.innerHTML = "";
      addLog(logEl, "Shop initialized. Barber sleeping (customers = 0, waiting = 0).");
      paint();
    }

    host.querySelector("#sb-reset").onclick = reset;
    reset();
  }

  /* 12. IMPORTANT DIFFERENCES ARENA */
  function renderDifferencesArena(host) {
    let blindMode = false;

    function paint() {
      host.innerHTML = `
        <div class="lab-card">
          <div class="lab-header">
            <div class="lab-title-group">
              <h2>Comparison Matrices</h2>
              <div class="lab-subtitle">Toggle Self-Test mode to hide the right column and practice recall</div>
            </div>
            <div class="lab-controls">
              <button id="diff-blind" class="btn btn-sm ${blindMode ? "btn-primary" : "btn-outline"}">
                ${blindMode ? "Show Right Column" : "Self-Test Mode"}
              </button>
            </div>
          </div>
          <div class="lab-body" style="display:grid;gap:20px;">
            ${window.DIFFERENCES_DATA.map(
              (tbl) => `
              <div>
                <h3 style="margin:0 0 8px;font-family:var(--font-display);font-size:0.96rem;">${tbl.title}</h3>
                <div class="table-scroll">
                <table class="data-table">
                  <thead><tr><th style="width:50%">${tbl.left}</th><th style="width:50%">${tbl.right}</th></tr></thead>
                  <tbody>
                    ${tbl.rows
                      .map(
                        (r) => `
                        <tr>
                          <td>${r[0]}</td>
                          <td class="${blindMode ? "blur-cell" : ""}" style="${blindMode ? "filter:blur(5px);cursor:pointer;" : ""}" title="${blindMode ? "Click to reveal" : ""}">${r[1]}</td>
                        </tr>`
                      )
                      .join("")}
                  </tbody>
                </table>
                </div>
              </div>`
            ).join("")}
          </div>
        </div>
      `;

      host.querySelector("#diff-blind").onclick = () => {
        blindMode = !blindMode;
        paint();
      };

      host.querySelectorAll(".blur-cell").forEach((td) => {
        td.onclick = () => {
          td.style.filter = td.style.filter ? "" : "blur(5px)";
        };
      });
    }

    paint();
  }

  /* 13. EXAM QUESTION BANK & REVISION SHEET */
  function renderExamArena(host) {
    let activeFilter = "one";

    function paint() {
      const qMap = {
        one: { label: "1-Mark Questions (20)", list: window.EXAM_QUESTIONS.oneMark },
        three: { label: "3-Mark Questions (14)", list: window.EXAM_QUESTIONS.threeMark },
        long: { label: "7–10 Mark Questions (6)", list: window.EXAM_QUESTIONS.longMark }
      };

      host.innerHTML = `
        <div class="lab-card">
          <div class="lab-header">
            <div class="lab-title-group">
              <h2>Question Bank &amp; Revision Sheet</h2>
              <div class="lab-subtitle">Select a question to reveal its structured exam answer</div>
            </div>
            <div class="lab-controls">
              <button id="ex-1" class="btn btn-sm ${activeFilter === "one" ? "btn-primary" : "btn-secondary"}">1-Mark (20)</button>
              <button id="ex-3" class="btn btn-sm ${activeFilter === "three" ? "btn-primary" : "btn-secondary"}">3-Mark (14)</button>
              <button id="ex-long" class="btn btn-sm ${activeFilter === "long" ? "btn-primary" : "btn-secondary"}">7–10 Mark (6)</button>
              <button id="ex-rev" class="btn btn-sm ${activeFilter === "rev" ? "btn-primary" : "btn-secondary"}">Revision Sheet</button>
            </div>
          </div>
          <div class="lab-body" id="ex-body"></div>
        </div>
      `;

      const body = host.querySelector("#ex-body");
      if (activeFilter === "rev") {
        body.innerHTML = `
          <div class="table-scroll">
          <table class="data-table">
            <thead><tr><th>Topic</th><th>Key Concept</th></tr></thead>
            <tbody>
              ${window.REVISION_SHEET.map((row) => `<tr><td><strong>${row[0]}</strong></td><td>${row[1]}</td></tr>`).join("")}
            </tbody>
          </table>
          </div>
        `;
      } else {
        const current = qMap[activeFilter];
        body.innerHTML = `
          <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px;margin-bottom:12px;">
            <strong style="font-size:0.9rem;">${current.label}</strong>
            <button id="ex-reveal-all" class="btn btn-sm btn-outline">Toggle All Answers</button>
          </div>
          ${current.list
            .map(
              (item) => `
            <div class="question-card">
              <div class="question-head">
                <strong>${item.q}</strong>
                <span class="question-toggle">Answer +</span>
              </div>
              <div class="question-answer" style="display:none;">${item.a}</div>
            </div>`
            )
            .join("")}
        `;

        body.querySelectorAll(".question-head").forEach((head) => {
          head.onclick = () => {
            const ans = head.nextElementSibling;
            const open = ans.style.display === "none";
            ans.style.display = open ? "block" : "none";
            head.querySelector(".question-toggle").textContent = open ? "Hide -" : "Answer +";
          };
        });

        let allOpen = false;
        body.querySelector("#ex-reveal-all").onclick = () => {
          allOpen = !allOpen;
          body.querySelectorAll(".question-answer").forEach((el) => {
            el.style.display = allOpen ? "block" : "none";
          });
          body.querySelectorAll(".question-toggle").forEach((el) => {
            el.textContent = allOpen ? "Hide -" : "Answer +";
          });
        };
      }

      host.querySelector("#ex-1").onclick = () => { activeFilter = "one"; paint(); };
      host.querySelector("#ex-3").onclick = () => { activeFilter = "three"; paint(); };
      host.querySelector("#ex-long").onclick = () => { activeFilter = "long"; paint(); };
      host.querySelector("#ex-rev").onclick = () => { activeFilter = "rev"; paint(); };
    }

    paint();
  }
})();
