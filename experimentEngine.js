import { EXPERIMENTS_CATALOG, EQUIPMENT_CATALOG } from '../core/catalog.js';

export class ExperimentEngine {
  constructor({ onComplete, onToast }) {
    this.onComplete = onComplete;
    this.onToast = onToast;
    window.PharmaLabEngine = this; // read by the AI assistant
    this.modal = document.getElementById('experiment-workspace-modal');
    this.timerInterval = null;
    this.activeExp = null;
    this.simState = null;

    document.getElementById('ws-close-btn').addEventListener('click', () => this.close());
    document.getElementById('ws-restart-btn').addEventListener('click', () => {
      if (this.activeExp) this.start(this.activeExp.id);
    });
  }

  start(experimentId) {
    const exp = EXPERIMENTS_CATALOG.find(e => e.id === experimentId);
    if (!exp) return;
    this.activeExp = exp;

    document.getElementById('ws-exp-category').textContent = exp.category;
    document.getElementById('ws-exp-title').textContent = exp.name;
    document.getElementById('ws-scientific-note').textContent = exp.scientificNote;

    // Render required equipment list
    const eqContainer = document.getElementById('ws-equipment-list');
    eqContainer.innerHTML = exp.equipment.map(eqName => `<div class="ws-eq-item">&#9879; ${eqName}</div>`).join('');

    this.simState = {
      startTime: new Date(),
      elapsedSeconds: 0,
      currentStep: 0,
      mistakes: 0,
      mistakeLog: [],
      completed: false,
      data: {}
    };

    this.initExperimentData(exp.id);
    this.modal.classList.remove('hidden');
    this.startTimer();
    this.renderAll();
  }

  close() {
    clearInterval(this.timerInterval);
    this.modal.classList.add('hidden');
    this.activeExp = null;
  }

  startTimer() {
    clearInterval(this.timerInterval);
    const display = document.getElementById('ws-timer-display');
    display.textContent = '00:00';
    this.timerInterval = setInterval(() => {
      if (!this.simState || this.simState.completed) return;
      this.simState.elapsedSeconds++;
      const m = String(Math.floor(this.simState.elapsedSeconds / 60)).padStart(2, '0');
      const s = String(this.simState.elapsedSeconds % 60).padStart(2, '0');
      display.textContent = `${m}:${s}`;
    }, 1000);
  }

  initExperimentData(id) {
    if (id === 'exp-weighing') {
      this.simState.steps = [
        'Select Weighing Boat from bench',
        'Place Weighing Boat onto Analytical Balance pan',
        'Press TARE button to zero vessel mass',
        'Select Paracetamol API Powder container',
        'Dispense powder to target 2.50 g (±0.05 g) & confirm'
      ];
      this.simState.data = {
        boatSelected: false,
        boatOnPan: false,
        tared: false,
        powderSelected: false,
        boatMass: 1.42,
        powderMass: 0.00
      };
    } else if (id === 'exp-solution') {
      this.simState.steps = [
        'Calculate required NaCl mass for 100 mL of 5% w/v solution',
        'Weigh calculated 5.00 g NaCl on balance',
        'Add ~60 mL Distilled Water into Beaker & dissolve solute',
        'Stir with Glass Rod until clear homogeneous solution forms',
        'Transfer solution into 100 mL Volumetric Flask',
        'Add Distilled Water q.s. to 100 mL meniscus mark'
      ];
      this.simState.data = {
        calcAnswer: '',
        weighed: false,
        dissolved: false,
        stirred: false,
        transferred: false,
        volumeMl: 0
      };
    } else if (id === 'exp-cream') {
      this.simState.steps = [
        'Prepare Aqueous Phase (Purified Water + Glycerin + KOH)',
        'Prepare Oil Phase (Stearic Acid + Cetyl Alcohol)',
        'Heat both Aqueous & Oil phases to 70°C on Hot Plate',
        'Add Aqueous Phase slowly into Oil Phase at matched temperature',
        'Homogenize & cool under continuous stirring until smooth cream forms'
      ];
      this.simState.data = {
        aqReady: false,
        oilReady: false,
        aqTemp: 25,
        oilTemp: 25,
        combined: false,
        stirCycles: 0,
        texture: 'Unmixed Raw Ingredients'
      };
    } else if (id === 'exp-suspension') {
      this.simState.steps = [
        'Place Calamine & Zinc Oxide powders in Mortar',
        'Triturate powders thoroughly with Pestle',
        'Wet powder mass with Glycerin (levigating agent)',
        'Incorporate Tragacanth suspending agent',
        'Add purified water vehicle gradually & evaluate sedimentation'
      ];
      this.simState.data = {
        inMortar: false,
        triturated: false,
        wetted: false,
        agentAdded: false,
        volumeAdded: 0,
        stabilityRatio: 'N/A'
      };
    } else if (id === 'exp-disintegration') {
      this.simState.steps = [
        'Select Uncoated Paracetamol 500 mg Tablet batch',
        'Fill immersion vessel with 900 mL medium & heat to 37.0°C',
        'Place tablet into basket-rack assembly',
        'Run Disintegration Test & monitor breakup',
        'Evaluate disintegration time against USP ≤ 15 min standard'
      ];
      this.simState.data = {
        tabletSelected: false,
        tempC: 24.0,
        inBasket: false,
        running: false,
        simMinutes: 0,
        tabletState: 'Intact Solid Tablet',
        disintegratedAt: null
      };
    } else if (id === 'exp-dissolution') {
      this.simState.steps = [
        'Prepare 900 mL Phosphate Buffer (pH 6.8) at 37.0°C',
        'Drop tablet into USP Apparatus II vessel & set 50 rpm',
        'Collect timed aliquots (5, 10, 15, 30, 45 min)',
        'Analyze UV absorbance & verify Q ≥ 80% at 30 min'
      ];
      this.simState.data = {
        mediumReady: false,
        started: false,
        currentMin: 0,
        samples: [] // { min, pct }
      };
    }
  }

  logFeedback(msg, type = 'info') {
    const box = document.getElementById('ws-feedback-box');
    box.className = `ws-feedback-box ${type}`;
    box.textContent = msg;
  }

  recordMistake(reason) {
    this.simState.mistakes++;
    this.simState.mistakeLog.push(reason);
    document.getElementById('ws-mistakes-counter').innerHTML =
      `Recorded Procedural Errors: <strong style="color:#dc2626">${this.simState.mistakes}</strong>`;
    this.logFeedback(`Incorrect Action: ${reason}`, 'error');
  }

  advanceStep(msg) {
    this.simState.currentStep++;
    this.logFeedback(`Correct Step: ${msg}`, 'success');
    this.renderAll();
  }

  renderAll() {
    // Steps list
    const stepsEl = document.getElementById('ws-steps-list');
    stepsEl.innerHTML = this.simState.steps.map((st, idx) => {
      const cls = idx < this.simState.currentStep ? 'done' : idx === this.simState.currentStep ? 'active' : '';
      const mark = idx < this.simState.currentStep ? '&#10003;' : idx + 1;
      return `
        <div class="ws-step-item ${cls}">
          <span class="ws-step-num">${mark}</span>
          <span>${st}</span>
        </div>
      `;
    }).join('');

    // Render active experiment interactive stage
    const stage = document.getElementById('ws-interactive-stage');
    const id = this.activeExp.id;
    if (id === 'exp-weighing') this.renderWeighingStage(stage);
    else if (id === 'exp-solution') this.renderSolutionStage(stage);
    else if (id === 'exp-cream') this.renderCreamStage(stage);
    else if (id === 'exp-suspension') this.renderSuspensionStage(stage);
    else if (id === 'exp-disintegration') this.renderDisintegrationStage(stage);
    else if (id === 'exp-dissolution') this.renderDissolutionStage(stage);
  }

  // =========================================================================
  // EXPERIMENT 1: POWDER WEIGHING
  // =========================================================================
  renderWeighingStage(stage) {
    const d = this.simState.data;
    const rawTotal = (d.boatOnPan ? d.boatMass : 0) + d.powderMass;
    const displayedWeight = d.tared ? d.powderMass : rawTotal;

    stage.innerHTML = `
      <div class="sim-bench-card" style="text-align:center;">
        <div style="font-size:0.85rem;color:#475569;margin-bottom:6px;">
          Target API Weight: <strong>2.50 g</strong> &nbsp;|&nbsp; Acceptable Tolerance: <strong>±0.05 g (2.45 g – 2.55 g)</strong>
        </div>
        <div class="digital-readout">${displayedWeight.toFixed(2)} g ${d.tared ? '<span style="font-size:0.8rem;color:#10b981;">[NET/TARED]</span>' : '<span style="font-size:0.8rem;color:#f59e0b;">[GROSS]</span>'}</div>

        <div style="margin:18px auto;width:240px;height:140px;border:2px solid #94a3b8;border-radius:8px;background:#e0f2fe;position:relative;display:flex;flex-direction:column;justify-content:flex-end;align-items:center;padding-bottom:12px;">
          <div style="position:absolute;top:6px;font-size:0.72rem;color:#0369a1;font-weight:700;">ANALYTICAL BALANCE CHAMBER</div>
          ${d.powderMass > 0 ? `<div style="width:${Math.min(110, 25 + d.powderMass * 26)}px;height:${Math.min(34, 6 + d.powderMass * 9)}px;background:#ffffff;border-radius:50% 50% 4px 4px;border:1px solid #cbd5e1;margin-bottom:-2px;z-index:2;"></div>` : ''}
          ${d.boatOnPan ? `<div style="width:130px;height:14px;background:#f8fafc;border:2px solid #64748b;border-radius:0 0 10px 10px;"></div>` : ''}
          <div style="width:160px;height:10px;background:#475569;border-radius:3px;"></div>
        </div>

        <div class="ws-section-title">1. Apparatus Setup</div>
        <div class="sim-controls-row" style="justify-content:center;">
          <button class="btn ${d.boatSelected ? 'btn-teal' : 'btn-outline'} btn-sm" id="btn-sel-boat">
            ${d.boatSelected ? '✓ Weighing Boat Selected' : 'Select Weighing Boat'}
          </button>
          <button class="btn ${d.boatOnPan ? 'btn-teal' : 'btn-outline'} btn-sm" id="btn-place-boat">
            ${d.boatOnPan ? '✓ Boat on Pan' : 'Place Boat on Balance'}
          </button>
          <button class="btn ${d.tared ? 'btn-cyan' : 'btn-primary'} btn-sm" id="btn-tare">
            TARE (Zero)
          </button>
          <button class="btn ${d.powderSelected ? 'btn-teal' : 'btn-outline'} btn-sm" id="btn-sel-powder">
            ${d.powderSelected ? '✓ Paracetamol Powder Selected' : 'Select Powder Container'}
          </button>
        </div>

        <div class="ws-section-title" style="margin-top:16px;">2. Spatula Powder Dosing</div>
        <div class="sim-controls-row" style="justify-content:center;">
          <button class="btn btn-outline btn-sm" data-delta="0.50">+0.50 g (Large Scoop)</button>
          <button class="btn btn-outline btn-sm" data-delta="0.10">+0.10 g (Medium)</button>
          <button class="btn btn-outline btn-sm" data-delta="0.02">+0.02 g (Micro Tap)</button>
          <button class="btn btn-outline btn-sm" data-delta="-0.05">-0.05 g (Remove)</button>
          <button class="btn btn-outline btn-sm" data-delta="-0.20">-0.20 g (Remove)</button>
        </div>

        <div style="margin-top:18px;">
          <button class="btn btn-primary" id="btn-verify-weight">Confirm &amp; Record Final Weight</button>
        </div>
      </div>
    `;

    stage.querySelector('#btn-sel-boat').onclick = () => {
      if (d.boatSelected) return;
      d.boatSelected = true;
      this.advanceStep('Weighing boat selected.');
    };

    stage.querySelector('#btn-place-boat').onclick = () => {
      if (!d.boatSelected) return this.recordMistake('Select a weighing boat before placing it on the balance.');
      if (d.boatOnPan) return;
      d.boatOnPan = true;
      this.advanceStep('Weighing boat placed on analytical balance pan (1.42 g vessel mass detected).');
    };

    stage.querySelector('#btn-tare').onclick = () => {
      if (!d.boatOnPan) return this.recordMistake('Place the weighing boat on the balance before pressing TARE.');
      if (d.powderMass > 0) return this.recordMistake('Cannot tare after powder has already been added.');
      if (d.tared) return;
      d.tared = true;
      this.advanceStep('Balance tared to 0.00 g. Ready to dispense API powder.');
    };

    stage.querySelector('#btn-sel-powder').onclick = () => {
      if (!d.tared) return this.recordMistake('Tare the balance with the boat in place before selecting powder.');
      if (d.powderSelected) return;
      d.powderSelected = true;
      this.advanceStep('Paracetamol API container opened. Use spatula controls to reach 2.50 g ±0.05 g.');
    };

    stage.querySelectorAll('[data-delta]').forEach(btn => {
      btn.onclick = () => {
        if (!d.boatOnPan) return this.recordMistake('Invalid Procedure: Never dispense powder directly onto the balance pan without a weighing boat!');
        if (!d.tared) return this.recordMistake('Invalid Procedure: Press TARE to zero the weighing boat before adding powder.');
        if (!d.powderSelected) return this.recordMistake('Select the powder container first.');
        const delta = parseFloat(btn.getAttribute('data-delta'));
        d.powderMass = Math.max(0, +(d.powderMass + delta).toFixed(2));
        this.renderAll();
      };
    });

    stage.querySelector('#btn-verify-weight').onclick = () => {
      if (!d.tared || !d.powderSelected) {
        return this.recordMistake('Complete setup and tare steps before confirming weight.');
      }
      const w = d.powderMass;
      if (w < 2.45) {
        this.recordMistake(`Underweight (${w.toFixed(2)} g): Below minimum acceptable limit of 2.45 g.`);
      } else if (w > 2.55) {
        this.recordMistake(`Overweight (${w.toFixed(2)} g): Exceeded maximum acceptable limit of 2.55 g. Remove excess powder.`);
      } else {
        this.advanceStep(`Target weight achieved accurately (${w.toFixed(2)} g within 2.50 g ±0.05 g)!`);
        this.finishExperiment(`Measured ${w.toFixed(2)} g (Target: 2.50 g ±0.05 g)`);
      }
    };
  }

  // =========================================================================
  // EXPERIMENT 2: SOLUTION PREPARATION
  // =========================================================================
  renderSolutionStage(stage) {
    const d = this.simState.data;
    stage.innerHTML = `
      <div class="sim-bench-card">
        <h4>Formula Order: Prepare 100 mL of 5% w/v Sodium Chloride (NaCl) Aqueous Solution</h4>
        <div style="display:grid;grid-template-columns:1fr 180px;gap:16px;align-items:center;margin-top:14px;">
          <div>
            <div style="margin-bottom:12px;">
              <label style="font-size:0.84rem;font-weight:700;">Step 1 – Calculation Check: Grams of NaCl needed for 100 mL (5% w/v):</label>
              <div style="display:flex;gap:8px;margin-top:6px;">
                <input type="number" step="0.1" id="sol-calc-input" value="${d.calcAnswer}" placeholder="Enter grams" style="padding:7px 10px;border:1px solid #cbd5e1;border-radius:6px;width:140px;" ${this.simState.currentStep > 0 ? 'disabled' : ''}/>
                <button class="btn btn-primary btn-sm" id="btn-sol-calc" ${this.simState.currentStep > 0 ? 'disabled' : ''}>Verify Calculation</button>
              </div>
            </div>

            <div class="sim-controls-row">
              <button class="btn ${d.weighed ? 'btn-teal' : 'btn-outline'} btn-sm" id="btn-sol-weigh">2. Weigh 5.00 g NaCl</button>
              <button class="btn ${d.dissolved ? 'btn-teal' : 'btn-outline'} btn-sm" id="btn-sol-water">3. Add 60 mL Water to Beaker</button>
              <button class="btn ${d.stirred ? 'btn-teal' : 'btn-outline'} btn-sm" id="btn-sol-stir">4. Stir with Glass Rod</button>
              <button class="btn ${d.transferred ? 'btn-teal' : 'btn-outline'} btn-sm" id="btn-sol-transfer">5. Transfer to 100 mL Volumetric Flask</button>
              <button class="btn btn-cyan btn-sm" id="btn-sol-qs">6. Add Distilled Water (+10 mL q.s.)</button>
              <button class="btn btn-primary btn-sm" id="btn-sol-finish">Confirm Final Meniscus</button>
            </div>
          </div>

          <div style="text-align:center;">
            <div class="vessel-visual">
              <div style="position:absolute;top:24px;left:0;right:0;border-top:2px dashed #ef4444;font-size:0.65rem;color:#ef4444;font-weight:700;">100 mL MARK</div>
              <div class="vessel-liquid" style="height:${Math.min(100, d.volumeMl * 1.35)}%;background:${d.stirred ? 'rgba(6,182,212,0.45)' : 'rgba(148,163,184,0.55)'};"></div>
            </div>
            <div style="font-size:0.82rem;font-weight:700;margin-top:6px;">
              ${d.transferred ? 'Volumetric Flask' : 'Dissolution Beaker'}: ${d.volumeMl} mL
            </div>
          </div>
        </div>
      </div>
    `;

    stage.querySelector('#btn-sol-calc').onclick = () => {
      const val = parseFloat(stage.querySelector('#sol-calc-input').value);
      d.calcAnswer = val;
      if (val === 5) {
        this.advanceStep('5% w/v × 100 mL = 5.00 g NaCl verified.');
      } else {
        this.recordMistake('Incorrect calculation. Hint: 5% w/v means 5 g solute per 100 mL solution.');
      }
    };

    stage.querySelector('#btn-sol-weigh').onclick = () => {
      if (this.simState.currentStep !== 1) return this.recordMistake('Verify the solute calculation first.');
      d.weighed = true;
      this.advanceStep('5.00 g NaCl weighed accurately.');
    };

    stage.querySelector('#btn-sol-water').onclick = () => {
      if (this.simState.currentStep !== 2) return this.recordMistake('Follow sequence: Weigh NaCl before adding solvent.');
      d.dissolved = true;
      d.volumeMl = 60;
      this.advanceStep('60 mL distilled water added to beaker with solute.');
    };

    stage.querySelector('#btn-sol-stir').onclick = () => {
      if (this.simState.currentStep !== 3) return this.recordMistake('Add distilled water to the solute in the beaker before stirring.');
      d.stirred = true;
      this.advanceStep('Solute completely dissolved into clear aqueous solution.');
    };

    stage.querySelector('#btn-sol-transfer').onclick = () => {
      if (this.simState.currentStep !== 4) return this.recordMistake('Dissolve the solute completely in the beaker before transferring to the volumetric flask.');
      d.transferred = true;
      this.advanceStep('Transferred quantitatively via funnel into 100 mL Volumetric Flask.');
    };

    stage.querySelector('#btn-sol-qs').onclick = () => {
      if (this.simState.currentStep !== 5) return this.recordMistake('Transfer solution into the volumetric flask before adjusting final volume.');
      d.volumeMl = Math.min(110, d.volumeMl + 10);
      if (d.volumeMl > 100) {
        this.recordMistake('Over-diluted past the 100 mL calibration mark! Resetting meniscus to 90 mL.');
        d.volumeMl = 90;
      }
      this.renderAll();
    };

    stage.querySelector('#btn-sol-finish').onclick = () => {
      if (this.simState.currentStep !== 5) return this.recordMistake('Complete previous compounding steps first.');
      if (d.volumeMl !== 100) {
        return this.recordMistake(`Current volume is ${d.volumeMl} mL. Adjust meniscus to exactly 100 mL.`);
      }
      this.advanceStep('Lower meniscus aligned at 100.0 mL mark.');
      this.finishExperiment('Prepared 100 mL of 5.0% w/v NaCl Solution');
    };
  }

  // =========================================================================
  // EXPERIMENT 3: CREAM EMULSION PREPARATION
  // =========================================================================
  renderCreamStage(stage) {
    const d = this.simState.data;
    const appearanceColor = d.stirCycles >= 3 ? '#ffffff' : d.combined ? '#fef9c3' : '#fde68a';

    stage.innerHTML = `
      <div class="sim-bench-card">
        <h4>Oil-in-Water (O/W) Vanishing Cream Compounding</h4>
        <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:12px;margin:14px 0;text-align:center;">
          <div style="background:#fff;padding:12px;border-radius:8px;border:1px solid #cbd5e1;">
            <div style="font-size:0.78rem;color:#64748b;">AQUEOUS PHASE</div>
            <div style="font-size:1.3rem;font-weight:800;color:#0284c7;">${d.aqTemp}°C</div>
            <div style="font-size:0.75rem;">${d.aqReady ? 'Water + Glycerin + KOH' : 'Not Prepared'}</div>
          </div>
          <div style="background:#fff;padding:12px;border-radius:8px;border:1px solid #cbd5e1;">
            <div style="font-size:0.78rem;color:#64748b;">OIL PHASE</div>
            <div style="font-size:1.3rem;font-weight:800;color:#d97706;">${d.oilTemp}°C</div>
            <div style="font-size:0.75rem;">${d.oilReady ? 'Stearic Acid + Cetyl Alc.' : 'Not Prepared'}</div>
          </div>
          <div style="background:${appearanceColor};padding:12px;border-radius:8px;border:1px solid #94a3b8;">
            <div style="font-size:0.78rem;color:#334155;">EMULSION STATE</div>
            <div style="font-size:0.92rem;font-weight:800;margin-top:6px;">${d.texture}</div>
          </div>
        </div>

        <div class="sim-controls-row">
          <button class="btn ${d.aqReady ? 'btn-teal' : 'btn-outline'} btn-sm" id="btn-cr-aq">1. Prepare Aqueous Phase</button>
          <button class="btn ${d.oilReady ? 'btn-teal' : 'btn-outline'} btn-sm" id="btn-cr-oil">2. Prepare Oil Phase</button>
          <button class="btn btn-cyan btn-sm" id="btn-cr-heat">3. Heat Both Phases to 70°C</button>
          <button class="btn ${d.combined ? 'btn-teal' : 'btn-outline'} btn-sm" id="btn-cr-combine">4. Add Aqueous to Oil Phase</button>
          <button class="btn btn-primary btn-sm" id="btn-cr-stir">5. Homogenize &amp; Cool (${d.stirCycles}/3 cycles)</button>
        </div>
      </div>
    `;

    stage.querySelector('#btn-cr-aq').onclick = () => {
      if (this.simState.currentStep !== 0) return this.recordMistake('Aqueous phase already prepared.');
      d.aqReady = true;
      this.advanceStep('Aqueous phase compounded.');
    };

    stage.querySelector('#btn-cr-oil').onclick = () => {
      if (this.simState.currentStep !== 1) return this.recordMistake('Prepare the aqueous phase first.');
      d.oilReady = true;
      this.advanceStep('Oil phase weighed and melted.');
    };

    stage.querySelector('#btn-cr-heat').onclick = () => {
      if (this.simState.currentStep !== 2) return this.recordMistake('Prepare both aqueous and oil phases before heating.');
      d.aqTemp = 70;
      d.oilTemp = 70;
      d.texture = 'Molten Clear Phases (70°C)';
      this.advanceStep('Both phases thermally equilibrated at 70°C ±1°C.');
    };

    stage.querySelector('#btn-cr-combine').onclick = () => {
      if (this.simState.currentStep !== 3) return this.recordMistake('Heat both phases to 70°C before phase addition to prevent waxy lumps.');
      d.combined = true;
      d.texture = 'Coarse Primary Emulsion (Hot)';
      this.advanceStep('Aqueous phase dispersed into oil phase at 70°C.');
    };

    stage.querySelector('#btn-cr-stir').onclick = () => {
      if (this.simState.currentStep !== 4) return this.recordMistake('Combine the heated phases before homogenization.');
      d.stirCycles++;
      if (d.stirCycles === 1) { d.aqTemp = 52; d.oilTemp = 52; d.texture = 'Thickening Cream Base (52°C)'; }
      if (d.stirCycles === 2) { d.aqTemp = 38; d.oilTemp = 38; d.texture = 'Glossy O/W Emulsion (38°C)'; }
      if (d.stirCycles >= 3) {
        d.aqTemp = 26; d.oilTemp = 26;
        d.texture = 'Smooth Pearlescent O/W Cream (26°C)';
        this.advanceStep('Smooth, stable O/W vanishing cream formed with zero phase separation.');
        this.finishExperiment('Stable O/W Cream Emulsion (Homogeneous, pH 6.4)');
        return;
      }
      this.renderAll();
    };
  }

  // =========================================================================
  // EXPERIMENT 4: SUSPENSION PREPARATION
  // =========================================================================
  renderSuspensionStage(stage) {
    const d = this.simState.data;
    stage.innerHTML = `
      <div class="sim-bench-card">
        <h4>Calamine &amp; Zinc Oxide Pharmaceutical Suspension (100 mL)</h4>
        <div style="background:#eff6ff;padding:10px 12px;border-radius:7px;font-size:0.82rem;color:#1e3a8a;margin:10px 0;">
          <strong>Key Concept:</strong> Unlike a <em>Solution</em> (single-phase molecular dispersion), a <em>Suspension</em> disperses insoluble solid particles in a liquid vehicle using a wetting agent and suspending agent.
        </div>

        <div style="display:flex;gap:16px;align-items:center;margin:14px 0;">
          <div style="flex:1;">
            <div><strong>Mortar State:</strong> ${d.agentAdded ? 'Smooth Levigated Paste + Suspending Agent' : d.wetted ? 'Wetted Powder Paste' : d.triturated ? 'Fine Triturated Powder' : d.inMortar ? 'Coarse Powder' : 'Empty Mortar'}</div>
            <div style="margin-top:6px;"><strong>Vehicle Added:</strong> ${d.volumeAdded} / 100 mL &nbsp;|&nbsp; <strong>Sedimentation Ratio (F):</strong> ${d.stabilityRatio}</div>
          </div>
        </div>

        <div class="sim-controls-row">
          <button class="btn ${d.inMortar ? 'btn-teal' : 'btn-outline'} btn-sm" id="btn-sus-1">1. Load Insoluble Powders</button>
          <button class="btn ${d.triturated ? 'btn-teal' : 'btn-outline'} btn-sm" id="btn-sus-2">2. Triturate in Mortar</button>
          <button class="btn ${d.wetted ? 'btn-teal' : 'btn-outline'} btn-sm" id="btn-sus-3">3. Wet with Glycerin</button>
          <button class="btn ${d.agentAdded ? 'btn-teal' : 'btn-outline'} btn-sm" id="btn-sus-4">4. Add Tragacanth Suspending Agent</button>
          <button class="btn btn-primary btn-sm" id="btn-sus-5">5. Geometric Dilution (+50 mL)</button>
        </div>
      </div>
    `;

    stage.querySelector('#btn-sus-1').onclick = () => {
      if (this.simState.currentStep !== 0) return;
      d.inMortar = true;
      this.advanceStep('Calamine and Zinc Oxide placed in porcelain mortar.');
    };
    stage.querySelector('#btn-sus-2').onclick = () => {
      if (this.simState.currentStep !== 1) return this.recordMistake('Load powders into mortar first.');
      d.triturated = true;
      this.advanceStep('Powders triturated to uniform fine particle size.');
    };
    stage.querySelector('#btn-sus-3').onclick = () => {
      if (this.simState.currentStep !== 2) return this.recordMistake('Triturate dry powders before wetting to avoid clumping.');
      d.wetted = true;
      this.advanceStep('Entrapped air displaced using Glycerin levigating agent.');
    };
    stage.querySelector('#btn-sus-4').onclick = () => {
      if (this.simState.currentStep !== 3) return this.recordMistake('Wet the powder paste before incorporating the hydrocolloid suspending agent.');
      d.agentAdded = true;
      this.advanceStep('Tragacanth mucilage incorporated to increase continuous-phase viscosity.');
    };
    stage.querySelector('#btn-sus-5').onclick = () => {
      if (this.simState.currentStep !== 4) return this.recordMistake('Complete levigation and suspending agent addition before diluting with vehicle.');
      d.volumeAdded = Math.min(100, d.volumeAdded + 50);
      if (d.volumeAdded === 100) {
        d.stabilityRatio = 'F = 0.94 (Well-Flocculated, Easily Redispersible)';
        this.advanceStep('Suspension diluted geometrically to 100 mL with high physical stability.');
        this.finishExperiment('Uniform Suspension Prepared (Sedimentation Ratio F = 0.94)');
        return;
      }
      this.renderAll();
    };
  }

  // =========================================================================
  // EXPERIMENT 5: TABLET DISINTEGRATION TEST
  // =========================================================================
  renderDisintegrationStage(stage) {
    const d = this.simState.data;
    stage.innerHTML = `
      <div class="sim-bench-card">
        <h4>USP &lt;701&gt; Tablet Disintegration Test – Uncoated Paracetamol 500 mg</h4>
        <div style="display:grid;grid-template-columns:repeat(3, 1fr);gap:12px;margin:14px 0;text-align:center;">
          <div style="background:#091526;color:#22d3ee;padding:12px;border-radius:8px;">
            <div style="font-size:0.72rem;color:#94a3b8;">BATH TEMPERATURE</div>
            <div style="font-size:1.35rem;font-weight:800;">${d.tempC.toFixed(1)} °C</div>
          </div>
          <div style="background:#091526;color:#22d3ee;padding:12px;border-radius:8px;">
            <div style="font-size:0.72rem;color:#94a3b8;">SIMULATED TEST TIME</div>
            <div style="font-size:1.35rem;font-weight:800;">${d.simMinutes} min</div>
          </div>
          <div style="background:#f1f5f9;padding:12px;border-radius:8px;border:1px solid #cbd5e1;">
            <div style="font-size:0.72rem;color:#64748b;">TABLET PHYSICAL STATE</div>
            <div style="font-size:0.9rem;font-weight:700;margin-top:4px;">${d.tabletState}</div>
          </div>
        </div>

        <div class="sim-controls-row">
          <button class="btn ${d.tabletSelected ? 'btn-teal' : 'btn-outline'} btn-sm" id="btn-dis-1">1. Select Uncoated Tablet</button>
          <button class="btn ${d.tempC === 37 ? 'btn-teal' : 'btn-outline'} btn-sm" id="btn-dis-2">2. Heat Medium to 37.0°C</button>
          <button class="btn ${d.inBasket ? 'btn-teal' : 'btn-outline'} btn-sm" id="btn-dis-3">3. Load Basket-Rack Assembly</button>
          <button class="btn btn-cyan btn-sm" id="btn-dis-4">4. Advance Oscillation (+3 min)</button>
          <button class="btn btn-primary btn-sm" id="btn-dis-5">5. Evaluate Against USP Standard</button>
        </div>
      </div>
    `;

    stage.querySelector('#btn-dis-1').onclick = () => {
      if (this.simState.currentStep !== 0) return;
      d.tabletSelected = true;
      this.advanceStep('Uncoated Paracetamol 500 mg tablet selected.');
    };
    stage.querySelector('#btn-dis-2').onclick = () => {
      if (this.simState.currentStep !== 1) return this.recordMistake('Select tablet batch first.');
      d.tempC = 37.0;
      this.advanceStep('Immersion medium stabilized at 37.0°C ±0.5°C.');
    };
    stage.querySelector('#btn-dis-3').onclick = () => {
      if (this.simState.currentStep !== 2) return this.recordMistake('Heat immersion bath to 37.0°C before lowering the basket.');
      d.inBasket = true;
      this.advanceStep('Tablet placed in basket tube; oscillating at 30 cycles/min.');
    };
    stage.querySelector('#btn-dis-4').onclick = () => {
      if (this.simState.currentStep !== 3) return this.recordMistake('Load tablet into the 37°C basket assembly first.');
      d.simMinutes += 3;
      if (d.simMinutes === 3) d.tabletState = 'Swelling & Edge Erosion (3 min)';
      else if (d.simMinutes === 6) d.tabletState = 'Fragmenting into Granules (6 min)';
      else if (d.simMinutes >= 9) {
        d.tabletState = 'Completely Disintegrated – No Firm Core (9 min)';
        d.disintegratedAt = 9;
        this.advanceStep('Complete tablet disintegration observed at 9 minutes.');
        return;
      }
      this.renderAll();
    };
    stage.querySelector('#btn-dis-5').onclick = () => {
      if (this.simState.currentStep !== 4) return this.recordMistake('Run the disintegration oscillation until complete tablet breakup is observed.');
      this.advanceStep('Result (9 min) complies with USP uncoated tablet limit (≤ 15 min).');
      this.finishExperiment('PASS – Disintegration Time: 9 min (USP Limit: ≤ 15 min)');
    };
  }

  // =========================================================================
  // EXPERIMENT 6: DISSOLUTION TESTING (WITH LIVE SVG DISSOLUTION CURVE)
  // =========================================================================
  renderDissolutionStage(stage) {
    const d = this.simState.data;
    const releaseTable = { 5: 24, 10: 48, 15: 68, 30: 87, 45: 96 };

    // Build SVG Dissolution Profile Graph
    const width = 460, height = 190, pad = 34;
    const points = [{ min: 0, pct: 0 }, ...d.samples];
    const polyPts = points.map(p => {
      const x = pad + (p.min / 45) * (width - pad * 2);
      const y = height - pad - (p.pct / 100) * (height - pad * 2);
      return `${x},${y}`;
    }).join(' ');
    const qY = height - pad - (80 / 100) * (height - pad * 2);

    stage.innerHTML = `
      <div class="sim-bench-card">
        <h4>USP Apparatus II (Paddle) Dissolution Profile – 900 mL pH 6.8 Buffer, 50 rpm, 37.0°C</h4>
        <div class="sim-controls-row" style="margin-bottom:14px;">
          <button class="btn ${d.mediumReady ? 'btn-teal' : 'btn-outline'} btn-sm" id="btn-diss-1">1. Equilibrate 900 mL Medium (37°C)</button>
          <button class="btn ${d.started ? 'btn-teal' : 'btn-outline'} btn-sm" id="btn-diss-2">2. Drop Tablet &amp; Start 50 rpm Paddle</button>
          <button class="btn btn-cyan btn-sm" id="btn-diss-3">3. Sample Next Timepoint (${d.samples.length}/5)</button>
          <button class="btn btn-primary btn-sm" id="btn-diss-4">4. Evaluate Q-Value Profile</button>
        </div>

        <div style="display:grid;grid-template-columns:1.3fr 1fr;gap:14px;align-items:center;">
          <div style="background:#fff;border:1px solid #cbd5e1;border-radius:8px;padding:8px;">
            <svg width="100%" viewBox="0 0 ${width} ${height}">
              <line x1="${pad}" y1="${height - pad}" x2="${width - pad}" y2="${height - pad}" stroke="#64748b" stroke-width="1.5"/>
              <line x1="${pad}" y1="${pad}" x2="${pad}" y2="${height - pad}" stroke="#64748b" stroke-width="1.5"/>
              <line x1="${pad}" y1="${qY}" x2="${width - pad}" y2="${qY}" stroke="#10b981" stroke-dasharray="4,4" stroke-width="1.5"/>
              <text x="${width - pad - 95}" y="${qY - 5}" fill="#059669" font-size="10" font-weight="bold">Q = 80% Spec</text>
              <polyline fill="none" stroke="#1a56db" stroke-width="3" points="${polyPts}"/>
              ${points.map(p => {
                const cx = pad + (p.min / 45) * (width - pad * 2);
                const cy = height - pad - (p.pct / 100) * (height - pad * 2);
                return `<circle cx="${cx}" cy="${cy}" r="4.5" fill="#06b6d4" stroke="#0b1f3a" stroke-width="1.5"/>`;
              }).join('')}
              <text x="${width / 2 - 30}" y="${height - 8}" font-size="11" fill="#334155">Time (minutes)</text>
              <text x="6" y="${height / 2}" font-size="11" fill="#334155" transform="rotate(-90 12,${height / 2})">% Dissolved</text>
            </svg>
          </div>

          <div>
            <table class="data-table">
              <thead><tr><th>Time (min)</th><th>% Released</th></tr></thead>
              <tbody>
                ${d.samples.length === 0 ? '<tr><td colspan="2" style="color:#64748b;">No aliquots sampled yet</td></tr>' :
                  d.samples.map(s => `<tr><td>${s.min} min</td><td><strong>${s.pct}%</strong></td></tr>`).join('')}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    `;

    stage.querySelector('#btn-diss-1').onclick = () => {
      if (this.simState.currentStep !== 0) return;
      d.mediumReady = true;
      this.advanceStep('900 mL pH 6.8 dissolution medium equilibrated at 37.0°C.');
    };
    stage.querySelector('#btn-diss-2').onclick = () => {
      if (this.simState.currentStep !== 1) return this.recordMistake('Equilibrate dissolution medium before dropping the tablet.');
      d.started = true;
      this.advanceStep('Tablet immersed; paddle rotating at 50 rpm. Collect 5 timed samples.');
    };
    stage.querySelector('#btn-diss-3').onclick = () => {
      if (this.simState.currentStep !== 2) return this.recordMistake('Start the dissolution paddle run before sampling.');
      const times = [5, 10, 15, 30, 45];
      if (d.samples.length >= times.length) return;
      const nextMin = times[d.samples.length];
      d.samples.push({ min: nextMin, pct: releaseTable[nextMin] });
      if (d.samples.length === times.length) {
        this.advanceStep('All 5 dissolution timepoints sampled and plotted.');
        return;
      }
      this.renderAll();
    };
    stage.querySelector('#btn-diss-4').onclick = () => {
      if (this.simState.currentStep !== 3) return this.recordMistake('Collect all 5 scheduled dissolution aliquots first.');
      this.advanceStep('30-minute release = 87% (Exceeds USP Q ≥ 80% specification).');
      this.finishExperiment('PASS – 87% Released at 30 min (Q ≥ 80% Met)');
    };
  }

  finishExperiment(finalResult) {
    if (this.simState.completed) return;
    this.simState.completed = true;
    clearInterval(this.timerInterval);

    const endTime = new Date();
    const score = Math.max(50, 100 - this.simState.mistakes * 10);
    const attemptRecord = {
      experimentId: this.activeExp.id,
      experimentName: this.activeExp.name,
      category: this.activeExp.category,
      date: endTime.toISOString().split('T')[0],
      startTime: this.simState.startTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
      completionTime: endTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
      durationSeconds: Math.max(5, this.simState.elapsedSeconds),
      finalResult,
      score,
      mistakes: this.simState.mistakes,
      mistakeLog: this.simState.mistakeLog,
      status: 'Completed',
      feedback: this.simState.mistakes === 0
        ? 'Flawless procedural execution with zero validation errors.'
        : `Completed with ${this.simState.mistakes} procedural error(s). Review feedback logs to refine aseptic/analytical technique.`
    };

    if (this.onToast) {
      this.onToast(`Experiment Completed! Score: ${score}/100`, 'success');
    }
    if (this.onComplete) {
      this.onComplete(attemptRecord);
    }
  }
}
