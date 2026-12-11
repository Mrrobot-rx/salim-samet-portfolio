/**
 * Mr Robot - Multilingual AI Assistant
 * Text conversation, voice support, navigation assistance
 */

import { useState, useRef, useEffect, useCallback, useMemo } from 'react';
import { useLanguage } from '../../hooks';
import { useAssistant, generateAssistantResponse } from '../../hooks/useAssistant';
import type { SupportedLocale } from '../../locales';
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

  const handleSendMessage = useCallback(async () => {
    const text = inputValue.trim();
    if (!text || isProcessing) return;

    setInputValue('');
    addMessage({ role: 'user', content: text, language: locale });
    setIsProcessing(true);

    try {
      const response = await generateAssistantResponse(text, locale, messages);
      addMessage({ role: 'assistant', content: response, language: locale });
    } catch {
      addMessage({
        role: 'assistant',
        content: t('assistant.error'),
        language: locale,
      });
    } finally {
      setIsProcessing(false);
    }
  }, [inputValue, isProcessing, locale, messages, addMessage, setIsProcessing, t]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const handleVoiceInput = async (transcript: string) => {
    addMessage({ role: 'user', content: transcript, language: locale });
    setIsProcessing(true);

    try {
      const response = await generateAssistantResponse(transcript, locale, messages);
      addMessage({ role: 'assistant', content: response, language: locale });
      speakResponse(response);
    } catch {
      addMessage({
        role: 'assistant',
        content: t('assistant.error'),
        language: locale,
      });
    } finally {
      setIsProcessing(false);
    }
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

  const handleCopyMessage = (content: string) => {
    navigator.clipboard.writeText(content);
    // Could show toast here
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

  if (!isOpen) return null;

  return (
    <div className="assistant__overlay" onClick={close} role="dialog" aria-modal="true" aria-labelledby="assistant-title">
      <div className="assistant__panel" onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <header className="assistant__header">
          <div className="assistant__header-left">
            <div className="assistant__avatar" aria-hidden="true">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <rect x="2" y="3" width="20" height="14" rx="2" />
                <path d="M8 21h8" />
                <path d="M12 17v4" />
              </svg>
            </div>
            <div>
              <h2 id="assistant-title" className="assistant__title">{t('assistant.title')}</h2>
              <p className="assistant__subtitle">{t('assistant.subtitle')}</p>
            </div>
          </div>
          <div className="assistant__header-right">
            <button
              className="assistant__icon-btn"
              onClick={handleClearChat}
              aria-label={t('assistant.clear')}
              disabled={messages.length <= 1}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
              </svg>
            </button>
            <button
              className="assistant__icon-btn"
              onClick={toggle}
              aria-label="Close assistant"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M18 6L6 18M6 6l12 12" />
              </svg>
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
                    <button
                      className="assistant__copy-btn"
                      onClick={() => handleCopyMessage(message.content)}
                      aria-label={t('assistant.copy')}
                    >
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <rect x="9" y="9" width="13" height="13" rx="2" />
                        <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
                      </svg>
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}

          {isProcessing && (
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
                <svg className="assistant__voice-spinner" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="12" cy="12" r="10" strokeOpacity="0.25" />
                  <path d="M12 2a10 10 0 0 1 10 10" strokeLinecap="round" />
                </svg>
                {t('assistant.voice.processing')}
              </span>
            )}
            {voiceState.isSpeaking && (
              <span className="assistant__voice-indicator assistant__voice-indicator--speaking">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M11 5L6 9H2v6h4l5 4V5z" />
                  <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
                  <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
                </svg>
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
              aria-label="Stop voice interaction"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <rect x="6" y="6" width="12" height="12" rx="2" />
              </svg>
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
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z" />
                <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
                <line x1="12" y1="19" x2="12" y2="22" />
              </svg>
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
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
                <polyline points="9 22 9 12 15 12 15 22" />
              </svg>
            </button>

            <button
              className="assistant__send-btn"
              onClick={handleSendMessage}
              disabled={!inputValue.trim() || isProcessing}
              aria-label={t('assistant.send')}
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <line x1="22" y1="2" x2="11" y2="13" />
                <polygon points="22 2 15 22 11 13 22 2" />
              </svg>
            </button>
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