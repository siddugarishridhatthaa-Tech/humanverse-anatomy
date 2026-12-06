import { LabModule } from '../types/anatomy';

export const LAB_MODULES: LabModule[] = [
  {
    id: 'brain',
    name: 'Brain Lab',
    subtitle: '3D Cortical Lobes, Limbic System & Synaptic Oscillations',
    accentColor: '#a855f7',
    modelId: 'brain_detailed',
    description: {
      school:
        'Step inside a holographic neural scanner to rotate the 3D brain, illuminate each lobe, peek at deep memory structures like the hippocampus, and watch brain signals fire.',
      college:
        'High-resolution cortical and subcortical exploration covering Brodmann functional regions, limbic circuitry (hippocampus, amygdala, thalamus, hypothalamus), cerebellar coordination, and brainstem autonomic nuclei.',
    },
    controlsHint: 'Drag to orbit 360°, click any lobe or subcortical region, or trigger neural wave simulation.',
    interactiveFeatures: [
      'Lobe highlighting & isolation',
      'Cross-section slice toggle',
      'Live neural signal propagation',
      'Memory & sensory pathway overlays',
    ],
    focusStructures: [
      {
        id: 'frontal-lobe',
        name: 'Frontal Lobe',
        meshName: 'brain_frontal_lobe',
        summary: {
          school: 'Controls planning, decision-making, personality, and voluntary movement.',
          college: 'Houses prefrontal executive networks, Broca’s speech area (dominant hemisphere), and primary motor cortex (precentral gyrus).',
        },
      },
      {
        id: 'parietal-lobe',
        name: 'Parietal Lobe',
        meshName: 'brain_parietal_lobe',
        summary: {
          school: 'Processes touch, pressure, temperature, and spatial awareness.',
          college: 'Contains primary somatosensory cortex (postcentral gyrus) and posterior parietal association cortex for visuospatial integration.',
        },
      },
      {
        id: 'temporal-lobe',
        name: 'Temporal Lobe',
        meshName: 'brain_temporal_lobe',
        summary: {
          school: 'Processes sound, language understanding, and long-term memories.',
          college: 'Integrates primary auditory cortex, Wernicke’s comprehension area, and medial temporal memory structures.',
        },
      },
      {
        id: 'occipital-lobe',
        name: 'Occipital Lobe',
        meshName: 'brain_occipital_lobe',
        summary: {
          school: 'Decodes shapes, colors, and motion from your eyes.',
          college: 'Primary visual cortex (V1, calcarine sulcus) and visual association areas process retinotopic input.',
        },
      },
      {
        id: 'cerebellum',
        name: 'Cerebellum',
        meshName: 'brain_cerebellum',
        summary: {
          school: 'Keeps your balance steady and makes movements smooth and accurate.',
          college: 'Coordinates motor timing, posture, and motor learning via Purkinje cell output to deep cerebellar nuclei.',
        },
      },
      {
        id: 'brainstem',
        name: 'Brainstem & Medulla',
        meshName: 'brain_brainstem',
        summary: {
          school: 'Runs automatic life functions like breathing, swallowing, and heartbeat.',
          college: 'Midbrain, pons, and medulla oblongata house cranial nerve nuclei (III–XII) and cardiorespiratory centers.',
        },
      },
    ],
    reference: 'OpenStax Anatomy & Physiology 2e — Ch. 13.2 The Central Nervous System',
  },
  {
    id: 'heart',
    name: 'Heart Lab',
    subtitle: '4-Chambered Biomechanics, Valves & Cardiac Cycle',
    accentColor: '#f43f5e',
    modelId: 'heart_detailed',
    description: {
      school:
        'Inspect a live beating 3D heart! Adjust heart rate (BPM), watch blood flow through the four chambers, and learn why diagrams color oxygen-rich blood red and oxygen-poor blood blue.',
      college:
        'Interactive cardiac mechanics workbench demonstrating atrial/ventricular systole, AV/semilunar valve closure timing, coronary perfusion, and pulmonary vs. systemic pressure gradients.',
    },
    controlsHint: 'Adjust BPM slider, toggle cutaway chamber view, and inspect valves & great vessels.',
    interactiveFeatures: [
      'Variable BPM heartbeat animation',
      '4-chamber cutaway view',
      'Oxygenated vs. deoxygenated flow tracer',
      'Cardiac cycle phase indicator (Systole / Diastole)',
    ],
    focusStructures: [
      {
        id: 'right-atrium',
        name: 'Right Atrium & Ventricle',
        meshName: 'heart_right_ventricle',
        summary: {
          school: 'Receives oxygen-poor blood from the body and pumps it to the lungs.',
          college: 'Receives systemic venous return via SVC/IVC/coronary sinus and ejects across the pulmonary semilunar valve at ~25 mmHg.',
        },
      },
      {
        id: 'left-ventricle',
        name: 'Left Atrium & Ventricle',
        meshName: 'heart_left_ventricle',
        summary: {
          school: 'Thick-walled powerhouse chamber that pumps oxygen-rich blood to the entire body.',
          college: 'Thickest myocardial wall (~10–15 mm) generating ~120 mmHg systolic pressure to overcome systemic vascular resistance.',
        },
      },
      {
        id: 'aorta',
        name: 'Aortic Arch',
        meshName: 'heart_aorta',
        summary: {
          school: 'The largest artery in your body, curving out of the left ventricle.',
          college: 'Elastic artery whose Windkessel recoil maintains diastolic blood pressure and drives coronary perfusion.',
        },
      },
      {
        id: 'coronary-arteries',
        name: 'Coronary Arteries',
        meshName: 'heart_coronary',
        summary: {
          school: 'Feed oxygen-rich blood directly to the heart muscle itself.',
          college: 'Left and right coronary arteries branch from aortic sinuses to supply myocardium primarily during ventricular diastole.',
        },
      },
    ],
    reference: 'OpenStax Anatomy & Physiology 2e — Ch. 19 Cardiovascular System: The Heart',
  },
  {
    id: 'blood-vessel',
    name: 'Blood Vessel Lab',
    subtitle: 'Arteries, Veins, Capillaries & Flowing Blood Cells',
    accentColor: '#ef4444',
    modelId: 'blood_vessel_lab',
    description: {
      school:
        'Shrink down inside a living blood vessel! Compare thick elastic arteries with one-way-valve veins and watch red blood cells, white blood cells, and platelets zoom through plasma.',
      college:
        'Vascular histology and hemodynamics lab comparing tunica intima, media, and adventitia across arteries, venous valves, and continuous capillaries alongside cellular blood elements.',
    },
    controlsHint: 'Switch between Artery, Vein (with valve), and Capillary views; inspect flowing blood cells.',
    interactiveFeatures: [
      'Artery vs. Vein wall thickness comparison',
      'Live flowing RBCs, WBCs & Platelets',
      'One-way venous valve animation',
      'Plasma & gas diffusion callouts',
    ],
    focusStructures: [
      {
        id: 'rbc',
        name: 'Red Blood Cells (Erythrocytes)',
        summary: {
          school: 'Biconcave discs packed with hemoglobin that carry oxygen.',
          college: 'Anucleate biconcave cells (~7.5 μm) packed with ~270M hemoglobin tetramers optimizing surface-to-volume O2 diffusion.',
        },
      },
      {
        id: 'wbc',
        name: 'White Blood Cells (Leukocytes)',
        summary: {
          school: 'Immune defenders that patrol vessels and fight pathogens.',
          college: 'Neutrophils, lymphocytes, monocytes, eosinophils, and basophils capable of diapedesis into tissues.',
        },
      },
      {
        id: 'platelets',
        name: 'Platelets (Thrombocytes)',
        summary: {
          school: 'Tiny cell fragments that quickly plug cuts and help blood clot.',
          college: 'Megakaryocyte fragments mediating primary hemostasis via adhesion, activation, and aggregation.',
        },
      },
    ],
    reference: 'OpenStax Anatomy & Physiology 2e — Ch. 18 & Ch. 20',
  },
  {
    id: 'nerve',
    name: 'Nerve Lab',
    subtitle: 'Multipolar Neuron, Myelin Sheath & Synaptic Impulse',
    accentColor: '#00f0ff',
    modelId: 'neuron_detailed',
    description: {
      school:
        'Fire a real-time nerve impulse! Explore dendrites, the cell body, myelin-wrapped axon, and watch chemical messengers cross the synapse gap.',
      college:
        'Electrophysiological simulation of resting membrane potential (-70 mV), threshold depolarization (-55 mV), saltatory conduction, and synaptic vesicle release.',
    },
    controlsHint: 'Click "Fire Action Potential" to trigger a live electrical pulse along the 3D neuron.',
    interactiveFeatures: [
      'Interactive Action Potential trigger',
      'Myelin sheath & Nodes of Ranvier highlight',
      'Synaptic cleft neurotransmitter burst',
      'Voltage membrane readout',
    ],
    focusStructures: [
      {
        id: 'dendrites',
        name: 'Dendrites',
        meshName: 'neuron_dendrites',
        summary: {
          school: 'Tree-like branches that receive incoming signals from other neurons.',
          college: 'Postsynaptic receptive processes integrating excitatory (EPSP) and inhibitory (IPSP) graded potentials.',
        },
      },
      {
        id: 'axon-myelin',
        name: 'Axon & Myelin Sheath',
        meshName: 'neuron_axon',
        summary: {
          school: 'Long cable insulated by myelin so electrical signals travel super fast.',
          college: 'Oligodendrocyte (CNS) or Schwann cell (PNS) myelin segments accelerate conduction via Nodes of Ranvier.',
        },
      },
      {
        id: 'synapse',
        name: 'Axon Terminal & Synapse',
        meshName: 'neuron_synapse',
        summary: {
          school: 'Releases chemical messengers across a tiny gap to the next cell.',
          college: 'Voltage-gated Ca2+ influx triggers SNARE-mediated exocytosis across a ~20 nm synaptic cleft.',
        },
      },
    ],
    reference: 'OpenStax Anatomy & Physiology 2e — Ch. 12 Nervous Tissue',
  },
  {
    id: 'cell',
    name: 'Cell Lab',
    subtitle: '3D Eukaryotic Human Cell & Interactive Organelles',
    accentColor: '#14b8a6',
    modelId: 'cell_eukaryotic',
    description: {
      school:
        'Open up a living human cell! Click the nucleus, mitochondria, ribosomes, ER, Golgi apparatus, and lysosomes to see how each tiny factory keeps you alive.',
      college:
        'Subcellular ultrastructure lab illustrating phospholipid bilayer transport, nuclear transcription, rough/smooth ER synthesis, Golgi post-translational sorting, oxidative phosphorylation, and autophagy.',
    },
    controlsHint: 'Click any 3D organelle inside the cutaway plasma membrane to inspect its role.',
    interactiveFeatures: [
      'Cutaway plasma membrane',
      '8 selectable 3D organelles',
      'ATP energy glow on mitochondria',
      'School & College organelle notes',
    ],
    focusStructures: [
      {
        id: 'nucleus',
        name: 'Nucleus & Nucleolus',
        meshName: 'cell_nucleus',
        summary: {
          school: 'The command center holding your DNA blueprint.',
          college: 'Double-membraned organelle housing chromatin; nucleolus assembles ribosomal RNA subunits.',
        },
      },
      {
        id: 'mitochondria',
        name: 'Mitochondria',
        meshName: 'cell_mitochondria',
        summary: {
          school: 'The cell’s powerhouses that turn food energy into ATP fuel.',
          college: 'Double-membrane cristae host the electron transport chain and ATP synthase (~30–32 ATP per glucose).',
        },
      },
      {
        id: 'er-golgi',
        name: 'Endoplasmic Reticulum & Golgi',
        meshName: 'cell_golgi',
        summary: {
          school: 'Makes, folds, and ships proteins where they need to go.',
          college: 'Rough ER translates secretory/membrane proteins; Golgi cis-to-trans cisternae glycosylate and sort vesicles.',
        },
      },
    ],
    reference: 'OpenStax Anatomy & Physiology 2e — Ch. 3 The Cellular Level of Organization',
  },
  {
    id: 'dna',
    name: 'DNA & Genetics Lab',
    subtitle: 'Double Helix Base Pairing, Replication & Protein Synthesis',
    accentColor: '#3b82f6',
    modelId: 'dna_helix',
    description: {
      school:
        'Spin a glowing 3D DNA double helix! Watch how A pairs with T and C pairs with G, unzip the strands for replication, and see how genes code for proteins.',
      college:
        'Molecular genetics simulator demonstrating antiparallel sugar-phosphate backbones, complementary Watson-Crick hydrogen bonding, semiconservative replication, and transcription-translation.',
    },
    controlsHint: 'Toggle Replication Unzip animation or click base-pair rungs to inspect A-T / C-G bonding.',
    interactiveFeatures: [
      '3D rotating double helix',
      'Replication unzip toggle',
      'Complementary base-pair builder',
      'Transcription & Translation step-through',
    ],
    focusStructures: [
      {
        id: 'base-pairs',
        name: 'Complementary Base Pairs (A-T, C-G)',
        meshName: 'dna_rungs',
        summary: {
          school: 'Four chemical letters (A, T, C, G) pair up like puzzle pieces to store genetic instructions.',
          college: 'Purine-pyrimidine pairing (A=T with 2 H-bonds; G≡C with 3 H-bonds) preserves uniform 2 nm helix diameter.',
        },
      },
      {
        id: 'chromosomes',
        name: 'Chromosomes (46 in Human Somatic Cells)',
        summary: {
          school: 'Super-coiled packages of DNA—humans have 23 pairs (46 total) in body cells.',
          college: 'DNA wraps around histone octamers (nucleosomes) and condenses into 22 autosomal pairs + XX/XY sex chromosomes.',
        },
      },
    ],
    reference: 'NIH NHGRI Talking Glossary of Genetic Terms',
  },
  {
    id: 'microscopic',
    name: 'Microscopic World',
    subtitle: 'Histology & Cellular Diversity Under Virtual Microscopy',
    accentColor: '#22d3ee',
    modelId: 'microscopic_tissue',
    description: {
      school:
        'Look through a futuristic virtual microscope to compare different human cells and tissues side by side: blood cells, brain neurons, striated muscle fibers, and protective epithelial sheets.',
      college:
        'Virtual histology stage comparing erythrocytes/leukocytes, multipolar neurons, multinucleated skeletal myocytes, and stratified/simple epithelial architecture with zoom magnification controls.',
    },
    controlsHint: 'Switch specimen slides (Blood, Neuron, Muscle Fiber, Epithelial Tissue) and adjust magnification.',
    interactiveFeatures: [
      '4 interactive 3D histological specimens',
      'Magnification selector (100x / 400x / 1000x)',
      'Cell morphology comparison',
      'Tissue function notes',
    ],
    focusStructures: [
      {
        id: 'epithelial',
        name: 'Epithelial Tissue',
        summary: {
          school: 'Tightly packed cell sheets lining skin and organs for protection and absorption.',
          college: 'Avascular polar sheets anchored to a basement membrane classified by layers (simple/stratified) and shape.',
        },
      },
      {
        id: 'muscle-fiber',
        name: 'Skeletal Muscle Fiber',
        summary: {
          school: 'Long striped cells with multiple nuclei built for strong pulling.',
          college: 'Multinucleated syncytium packed with sarcomeric myofibrils exhibiting cross-striations.',
        },
      },
    ],
    reference: 'OpenStax Anatomy & Physiology 2e — Ch. 4 The Tissue Level of Organization',
  },
];

export const LAB_MAP = Object.fromEntries(LAB_MODULES.map((l) => [l.id, l])) as Record<
  LabModule['id'],
  LabModule
>;
