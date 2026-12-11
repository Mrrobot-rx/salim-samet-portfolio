/**
 * useAssistant Hook
 * Manages Mr Robot AI assistant state
 */

import { createContext, useContext, useState, useCallback, useMemo, ReactNode, useEffect } from 'react';
import type { ChatMessage, VoiceState } from '../types/profile';
import { profileData } from '../data/profile';

interface AssistantContextValue {
  isOpen: boolean;
  toggle: () => void;
  open: () => void;
  close: () => void;
  messages: ChatMessage[];
  addMessage: (message: Omit<ChatMessage, 'id' | 'timestamp'>) => void;
  clearMessages: () => void;
  voiceState: VoiceState;
  setVoiceState: (state: Partial<VoiceState>) => void;
  isProcessing: boolean;
  setIsProcessing: (processing: boolean) => void;
}

const AssistantContext = createContext<AssistantContextValue | null>(null);

const STORAGE_KEY = 'salim-portfolio-assistant-history';
const MAX_HISTORY = 50;

export function AssistantProvider({ children }: { children: ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>(() => {
    if (typeof window !== 'undefined') {
      try {
        const stored = localStorage.getItem(STORAGE_KEY);
        if (stored) {
          const parsed = JSON.parse(stored);
          return parsed.map((msg: unknown) => ({
            ...msg,
            timestamp: new Date(msg.timestamp),
          })) as ChatMessage[];
        }
      } catch {
        // Ignore parse errors
      }
    }
    return [
      {
        id: 'welcome',
        role: 'assistant',
        content: `Welcome to THE DIGITAL UNIVERSE! I'm Mr Robot, your multilingual AI guide. I can help you navigate Salim's portfolio, answer questions about his skills, projects, and experience. How can I assist you today?`,
        timestamp: new Date(),
        language: 'en',
      },
    ];
  });
  const [voiceState, setVoiceState] = useState<VoiceState>({
    isRecording: false,
    isProcessing: false,
    isSpeaking: false,
    transcript: '',
  });
  const [isProcessing, setIsProcessing] = useState(false);

  // Persist messages
  useEffect(() => {
    if (typeof window !== 'undefined') {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(messages.slice(-MAX_HISTORY)));
      } catch {
        // Ignore quota errors
      }
    }
  }, [messages]);

  const toggle = useCallback(() => setIsOpen((prev) => !prev), []);
  const open = useCallback(() => setIsOpen(true), []);
  const close = useCallback(() => setIsOpen(false), []);

  const addMessage = useCallback((message: Omit<ChatMessage, 'id' | 'timestamp'>) => {
    const newMessage: ChatMessage = {
      ...message,
      id: `msg-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`,
      timestamp: new Date(),
    };
    setMessages((prev) => [...prev, newMessage]);
  }, []);

  const clearMessages = useCallback(() => {
    setMessages([
      {
        id: 'welcome',
        role: 'assistant',
        content: `Chat cleared. How can I help you explore Salim's digital universe?`,
        timestamp: new Date(),
        language: 'en',
      },
    ]);
  }, []);

  const value = useMemo<AssistantContextValue>(
    () => ({
      isOpen,
      toggle,
      open,
      close,
      messages,
      addMessage,
      clearMessages,
      voiceState,
      setVoiceState,
      isProcessing,
      setIsProcessing,
    }),
    [
      isOpen,
      toggle,
      open,
      close,
      messages,
      addMessage,
      clearMessages,
      voiceState,
      setVoiceState,
      isProcessing,
      setIsProcessing,
    ]
  );

  return <AssistantContext.Provider value={value}>{children}</AssistantContext.Provider>;
}

export function useAssistant() {
  const context = useContext(AssistantContext);
  if (!context) {
    throw new Error('useAssistant must be used within an AssistantProvider');
  }
  return context;
}

/**
 * Generate AI response based on portfolio data
 * This is a client-side simulation - in production, this would call a backend API
 */
export async function generateAssistantResponse(
  userMessage: string,
  locale: string,
  history: ChatMessage[]
): Promise<string> {
  // Simulate processing delay
  await new Promise((resolve) => setTimeout(resolve, 800 + Math.random() * 1200));

  const lowerMessage = userMessage.toLowerCase();
  const t = (key: string) => {
    // Simple fallback - in real app would use proper i18n
    return key;
  };

  // Knowledge base from profile data
  const knowledge = {
    name: profileData.name,
    title: profileData.title,
    location: profileData.location,
    bio: profileData.bio,
    skills: profileData.skills.map((s) => s.name).join(', '),
    projects: profileData.projects.map((p) => `${p.title}: ${p.tagline}`).join('; '),
    experience: profileData.experience.map((e) => `${e.role} at ${e.organization}`).join('; '),
    education: profileData.education.map((e) => `${e.degree} at ${e.institution}`).join('; '),
    certificates: profileData.certificates.map((c) => `${c.name} (${c.issuer})`).join('; '),
    languages: profileData.languages.map((l) => `${l.name} (${l.proficiency})`).join(', '),
  };

  // Simple keyword-based responses
  if (lowerMessage.includes('hello') || lowerMessage.includes('hi') || lowerMessage.includes('hey') || lowerMessage.includes('سلام') || lowerMessage.includes('bonjour')) {
    return `Hello! I'm Mr Robot, your guide to Salim Samet's digital universe. I speak English, French, Arabic, and Algerian Darija. What would you like to know about Salim's work, skills, or projects?`;
  }

  if (lowerMessage.includes('who') && (lowerMessage.includes('salim') || lowerMessage.includes('he') || lowerMessage.includes('him'))) {
    return `Salim Samet is an IT Support & Digital Solutions specialist with 7+ years of hands-on computer troubleshooting experience. He's based in Algeria and works at the intersection of AI, workflow automation, and digital creativity. His professional background includes administrative work at a military hospital project in Staoueli, Algiers.`;
  }

  if (lowerMessage.includes('skill') || lowerMessage.includes('technology') || lowerMessage.includes('tech stack') || lowerMessage.includes('tool')) {
    return `Salim's technical skills span across several categories:

**Operating Systems:** Windows (90%), GNU/Linux (85%)
**Productivity:** Microsoft Office (88%), Google Workspace (85%)
**Creative:** Canva (80%), Photoshop (70%), Sketchbook (75%), CapCut (75%)
**AI & Automation:** ChatGPT (85%), Prompt Engineering (80%), AI-Assisted Development (75%), n8n Workflow Automation (70%)
**Technical:** Hardware Diagnostics & Repair (90%), Data Recovery (80%), Network Configuration (75%), Linux System Administration (80%)

He's particularly strong in practical troubleshooting and AI-assisted workflows.`;
  }

  if (lowerMessage.includes('project') || lowerMessage.includes('work') || lowerMessage.includes('portfolio') || lowerMessage.includes('lab')) {
    return `Salim has four main projects in THE LAB:

1. **GOABROAD AI** - International opportunities platform concept (Concept phase)
2. **NUTRIVOX** - Algerian nutrition & food intelligence concept (Concept phase)
3. **IT SUPPORT & DIGITAL SOLUTIONS** - Active service offering with real clients (7+ years)
4. **DIGITAL CREATIVITY** - Active freelance practice with real client work

Each project has detailed case studies with honest development status. No fake metrics or invented achievements.`;
  }

  if (lowerMessage.includes('goabroad')) {
    const p = profileData.projects.find((proj) => proj.id === 'proj-1')!;
    return `**GOABROAD AI** - ${p.tagline}

**Purpose:** ${p.purpose}

**Key Features:** ${p.features.join(', ')}

**Tech Stack:** ${p.technologies.join(', ')}

**Honest Status:** ${p.honestStatus}`;
  }

  if (lowerMessage.includes('nutrivox')) {
    const p = profileData.projects.find((proj) => proj.id === 'proj-2')!;
    return `**NUTRIVOX** - ${p.tagline}

**Purpose:** ${p.purpose}

**Key Features:** ${p.features.join(', ')}

**Tech Stack:** ${p.technologies.join(', ')}

**Honest Status:** ${p.honestStatus}`;
  }

  if (lowerMessage.includes('it support') || lowerMessage.includes('digital solution')) {
    const p = profileData.projects.find((proj) => proj.id === 'proj-3')!;
    return `**IT SUPPORT & DIGITAL SOLUTIONS** - ${p.tagline}

**Purpose:** ${p.purpose}

**Services:** ${p.features.join(', ')}

**Technologies:** ${p.technologies.join(', ')}

**Honest Status:** ${p.honestStatus}`;
  }

  if (lowerMessage.includes('creative') || lowerMessage.includes('design') || lowerMessage.includes('digital creativity')) {
    const p = profileData.projects.find((proj) => proj.id === 'proj-4')!;
    return `**DIGITAL CREATIVITY** - ${p.tagline}

**Purpose:** ${p.purpose}

**Services:** ${p.features.join(', ')}

**Tools:** ${p.technologies.join(', ')}

**Honest Status:** ${p.honestStatus}`;
  }

  if (lowerMessage.includes('experience') || lowerMessage.includes('work') || lowerMessage.includes('job') || lowerMessage.includes('career')) {
    return `**Professional Experience:**
• Administrative Secretary Assistant at Military Hospital Project, Staoueli, Algiers (May 2023 – Jan 2024)
  - Document handling, correspondence, archives, classification, administrative support

**Practical Experience (7+ years):**
• Computer Troubleshooting & Repair Specialist (Self-employed)
  - Hardware diagnostics, Windows/Linux installation, data recovery, network config, custom PC builds`;
  }

  if (lowerMessage.includes('education') || lowerMessage.includes('study') || lowerMessage.includes('degree') || lowerMessage.includes('university')) {
    return `**Education:**
• Baccalaureate in Foreign Languages (2019) ✓ Completed
• First-year Law Studies, Larbi Tebessi University (2019-2020) - Not completed
• Software Engineering Studies, Yancheng Teachers University, China (2020-2022) - Not a completed degree`;
  }

  if (lowerMessage.includes('certificate') || lowerMessage.includes('certification') || lowerMessage.includes('credential')) {
    return `**Certificates:**
• OpenAI Academy — AI Foundations (22 July 2026)
• Microsoft — Introduction to Prompt Engineering with GitHub Copilot (13 April 2026)`;
  }

  if (lowerMessage.includes('language') || lowerMessage.includes('speak') || lowerMessage.includes('arabic') || lowerMessage.includes('french') || lowerMessage.includes('english') || lowerMessage.includes('darija')) {
    return `**Languages:**
• Arabic — Native (RTL)
• Algerian Darija — Native (RTL)
• English — B2 (Upper Intermediate)
• French — B1 (Intermediate)
• German — A1 (Beginner)

The portfolio supports all 4 languages with proper RTL layout for Arabic/Darija.`;
  }

  if (lowerMessage.includes('contact') || lowerMessage.includes('email') || lowerMessage.includes('hire') || lowerMessage.includes('work with') || lowerMessage.includes('collaborate')) {
    return `You can reach Salim at:
📧 ${profileData.email}
📍 ${profileData.location}
💼 Open to opportunities & collaborations

Connect elsewhere:
• GitHub: ${profileData.github}
• LinkedIn: ${profileData.linkedin}
• X/Twitter: ${profileData.twitter}

Or use the contact form in "THE NEXT SIGNAL" section!`;
  }

  if (lowerMessage.includes('navigate') || lowerMessage.includes('go to') || lowerMessage.includes('section') || lowerMessage.includes('scroll')) {
    return `I can help you navigate! The portfolio has 8 chapters:
1. **THE SIGNAL** - Hero & introduction
2. **THE MINDSET** - About & philosophy
3. **THE JOURNEY** - Experience & education
4. **THE CAPABILITIES** - Skills & technologies
5. **THE LAB** - Project case studies
6. **THE KNOWLEDGE** - Certificates & education
7. **GLOBAL CONNECTIONS** - Languages
8. **THE NEXT SIGNAL** - Contact

Just tell me where you want to go!`;
  }

  // Default response
  return `I'm Mr Robot, your guide to Salim's digital universe. I can tell you about:
• His background & experience
• Technical & creative skills
• Projects (GOABROAD AI, NUTRIVOX, IT Support, Digital Creativity)
• Education & certificates
• Languages spoken
• How to contact him

What would you like to explore?`;
}

export default useAssistant;