export const WORKSTATIONS = [
  {
    id: 'weighing',
    name: 'Weighing Station',
    code: 'WS-01',
    position: { x: -6.5, y: 0, z: -4.5 },
    cameraPos: { x: -6.5, y: 2.3, z: -1.4 },
    lookAt: { x: -6.5, y: 1.1, z: -4.5 },
    description: 'Precision gravimetric measurement bench equipped with draft-shielded analytical and top-loading balances.',
    experiments: ['exp-weighing']
  },
  {
    id: 'solution',
    name: 'Solution Preparation Station',
    code: 'WS-02',
    position: { x: 6.5, y: 0, z: -4.5 },
    cameraPos: { x: 6.5, y: 2.3, z: -1.4 },
    lookAt: { x: 6.5, y: 1.1, z: -4.5 },
    description: 'Volumetric compounding zone for preparing molar, percentage, and standard aqueous pharmaceutical solutions.',
    experiments: ['exp-solution']
  },
  {
    id: 'formulation',
    name: 'Formulation Station',
    code: 'WS-03',
    position: { x: -6.5, y: 0, z: 4.5 },
    cameraPos: { x: -6.5, y: 2.4, z: 7.6 },
    lookAt: { x: -6.5, y: 1.1, z: 4.5 },
    description: 'Semi-solid and disperse-system compounding bench for emulsions, creams, and pharmaceutical suspensions.',
    experiments: ['exp-cream', 'exp-suspension']
  },
  {
    id: 'qc',
    name: 'Quality Control Station',
    code: 'WS-04',
    position: { x: 6.5, y: 0, z: 4.5 },
    cameraPos: { x: 6.5, y: 2.4, z: 7.6 },
    lookAt: { x: 6.5, y: 1.1, z: 4.5 },
    description: 'Pharmacopoeial solid-dosage evaluation station featuring disintegration and dissolution testing apparatus.',
    experiments: ['exp-disintegration', 'exp-dissolution']
  }
];

export const EQUIPMENT_CATALOG = [
  { id: 'analytical-balance', name: 'Analytical Balance', station: 'weighing', category: 'Gravimetric', desc: 'High-precision 0.1 mg readability balance with glass draft shield.', usage: 'Weighing active pharmaceutical ingredients (APIs) accurately.' },
  { id: 'digital-balance', name: 'Digital Weighing Balance', station: 'weighing', category: 'Gravimetric', desc: 'Top-loading balance (0.01 g readability) for bulk excipients.', usage: 'Rapid weighing of larger excipient quantities.' },
  { id: 'weighing-boat', name: 'Weighing Boats', station: 'weighing', category: 'Accessory', desc: 'Anti-static disposable polymer dishes for powder transfer.', usage: 'Holding powders on the balance pan without contamination.' },
  { id: 'spatula', name: 'Stainless Steel Spatulas', station: 'weighing', category: 'Transfer', desc: 'Double-ended micro and flat blades for powder handling.', usage: 'Scooping and transferring small increments of drug powder.' },
  { id: 'powder-container', name: 'Powder Storage Containers', station: 'weighing', category: 'Storage', desc: 'Amber airtight stock jars protecting light-sensitive APIs.', usage: 'Storing pharmaceutical powders safely.' },
  { id: 'beaker', name: 'Borosilicate Beakers', station: 'solution', category: 'Glassware', desc: 'Graduated glass vessels (100 mL – 500 mL) with pouring spout.', usage: 'Initial dissolution, heating, and mixing of liquids.' },
  { id: 'graduated-cylinder', name: 'Graduated Cylinders', station: 'solution', category: 'Volumetric', desc: 'Tall narrow cylinders marked in mL for approximate liquid measurement.', usage: 'Measuring solvent volumes prior to mixing.' },
  { id: 'volumetric-flask', name: 'Volumetric Flasks', station: 'solution', category: 'Volumetric', desc: 'Class A calibrated pear-shaped flasks with a single meniscus ring.', usage: 'Making solutions up to an exact final volume.' },
  { id: 'stirring-rod', name: 'Glass Stirring Rods', station: 'solution', category: 'Mixing', desc: 'Solid borosilicate rods with rounded tips.', usage: 'Manual agitation and guiding liquid transfer.' },
  { id: 'pipette', name: 'Volumetric & Graduated Pipettes', station: 'solution', category: 'Volumetric', desc: 'Precision liquid transfer tubes used with safety bulbs.', usage: 'Delivering exact aliquots and adjusting final meniscus.' },
  { id: 'funnel', name: 'Glass Funnels', station: 'solution', category: 'Transfer', desc: 'Conical short-stem funnels for spill-free transfer.', usage: 'Transferring solutions into narrow-neck volumetric flasks.' },
  { id: 'reagent-bottles', name: 'Chemical Reagent Bottles', station: 'solution', category: 'Storage', desc: 'Labeled borosilicate bottles containing distilled water & solvents.', usage: 'Dispensing purified solvents and standard reagents.' },
  { id: 'magnetic-stirrer', name: 'Magnetic Stirrer', station: 'formulation', category: 'Mixing', desc: 'Rotating magnetic field unit driving PTFE stir bars.', usage: 'Continuous homogeneous mixing of emulsions and solutions.' },
  { id: 'hot-plate', name: 'Thermostatic Hot Plate', station: 'formulation', category: 'Thermal', desc: 'Controlled surface heater with temperature feedback.', usage: 'Heating aqueous and oil phases to 70°C during cream compounding.' },
  { id: 'mortar-pestle', name: 'Porcelain Mortar and Pestle', station: 'formulation', category: 'Comminution', desc: 'Heavy unglazed interior bowl and pestle.', usage: 'Triturating powders and levigating suspensions.' },
  { id: 'cream-mixer', name: 'Cream Preparation Homogenizer', station: 'formulation', category: 'Compounding', desc: 'Overhead laboratory paddle/turbine mixer for semi-solids.', usage: 'Emulsifying oil-in-water creams until smooth cooling.' },
  { id: 'petri-dishes', name: 'Petri Dishes', station: 'formulation', category: 'Inspection', desc: 'Shallow clear glass dishes.', usage: 'Inspecting cream texture, homogeneity, and spreadability.' },
  { id: 'test-tubes', name: 'Graduated Test Tubes & Rack', station: 'formulation', category: 'Quality Check', desc: 'Clear glass tubes for sedimentation volume observation.', usage: 'Monitoring suspension settling ratio (F = Vu / Vo).' },
  { id: 'measuring-tools', name: 'Digital Thermometer & pH Meter', station: 'formulation', category: 'Diagnostic', desc: 'Immersion probes for temperature and pH verification.', usage: 'Ensuring thermal phase matching and formulation pH.' },
  { id: 'disintegration-apparatus', name: 'Tablet Disintegration Apparatus', station: 'qc', category: 'Pharmacopoeial QC', desc: 'USP basket-rack assembly oscillating at 29–32 cycles/min in 37°C bath.', usage: 'Measuring complete breakup time of uncoated/coated tablets.' },
  { id: 'dissolution-apparatus', name: 'Dissolution Testing Apparatus (USP II)', station: 'qc', category: 'Pharmacopoeial QC', desc: '6-vessel thermostatted paddle tester at 37°C ±0.5°C.', usage: 'Quantifying active drug release rate over time.' }
];

export const EXPERIMENTS_CATALOG = [
  {
    id: 'exp-weighing',
    name: 'Powder Weighing (Analytical Balance)',
    category: 'Pharmaceutical Measurement',
    stationId: 'weighing',
    stationName: 'Weighing Station',
    difficulty: 'Beginner',
    estimatedTime: '5 mins',
    targetWeight: 2.50,
    tolerance: 0.05,
    description: 'Master precision gravimetric weighing of Paracetamol API powder (Target: 2.50 g ±0.05 g) using an analytical balance, weighing boat, and spatula.',
    equipment: ['Analytical Balance', 'Weighing Boat', 'Stainless Steel Spatula', 'Powder Container'],
    objectives: [
      'Zero and tare a weighing vessel properly before dispensing powder.',
      'Control incremental additions and removals to hit 2.50 g within ±0.05 g tolerance.',
      'Prevent procedural errors such as weighing directly on the balance pan.'
    ],
    scientificNote: 'Educational Simulation: In USP <41>, balances must be tared with the container in place. Acceptable educational target window here is 2.45 g to 2.55 g.'
  },
  {
    id: 'exp-solution',
    name: 'Solution Preparation (5% w/v NaCl)',
    category: 'Pharmaceutical Calculations & Compounding',
    stationId: 'solution',
    stationName: 'Solution Preparation Station',
    difficulty: 'Beginner',
    estimatedTime: '8 mins',
    description: 'Calculate solute mass, weigh Sodium Chloride, dissolve in a beaker, transfer quantitatively to a 100 mL volumetric flask, and dilute to the calibration mark.',
    equipment: ['Analytical Balance', 'Beaker', 'Graduated Cylinder', 'Volumetric Flask (100 mL)', 'Glass Stirring Rod', 'Funnel', 'Distilled Water'],
    objectives: [
      'Calculate the exact grams of solute required for 100 mL of a 5% w/v solution.',
      'Dissolve solute in less than final volume (~60 mL) before transferring.',
      'Adjust the lower meniscus accurately to the 100 mL volumetric mark.'
    ],
    scientificNote: 'Educational Simulation: Never dissolve solute directly inside a volumetric flask with full volume first, as solute displacement alters final concentration.'
  },
  {
    id: 'exp-cream',
    name: 'Cream Emulsion Preparation (O/W)',
    category: 'Semi-Solid Formulations',
    stationId: 'formulation',
    stationName: 'Formulation Station',
    difficulty: 'Intermediate',
    estimatedTime: '10 mins',
    description: 'Compound a stable Oil-in-Water (O/W) vanishing cream by preparing separate aqueous and oily phases, heating both to 70°C, and emulsifying under controlled stirring.',
    equipment: ['Beakers (x2)', 'Thermostatic Hot Plate', 'Magnetic Stirrer', 'Cream Homogenizer', 'Digital Thermometer', 'Petri Dish'],
    objectives: [
      'Prepare Aqueous Phase (water + humectant + alkali) and Oil Phase (stearic acid + cetyl alcohol).',
      'Heat both phases to 70°C ±2°C to prevent premature crystallization.',
      'Combine phases properly and stir continuously until a smooth white emulsion forms.'
    ],
    scientificNote: 'Educational Simulation: Temperature mismatch >5°C between phases causes creaming, phase inversion, or grainy stearic acid lumps.'
  },
  {
    id: 'exp-suspension',
    name: 'Suspension Preparation (Calamine)',
    category: 'Disperse Systems',
    stationId: 'formulation',
    stationName: 'Formulation Station',
    difficulty: 'Intermediate',
    estimatedTime: '8 mins',
    description: 'Prepare a smooth, flocculated pharmaceutical suspension via powder trituration, wetting with glycerin, incorporating tragacanth suspending agent, and geometric dilution.',
    equipment: ['Porcelain Mortar and Pestle', 'Graduated Cylinder', 'Beaker', 'Glass Stirring Rod', 'Graduated Test Tube'],
    objectives: [
      'Triturate insoluble powder to uniform fine particle size.',
      'Wet hydrophobic surfaces with a levigating agent before adding vehicle.',
      'Evaluate sedimentation volume ratio (F = Vu/Vo) and understand Solution vs. Suspension differences.'
    ],
    scientificNote: 'Educational Simulation: Unlike a true molecular solution (1-phase, clear), a suspension is a coarse 2-phase dispersion requiring a suspending agent to retard Stokes Law settling.'
  },
  {
    id: 'exp-disintegration',
    name: 'Tablet Disintegration Test',
    category: 'Quality Control (Solid Dosage)',
    stationId: 'qc',
    stationName: 'Quality Control Station',
    difficulty: 'Intermediate',
    estimatedTime: '7 mins',
    description: 'Perform a pharmacopoeial disintegration test on uncoated Paracetamol 500 mg tablets in 37.0°C ±0.5°C simulated gastric medium and compare against the 15-minute limit.',
    equipment: ['Tablet Disintegration Apparatus', 'Beaker (1000 mL)', 'Immersion Heater', 'Timer', 'Uncoated Tablets'],
    objectives: [
      'Verify immersion medium temperature at 37.0°C ±0.5°C prior to lowering the basket.',
      'Monitor real-time tablet breakup into soft mass without palpable firm core.',
      'Interpret results against USP <701> / BP uncoated tablet acceptance limits (≤ 15 min).'
    ],
    scientificNote: 'Educational Simulation: Disintegration measures physical breakup into granules, not drug dissolution into molecular solution.'
  },
  {
    id: 'exp-dissolution',
    name: 'Dissolution Testing (USP Apparatus II)',
    category: 'Quality Control & Biopharmaceutics',
    stationId: 'qc',
    stationName: 'Quality Control Station',
    difficulty: 'Advanced',
    estimatedTime: '12 mins',
    description: 'Operate a USP II Paddle Dissolution tester at 50 rpm and 37°C, collect periodic aliquots at 5, 10, 15, 30, and 45 minutes, and plot the live % drug release profile.',
    equipment: ['Dissolution Testing Apparatus', 'Dissolution Medium (pH 6.8)', 'Sampling Pipette/Cannula', 'Timer', 'UV Spectrophotometer Readout'],
    objectives: [
      'Configure vessel medium (900 mL, 37.0°C) and paddle speed (50 rpm).',
      'Collect timed aliquots and plot cumulative percentage drug dissolved vs. time.',
      'Evaluate whether Q ≥ 80% drug release is achieved within 30 minutes.'
    ],
    scientificNote: 'Educational Simulation: Dissolution rate correlates directly with in vivo bioavailability for BCS Class II drugs.'
  }
];

export const LEARNING_TOPICS = [
  {
    id: 'intro-lab',
    title: '1. Introduction to Pharmaceutical Laboratory',
    relatedExp: 'exp-weighing',
    summary: 'Overview of pharmaceutical compounding, analytical workflows, Good Laboratory Practice (GLP), and the role of precision measurement in patient safety.',
    objectives: [
      'Understand the distinction between compounding, manufacturing, and quality control.',
      'Identify the four primary functional zones of a clinical pharmaceutics lab.'
    ],
    terms: [
      { term: 'API', def: 'Active Pharmaceutical Ingredient responsible for therapeutic effect.' },
      { term: 'Excipient', def: 'Inactive substance serving as vehicle, binder, stabilizer, or suspending agent.' },
      { term: 'Meniscus', def: 'Curved upper surface of a liquid in a graduated tube; always read at eye level from the bottom curve.' }
    ],
    quiz: [
      {
        q: 'How should the meniscus of an aqueous solution in a volumetric flask be read?',
        options: ['From the top edge looking down', 'At eye level from the bottom of the curve', 'From any angle as long as the flask is level'],
        answer: 1
      },
      {
        q: 'Which component in a dosage form provides the primary pharmacological activity?',
        options: ['Excipient', 'Vehicle', 'Active Pharmaceutical Ingredient (API)'],
        answer: 2
      }
    ]
  },
  {
    id: 'lab-safety',
    title: '2. Laboratory Safety & GLP',
    relatedExp: 'exp-solution',
    summary: 'Essential biosafety, chemical handling, PPE protocols, SDS interpretation, and spill/thermal hazard prevention in pharmacy labs.',
    objectives: [
      'Select appropriate PPE (lab coat, nitrile gloves, splash goggles) for compounding.',
      'Apply safe heating and glassware handling rules.'
    ],
    terms: [
      { term: 'SDS', def: 'Safety Data Sheet detailing chemical hazards, handling, and first aid.' },
      { term: 'Tare', def: 'Zeroing a balance display with an empty container on the pan so only net sample mass is read.' }
    ],
    quiz: [
      {
        q: 'Why must powders never be placed directly onto an analytical balance pan?',
        options: ['It causes corrosion, cross-contamination, and inaccurate tare readings', 'It makes the balance screen turn off', 'It increases the room temperature'],
        answer: 0
      }
    ]
  },
  {
    id: 'equipment-guide',
    title: '3. Pharmaceutical Equipment Guide',
    relatedExp: 'exp-weighing',
    summary: 'Comprehensive guide to gravimetric balances, Class A volumetric glassware, comminution mortars, homogenizers, and USP QC testers.',
    objectives: [
      'Differentiate between an Analytical Balance (0.1 mg) and a Top-Loading Digital Balance (0.01 g).',
      'Choose between a Graduated Cylinder (approximate) and Volumetric Flask (exact).'
    ],
    terms: [
      { term: 'Draft Shield', def: 'Glass enclosure around an analytical balance pan preventing air currents from fluctuating readings.' },
      { term: 'Class A Glassware', def: 'Highest accuracy volumetric glassware certified to strict tolerance limits.' }
    ],
    quiz: [
      {
        q: 'Which glassware is mandatory when preparing a solution to an exact final volume?',
        options: ['Beaker', 'Erlenmeyer Flask', 'Volumetric Flask'],
        answer: 2
      }
    ]
  },
  {
    id: 'pharm-calc',
    title: '4. Pharmaceutical Calculations',
    relatedExp: 'exp-solution',
    summary: 'Mastering percentage strength (% w/v, % w/w, % v/v), molarity, dilution equations (C1V1 = C2V2), and aliquot methods.',
    objectives: [
      'Calculate solute mass needed for % w/v preparations.',
      'Apply C1V1 = C2V2 for stock dilutions.'
    ],
    terms: [
      { term: '% w/v', def: 'Grams of solute dissolved in 100 mL of final solution.' },
      { term: 'C1V1 = C2V2', def: 'Fundamental dilution conservation equation.' }
    ],
    quiz: [
      {
        q: 'How many grams of NaCl are required to prepare 100 mL of a 5% w/v solution?',
        options: ['0.5 g', '5.0 g', '50.0 g'],
        answer: 1
      }
    ]
  },
  {
    id: 'solutions-conc',
    title: '5. Solutions and Concentrations',
    relatedExp: 'exp-solution',
    summary: 'Thermodynamics of dissolution, solubility enhancement, co-solvency, and step-by-step compounding of homogeneous liquid dosage forms.',
    objectives: [
      'Explain why solute is dissolved in ~60–70% of final solvent volume first.',
      'Distinguish true molecular solutions from colloidal and coarse dispersions.'
    ],
    terms: [
      { term: 'Homogeneous Mixture', def: 'Single-phase system where solute is dispersed at the molecular/ionic level.' },
      { term: 'Q.S. (Quantum Sufficiat)', def: 'Latin abbreviation meaning "as much as suffices" to reach final volume.' }
    ],
    quiz: [
      {
        q: 'What does "q.s. ad 100 mL" mean on a pharmaceutical compounding formula?',
        options: ['Add 100 mL of water to the powder', 'Add sufficient vehicle to make the total final volume 100 mL', 'Heat at 100°C'],
        answer: 1
      }
    ]
  },
  {
    id: 'emulsions',
    title: '6. Emulsions & Semi-Solid Creams',
    relatedExp: 'exp-cream',
    summary: 'Thermodynamically unstable two-phase liquid systems stabilized by emulsifying agents (HLB system), O/W vs. W/O types, and thermal phase inversion.',
    objectives: [
      'Compare Oil-in-Water (O/W) and Water-in-Oil (W/O) emulsions.',
      'Control phase temperatures (70°C) during fusion emulsification.'
    ],
    terms: [
      { term: 'HLB Value', def: 'Hydrophilic-Lipophilic Balance scale (1–20) guiding surfactant selection.' },
      { term: 'Creaming vs. Cracking', def: 'Creaming is reversible droplet migration; cracking is irreversible coalescence of phases.' }
    ],
    quiz: [
      {
        q: 'Why are the aqueous and oily phases both heated to ~70°C before mixing in cream preparation?',
        options: ['To sterilize the beaker', 'To melt waxy components and prevent premature solidification upon mixing', 'To evaporate all the water'],
        answer: 1
      }
    ]
  },
  {
    id: 'suspensions',
    title: '7. Pharmaceutical Suspensions',
    relatedExp: 'exp-suspension',
    summary: 'Coarse dispersions of insoluble solid particles in a liquid vehicle, Stokes Law sedimentation, wetting agents, and controlled flocculation.',
    objectives: [
      'Contrast Solutions (1-phase, clear, no settling) vs. Suspensions (2-phase, turbid, requires shaking).',
      'Calculate Sedimentation Volume Ratio F = Vu / Vo.'
    ],
    terms: [
      { term: 'Trituration', def: 'Grinding a solid in a mortar and pestle to reduce particle size.' },
      { term: 'Levigation', def: 'Wetting powder with a non-solvent viscous liquid (e.g., glycerin) to displace entrapped air.' }
    ],
    quiz: [
      {
        q: 'Which statement accurately contrasts a Solution and a Suspension?',
        options: [
          'Solutions contain undissolved particles; suspensions are clear single-phase liquids',
          'Solutions are homogeneous single-phase systems; suspensions are heterogeneous two-phase dispersions that require shaking',
          'Neither contains an active drug'
        ],
        answer: 1
      }
    ]
  },
  {
    id: 'tablet-testing',
    title: '8. Tablet Disintegration Testing',
    relatedExp: 'exp-disintegration',
    summary: 'Pharmacopoeial physical quality control tests for compressed tablets: weight variation, friability, hardness, and disintegration time (USP <701>).',
    objectives: [
      'State standard bath temperature (37°C ±0.5°C) and oscillation rate (29–32 cpm).',
      'Identify acceptance time limits for uncoated tablets (≤15 min).'
    ],
    terms: [
      { term: 'Disintegration', def: 'Complete breakdown of a tablet into soft fragments passing through a 10-mesh screen.' },
      { term: 'Superdisintegrant', def: 'Excipient (e.g., croscarmellose sodium) that swells rapidly in water to burst tablets apart.' }
    ],
    quiz: [
      {
        q: 'What is the standard immersion bath temperature for USP Tablet Disintegration Testing?',
        options: ['25.0°C', '37.0°C ±0.5°C', '50.0°C'],
        answer: 1
      }
    ]
  },
  {
    id: 'dissolution-concepts',
    title: '9. Dissolution Concepts & Profiles',
    relatedExp: 'exp-dissolution',
    summary: 'Noyes-Whitney dissolution kinetics, USP Apparatus I (Basket) vs. II (Paddle), sink conditions, and Q-value biopharmaceutical specifications.',
    objectives: [
      'Interpret cumulative % drug dissolved vs. time curves.',
      'Evaluate Q-value compliance (e.g., Q ≥ 80% at 30 minutes).'
    ],
    terms: [
      { term: 'Noyes-Whitney Equation', def: 'Describes dissolution rate dC/dt proportional to surface area and concentration gradient.' },
      { term: 'Q-Value', def: 'Pharmacopoeial specified percentage of labeled active drug dissolved within a defined time.' }
    ],
    quiz: [
      {
        q: 'In USP Dissolution Apparatus II, which stirring mechanism is used?',
        options: ['Rotating Basket', 'Rotating Paddle', 'Reciprocating Cylinder'],
        answer: 1
      }
    ]
  }
];
