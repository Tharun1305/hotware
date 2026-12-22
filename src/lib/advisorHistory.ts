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
            const firstUser = legacyMessages.find(m => m.role === 'user');
            const title = firstUser ? generateTitleFromQuery(firstUser.content) : 'Hardware Consultation';
            const initial = createNewSession(title);
            initial.messages = legacyMessages;
            sessions = [initial];
          }
        } catch (e) {}
      }
    }

    if (!sessions || sessions.length === 0) {
      const initial = createNewSession();
      sessions = [initial];
      saveStoredSessions(sessions);
    } else {
      // Ensure any stored welcome banner uses the concise single-line greeting
      let migrated = false;
      sessions = sessions.map(s => {
        const hasStaleWelcome = s.messages.some(
          m => m.id === 'welcome' && (m.content !== WELCOME_MESSAGE.content || (m.followUps && m.followUps.length > 0))
        );
        if (hasStaleWelcome) {
          migrated = true;
          return {
            ...s,
            title: s.title === 'New Hardware Consultation' ? 'New Chat' : s.title,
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
  } catch (err) {}
}

export function generateTitleFromQuery(query: string): string {
  const clean = query.trim().replace(/^compare\s+/i, '').replace(/^what\s+is\s+/i, '').replace(/^check\s+/i, '').replace(/^find\s+/i, '');
  if (clean.length === 0) return 'Hardware Consultation';

  // Capitalize first character
  const cap = clean.charAt(0).toUpperCase() + clean.slice(1);
  return cap.length > 36 ? cap.slice(0, 36).trim() + '...' : cap;
}

/**
 * Extracts key user constraints (budget, workload, components) across all conversation turns
 * to synthesize persistent context without resending all raw tokens.
 */
export function extractConversationEntities(messages: Array<{ role: string; content: string }>): string {
  const userTexts = messages
    .filter(m => m.role === 'user')
    .map(m => m.content)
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
    /victus/i, /legion/i, /loq/i, /zephyrus/i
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
