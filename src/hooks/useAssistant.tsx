/**
 * useAssistant Hook
 * Manages Mr Robot AI assistant state
 */

import { createContext, useContext, useState, useCallback, useMemo, type ReactNode, useEffect } from 'react';
import type { ChatMessage, VoiceState } from '../types/profile';

interface AssistantContextValue {
  isOpen: boolean;
  toggle: () => void;
  open: () => void;
  close: () => void;
  messages: ChatMessage[];
  addMessage: (message: Omit<ChatMessage, 'id' | 'timestamp'>) => void;
  clearMessages: () => void;
  historyEnabled: boolean;
  setHistoryEnabled: (enabled: boolean) => void;
  voiceState: VoiceState;
  setVoiceState: (state: Partial<VoiceState> | ((prev: VoiceState) => Partial<VoiceState>)) => void;
  isProcessing: boolean;
  setIsProcessing: (processing: boolean) => void;
}

const AssistantContext = createContext<AssistantContextValue | null>(null);

const STORAGE_KEY = 'salim-portfolio-assistant-history';
const PREF_KEY = 'salim-portfolio-assistant-history-enabled';
const MAX_HISTORY = 50;

function historyOptIn(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return window.localStorage.getItem(PREF_KEY) === '1';
  } catch {
    return false;
  }
}

export function AssistantProvider({ children }: { children: ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);
  const [historyEnabled, setHistoryEnabledState] = useState<boolean>(historyOptIn);
  const [messages, setMessages] = useState<ChatMessage[]>(() => {
    // History is opt-in: stored chat is only restored when the visitor
    // explicitly enabled saving. Otherwise any stale copy is wiped.
    if (typeof window !== 'undefined' && historyOptIn()) {
      try {
        const stored = localStorage.getItem(STORAGE_KEY);
        if (stored) {
          const parsed = JSON.parse(stored) as ChatMessage[];
          return parsed.map((msg) => ({
            ...msg,
            timestamp: new Date(msg.timestamp),
          }));
        }
      } catch {
        // Ignore parse errors
      }
    } else if (typeof window !== 'undefined') {
      try {
        localStorage.removeItem(STORAGE_KEY);
      } catch {
        // Ignore storage errors
      }
    }
    return [
      {
        id: 'welcome',
        role: 'assistant',
        content: `Welcome to THE DIGITAL WORLD! I'm Mr Robot, Salim's portfolio guide. I'm currently running in offline preview mode (no live AI model is connected), so I answer from a built-in knowledge base about his skills, projects, and experience. How can I help?`,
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

  // Persist messages only when the visitor opted in. Disabling (or never
  // enabling) removes any stored copy so nothing lingers on the device.
  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      if (historyEnabled) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(messages.slice(-MAX_HISTORY)));
      } else {
        localStorage.removeItem(STORAGE_KEY);
      }
    } catch {
      // Ignore quota/storage errors
    }
  }, [messages, historyEnabled]);

  const setHistoryEnabled = useCallback((enabled: boolean) => {
    setHistoryEnabledState(enabled);
    try {
      if (enabled) {
        window.localStorage.setItem(PREF_KEY, '1');
      } else {
        window.localStorage.removeItem(PREF_KEY);
        window.localStorage.removeItem(STORAGE_KEY);
      }
    } catch {
      // Ignore storage errors
    }
  }, []);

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
    // Wipe the persisted copy too — clearing must not leave a restorable
    // backup behind in storage.
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
    setMessages([
      {
        id: 'welcome',
        role: 'assistant',
        content: `Chat cleared. I'm Mr Robot in offline preview mode — ask me about Salim's skills, projects, or experience.`,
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
      historyEnabled,
      setHistoryEnabled,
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
      historyEnabled,
      setHistoryEnabled,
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

export default useAssistant;