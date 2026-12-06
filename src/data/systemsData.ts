import { BodySystemModule } from '../types/anatomy';

export const BODY_SYSTEMS: BodySystemModule[] = [
  {
    id: 'skeletal',
    name: 'Skeletal System',
    subtitle: '206-Bone Structural Framework, Hematopoiesis & Joint Mechanics',
    layerId: 'skeleton',
    accentColor: '#e2e8f0',
    badgeText: '206 Bones',
    modelId: 'skeleton_full',
    overview: {
      school:
        'Your skeleton is the strong living framework inside your body made of 206 bones, cartilage, and joints. It holds you upright, protects delicate organs like your brain and heart, and works with muscles so you can walk, jump, and write.',
      college:
        'The human skeletal system comprises 206 named bones divided into the axial skeleton (80 bones: cranium, vertebral column, thoracic cage) and appendicular skeleton (126 bones: pectoral/pelvic girdles and limbs), providing mechanical leverage, mineral homeostasis (Ca2+/PO4^3-), and bone marrow hematopoiesis.',
    },
    howItWorks: {
      school:
        'Bones are living tissues! Inside the hard outer shell lies spongy bone and red marrow that makes millions of new blood cells every second. Where two bones meet, joints and smooth cartilage let you bend smoothly.',
      college:
        'Cortical (compact) bone consists of concentric Haversian osteons resisting compressive stress, while trabecular (spongy) bone aligns along mechanical load lines (Wolff’s Law). Osteoblasts synthesize osteoid matrix, osteocytes act as mechanosensors, and osteoclasts resorb mineralized matrix under PTH and calcitonin regulation.',
    },
    clinicalNote:
      'Normal anatomical variation includes accessory ossicles, variable rib count (cervical/lumbar ribs in ~1% of people), and cranial suture patterns. Educational visualizations are for anatomical learning only.',
    keyStructures: [
      'Cranium', 'Mandible', 'Cervical Vertebrae', 'Thoracic Vertebrae', 'Lumbar Vertebrae',
      'Sacrum', 'Sternum', 'Rib Cage', 'Clavicle', 'Scapula', 'Humerus', 'Radius', 'Ulna',
      'Carpals', 'Metacarpals', 'Phalanges', 'Pelvis', 'Femur', 'Patella', 'Tibia', 'Fibula',
      'Tarsals', 'Metatarsals',
    ],
    physiologySimulationName: 'Joint Flexion & Bone Cross-Section Lab',
    physiologyDescription:
      'Observe synovial hinge flexion at the knee/elbow and inspect compact cortical bone vs. spongy trabecular marrow.',
    illustrationType: 'skeletal',
    interactiveActivityTitle: 'Axial vs. Appendicular Bone Tracer',
    interactiveSteps: [
      { step: '1. Cranial Vault', detail: '8 cranial and 14 facial bones enclose the brain and anchor mastication.' },
      { step: '2. Vertebral Column', detail: '7 cervical, 12 thoracic, 5 lumbar, fused sacrum and coccyx transmit axial load.' },
      { step: '3. Thoracic Cage', detail: '12 pairs of ribs articulate posteriorly with thoracic vertebrae and anteriorly via costal cartilage.' },
      { step: '4. Appendicular Girdles', detail: 'Pectoral girdle maximizes mobility; pelvic girdle prioritizes weight-bearing stability.' },
    ],
    references: ['OpenStax Anatomy & Physiology 2e — Ch. 6–8', 'NIH MedlinePlus: Bones & Joints'],
  },
  {
    id: 'muscular',
    name: 'Muscular System',
    subtitle: '600+ Contractile Tissues, Sarcomere Sliding Filaments & Posture',
    layerId: 'muscles',
    accentColor: '#f43f5e',
    badgeText: '3 Muscle Types',
    modelId: 'muscles_full',
    overview: {
      school:
        'More than 600 muscles power every movement you make—from blinking to sprinting. Skeletal muscles pull on bones, smooth muscles move food in your stomach, and cardiac muscle keeps your heart beating nonstop.',
      college:
        'Muscle tissue comprises striated voluntary skeletal muscle, striated involuntary cardiac muscle connected by intercalated discs, and non-striated involuntary smooth muscle. Skeletal muscles generate force via agonist-antagonist pairs across synovial joints.',
    },
    howItWorks: {
      school:
        'Muscles work by pulling, never pushing! When your brain sends a signal, muscle fibers slide together and shorten (contract). When one muscle pulls (like your biceps), its partner (triceps) relaxes.',
      college:
        'Excitation-contraction coupling releases Ca2+ from the sarcoplasmic reticulum; Ca2+ binds troponin, shifting tropomyosin to expose actin binding sites. Myosin heads hydrolyze ATP to execute the power stroke (sliding filament theory).',
    },
    clinicalNote:
      'Normal variation exists in muscle insertion angles, palmaris longus presence (absent in ~14% of people), and fiber-type ratios (Type I slow-twitch vs. Type II fast-twitch).',
    keyStructures: [
      'Biceps Brachii', 'Triceps Brachii', 'Deltoids', 'Pectoralis Major', 'Rectus Abdominis',
      'Trapezius', 'Latissimus Dorsi', 'Gluteus Maximus', 'Quadriceps Femoris', 'Hamstrings',
      'Gastrocnemius & Soleus', 'Cardiac Muscle', 'Smooth Muscle',
    ],
    physiologySimulationName: 'Antagonistic Muscle Contraction Simulator',
    physiologyDescription:
      'Watch agonist contraction vs. antagonist relaxation and sarcomere filament overlap in real time.',
    illustrationType: 'muscular',
    interactiveActivityTitle: 'Agonist-Antagonist Pair Explorer',
    interactiveSteps: [
      { step: '1. Neural Trigger', detail: 'Alpha motor neuron releases acetylcholine at the neuromuscular junction.' },
      { step: '2. Cross-Bridge Cycle', detail: 'Myosin heads bind actin filaments and pull Z-discs closer together.' },
      { step: '3. Tendon Force Transfer', detail: 'Force transmits via dense regular connective tissue tendons to bone levers.' },
      { step: '4. Reciprocal Relaxation', detail: 'Opposing antagonist muscle lengthens smoothly to control joint angle.' },
    ],
    references: ['OpenStax Anatomy & Physiology 2e — Ch. 10–11', 'NCBI Bookshelf: Muscle Physiology'],
  },
  {
    id: 'circulatory',
    name: 'Circulatory System',
    subtitle: 'Four-Chambered Pump, Pulmonary & Systemic Vascular Highways',
    layerId: 'circulatory',
    accentColor: '#ef4444',
    badgeText: '~96,000 km Vessels',
    modelId: 'circulatory_full',
    overview: {
      school:
        'The circulatory system is your body’s delivery network. Your heart pumps blood through arteries, capillaries, and veins to carry oxygen and nutrients to every cell and remove waste like carbon dioxide.',
      college:
        'A closed double-circuit vascular system driven by the four-chambered heart: the low-pressure pulmonary circuit oxygenates blood in alveolar capillaries, while the high-pressure systemic circuit perfuses organs via elastic arteries, muscular arterioles, capillary beds, and capacitance veins.',
    },
    howItWorks: {
      school:
        'Blood enters the right side of the heart, gets pumped to the lungs to pick up oxygen, returns to the left side, and shoots out through the aorta to the whole body. Note: diagrams use red and blue to show oxygen-rich vs. oxygen-poor blood—real blood is always shades of red!',
      college:
        'Cardiac output (CO = HR × SV) is modulated by autonomic tone and Frank-Starling preload dynamics. Note on color coding: red and blue are universal educational visualization conventions distinguishing oxygenated (bright red) from deoxygenated (darker crimson) blood—venous blood is never literally blue inside vessels.',
    },
    clinicalNote:
      'Educational color note: Red indicates oxygen-rich blood and blue indicates oxygen-poor blood strictly as a diagram convention. Normal resting heart rate varies widely (~60–100 bpm in adults).',
    keyStructures: [
      'Heart', 'Aorta', 'Superior Vena Cava', 'Inferior Vena Cava', 'Pulmonary Arteries',
      'Pulmonary Veins', 'Coronary Arteries', 'Systemic Arteries', 'Systemic Veins', 'Capillaries',
      'Red Blood Cells', 'White Blood Cells', 'Platelets', 'Plasma',
    ],
    physiologySimulationName: 'Live Beating Heart & Double Circulation',
    physiologyDescription:
      'Observe rhythmic systole/diastole, oxygen-rich vs. oxygen-poor flow paths, and blood cellular components.',
    illustrationType: 'circulatory',
    interactiveActivityTitle: 'Trace One Drop of Blood',
    interactiveSteps: [
      { step: '1. Right Atrium & Ventricle', detail: 'Deoxygenated blood arrives via SVC/IVC and exits through the pulmonary valve.' },
      { step: '2. Pulmonary Gas Exchange', detail: 'Alveolar capillaries offload CO2 and bind O2 to hemoglobin.' },
      { step: '3. Left Atrium & Ventricle', detail: 'Oxygenated blood enters via pulmonary veins and is ejected into the aorta.' },
      { step: '4. Capillary Exchange', detail: 'Nutrients and O2 diffuse across single-cell endothelium into interstitial fluid.' },
    ],
    references: ['OpenStax Anatomy & Physiology 2e — Ch. 18–20', 'NIH NHLBI: How the Heart Works'],
  },
  {
    id: 'nervous',
    name: 'Nervous System',
    subtitle: 'CNS & PNS Electrical Networks, Reflex Arcs & Synaptic Transmission',
    layerId: 'nervous',
    accentColor: '#00f0ff',
    badgeText: '86B+ Neurons',
    modelId: 'nervous_full',
    overview: {
      school:
        'Your nervous system is your high-speed command network. Your brain and spinal cord process information, while nerves carry lightning-fast electrical messages to and from your skin, eyes, and muscles.',
      college:
        'Divided anatomically into the Central Nervous System (brain and spinal cord) and Peripheral Nervous System (cranial and spinal nerves), and functionally into somatic (voluntary) and autonomic (sympathetic/parasympathetic/enteric) divisions.',
    },
    howItWorks: {
      school:
        'Specialized cells called neurons pass messages using tiny electrical sparks and chemical messengers across gaps called synapses. Reflexes can even loop straight through your spinal cord in a split second to protect you!',
      college:
        'Action potentials propagate via saltatory conduction across myelinated internodes (Nodes of Ranvier) through voltage-gated Na+/K+ channels, triggering Ca2+-mediated exocytosis of neurotransmitters at chemical synapses.',
    },
    clinicalNote:
      'Normal peripheral nerve branching patterns show modest anatomical variation among individuals. Sensory perception and reaction times vary normally with age and conditioning.',
    keyStructures: [
      'Brain', 'Spinal Cord', 'Sciatic Nerve', 'Sensory Nerves', 'Motor Nerves',
      'Sympathetic Division', 'Parasympathetic Division', 'Neuron Soma', 'Dendrites', 'Axon', 'Synapse',
    ],
    physiologySimulationName: 'Action Potential & Reflex Arc Pulse',
    physiologyDescription:
      'Track electrical impulses jumping along myelinated axons and crossing a spinal reflex loop.',
    illustrationType: 'nervous',
    interactiveActivityTitle: '5-Step Spinal Reflex Arc',
    interactiveSteps: [
      { step: '1. Sensory Receptor', detail: 'Mechanoreceptor or thermoreceptor transduces stimulus into graded potential.' },
      { step: '2. Afferent Neuron', detail: 'Signal travels via dorsal root into spinal cord gray matter.' },
      { step: '3. Interneuron Relay', detail: 'Integration center coordinates rapid motor output and reciprocal inhibition.' },
      { step: '4. Efferent Motor Neuron', detail: 'Signal exits ventral root to effector skeletal muscle.' },
    ],
    references: ['OpenStax Anatomy & Physiology 2e — Ch. 12–15', 'NIH NINDS: Brain & Nervous System'],
  },
  {
    id: 'brain-lab',
    name: 'Brain Exploration System',
    subtitle: 'Cerebral Lobes, Limbic Memory Circuits & Brainstem Vital Centers',
    layerId: 'nervous',
    accentColor: '#a855f7',
    badgeText: '4 Lobes + Limbic',
    modelId: 'brain_detailed',
    overview: {
      school:
        'The human brain is your control center for thinking, memory, emotions, movement, and senses. Different regions specialize in vision, hearing, balance, and decision-making.',
      college:
        'The encephalon comprises the telencephalon (cerebral hemispheres & basal nuclei), diencephalon (thalamus, hypothalamus, epithalamus), mesencephalon, pons, medulla oblongata, and cerebellum, organized into gyri/sulci and subcortical limbic pathways.',
    },
    howItWorks: {
      school:
        'Your frontal lobe plans and decides, parietal lobe feels touch, temporal lobe hears and remembers, occipital lobe sees, cerebellum balances, and brainstem controls breathing and heart rate.',
      college:
        'Cortical functional localization integrates with distributed white-matter tracts (corpus callosum, internal capsule). The hippocampus consolidates declarative memory while the amygdala modulates emotional salience.',
    },
    clinicalNote:
      'Gyral folding patterns are as unique as fingerprints across healthy individuals (normal sulcal variation).',
    keyStructures: [
      'Cerebrum', 'Frontal Lobe', 'Parietal Lobe', 'Temporal Lobe', 'Occipital Lobe',
      'Cerebellum', 'Brainstem', 'Hippocampus', 'Amygdala', 'Thalamus', 'Hypothalamus', 'Medulla Oblongata',
    ],
    physiologySimulationName: 'Regional Neural Activity & Memory Pathways',
    physiologyDescription:
      'Inspect sensory, motor, limbic, and brainstem activation waves across the 3D cerebral cortex.',
    illustrationType: 'brain-lab',
    interactiveActivityTitle: 'Cortical Lobe & Limbic Mapping',
    interactiveSteps: [
      { step: '1. Sensory Relay (Thalamus)', detail: 'Incoming sensory signals (except olfaction) synapse in the thalamus.' },
      { step: '2. Cortical Processing', detail: 'Occipital, temporal, and parietal lobes decode visual, auditory, and tactile maps.' },
      { step: '3. Executive Synthesis', detail: 'Prefrontal cortex integrates context, working memory, and decision-making.' },
      { step: '4. Cerebellar Coordination', detail: 'Cerebellum refines timing, balance, and smooth motor execution.' },
    ],
    references: ['OpenStax Anatomy & Physiology 2e — Ch. 13', 'NIH Brain Basics'],
  },
  {
    id: 'respiratory',
    name: 'Respiratory System',
    subtitle: 'Conducting Airways, Alveolar Gas Exchange & Diaphragmatic Mechanics',
    layerId: 'respiratory',
    accentColor: '#38bdf8',
    badgeText: '~300M Alveoli',
    modelId: 'respiratory_full',
    overview: {
      school:
        'Every breath brings fresh oxygen into your lungs and carries carbon dioxide waste out. Air travels down your windpipe (trachea), branches into bronchi, and fills millions of tiny air sacs called alveoli.',
      college:
        'The respiratory tract divides into the conducting zone (nasal cavity, pharynx, larynx, trachea, bronchi, terminal bronchioles) and the respiratory zone (respiratory bronchioles, alveolar ducts, alveoli) across a 0.5-micrometer blood-air barrier.',
    },
    howItWorks: {
      school:
        'When your dome-shaped diaphragm muscle flattens downward, your chest expands and pulls air in. Oxygen passes through super-thin alveoli walls into blood, while carbon dioxide moves the other way to be breathed out.',
      college:
        'Boyle’s Law drives pulmonary ventilation: diaphragmatic contraction decreases intrapulmonary pressure below atmospheric pressure. Partial pressure gradients (PO2 / PCO2) govern alveolar-capillary gas diffusion (Fick’s Law).',
    },
    clinicalNote:
      'Normal resting respiratory rate is ~12–20 breaths/min in adults. Right lung normally has 3 lobes while the left has 2 lobes plus the cardiac notch.',
    keyStructures: [
      'Nasal Cavity', 'Pharynx', 'Larynx', 'Trachea', 'Bronchi', 'Bronchioles', 'Lungs', 'Alveoli', 'Diaphragm',
    ],
    physiologySimulationName: '3D Breathing Cycle & O2/CO2 Exchange',
    physiologyDescription:
      'Watch lung lobes expand as the diaphragm descends and trace O2/CO2 particles across alveoli.',
    illustrationType: 'respiratory',
    interactiveActivityTitle: 'Airway Journey: Nose to Alveolus',
    interactiveSteps: [
      { step: '1. Conditioning', detail: 'Nasal conchae warm, humidify, and filter inhaled air.' },
      { step: '2. Conducting Airways', detail: 'C-shaped hyaline cartilage rings keep the trachea patent.' },
      { step: '3. Bronchial Tree', detail: '23 generations of branching distribute air to lobules.' },
      { step: '4. Alveolar Diffusion', detail: 'O2 binds hemoglobin in erythrocytes; CO2 exits to expire.' },
    ],
    references: ['OpenStax Anatomy & Physiology 2e — Ch. 22', 'NIH NHLBI: How the Lungs Work'],
  },
  {
    id: 'digestive',
    name: 'Digestive System',
    subtitle: 'GI Tract Peristalsis, Enzymatic Hydrolysis & Villous Absorption',
    layerId: 'digestive',
    accentColor: '#f59e0b',
    badgeText: '~9m GI Tract',
    modelId: 'digestive_full',
    overview: {
      school:
        'Your digestive system turns meals into tiny fuel molecules your cells can use. Food travels through your mouth, esophagus, stomach, and intestines, helped by digestive juices from your liver, gallbladder, and pancreas.',
      college:
        'Comprises the continuous alimentary canal (oral cavity to anal canal) and accessory glands (salivary glands, liver, gallbladder, exocrine pancreas) executing ingestion, propulsion, mechanical/chemical digestion, absorption, and defecation.',
    },
    howItWorks: {
      school:
        'Chewing and saliva start breaking down starch. Your stomach churns food with acid, your small intestine absorbs nearly all nutrients using finger-like villi, and your large intestine reclaims water.',
      college:
        'Smooth muscle peristalsis and segmentation mix chyme with brush-border enzymes, pancreatic amylases/lipases/proteases, and amphipathic bile salts. Absorbed monosaccharides and amino acids enter hepatic portal blood; chylomicrons enter lacteals.',
    },
    clinicalNote:
      'Normal intestinal length and transit time vary across healthy individuals depending on diet, hydration, and microbiome composition.',
    keyStructures: [
      'Mouth & Teeth', 'Tongue', 'Salivary Glands', 'Esophagus', 'Stomach',
      'Small Intestine', 'Large Intestine', 'Rectum & Anus', 'Liver', 'Gallbladder', 'Pancreas',
    ],
    physiologySimulationName: 'Bolus Peristalsis & Nutrient Absorption',
    physiologyDescription:
      'Follow a food bolus from esophagus to stomach acid churning and intestinal villi uptake.',
    illustrationType: 'digestive',
    interactiveActivityTitle: '6-Stage Food Journey',
    interactiveSteps: [
      { step: '1. Oral Cavity', detail: 'Mastication increases surface area; salivary amylase initiates starch breakdown.' },
      { step: '2. Esophageal Peristalsis', detail: 'Coordinated wave propels bolus past the lower esophageal sphincter.' },
      { step: '3. Gastric Mixing', detail: 'HCl (pH ~1.5–2) and pepsin denature proteins into acidic chyme.' },
      { step: '4. Small & Large Intestine', detail: 'Villi/microvilli absorb nutrients; colon reabsorbs water and electrolytes.' },
    ],
    references: ['OpenStax Anatomy & Physiology 2e — Ch. 23', 'NIH NIDDK: Digestive System'],
  },
  {
    id: 'urinary',
    name: 'Urinary System',
    subtitle: 'Renal Filtration, Nephron Reabsorption & Fluid-Electrolyte Balance',
    layerId: 'urinary',
    accentColor: '#eab308',
    badgeText: '~2M Nephrons',
    modelId: 'urinary_full',
    overview: {
      school:
        'Your two bean-shaped kidneys act like super-smart blood filters. Every day they clean your blood, keep needed water and salts, and send liquid waste (urine) down ureters to your bladder.',
      college:
        'The kidneys regulate extracellular fluid volume, osmolarity, acid-base balance, blood pressure (RAAS), and erythropoietin secretion via ~1 million nephrons per kidney performing glomerular filtration, tubular reabsorption, and tubular secretion.',
    },
    howItWorks: {
      school:
        'Blood flows into millions of microscopic filters called nephrons. Good nutrients and most water go right back into your blood, while extra water and urea form urine.',
      college:
        'Hydrostatic pressure across fenestrated glomerular capillaries produces ~180 L/day of filtrate. Countercurrent multiplication in the Loop of Henle and ADH/aldosterone modulation concentrate urine to ~1.5 L/day.',
    },
    clinicalNote:
      'Normal variation: about 1 in 1,000 people are born with a unilateral renal agenesis (single healthy kidney) or horseshoe kidney.',
    keyStructures: ['Kidneys', 'Nephrons', 'Ureters', 'Urinary Bladder', 'Urethra'],
    physiologySimulationName: 'Nephron Filtration & Urine Formation',
    physiologyDescription:
      'Visualize glomerular filtration, Loop of Henle countercurrent flow, and ureter transport.',
    illustrationType: 'urinary',
    interactiveActivityTitle: 'Nephron 3-Step Filtration Flow',
    interactiveSteps: [
      { step: '1. Glomerular Filtration', detail: 'Water and small solutes cross Bowman’s capsule; blood cells & proteins stay.' },
      { step: '2. Tubular Reabsorption', detail: 'Proximal tubule reclaims 100% of glucose/amino acids and ~65% Na+/H2O.' },
      { step: '3. Secretion & Concentration', detail: 'Distal tubule & collecting duct fine-tune pH, K+, and final urine concentration.' },
    ],
    references: ['OpenStax Anatomy & Physiology 2e — Ch. 25', 'NIH NIDDK: Kidneys'],
  },
  {
    id: 'endocrine',
    name: 'Endocrine System',
    subtitle: 'Ductless Glands, Hormone Signaling & Homeostatic Feedback Loops',
    layerId: 'endocrine',
    accentColor: '#14b8a6',
    badgeText: '9 Major Glands',
    modelId: 'endocrine_full',
    overview: {
      school:
        'The endocrine system uses chemical messengers called hormones released into your bloodstream. Hormones guide how fast you grow, how you use energy, how you sleep, and how you respond to stress.',
      college:
        'A network of ductless glands (hypothalamic-pituitary axis, pineal, thyroid, parathyroid, adrenal, pancreatic islets, gonads) secreting peptide, amine, and steroid hormones governed by negative and positive feedback loops.',
    },
    howItWorks: {
      school:
        'Think of hormones like keys floating in blood that only unlock matching target cells. The pituitary gland works with your brain’s hypothalamus to keep your body balanced.',
      college:
        'Water-soluble peptide/catecholamine hormones bind membrane GPCRs activating second messengers (cAMP, IP3), whereas lipid-soluble steroid and thyroid hormones bind intracellular nuclear receptors to alter gene transcription.',
    },
    clinicalNote:
      'Hormone levels fluctuate naturally with circadian rhythm (cortisol peaks in morning; melatonin rises at night), exercise, and life stage.',
    keyStructures: [
      'Pituitary Gland', 'Pineal Gland', 'Thyroid Gland', 'Parathyroid Glands',
      'Thymus', 'Adrenal Glands', 'Pancreas (Islets)', 'Ovaries', 'Testes',
    ],
    physiologySimulationName: 'Hormone Release & Feedback Loop Visualizer',
    physiologyDescription:
      'Follow hypothalamic-pituitary signaling and hormone transport through the bloodstream to target organs.',
    illustrationType: 'endocrine',
    interactiveActivityTitle: 'Negative Feedback Loop Simulator',
    interactiveSteps: [
      { step: '1. Stimulus Detected', detail: 'Hypothalamus or gland senses shift (e.g., blood glucose or temperature).' },
      { step: '2. Hormone Secretion', detail: 'Endocrine cells release hormone directly into fenestrated capillaries.' },
      { step: '3. Target Cell Response', detail: 'Specific receptors trigger metabolic or transcriptional adjustment.' },
      { step: '4. Negative Feedback', detail: 'Restored homeostasis inhibits further releasing-hormone output.' },
    ],
    references: ['OpenStax Anatomy & Physiology 2e — Ch. 17', 'NIH MedlinePlus: Endocrine System'],
  },
  {
    id: 'reproductive',
    name: 'Reproductive System',
    subtitle: 'Gametogenesis, Gonadal Endocrinology & Human Continuity',
    layerId: 'reproductive',
    accentColor: '#ec4899',
    badgeText: 'Male & Female Modules',
    modelId: 'reproductive_full',
    overview: {
      school:
        'The reproductive system enables human life to continue across generations. It produces specialized cells (egg and sperm) and hormones (like estrogen, progesterone, and testosterone) that guide growth during puberty.',
      college:
        'Age-appropriate anatomical and physiological exploration of male and female reproductive tracts, meiosis/gametogenesis, hypothalamic-pituitary-gonadal (HPG) axis regulation, and ovarian/uterine cyclicity.',
    },
    howItWorks: {
      school:
        'In males, testes produce sperm and testosterone. In females, ovaries release eggs (ova) and produce estrogen and progesterone, while the uterus is structured to nourish a developing baby.',
      college:
        'GnRH pulsatility drives pituitary FSH and LH release, regulating spermatogenesis in seminiferous tubules (Sertoli/Leydig cells) and folliculogenesis/ovulation across the follicular and luteal phases.',
    },
    clinicalNote:
      'Age-appropriate educational overview. Normal variation includes age of puberty onset and menstrual cycle length (commonly 21–35 days).',
    keyStructures: [
      'Ovaries', 'Uterine Tubes', 'Uterus', 'Testes', 'Epididymis', 'Vas Deferens', 'Prostate Gland',
    ],
    physiologySimulationName: 'HPG Axis Hormonal Cycle Explorer',
    physiologyDescription:
      'Compare male and female reproductive anatomy and trace FSH/LH/gonadal hormone feedback safely.',
    illustrationType: 'reproductive',
    interactiveActivityTitle: 'Male & Female Comparative Anatomy Tour',
    interactiveSteps: [
      { step: '1. Gonads', detail: 'Testes and ovaries produce gametes and sex steroid hormones.' },
      { step: '2. Ductal Transport', detail: 'Epididymis/vas deferens and uterine tubes transport gametes.' },
      { step: '3. Hormonal Regulation', detail: 'FSH & LH synchronize maturation via feedback to the hypothalamus.' },
    ],
    references: ['OpenStax Anatomy & Physiology 2e — Ch. 27', 'NIH MedlinePlus: Reproductive Health'],
  },
  {
    id: 'integumentary',
    name: 'Integumentary System',
    subtitle: 'Epidermis, Dermis, Hypodermis, Thermoregulation & Barrier Defense',
    layerId: 'skin',
    accentColor: '#fb923c',
    badgeText: 'Largest Organ',
    modelId: 'skin_cross_section',
    overview: {
      school:
        'Your skin, hair, nails, and sweat glands form your body’s outer shield—your largest organ! Skin blocks germs, senses touch and temperature, makes vitamin D in sunlight, and cools you down with sweat.',
      college:
        'The integument comprises stratified squamous keratinized epidermis (5 layers in thick skin), vascularized dense irregular connective tissue dermis housing appendages (hair follicles, eccrine/apocrine glands, sebaceous glands), and adipose hypodermis.',
    },
    howItWorks: {
      school:
        'New skin cells constantly grow at the bottom of the epidermis and move upward to replace old ones. When you get hot, sweat glands release water onto your skin so evaporation cools your body.',
      college:
        'Keratinocytes migrate from stratum basale to stratum corneum (~28–40 days) while melanocytes transfer melanin for UV photoprotection. Dermal arterioles dilate and eccrine glands secrete hypotonic fluid for evaporative thermoregulation.',
    },
    clinicalNote:
      'Normal human skin pigmentation variation reflects melanosome size and distribution, not melanocyte count (which is similar across all humans).',
    keyStructures: [
      'Epidermis', 'Dermis', 'Hypodermis', 'Hair Follicles', 'Nails', 'Sweat Glands', 'Sebaceous Glands',
    ],
    physiologySimulationName: '3D Skin Cross-Section & Sweat Thermoregulation',
    physiologyDescription:
      'Inspect epidermis, dermis, follicles, and glands in layered 3D and simulate sweat evaporation.',
    illustrationType: 'integumentary',
    interactiveActivityTitle: '3-Layer Skin Depth Explorer',
    interactiveSteps: [
      { step: '1. Epidermis', detail: 'Avascular barrier of keratinized cells, melanocytes, and Langerhans immune cells.' },
      { step: '2. Dermis', detail: 'Collagen/elastin matrix with capillary loops, tactile corpuscles, and glands.' },
      { step: '3. Hypodermis', detail: 'Subcutaneous adipose cushion providing insulation and energy storage.' },
    ],
    references: ['OpenStax Anatomy & Physiology 2e — Ch. 5', 'NIH MedlinePlus: Skin Layers'],
  },
  {
    id: 'lymphatic',
    name: 'Lymphatic & Immune System',
    subtitle: 'Lymph Vessels, Nodes, Spleen, Thymus & Adaptive Cellular Defense',
    layerId: 'lymphatic',
    accentColor: '#10b981',
    badgeText: 'Immune Shield',
    modelId: 'lymphatic_full',
    overview: {
      school:
        'Your lymphatic and immune system is your body’s security force. Lymph vessels collect extra fluid from tissues, filter it through bean-shaped lymph nodes, and unleash white blood cells to defeat germs.',
      college:
        'Returns ~3 L/day of interstitial fluid to subclavian veins, absorbs dietary lipids via lacteals, and orchestrates innate and adaptive immunity across primary (red bone marrow, thymus) and secondary (lymph nodes, spleen, MALT/tonsils) lymphoid organs.',
    },
    howItWorks: {
      school:
        'White blood cells patrol your blood and lymph. Some cells swallow invaders whole, while others (B and T cells) remember germs so they can stop them much faster next time!',
      college:
        'T lymphocytes mature in the thymus (positive/negative selection), B lymphocytes mature in bone marrow and differentiate into antibody-secreting plasma cells upon antigen presentation by dendritic cells inside lymph node follicles.',
    },
    clinicalNote:
      'Normal immune cell counts fluctuate mildly with time of day, physical exercise, and normal physiological stress.',
    keyStructures: [
      'Lymph Nodes', 'Lymph Vessels', 'Spleen', 'Thymus', 'Tonsils', 'Red Bone Marrow', 'White Blood Cells',
    ],
    physiologySimulationName: 'Lymph Flow & White Blood Cell Defense',
    physiologyDescription:
      'Track one-way lymph valve flow and watch macrophages and lymphocytes neutralize target antigens.',
    illustrationType: 'lymphatic',
    interactiveActivityTitle: 'Innate vs. Adaptive Defense Chain',
    interactiveSteps: [
      { step: '1. Capillary Fluid Uptake', detail: 'Overlapping endothelial minivalves collect excess interstitial fluid.' },
      { step: '2. Lymph Node Filtration', detail: 'Macrophages and dendritic cells sample antigens in cortical sinuses.' },
      { step: '3. Clonal Activation', detail: 'Helper T cells coordinate cytotoxic T cells and antibody-producing B cells.' },
    ],
    references: ['OpenStax Anatomy & Physiology 2e — Ch. 21', 'NIH NIAID: Overview of the Immune System'],
  },
];

export const SYSTEM_MAP = Object.fromEntries(BODY_SYSTEMS.map((s) => [s.id, s])) as Record<
  BodySystemModule['id'],
  BodySystemModule
>;
