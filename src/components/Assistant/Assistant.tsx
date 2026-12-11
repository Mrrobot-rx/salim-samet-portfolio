/**
 * Mr Robot - Multilingual AI Assistant
 * Text conversation, voice support, navigation assistance
 */

import { useState, useRef, useEffect, useCallback, useMemo } from 'react';
import {
  Bot,
  Trash2,
  X,
  Mic,
  Square,
  Volume2,
  SendHorizonal,
  Home,
  Copy,
  Check,
  RotateCcw,
  CircleStop,
} from 'lucide-react';
import { useLanguage } from '../../hooks';
import { useAssistant } from '../../hooks/useAssistant';
import { streamAssistantReply, probeAssistantMode, type AssistantMode } from '../../assistant/provider';
import type { SupportedLocale } from '../../locales';
import { robotAnimation, triggerRobotAnimation } from '../../world/gameStore';
import './Assistant.css';

interface SpeechRecognitionResultItem {
  transcript: string;
}

interface SpeechRecognitionResultEventLike {
  resultIndex: number;
  results: ArrayLike<{ isFinal: boolean } & ArrayLike<SpeechRecognitionResultItem>>;
}

interface SpeechRecognitionErrorEventLike {
  error: string;
}

interface SpeechRecognition {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  onstart: (() => void) | null;
  onresult: ((event: SpeechRecognitionResultEventLike) => void) | null;
  onerror: ((event: SpeechRecognitionErrorEventLike) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
}

type SpeechRecognitionCtor = new () => SpeechRecognition;

declare global {
  interface Window {
    SpeechRecognition?: SpeechRecognitionCtor;
    webkitSpeechRecognition?: SpeechRecognitionCtor;
  }
}

export function Assistant() {
  const { locale, t } = useLanguage();
  const {
    isOpen,
    toggle,
    close,
    messages,
    addMessage,
    clearMessages,
    voiceState,
    setVoiceState,
    isProcessing,
    setIsProcessing,
  } = useAssistant();

  const [inputValue, setInputValue] = useState('');
  const [showNavigation, setShowNavigation] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const recognitionRef = useRef<SpeechRecognition | null>(null);
  const [, setSupportedVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [selectedVoice, setSelectedVoice] = useState<SpeechSynthesisVoice | null>(null);
  const [isRecognitionSupported, setIsRecognitionSupported] = useState(false);
  const finalTranscriptRef = useRef('');
  const [assistantMode, setAssistantMode] = useState<AssistantMode>('offline');
  const [streamingText, setStreamingText] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const lastUserMessageRef = useRef<string>('');

  // Initialize speech recognition and synthesis.
  // Runs on locale change only — transcripts are tracked in a ref so the
  // recognizer is never recreated while listening.
  useEffect(() => {
    if (typeof window === 'undefined') return;

    const SpeechRecognitionCtor =
      window.SpeechRecognition || window.webkitSpeechRecognition;
    setIsRecognitionSupported(Boolean(SpeechRecognitionCtor));

    if (SpeechRecognitionCtor) {
      const recognition = new SpeechRecognitionCtor();
      recognition.continuous = false;
      recognition.interimResults = true;
      recognition.lang = getRecognitionLang(locale);

      recognition.onstart = () => {
        finalTranscriptRef.current = '';
        setVoiceState({ isRecording: true, isProcessing: false, transcript: '', error: undefined });
      };

      recognition.onresult = (event) => {
        let interim = '';
        for (let i = event.resultIndex; i < event.results.length; i++) {
          const result = event.results[i];
          if (result.isFinal) {
            finalTranscriptRef.current += result[0].transcript;
          } else {
            interim += result[0].transcript;
          }
        }
        setVoiceState((prev) => ({ ...prev, transcript: finalTranscriptRef.current + interim }));
      };

      recognition.onerror = (event) => {
        setVoiceState((prev) => ({
          ...prev,
          isRecording: false,
          error: event.error === 'not-allowed' ? t('assistant.voice.permissionDenied') : t('assistant.voice.error'),
        }));
      };

      recognition.onend = () => {
        setVoiceState((prev) => ({ ...prev, isRecording: false }));
        const transcript = finalTranscriptRef.current.trim();
        if (transcript) {
          void handleVoiceInput(transcript);
        }
      };

      recognitionRef.current = recognition;
    }

    // Speech Synthesis Voices
    const loadVoices = () => {
      const voices = window.speechSynthesis.getVoices();
      setSupportedVoices(voices);
      const voice = voices.find((v) => v.lang.startsWith(locale.split('-')[0]));
      if (voice) setSelectedVoice(voice);
    };

    if (window.speechSynthesis) {
      loadVoices();
      window.speechSynthesis.onvoiceschanged = loadVoices;
    }

    return () => {
      recognitionRef.current?.abort();
      recognitionRef.current = null;
      window.speechSynthesis?.cancel();
    };
    // handleVoiceInput reads the latest locale/messages via refs-free closure;
    // re-creating recognition per keystroke would break an active recording.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [locale, t]);

  // Auto-scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Focus input when opened
  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 100);
    }
  }, [isOpen]);

  // Contextual greeting: last-seen destination/section decides the opener.
  const greetingShownRef = useRef(false);
  useEffect(() => {
    if (!isOpen || greetingShownRef.current || messages.length > 1) return;
    greetingShownRef.current = true;
    triggerRobotAnimation('greeting', 1.6);
    let key = 'assistant.contextual.hub';
    try {
      const hash = window.location.hash.replace('#', '');
      const byHash: Record<string, string> = {
        signal: 'assistant.contextual.signal',
        mindset: 'assistant.contextual.origin',
        journey: 'assistant.contextual.origin',
        capabilities: 'assistant.contextual.systems',
        lab: 'assistant.contextual.creative',
        knowledge: 'assistant.contextual.knowledge',
        connections: 'assistant.contextual.connections',
        'next-signal': 'assistant.contextual.contact',
      };
      if (byHash[hash]) key = byHash[hash];
    } catch {
      // Hash unavailable — hub greeting is the safe default.
    }
    if (messages[0]?.content === t(key)) return;
    addMessage({ role: 'assistant', content: t(key), language: locale });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen]);

  // Sync voice state to the 3D robot (listening animation) and trigger a
  // thinking gesture while a reply streams.
  useEffect(() => {
    robotAnimation.listening = voiceState.isRecording;
    return () => {
      robotAnimation.listening = false;
    };
  }, [voiceState.isRecording]);

  useEffect(() => {
    if (isProcessing) triggerRobotAnimation('inspecting', 1.4);
  }, [isProcessing]);

  // Probe the live endpoint once so the mode badge is honest from the start.
  useEffect(() => {
    if (!isOpen) return;
    let cancelled = false;
    probeAssistantMode().then((mode) => {
      if (!cancelled) setAssistantMode(mode);
    });
    return () => {
      cancelled = true;
    };
  }, [isOpen]);

  // Abort any in-flight stream when the panel closes/unmounts.
  useEffect(() => {
    if (!isOpen) {
      abortRef.current?.abort();
      abortRef.current = null;
    }
    return () => {
      abortRef.current?.abort();
    };
  }, [isOpen]);

  const getRecognitionLang = (locale: SupportedLocale): string => {
    const map: Record<SupportedLocale, string> = {
      en: 'en-US',
      fr: 'fr-FR',
      ar: 'ar-SA',
      'ar-DZ': 'ar-DZ',
    };
    return map[locale] || 'en-US';
  };

  const getSynthesisLang = (locale: SupportedLocale): string => {
    const map: Record<SupportedLocale, string> = {
      en: 'en-US',
      fr: 'fr-FR',
      ar: 'ar-SA',
      'ar-DZ': 'ar-DZ',
    };
    return map[locale] || 'en-US';
  };

  const runStream = useCallback(
    (text: string, history: typeof messages, opts: { speak?: boolean } = {}) => {
      lastUserMessageRef.current = text;
      setStreamingText('');
      setIsProcessing(true);
      const controller = streamAssistantReply(
        { message: text, locale, history },
        {
          onMode: (mode) => setAssistantMode(mode),
          onToken: (token) => setStreamingText((prev) => prev + token),
          onDone: (fullText) => {
            abortRef.current = null;
            setStreamingText('');
            setIsProcessing(false);
            if (fullText.trim()) {
              addMessage({ role: 'assistant', content: fullText, language: locale });
              if (opts.speak) speakResponseRef.current?.(fullText);
            }
          },
          onError: () => {
            abortRef.current = null;
            setStreamingText('');
            setIsProcessing(false);
            addMessage({ role: 'assistant', content: t('assistant.error'), language: locale });
          },
        },
      );
      abortRef.current = controller;
    },
    [addMessage, locale, setIsProcessing, t],
  );

  const handleSendMessage = useCallback(async () => {
    const text = inputValue.trim();
    if (!text || isProcessing) return;
    setInputValue('');
    addMessage({ role: 'user', content: text, language: locale });
    runStream(text, messages);
  }, [inputValue, isProcessing, locale, messages, addMessage, runStream]);

  const handleStopStream = useCallback(() => {
    abortRef.current?.abort();
    abortRef.current = null;
    setStreamingText('');
    setIsProcessing(false);
  }, [setIsProcessing]);

  const handleRetry = useCallback(() => {
    const text = lastUserMessageRef.current;
    if (!text || isProcessing) return;
    runStream(text, messages);
  }, [isProcessing, messages, runStream]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const handleVoiceInput = async (transcript: string) => {
    addMessage({ role: 'user', content: transcript, language: locale });
    runStream(transcript, messages, { speak: true });
  };

  const speakResponse = (text: string) => {
    if (!window.speechSynthesis || !selectedVoice) return;

    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = getSynthesisLang(locale);
    utterance.voice = selectedVoice;
    utterance.rate = 1;
    utterance.pitch = 1;
    utterance.volume = 1;

    utterance.onstart = () => setVoiceState((prev) => ({ ...prev, isSpeaking: true }));
    utterance.onend = () => setVoiceState((prev) => ({ ...prev, isSpeaking: false }));
    utterance.onerror = () => setVoiceState((prev) => ({ ...prev, isSpeaking: false }));

    window.speechSynthesis.speak(utterance);
  };

  const speakResponseRef = useRef(speakResponse);
  useEffect(() => {
    speakResponseRef.current = speakResponse;
  }, [speakResponse]);

  const handleVoiceToggle = () => {
    if (!recognitionRef.current) {
      setVoiceState((prev) => ({ ...prev, error: t('assistant.voice.notSupported') }));
      return;
    }

    if (voiceState.isRecording) {
      recognitionRef.current.stop();
    } else if (voiceState.isSpeaking) {
      window.speechSynthesis.cancel();
      setVoiceState((prev) => ({ ...prev, isSpeaking: false }));
    } else {
      setVoiceState((prev) => ({ ...prev, transcript: '', error: undefined }));
      try {
        recognitionRef.current.start();
      } catch {
        setVoiceState((prev) => ({ ...prev, error: t('assistant.voice.error') }));
      }
    }
  };

  const handleStopVoice = () => {
    if (recognitionRef.current) recognitionRef.current.stop();
    window.speechSynthesis.cancel();
    setVoiceState({
      isRecording: false,
      isProcessing: false,
      isSpeaking: false,
      transcript: '',
    });
  };

  const handleClearChat = () => {
    clearMessages();
    window.speechSynthesis.cancel();
    setVoiceState({
      isRecording: false,
      isProcessing: false,
      isSpeaking: false,
      transcript: '',
    });
  };

  const handleCopyMessage = async (id: string, content: string) => {
    try {
      await navigator.clipboard.writeText(content);
      setCopiedId(id);
      window.setTimeout(() => setCopiedId((current) => (current === id ? null : current)), 1800);
    } catch {
      // Clipboard unavailable — text remains selectable in the bubble.
    }
  };

  const handleNavigate = (sectionId: string) => {
    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'start' });
      close();
    }
  };

  const navSections = useMemo(() => [
    { id: 'signal', label: t('nav.signal') },
    { id: 'mindset', label: t('nav.mindset') },
    { id: 'journey', label: t('nav.journey') },
    { id: 'capabilities', label: t('nav.capabilities') },
    { id: 'lab', label: t('nav.lab') },
    { id: 'knowledge', label: t('nav.knowledge') },
    { id: 'connections', label: t('nav.connections') },
    { id: 'next-signal', label: t('nav.nextSignal') },
  ], [t]);

  // Station HUD "MR ROBOT" button (and any in-world caller) opens the
  // companion via a window event — no hard coupling to DigitalWorld.
  useEffect(() => {
    const openSignal = () => {
      if (!isOpen) toggle();
    };
    window.addEventListener('mr-robot:open', openSignal);
    return () => window.removeEventListener('mr-robot:open', openSignal);
  }, [isOpen, toggle]);

  if (!isOpen) {
    return (
      <button
        type="button"
        className="assistant__signal"
        onClick={toggle}
        aria-label={t('world.robotSignalHint')}
        aria-expanded={false}
      >
        <span className="assistant__signal-eye" aria-hidden="true">
          <Bot size={13} />
        </span>
        <span className="assistant__signal-label">{t('world.robotSignal')}</span>
      </button>
    );
  }

  // Derive the holo state from React voice state (the mutable
  // robotAnimation.listening mirror is for the 3D robot, set in an effect).
  const robotStateClass = voiceState.isRecording
    ? ' assistant__panel--listening'
    : isProcessing
      ? ' assistant__panel--thinking'
      : voiceState.isSpeaking
        ? ' assistant__panel--speaking'
        : '';

  return (
    <div className="assistant__overlay" onClick={close} role="dialog" aria-modal="true" aria-labelledby="assistant-title">
      <div className={`assistant__panel holo-panel${robotStateClass}`} onClick={(e) => e.stopPropagation()}>
        {/* holographic scanline veil + corner brackets */}
        <span className="assistant__scanlines" aria-hidden="true" />
        <span className="assistant__corner assistant__corner--tl" aria-hidden="true" />
        <span className="assistant__corner assistant__corner--tr" aria-hidden="true" />
        <span className="assistant__corner assistant__corner--bl" aria-hidden="true" />
        <span className="assistant__corner assistant__corner--br" aria-hidden="true" />
        {/* Header */}
        <header className="assistant__header">
          <div className="assistant__header-left">
            <div className={`assistant__avatar${robotStateClass}`} aria-hidden="true">
              <span className="assistant__avatar-bot">
                <Bot size={24} />
              </span>
              <span className="assistant__avatar-eyes">
                <span className="assistant__avatar-eye" />
                <span className="assistant__avatar-eye" />
              </span>
              <span className="assistant__avatar-ring" />
            </div>
            <div>
              <h2 id="assistant-title" className="assistant__title">{t('assistant.title')}</h2>
              <p className="assistant__subtitle">{t('assistant.subtitle')}</p>
              <span
                className={`assistant__mode-badge assistant__mode-badge--${assistantMode}`}
                role="status"
              >
                <span className="assistant__mode-dot" aria-hidden="true" />
                {assistantMode === 'live' ? t('assistant.modeLive') : t('assistant.modeOffline')}
              </span>
              <span className="assistant__locale-chip holo-chip" aria-label={locale}>
                {locale.toUpperCase()}
              </span>
            </div>
          </div>
          <div className="assistant__header-right">
            <button
              className="assistant__icon-btn"
              onClick={handleClearChat}
              aria-label={t('assistant.clear')}
              disabled={messages.length <= 1}
            >
              <Trash2 size={18} aria-hidden="true" />
            </button>
            <button
              className="assistant__icon-btn"
              onClick={toggle}
              aria-label={t('common.close')}
            >
              <X size={18} aria-hidden="true" />
            </button>
          </div>
        </header>

        {/* Messages */}
        <div className="assistant__messages" role="log" aria-live="polite" aria-label="Conversation">
          {messages.map((message) => (
            <div key={message.id} className={`assistant__message assistant__message--${message.role}`}>
              <div className="assistant__message-bubble">
                <div className="assistant__message-content" dir={message.language?.startsWith('ar') ? 'rtl' : 'ltr'}>
                  {message.role === 'assistant' ? (
                    <div className="assistant__markdown">{renderAssistantText(message.content)}</div>
                  ) : (
                    <p>{message.content}</p>
                  )}
                </div>
                <div className="assistant__message-meta">
                  <time className="assistant__message-time" dateTime={message.timestamp.toISOString()}>
                    {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </time>
                  {message.role === 'assistant' && (
                    <>
                      <button
                        className="assistant__copy-btn"
                        onClick={() => handleCopyMessage(message.id, message.content)}
                        aria-label={t('assistant.copy')}
                      >
                        {copiedId === message.id ? (
                          <Check size={14} aria-hidden="true" />
                        ) : (
                          <Copy size={14} aria-hidden="true" />
                        )}
                      </button>
                      <button
                        className="assistant__copy-btn"
                        onClick={() => speakResponseRef.current?.(message.content)}
                        aria-label={t('assistant.speak')}
                        disabled={!selectedVoice}
                      >
                        <Volume2 size={14} aria-hidden="true" />
                      </button>
                      {message.id === messages[messages.length - 1]?.id && !isProcessing && (
                        <button
                          className="assistant__copy-btn"
                          onClick={handleRetry}
                          aria-label={t('assistant.retry')}
                        >
                          <RotateCcw size={14} aria-hidden="true" />
                        </button>
                      )}
                    </>
                  )}
                </div>
              </div>
            </div>
          ))}

          {isProcessing && streamingText === '' && (
            <div className="assistant__message assistant__message--assistant assistant__message--typing">
              <div className="assistant__message-bubble">
                <div className="assistant__typing-indicator" aria-label={t('assistant.thinking')}>
                  <span></span>
                  <span></span>
                  <span></span>
                </div>
              </div>
            </div>
          )}

          {streamingText !== '' && (
            <div className="assistant__message assistant__message--assistant">
              <div className="assistant__message-bubble">
                <div className="assistant__message-content" dir={locale.startsWith('ar') ? 'rtl' : 'ltr'}>
                  <div className="assistant__markdown">{renderAssistantText(streamingText)}</div>
                </div>
                <span className="assistant__stream-caret" aria-hidden="true" />
              </div>
            </div>
          )}

          {messages.length <= 1 && !isProcessing && (
            <div className="assistant__suggestions">
              {(t('assistant.suggestions') as unknown as string[]).map((suggestion) => (
                <button
                  key={suggestion}
                  type="button"
                  className="assistant__suggestion-chip"
                  onClick={() => {
                    addMessage({ role: 'user', content: suggestion, language: locale });
                    runStream(suggestion, messages);
                  }}
                >
                  {suggestion}
                </button>
              ))}
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Voice Status */}
        {(voiceState.isRecording || voiceState.isProcessing || voiceState.isSpeaking) && (
          <div className="assistant__voice-status" aria-live="polite">
            {voiceState.isRecording && (
              <span className="assistant__voice-indicator assistant__voice-indicator--recording">
                <span className="assistant__voice-pulse" aria-hidden="true"></span>
                {t('assistant.voice.listening')}
              </span>
            )}
            {voiceState.isProcessing && (
              <span className="assistant__voice-indicator assistant__voice-indicator--processing">
                <Volume2 size={16} className="assistant__voice-spinner" aria-hidden="true" />
                {t('assistant.voice.processing')}
              </span>
            )}
            {voiceState.isSpeaking && (
              <span className="assistant__voice-indicator assistant__voice-indicator--speaking">
                <Volume2 size={16} aria-hidden="true" />
                {t('assistant.voice.speaking')}
              </span>
            )}
            {voiceState.error && (
              <span className="assistant__voice-error">{voiceState.error}</span>
            )}
            {voiceState.transcript && !voiceState.isRecording && (
              <span className="assistant__voice-transcript">"{voiceState.transcript}"</span>
            )}
            <button
              className="assistant__voice-stop"
              onClick={handleStopVoice}
              aria-label={t('assistant.voice.stop')}
            >
              <Square size={18} aria-hidden="true" />
            </button>
          </div>
        )}

        {/* Navigation Quick Links */}
        {showNavigation && (
          <div className="assistant__navigation">
            <h3 className="assistant__navigation-title">{t('assistant.navigation.title')}</h3>
            <div className="assistant__navigation-list">
              {navSections.map((section) => (
                <button
                  key={section.id}
                  className="assistant__navigation-item"
                  onClick={() => handleNavigate(section.id)}
                >
                  {section.label}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Input Area */}
        <div className="assistant__input-area">
          <div className="assistant__input-wrapper">
            <button
              className={`assistant__voice-btn ${voiceState.isRecording ? 'assistant__voice-btn--recording' : ''} ${voiceState.isSpeaking ? 'assistant__voice-btn--speaking' : ''}`}
              onClick={handleVoiceToggle}
              disabled={!isRecognitionSupported && !voiceState.isSpeaking}
              aria-label={voiceState.isRecording ? t('assistant.voice.stop') : voiceState.isSpeaking ? t('assistant.voice.stop') : t('assistant.voice.start')}
              aria-pressed={voiceState.isRecording || voiceState.isSpeaking}
            >
              <Mic size={20} aria-hidden="true" />
            </button>

            <textarea
              ref={inputRef}
              className="assistant__input"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={t('assistant.placeholder')}
              disabled={isProcessing}
              rows={1}
              aria-label="Message input"
            />

            <button
              className="assistant__nav-toggle"
              onClick={() => setShowNavigation(!showNavigation)}
              aria-expanded={showNavigation}
              aria-label={t('assistant.navigation.title')}
            >
              <Home size={18} aria-hidden="true" />
            </button>

            {isProcessing ? (
              <button
                className="assistant__send-btn assistant__send-btn--stop"
                onClick={handleStopStream}
                aria-label={t('assistant.stop')}
              >
                <CircleStop size={20} aria-hidden="true" />
              </button>
            ) : (
              <button
                className="assistant__send-btn"
                onClick={handleSendMessage}
                disabled={!inputValue.trim()}
                aria-label={t('assistant.send')}
              >
                <SendHorizonal size={20} aria-hidden="true" />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * Safe plain-text renderer for assistant messages.
 * Parses only **bold**, *italic*, `code`, and line breaks into React
 * elements — message text is never injected as HTML, so no markup in a
 * reply (or a future LLM response) can execute.
 */
function renderAssistantText(text: string): React.ReactNode[] {
  const blocks: React.ReactNode[] = [];
  const lines = text.split('\n');

  lines.forEach((line, lineIndex) => {
    if (lineIndex > 0) blocks.push(<br key={`br-${lineIndex}`} />);

    const parts = line.split(/(\*\*.+?\*\*|\*[^*]+?\*|`[^`]+?`)/g).filter(Boolean);
    parts.forEach((part, partIndex) => {
      const key = `${lineIndex}-${partIndex}`;
      if (part.startsWith('**') && part.endsWith('**')) {
        blocks.push(<strong key={key}>{part.slice(2, -2)}</strong>);
      } else if (part.startsWith('*') && part.endsWith('*') && part.length > 2) {
        blocks.push(<em key={key}>{part.slice(1, -1)}</em>);
      } else if (part.startsWith('`') && part.endsWith('`')) {
        blocks.push(<code key={key}>{part.slice(1, -1)}</code>);
      } else {
        blocks.push(<span key={key}>{part}</span>);
      }
    });
  });

  return blocks;
}

export default Assistant;