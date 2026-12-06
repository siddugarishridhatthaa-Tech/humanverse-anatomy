import { ANATOMY_STRUCTURES } from '../data/structuresData';
import { BODY_SYSTEMS } from '../data/systemsData';
import { LearningMode } from '../types/anatomy';

export interface TutorResponse {
  reply: string;
  source: 'gemini' | 'knowledge-base';
  relatedStructureIds: string[];
}

function buildLocalFallbackReply(prompt: string, mode: LearningMode, context: string): TutorResponse {
  const q = prompt.toLowerCase();

  if (q.includes('heart') && (q.includes('pump') || q.includes('blood') || q.includes('flow'))) {
    const reply =
      mode === 'college'
        ? `**Cardiac Pumping & Double Circulation:**\n1. **Right Heart (Pulmonary Circuit):** Deoxygenated systemic venous blood enters the right atrium via the SVC/IVC, passes the tricuspid valve into the right ventricle, and is ejected (~25 mmHg) through the pulmonary semilunar valve to alveolar capillaries for gas exchange.\n2. **Left Heart (Systemic Circuit):** Oxygenated blood returns via four pulmonary veins to the left atrium, crosses the mitral (bicuspid) valve, and is ejected by the thick-walled left ventricle (~120 mmHg) into the aorta.\n\n*Scientific note:* Diagrams use blue and red strictly to visualize oxygen-poor vs. oxygen-rich blood; real blood inside vessels is always a shade of red.\n*Reference: OpenStax A&P 2e Ch. 19.*`
        : `**How Your Heart Pumps Blood:**\nYour heart works like two side-by-side pumps with 4 rooms (chambers):\n1. **Right side** receives oxygen-poor blood from the body and sends it to the lungs to pick up fresh oxygen.\n2. **Left side** receives that oxygen-rich blood from the lungs and pumps it forcefully out through the aorta to your entire body!\n\n*Fun fact:* Anatomy diagrams color oxygen-rich blood red and oxygen-poor blood blue so it’s easy to trace—inside your body, blood is always red!`;
    return { reply, source: 'knowledge-base', relatedStructureIds: ['heart', 'aorta-vena-cava'] };
  }

  if (q.includes('compare') || q.includes('vs') || q.includes('difference')) {
    if (q.includes('arter') && q.includes('vein')) {
      return {
        reply:
          mode === 'college'
            ? `**Arteries vs. Veins:**\n• **Direction:** Arteries carry blood *away* from the heart; veins return blood *toward* the heart.\n• **Wall Histology:** Arteries have a thick tunica media rich in smooth muscle and elastin to withstand pulsatile high pressure; veins have thinner walls, larger lumens, and one-way venous valves.\n• **Important Exception:** Pulmonary arteries carry deoxygenated blood, and pulmonary veins carry oxygenated blood.`
            : `**Arteries vs. Veins:**\n• **Arteries** carry blood *away* from your heart under high pressure, so they have thick, stretchy walls.\n• **Veins** carry blood *back* to your heart under lower pressure and have tiny one-way valves to keep blood from flowing backward!`,
        source: 'knowledge-base',
        relatedStructureIds: ['aorta-vena-cava', 'heart'],
      };
    }
  }

  if (q.includes('quiz') || q.includes('test me')) {
    return {
      reply: `**Quick Check (${mode.toUpperCase()} MODE):**\nQuestion: Which structure increases the small intestine’s surface area for absorbing nutrients, and why is it shaped like tiny fingers?\n\n*Hint:* Look in the Digestive System module or ask me for the answer whenever you’re ready!`,
      source: 'knowledge-base',
      relatedStructureIds: ['intestines'],
    };
  }

  // Match against anatomical structures
  const matchedStruct = ANATOMY_STRUCTURES.find(
    (s) =>
      q.includes(s.name.toLowerCase().split(' ')[0]) ||
      q.includes(s.id.replace('-', ' ')) ||
      (s.latinName && q.includes(s.latinName.toLowerCase()))
  );

  if (matchedStruct) {
    const fn = matchedStruct.functions[mode];
    const internal = matchedStruct.internalStructure[mode];
    return {
      reply: `**${matchedStruct.name}** (${matchedStruct.pronunciation})\n• **Location:** ${matchedStruct.location}\n• **Function:** ${fn}\n• **Internal Structure:** ${internal}\n• **Normal Variation:** ${matchedStruct.normalVariation}\n\n*Educational note: Grounded in ${matchedStruct.referenceSources.join(', ')}.*`,
      source: 'knowledge-base',
      relatedStructureIds: [matchedStruct.id],
    };
  }

  // Match against body systems
  const matchedSys = BODY_SYSTEMS.find(
    (sys) => q.includes(sys.name.toLowerCase().split(' ')[0]) || q.includes(sys.id)
  );

  if (matchedSys) {
    return {
      reply: `**${matchedSys.name}**\n${matchedSys.overview[mode]}\n\n**How it works:** ${matchedSys.howItWorks[mode]}\n\n*Key structures:* ${matchedSys.keyStructures.slice(0, 6).join(', ')}.`,
      source: 'knowledge-base',
      relatedStructureIds: [],
    };
  }

  return {
    reply: `I’m **HUMANVERSE AI** (${mode === 'college' ? 'College Depth' : 'School Mode'}). While exploring *${context}*, try asking me:\n• "How does the heart pump blood?"\n• "Compare arteries and veins"\n• "Explain the femur / hippocampus / alveoli / mitochondria"\n• "Give me a quick anatomy quiz"\n\n*(Note: Live Gemini responses activate automatically when \`GEMINI_API_KEY\` is configured on the server; currently using the verified offline OpenStax/NIH knowledge base.)*`,
    source: 'knowledge-base',
    relatedStructureIds: [],
  };
}

export async function askHumanverseTutor(
  prompt: string,
  mode: LearningMode,
  context: string
): Promise<TutorResponse> {
  const customEndpoint = import.meta.env.VITE_TUTOR_ENDPOINT as string | undefined;
  const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string | undefined;
  const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

  const endpoint =
    customEndpoint ||
    (supabaseUrl && !supabaseUrl.includes('your-project-id')
      ? `${supabaseUrl}/functions/v1/humanverse-tutor`
      : '/api/tutor');

  try {
    const headers: Record<string, string> = { 'Content-Type': 'application/json' };
    if (supabaseAnonKey && endpoint.includes('supabase.co')) {
      headers['Authorization'] = `Bearer ${supabaseAnonKey}`;
    }

    const res = await fetch(endpoint, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        prompt,
        mode,
        context,
        systemPrompt: `You are HUMANVERSE AI, an accurate human anatomy and physiology educator grounded in OpenStax, NIH, and MedlinePlus. Mode: ${mode}. Never diagnose diseases or prescribe treatment. Keep answers clear, structured, and scientifically accurate.`,
      }),
    });

    if (res.ok) {
      const data = await res.json();
      if (data.source === 'gemini' && data.reply) {
        return {
          reply: data.reply,
          source: 'gemini',
          relatedStructureIds: [],
        };
      }
    }
  } catch {
    // Graceful fallback below
  }

  return buildLocalFallbackReply(prompt, mode, context);
}
