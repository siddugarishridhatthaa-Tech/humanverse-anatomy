import { LessonModule } from '../types/anatomy';

export const LESSONS: LessonModule[] = [
  {
    id: 'lesson-skeletal-axial',
    title: 'Axial Skeleton: Protecting the Core',
    systemId: 'skeletal',
    durationMinutes: 8,
    xpReward: 80,
    unlockLevel: 1,
    summary: {
      school:
        'Explore the central axis of your body—skull, spine, and rib cage—and learn how 80 bones form a flexible protective armor around your brain, spinal cord, heart, and lungs.',
      college:
        'Detailed analysis of the 80 axial bones: cranial sutures and foramina, regional vertebral specialization (C1–L5 + sacrum), intervertebral disc biomechanics, and thoracic cage respiratory kinematics.',
    },
    keyTakeaways: [
      'The axial skeleton comprises 80 bones along the body’s central vertical axis.',
      'Four sagittal spinal curves distribute compressive loads efficiently.',
      'True, false, and floating ribs expand during inspiration via costal cartilage.',
    ],
    vocabulary: [
      { term: 'Axial Skeleton', meaning: 'Central 80 bones: skull, hyoid, ossicles, spine, and thoracic cage.' },
      { term: 'Foramen Magnum', meaning: 'Basal cranial opening transmitting the brainstem/spinal cord.' },
      { term: 'Kyphosis / Lordosis', meaning: 'Normal thoracic convex and cervical/lumbar concave spinal curves.' },
    ],
    studyNotes:
      'HUMANVERSE Study Note — Axial Skeleton\n• Skull: 8 cranial + 14 facial bones. Only the mandible is freely movable (TMJ).\n• Spine: 7 Cervical, 12 Thoracic, 5 Lumbar, 1 Sacrum (5 fused), 1 Coccyx.\n• Thoracic Cage: Sternum (manubrium, body, xiphoid) + 12 rib pairs (1–7 true, 8–10 false, 11–12 floating).\nReference: OpenStax A&P 2e Ch. 7.',
  },
  {
    id: 'lesson-skeletal-appendicular',
    title: 'Appendicular Skeleton: Built for Motion',
    systemId: 'skeletal',
    durationMinutes: 9,
    xpReward: 90,
    unlockLevel: 1,
    summary: {
      school:
        'Discover how your shoulder blades, collarbones, arms, pelvis, and legs connect to let you throw, write, sprint, and balance.',
      college:
        'Functional trade-offs between the high-mobility pectoral girdle (sternoclavicular strut + glenohumeral joint) and high-stability pelvic girdle (sacroiliac transmission + acetabulum) plus upper/lower limb osteology.',
    },
    keyTakeaways: [
      '126 appendicular bones form limbs and girdles.',
      'Radius pivots over ulna for pronation/supination.',
      'Femur and arched foot bones absorb multi-G locomotor forces.',
    ],
    vocabulary: [
      { term: 'Pectoral Girdle', meaning: 'Clavicle + Scapula suspending upper limbs.' },
      { term: 'Acetabulum', meaning: 'Deep pelvic socket stabilizing the femoral head.' },
    ],
    studyNotes:
      'HUMANVERSE Study Note — Appendicular Skeleton\n• Upper Limb: Humerus -> Radius/Ulna -> 8 Carpals -> 5 Metacarpals -> 14 Phalanges.\n• Lower Limb: Femur -> Patella -> Tibia/Fibula -> 7 Tarsals -> 5 Metatarsals -> 14 Phalanges.\nReference: OpenStax A&P 2e Ch. 8.',
  },
  {
    id: 'lesson-muscular-mechanics',
    title: 'Muscles & Levers: How Movement Happens',
    systemId: 'muscular',
    durationMinutes: 10,
    xpReward: 100,
    unlockLevel: 1,
    summary: {
      school:
        'Learn why muscles always pull in pairs, how tendons connect muscle to bone, and how microscopic filaments slide together when your brain gives the command.',
      college:
        'Sarcomere ultrastructure (A-band, I-band, Z-disc), excitation-contraction coupling (ACh, T-tubules, Ca2+, troponin-tropomyosin), ATP cross-bridge cycling, and lever mechanics.',
    },
    keyTakeaways: [
      'Three muscle tissues: skeletal (voluntary), cardiac, and smooth.',
      'Agonist contracts while antagonist relaxes smoothly.',
      'ATP is required both to power myosin strokes and to detach cross-bridges.',
    ],
    vocabulary: [
      { term: 'Sarcomere', meaning: 'Repeating contractile unit between two Z-discs.' },
      { term: 'Tendon', meaning: 'Dense fibrous band anchoring muscle to bone.' },
    ],
    studyNotes:
      'HUMANVERSE Study Note — Muscular System\n• Sliding Filament: Actin thin filaments slide over myosin thick filaments.\n• Major Groups: Deltoid, Pectoralis major, Biceps/Triceps, Rectus abdominis, Quadriceps, Hamstrings, Gastrocnemius.\nReference: OpenStax A&P 2e Ch. 10–11.',
  },
  {
    id: 'lesson-circulatory-heart',
    title: 'Double Circulation & The Beating Heart',
    systemId: 'circulatory',
    durationMinutes: 11,
    xpReward: 110,
    unlockLevel: 1,
    summary: {
      school:
        'Follow blood through all four heart chambers, understand why diagrams use red and blue colors, and explore red blood cells, white blood cells, platelets, and plasma.',
      college:
        'Pulmonary vs. systemic pressure circuits, cardiac conduction system (SA node -> AV node -> Bundle of His -> Purkinje fibers), ECG correlation, and vascular histology.',
    },
    keyTakeaways: [
      'Right heart pumps O2-poor blood to lungs; left heart pumps O2-rich blood to body.',
      'Four one-way valves prevent backflow during systole and diastole.',
      'Red and blue are diagram conventions—real blood is always red.',
    ],
    vocabulary: [
      { term: 'Systole / Diastole', meaning: 'Ventricular contraction phase vs. relaxation filling phase.' },
      { term: 'Hemoglobin', meaning: 'Iron-containing erythrocyte protein carrying oxygen.' },
    ],
    studyNotes:
      'HUMANVERSE Study Note — Circulatory System\n• Flow: SVC/IVC -> Right Atrium -> Tricuspid -> Right Ventricle -> Pulmonary Valve -> Lungs -> Pulmonary Veins -> Left Atrium -> Mitral -> Left Ventricle -> Aortic Valve -> Aorta.\n• Note: Blue/Red colors are purely educational conventions.\nReference: OpenStax A&P 2e Ch. 18–20.',
  },
  {
    id: 'lesson-brain-command',
    title: 'Inside the Brain: Lobes, Memory & Vital Control',
    systemId: 'brain-lab',
    durationMinutes: 12,
    xpReward: 120,
    unlockLevel: 2,
    summary: {
      school:
        'Tour the four cerebral lobes, see how the hippocampus builds memories, and discover how the cerebellum and brainstem coordinate balance and breathing.',
      college:
        'Cerebral cortical functional mapping, limbic memory consolidation (hippocampus/amygdala), diencephalic relay (thalamus/hypothalamus), and brainstem autonomic control.',
    },
    keyTakeaways: [
      'Frontal (executive/motor), Parietal (touch), Temporal (hearing/memory), Occipital (vision).',
      'Thalamus relays sensory data; Hypothalamus links nervous & endocrine systems.',
      'Medulla oblongata regulates involuntary heart rate and respiration.',
    ],
    vocabulary: [
      { term: 'Corpus Callosum', meaning: 'Thick white-matter bridge connecting left and right hemispheres.' },
      { term: 'Amygdala', meaning: 'Almond-shaped limbic nucleus processing emotional salience.' },
    ],
    studyNotes:
      'HUMANVERSE Study Note — Brain Lab\n• Cerebrum: Frontal, Parietal, Temporal, Occipital lobes.\n• Limbic: Hippocampus (memory), Amygdala (emotion).\n• Brainstem: Midbrain, Pons, Medulla Oblongata.\nReference: OpenStax A&P 2e Ch. 13.',
  },
  {
    id: 'lesson-nervous-signals',
    title: 'Neurons, Synapses & Lightning Reflexes',
    systemId: 'nervous',
    durationMinutes: 9,
    xpReward: 95,
    unlockLevel: 2,
    summary: {
      school:
        'Discover how neurons pass electrical messages along myelin-wrapped axons and leap across synapses in milliseconds.',
      college:
        'Resting potential (-70 mV), voltage-gated Na+/K+ action potential, saltatory conduction, chemical synapse exocytosis, and autonomic sympathetic vs. parasympathetic balance.',
    },
    keyTakeaways: [
      'Dendrites receive, soma integrates, axon conducts, terminal releases neurotransmitters.',
      'Myelin speeds conduction dramatically.',
      'Sympathetic ("fight-or-flight") and Parasympathetic ("rest-and-digest") balance organs.',
    ],
    vocabulary: [
      { term: 'Action Potential', meaning: 'All-or-none rapid reversal of membrane voltage traveling along an axon.' },
      { term: 'Synapse', meaning: 'Junction where one neuron communicates chemically or electrically with a target cell.' },
    ],
    studyNotes:
      'HUMANVERSE Study Note — Nervous System\n• CNS = Brain + Spinal Cord; PNS = Cranial & Spinal Nerves.\n• Reflex Arc: Receptor -> Sensory Neuron -> Interneuron -> Motor Neuron -> Effector.\nReference: OpenStax A&P 2e Ch. 12–15.',
  },
  {
    id: 'lesson-respiratory-breath',
    title: 'Breathing Mechanics & Alveolar Exchange',
    systemId: 'respiratory',
    durationMinutes: 8,
    xpReward: 85,
    unlockLevel: 1,
    summary: {
      school:
        'Watch how your diaphragm pulls air into your lungs and how oxygen and carbon dioxide swap places inside alveoli.',
      college:
        'Boyle’s law ventilation mechanics, conducting vs. respiratory zones, surfactant physiology, and Dalton/Fick gas diffusion across the respiratory membrane.',
    },
    keyTakeaways: [
      'Diaphragm flattening lowers thoracic pressure to draw air inward.',
      'Alveolar-capillary barrier is ~0.5 micrometers thick for rapid diffusion.',
    ],
    vocabulary: [
      { term: 'Surfactant', meaning: 'Lipoprotein fluid preventing alveolar collapse.' },
      { term: 'Bronchioles', meaning: 'Smallest conducting airways leading to alveolar sacs.' },
    ],
    studyNotes:
      'HUMANVERSE Study Note — Respiratory System\n• Airway Path: Nose -> Pharynx -> Larynx -> Trachea -> Bronchi -> Bronchioles -> Alveoli.\nReference: OpenStax A&P 2e Ch. 22.',
  },
  {
    id: 'lesson-digestive-journey',
    title: 'The 9-Meter Digestive & Metabolic Journey',
    systemId: 'digestive',
    durationMinutes: 10,
    xpReward: 95,
    unlockLevel: 1,
    summary: {
      school:
        'Follow food from chewing and stomach acid to villous nutrient absorption and water recovery.',
      college:
        'GI motility (peristalsis/segmentation), site-specific digestive enzymes (amylase, pepsin, trypsin, lipase), bile emulsification, and hepatic portal processing.',
    },
    keyTakeaways: [
      'Salivary amylase begins starch digestion in the mouth.',
      'Small intestinal villi absorb carbohydrates, amino acids, and emulsified lipids.',
      'Liver and pancreas supply bile and bicarbonate/enzymes to the duodenum.',
    ],
    vocabulary: [
      { term: 'Peristalsis', meaning: 'Wave-like smooth muscle contractions propelling food forward.' },
      { term: 'Hepatocytes', meaning: 'Primary metabolic cells of the liver.' },
    ],
    studyNotes:
      'HUMANVERSE Study Note — Digestive System\n• Alimentary Canal: Mouth -> Pharynx -> Esophagus -> Stomach -> Small Intestine -> Large Intestine -> Rectum.\n• Accessory Organs: Salivary glands, Liver, Gallbladder, Pancreas.\nReference: OpenStax A&P 2e Ch. 23.',
  },
  {
    id: 'lesson-urinary-filtration',
    title: 'Renal Filtration & Fluid Homeostasis',
    systemId: 'urinary',
    durationMinutes: 8,
    xpReward: 85,
    unlockLevel: 2,
    summary: {
      school:
        'See how millions of nephrons inside your kidneys clean your blood while saving water and essential salts.',
      college:
        'Glomerular filtration rate (GFR), tubular reabsorption/secretion along PCT/Loop of Henle/DCT, and hormonal regulation by ADH and aldosterone.',
    },
    keyTakeaways: [
      'Kidneys filter ~180 L of plasma daily, excreting ~1.5 L as urine.',
      'Healthy urine formation balances hydration, electrolytes, and blood pH.',
    ],
    vocabulary: [
      { term: 'Glomerulus', meaning: 'Tuft of fenestrated capillaries inside Bowman’s capsule.' },
      { term: 'Ureter', meaning: 'Muscular tube carrying urine from kidney to bladder.' },
    ],
    studyNotes:
      'HUMANVERSE Study Note — Urinary System\n• Path: Renal Artery -> Glomerulus -> Nephron Tubules -> Collecting Duct -> Renal Pelvis -> Ureter -> Bladder -> Urethra.\nReference: OpenStax A&P 2e Ch. 25.',
  },
  {
    id: 'lesson-endocrine-balance',
    title: 'Hormones, Glands & Reproductive Continuity',
    systemId: 'endocrine',
    durationMinutes: 10,
    xpReward: 95,
    unlockLevel: 3,
    summary: {
      school:
        'Understand how hormones act like targeted chemical keys regulating energy, growth, stress, and human reproduction.',
      college:
        'Hypothalamic-pituitary feedback axes, peptide vs. steroid receptor signaling, pancreatic glucose homeostasis, and HPG gonadal regulation.',
    },
    keyTakeaways: [
      'Endocrine glands secrete hormones directly into bloodstream.',
      'Negative feedback keeps hormone levels within healthy physiological ranges.',
    ],
    vocabulary: [
      { term: 'Hormone', meaning: 'Blood-borne chemical messenger acting on target cells with matching receptors.' },
      { term: 'Homeostasis', meaning: 'Dynamic maintenance of stable internal body conditions.' },
    ],
    studyNotes:
      'HUMANVERSE Study Note — Endocrine & Reproductive Systems\n• Glands: Hypothalamus, Pituitary, Pineal, Thyroid, Parathyroid, Thymus, Adrenals, Pancreas, Ovaries/Testes.\nReference: OpenStax A&P 2e Ch. 17 & 27.',
  },
  {
    id: 'lesson-skin-shield',
    title: 'Integumentary Shield: 3 Layers of Skin',
    systemId: 'integumentary',
    durationMinutes: 7,
    xpReward: 75,
    unlockLevel: 1,
    summary: {
      school:
        'Explore epidermis, dermis, and hypodermis, and see how hair follicles, nails, and sweat glands protect and cool you.',
      college:
        'Keratinocyte differentiation, melanocyte UV protection, dermal sensory receptors (Meissner/Pacinian corpuscles), and eccrine thermoregulation.',
    },
    keyTakeaways: [
      'Epidermis blocks pathogens and UV; dermis houses nerves, vessels, and glands.',
      'Sweat evaporation cools core body temperature.',
    ],
    vocabulary: [
      { term: 'Keratin', meaning: 'Tough fibrous structural protein waterproofing skin, hair, and nails.' },
      { term: 'Eccrine Gland', meaning: 'Merocrine sweat gland cooling skin surface.' },
    ],
    studyNotes:
      'HUMANVERSE Study Note — Integumentary System\n• Layers: Epidermis -> Dermis -> Hypodermis.\nReference: OpenStax A&P 2e Ch. 5.',
  },
  {
    id: 'lesson-immune-defense',
    title: 'Lymphatic Highways & Immune Defenders',
    systemId: 'lymphatic',
    durationMinutes: 9,
    xpReward: 90,
    unlockLevel: 2,
    summary: {
      school:
        'Learn how lymph vessels drain extra fluid and how white blood cells, lymph nodes, spleen, and thymus defend against germs.',
      college:
        'Innate barriers & phagocytosis vs. adaptive humoral (B-cell antibody) and cell-mediated (T-cell) immunity across lymphoid organs.',
    },
    keyTakeaways: [
      'Lymph nodes filter lymph and activate lymphocytes.',
      'Memory B and T cells enable rapid future protection.',
    ],
    vocabulary: [
      { term: 'Antigen', meaning: 'Molecular marker recognized by immune receptors or antibodies.' },
      { term: 'Macrophage', meaning: 'Phagocytic immune cell that engulfs debris and microbes.' },
    ],
    studyNotes:
      'HUMANVERSE Study Note — Lymphatic & Immune System\n• Primary organs: Red Bone Marrow, Thymus.\n• Secondary organs: Lymph Nodes, Spleen, Tonsils.\nReference: OpenStax A&P 2e Ch. 21.',
  },
  {
    id: 'lesson-cell-universe',
    title: 'Inside the Cell & DNA Blueprint',
    systemId: 'nervous',
    durationMinutes: 10,
    xpReward: 100,
    unlockLevel: 1,
    summary: {
      school:
        'Tour a 3D human cell’s organelles and see how DNA’s double helix codes instructions for every tissue in your body.',
      college:
        'Eukaryotic organelle compartmentalization, ATP synthesis in mitochondrial cristae, endomembrane trafficking, and central dogma (DNA -> mRNA -> protein).',
    },
    keyTakeaways: [
      'Nucleus stores DNA; mitochondria generate ATP; ribosomes build proteins.',
      'A pairs with T (or U in RNA), and C pairs with G.',
    ],
    vocabulary: [
      { term: 'Organelle', meaning: 'Specialized membrane-bound or macromolecular compartment inside a cell.' },
      { term: 'Ribosome', meaning: 'Molecular machine translating mRNA into polypeptide chains.' },
    ],
    studyNotes:
      'HUMANVERSE Study Note — Cell & DNA Lab\n• Organelles: Membrane, Nucleus, Cytoplasm, Mitochondria, Ribosomes, Rough/Smooth ER, Golgi, Lysosomes.\nReference: OpenStax A&P 2e Ch. 3.',
  },
];
