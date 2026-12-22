export interface ToolTrace {
  tool: string;
  name?: string;
  args: any;
  result: any;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  modelUsed?: string;
  requestedModel?: string;
  isCached?: boolean;
  tokens?: number;
  fallbackReason?: string;
  timestamp: string;
  isStreaming?: boolean;
  isError?: boolean;
  followUps?: string[];
  toolTraces?: ToolTrace[];
}

export interface ConversationSession {
  id: string;
  title: string;
  isTitleManual?: boolean;
  createdAt: number;
  updatedAt: number;
  messages: ChatMessage[];
}

const STORAGE_KEY = 'hotware_advisor_sessions_v2';
const ACTIVE_SESSION_KEY = 'hotware_advisor_active_session_id';

export const WELCOME_MESSAGE: ChatMessage = {
  id: 'welcome',
  role: 'assistant',
  content: 'Hi! Welcome To Hotware AI Advisor. Ask Me Anything About CPUs, GPUs, Laptops, Smartphones, Compatibility, Or PC Builds.',
  timestamp: 'Ready',
};

export type SmallTalkIntent =
  | 'greeting'
  | 'how_are_you'
  | 'identity'
  | 'thanks'
  | 'bye'
  | 'ack';

/**
 * Strictly classifies standalone conversational messages (greetings, thanks, small talk)
 * so the advisor replies naturally and skips hardware search/laptop fallbacks.
 */
export function detectSmallTalk(text: string): SmallTalkIntent | null {
  const clean = text
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s']/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  if (!clean) return null;

  if (/^(?:hi+|hello+|hey+|helo+|hlo+|yo+|hola|namaste|sup|wassup|what'?s\s+up|gm|good\s+(?:morning|afternoon|evening|day))(?:\s+(?:there|bot|ai|advisor|hotware|mate|bro|buddy|friend|team))?$/.test(clean)) {
    return 'greeting';
  }

  if (/^(?:how\s+(?:are|r)\s+(?:you|u)|how'?s\s+it\s+going|how\s+do\s+you\s+do|you\s+good|all\s+good)$/.test(clean)) {
    return 'how_are_you';
  }

  if (/^(?:who\s+(?:are|r)\s+(?:you|u)|what\s+(?:are|r)\s+(?:you|u)|what\s+can\s+you\s+do|what\s+do\s+you\s+do|help|help\s+me|features|commands)$/.test(clean)) {
    return 'identity';
  }

  if (/^(?:thanks+|thank\s+you+|thx+|ty+|tysm|thank\s+u|appreciate\s+it|cheers)(?:\s+(?:so\s+much|a\s+lot|bro|mate|buddy))?$/.test(clean)) {
    return 'thanks';
  }

  if (/^(?:bye+|goodbye|good\s*night|gn|see\s+(?:you|ya)|cya|later|take\s+care)$/.test(clean)) {
    return 'bye';
  }

  if (/^(?:ok+|okay+|kk?|cool|nice|great|awesome|got\s+it|understood|sounds\s+good|fine|sure|alright|yep|yup|yeah|yes|no|nope|hmm+|oh+)$/.test(clean)) {
    return 'ack';
  }

  return null;
}

export function createNewSession(title = 'New Chat'): ConversationSession {
  const now = Date.now();
  return {
    id: `conv-${now}-${Math.random().toString(36).slice(2, 7)}`,
    title,
    createdAt: now,
    updatedAt: now,
    messages: [WELCOME_MESSAGE]
  };
}

export function loadStoredSessions(): { sessions: ConversationSession[]; activeId: string } {
  if (typeof window === 'undefined') {
    const defaultSession = createNewSession();
    return { sessions: [defaultSession], activeId: defaultSession.id };
  }

  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    let sessions: ConversationSession[] = raw ? JSON.parse(raw) : [];

    // Migrate from legacy single-history if needed
    if (!sessions || sessions.length === 0) {
      const legacyRaw = sessionStorage.getItem('hw_advisor_history');
      if (legacyRaw) {
        try {
          const legacyMessages: ChatMessage[] = JSON.parse(legacyRaw);
          if (Array.isArray(legacyMessages) && legacyMessages.length > 0) {
            const title = generateTopicTitle(legacyMessages);
            const initial = createNewSession(title);
            initial.messages = legacyMessages;
            sessions = [initial];
          }
        } catch {}
      }
    }

    if (!sessions || sessions.length === 0) {
      const initial = createNewSession();
      sessions = [initial];
      saveStoredSessions(sessions);
    } else {
      let migrated = false;
      sessions = sessions.map(s => {
        const hasStaleWelcome = s.messages.some(
          m => m.id === 'welcome' && (m.content !== WELCOME_MESSAGE.content || (m.followUps && m.followUps.length > 0))
        );
        const titleLooksLikeSmallTalk = !s.isTitleManual && detectSmallTalk(s.title) !== null;
        const staleDefaultTitle = s.title === 'New Hardware Consultation';
        if (hasStaleWelcome || titleLooksLikeSmallTalk || staleDefaultTitle) {
          migrated = true;
          const nextTitle = s.isTitleManual
            ? s.title
            : titleLooksLikeSmallTalk
              ? generateTopicTitle(s.messages)
              : staleDefaultTitle
                ? 'New Chat'
                : s.title;
          return {
            ...s,
            title: nextTitle,
            messages: s.messages.map(m => (m.id === 'welcome' ? WELCOME_MESSAGE : m))
          };
        }
        return s;
      });
      if (migrated) saveStoredSessions(sessions);
    }

    const savedActiveId = localStorage.getItem(ACTIVE_SESSION_KEY);
    const activeExists = sessions.some(s => s.id === savedActiveId);
    const activeId = activeExists && savedActiveId ? savedActiveId : sessions[0].id;

    return { sessions, activeId };
  } catch (err) {
    console.error('Failed to load sessions from localStorage:', err);
    const fallback = createNewSession();
    return { sessions: [fallback], activeId: fallback.id };
  }
}

export function saveStoredSessions(sessions: ConversationSession[]): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(sessions));
  } catch (err) {
    console.error('Failed to save sessions to localStorage:', err);
  }
}

export function saveActiveSessionId(sessionId: string): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(ACTIVE_SESSION_KEY, sessionId);
  } catch {}
}

function toTitlePhrase(text: string): string {
  const preserve: Record<string, string> = {
    cpu: 'CPU', cpus: 'CPUs', gpu: 'GPU', gpus: 'GPUs',
    ram: 'RAM', ssd: 'SSD', ssds: 'SSDs', hdd: 'HDD', hdds: 'HDDs',
    psu: 'PSU', pc: 'PC', ai: 'AI', ml: 'ML', tgp: 'TGP', tdp: 'TDP',
    vram: 'VRAM', ddr4: 'DDR4', ddr5: 'DDR5', am5: 'AM5',
    rtx: 'RTX', gtx: 'GTX', rx: 'RX', amd: 'AMD', nvidia: 'NVIDIA',
    intel: 'Intel', iphone: 'iPhone', ios: 'iOS', iqoo: 'iQOO',
    oneplus: 'OnePlus', vs: 'Vs',
  };

  return text
    .split(/\s+/)
    .filter(Boolean)
    .map(word => {
      const lower = word.toLowerCase();
      if (preserve[lower]) return preserve[lower];
      if (/^(?:i[3579])$/i.test(word)) return word.toLowerCase();
      if (/^i[3579]-\d/i.test(word)) return word.toLowerCase().replace(/[a-z]+$/, s => s.toUpperCase());
      if (/^(?:r\d|rx\d|\d+x3d|\d+k|\d+h[xs]?)/i.test(word)) return word.toUpperCase();
      return word.charAt(0).toUpperCase() + word.slice(1);
    })
    .join(' ');
}

function truncateTitle(title: string, maxLen = 40): string {
  const clean = title.replace(/\s+/g, ' ').trim();
  if (clean.length <= maxLen) return clean;
  return clean.slice(0, maxLen).replace(/\s+\S*$/, '').trim() + '...';
}

/**
 * Generates an overall topic title from the full conversation content,
 * ignoring greetings/small talk until the user brings up a real subject.
 */
export function generateTopicTitle(messages: Array<{ role: string; content: string }>): string {
  const substantive = messages
    .filter(m => m.role === 'user' && typeof m.content === 'string')
    .map(m => m.content.trim())
    .filter(text => text.length > 0 && detectSmallTalk(text) === null);

  if (substantive.length === 0) return 'New Chat';

  const combined = substantive.join(' | ');
  const lower = combined.toLowerCase();

  // 1. Extract concrete hardware product/chip mentions across the whole chat
  const modelPatterns: Array<[RegExp, string]> = [
    [/ryzen\s*(?:3|5|7|9)\s*\d{4}[a-z0-9]*/i, ''],
    [/(?:core\s*)?ultra\s*[3579]\s*\d{3}[a-z]*/i, ''],
    [/(?:core\s*)?i[3579][-\s]\d{4,5}[a-z]*/i, ''],
    [/rtx\s*\d{4}(?:\s*(?:ti\s*super|super|ti))?/i, ''],
    [/gtx\s*\d{3,4}(?:\s*(?:ti|super))?/i, ''],
    [/rx\s*\d{4}(?:\s*(?:xtx|xt|gre))?/i, ''],
    [/iphone\s*(?:\d{1,2}|se)(?:\s*(?:pro\s*max|pro|plus|mini|air|e))?/i, ''],
    [/galaxy\s*[sazm]\d{1,2}(?:\s*(?:ultra|plus|fe|\+|5g))?/i, ''],
    [/pixel\s*\d{1,2}(?:\s*(?:pro\s*xl|pro|a|fold))?/i, ''],
    [/oneplus\s*\d{1,2}[rt]?/i, ''],
    [/legion(?:\s*pro)?(?:\s*\d+[a-z0-9]*)?/i, ''],
    [/victus(?:\s*\d{2})?/i, ''],
    [/zephyrus(?:\s*[gm]\d{2})?/i, ''],
    [/loq(?:\s*\d{2})?/i, ''],
    [/macbook\s*(?:air|pro)(?:\s*m\d)?/i, ''],
    [/samsung\s*990\s*pro/i, 'Samsung 990 Pro'],
    [/crucial\s*t700/i, 'Crucial T700'],
  ];

  const foundModels: string[] = [];
  for (const [regex, fixed] of modelPatterns) {
    const match = combined.match(regex);
    if (match) {
      const normalized = match[0].replace(/\bi([3579])\s+(\d{4,5})/i, 'i$1-$2');
      const formatted = fixed || toTitlePhrase(normalized);
      if (!foundModels.some(m => m.toLowerCase() === formatted.toLowerCase())) {
        foundModels.push(formatted);
      }
    }
    if (foundModels.length >= 2) break;
  }

  // 2. Extract budget & workload cues
  let budgetLabel = '';
  const bMatch = lower.match(/(?:budget|under|below|max|around)\s*(?:of|is)?\s*(?:₹|inr|rs\.?)?\s*(\d+(?:\.\d+)?)\s*(k|thousand|lakh|lac)?/);
  if (bMatch) {
    const rawNum = parseFloat(bMatch[1]);
    const unit = bMatch[2];
    if (unit === 'lakh' || unit === 'lac') budgetLabel = `Under ₹${rawNum}L`;
    else if (unit === 'k' || unit === 'thousand') budgetLabel = `Under ₹${Math.round(rawNum)}k`;
    else if (rawNum >= 1000) budgetLabel = `Under ₹${Math.round(rawNum / 1000)}k`;
  }

  let workload = '';
  if (/gaming|1440p|4k|1080p|fps/.test(lower)) workload = 'Gaming';
  else if (/editing|premiere|davinci|render|blender/.test(lower)) workload = 'Editing';
  else if (/machine learning|pytorch|tensorflow|cuda|\bml\b|\bai\b/.test(lower)) workload = 'AI/ML';
  else if (/coding|programming|developer|docker/.test(lower)) workload = 'Coding';

  const isCompare = /\b(vs|versus|compare|comparison|difference between|better)\b/.test(lower);
  const isPrice = /\b(price|cost|deal|discount|lowest|worth|buy)\b/.test(lower);
  const isBuild = /\b(pc build|rig|compatib|motherboard|psu|watt)\b/.test(lower);
  const isNews = /\b(news|announcement|launch|roadmap|release)\b/.test(lower);

  if (foundModels.length >= 2) {
    return truncateTitle(`${foundModels[0]} Vs ${foundModels[1]}`);
  }
  if (foundModels.length === 1) {
    if (isCompare) return truncateTitle(`${foundModels[0]} Comparison`);
    if (isPrice) return truncateTitle(`${foundModels[0]} Price & Value`);
    if (/\bspec/.test(lower)) return truncateTitle(`${foundModels[0]} Specifications`);
    return truncateTitle(`${foundModels[0]} Overview`);
  }

  if (isBuild) {
    return truncateTitle([workload, 'PC Build', budgetLabel].filter(Boolean).join(' '));
  }

  let category = '';
  if (/\b(smartphone|smartphones|phone|phones|mobile|mobiles|android|iphone)\b/.test(lower)) category = 'Smartphones';
  else if (/\b(laptop|laptops|notebook|notebooks)\b/.test(lower)) category = 'Laptop';
  else if (/\b(gpu|gpus|graphics card|video card)\b/.test(lower)) category = 'GPU';
  else if (/\b(cpu|cpus|processor|processors)\b/.test(lower)) category = 'CPU';
  else if (/\b(monitor|monitors|display)\b/.test(lower)) category = 'Monitor';
  else if (/\b(ssd|ssds|nvme|hdd|storage)\b/.test(lower)) category = 'Storage';
  else if (/\b(ram|ddr4|ddr5|memory)\b/.test(lower)) category = 'RAM';
  else if (/\b(cooler|cooling|aio)\b/.test(lower)) category = 'Cooling';

  if (category) {
    if (budgetLabel) return truncateTitle([workload, category === 'Smartphones' ? 'Phones' : category, budgetLabel].filter(Boolean).join(' '));
    if (isCompare) return truncateTitle(`${category} Comparison`);
    if (isPrice) return truncateTitle(`${category} Price Guide`);
    if (isNews) return truncateTitle(`${category} News`);
    if (workload) return truncateTitle(`${workload} ${category} Guide`);
    return truncateTitle(`${category} Recommendations`);
  }

  if (isNews) return 'Latest Hardware News';

  // Fallback: distill first substantive message into a crisp Title Case topic
  const cleaned = substantive[0]
    .replace(/^(?:can you|could you|please|tell me about|tell me|what is the|what is|what are|which is the|which is|give me|show me|find me|help me|i want to|i need|compare|check|find)\s+/i, '')
    .replace(/[?!.]+$/g, '')
    .trim();

  const words = cleaned.split(/\s+/).filter(Boolean).slice(0, 5).join(' ');
  return words ? truncateTitle(toTitlePhrase(words)) : 'Hardware Consultation';
}

export function generateTitleFromQuery(query: string): string {
  return generateTopicTitle([{ role: 'user', content: query }]);
}

/**
 * Extracts key user constraints (budget, workload, components) across all conversation turns
 * to synthesize persistent context without resending all raw tokens.
 */
export function extractConversationEntities(messages: Array<{ role: string; content: string }>): string {
  const userTexts = messages
    .filter(m => m.role === 'user')
    .map(m => m.content)
    .filter(text => detectSmallTalk(text) === null)
    .join(' | ');

  if (!userTexts) return '';

  const entities: string[] = [];

  // 1. Budget extraction
  const budgetMatch = userTexts.match(/(?:budget|under|below|max|around)\s*(?:of|is)?\s*(?:₹|inr|rs\.?)?\s*(\d+[\d,.]*)(?:\s*(k|thousand|lakh|lac))?/i);
  if (budgetMatch) {
    entities.push(`Budget: ${budgetMatch[0].trim()}`);
  }

  // 2. Workload extraction
  const workloads: string[] = [];
  if (/machine learning|ml|ai|pytorch|tensorflow|cuda/i.test(userTexts)) workloads.push('Machine Learning/CUDA');
  if (/gaming|1440p|4k|1080p|fps|cyberpunk/i.test(userTexts)) workloads.push('Gaming');
  if (/editing|premiere|davinci|render|blender/i.test(userTexts)) workloads.push('Video Editing/3D Rendering');
  if (/coding|programming|docker|dev/i.test(userTexts)) workloads.push('Software Development');
  if (workloads.length > 0) {
    entities.push(`Workload: ${workloads.join(', ')}`);
  }

  // 3. Components under discussion
  const components: string[] = [];
  const compPatterns = [
    /7800x3d/i, /14900k/i, /7600x/i, /13600k/i,
    /rtx\s*4090/i, /rtx\s*4080/i, /rtx\s*4070\s*super/i, /rtx\s*4070/i, /rtx\s*4060/i,
    /rx\s*7800\s*xt/i, /rx\s*7900\s*xtx/i, /am5/i, /lga1700/i, /ddr5/i,
    /victus/i, /legion/i, /loq/i, /zephyrus/i, /iphone\s*\d+/i, /galaxy\s*s\d+/i
  ];
  for (const pat of compPatterns) {
    const match = userTexts.match(pat);
    if (match) components.push(match[0].toUpperCase());
  }
  if (components.length > 0) {
    entities.push(`Hardware evaluated: ${Array.from(new Set(components)).join(', ')}`);
  }

  if (entities.length === 0) return '';
  return `[ESTABLISHED USER CONTEXT & CONSTRAINTS: ${entities.join(' | ')}]`;
}
