import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Mic, MicOff, Volume2, VolumeX, ArrowRight, Loader2, Sparkles, AlertCircle, RefreshCw } from 'lucide-react';
import ScreenHeader from '../components/ScreenHeader';
import { api } from '../services/api';

export default function ConversationScreen() {
  const navigate = useNavigate();
  const [session, setSession] = useState(null);
  const [messages, setMessages] = useState([]);
  const [inputText, setInputText] = useState('');
  const [isLoadingSession, setIsLoadingSession] = useState(true);
  const [isSending, setIsSending] = useState(false);
  const [isFinishing, setIsFinishing] = useState(false);
  const [errorMessage, setErrorMessage] = useState(null);
  const [emptyDialog, setEmptyDialog] = useState({ open: false, message: '' });
  const [lastFailedMessage, setLastFailedMessage] = useState(null);

  // Voice STT State
  const [isListening, setIsListening] = useState(false);
  const [sttSupported, setSttSupported] = useState(true);
  const [sttError, setSttError] = useState(null);
  const recognitionRef = useRef(null);

  // Voice TTS State
  const [speakingMessageId, setSpeakingMessageId] = useState(null);
  const [ttsSupported, setTtsSupported] = useState(true);

  const messagesEndRef = useRef(null);

  // Auto-scroll to bottom of conversation feed
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isSending]);

  // Initialize Speech Recognition (STT)
  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setSttSupported(false);
      return;
    }

    try {
      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = true;
      recognition.lang = 'en-IN'; // Default to Indian English; supports regional accents

      recognition.onstart = () => {
        setIsListening(true);
        setSttError(null);
      };

      recognition.onresult = (event) => {
        let transcript = '';
        for (let i = event.resultIndex; i < event.results.length; i++) {
          transcript += event.results[i][0].transcript;
        }
        if (transcript) {
          setInputText((prev) => {
            // Append or replace draft
            const trimmed = prev.trim();
            return trimmed ? `${trimmed} ${transcript}` : transcript;
          });
        }
      };

      recognition.onerror = (event) => {
        console.warn('[STT Error]', event.error);
        if (event.error === 'not-allowed') {
          setSttError('Microphone permission denied. You can continue by typing.');
        } else if (event.error === 'no-speech') {
          setSttError('No speech detected. Please try again.');
        } else {
          setSttError(`Voice input error: ${event.error}`);
        }
        setIsListening(false);
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current = recognition;
    } catch (err) {
      console.warn('[STT Init Failed]', err.message);
      setSttSupported(false);
    }

    return () => {
      if (recognitionRef.current) {
        try { recognitionRef.current.abort(); } catch {}
      }
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  // Check TTS Support
  useEffect(() => {
    if (!('speechSynthesis' in window)) {
      setTtsSupported(false);
    }
  }, []);

  // Initialize or restore session using sessionStorage
  useEffect(() => {
    const initSession = async () => {
      setIsLoadingSession(true);
      setErrorMessage(null);
      const activeId = sessionStorage.getItem('seka_active_session_id');

      if (activeId) {
        try {
          const existing = await api.getSession(activeId);
          if (existing && existing.status === 'active') {
            setSession(existing);
            setMessages(existing.messages || []);
            setIsLoadingSession(false);
            return;
          }
        } catch (err) {
          console.warn('[SEKA] Active session not found or expired; creating fresh session.');
          sessionStorage.removeItem('seka_active_session_id');
        }
      }

      // Create new session
      try {
        const newSession = await api.createSession();
        sessionStorage.setItem('seka_active_session_id', newSession.sessionId);
        setSession(newSession);
        setMessages(newSession.messages || [
          {
            messageId: 'initial',
            role: 'assistant',
            content: newSession.greeting || 'Hey Ananya! How has your day been?',
            timestamp: new Date().toISOString(),
          },
        ]);
      } catch (err) {
        setErrorMessage('Unable to connect to Seka assistant. Please check your connection.');
      } finally {
        setIsLoadingSession(false);
      }
    };

    initSession();
  }, []);

  // STT Toggle
  const toggleListening = () => {
    if (!sttSupported) {
      setSttError('Speech recognition is not supported in this browser. Please type your message.');
      return;
    }
    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
    } else {
      setSttError(null);
      try {
        recognitionRef.current?.start();
      } catch (err) {
        console.warn('SpeechRecognition start failed:', err);
      }
    }
  };

  // TTS Play / Stop
  const handleToggleSpeak = (messageId, text) => {
    if (!ttsSupported) return;

    if (speakingMessageId === messageId) {
      window.speechSynthesis.cancel();
      setSpeakingMessageId(null);
      return;
    }

    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'en-IN';
    utterance.rate = 0.95; // Gentle, calm pace

    utterance.onend = () => {
      setSpeakingMessageId(null);
    };
    utterance.onerror = () => {
      setSpeakingMessageId(null);
    };

    setSpeakingMessageId(messageId);
    window.speechSynthesis.speak(utterance);
  };

  // Send user message
  const handleSend = async (e, retryText = null) => {
    if (e) e.preventDefault();
    const text = (retryText || inputText).trim();
    if (!text || isSending || !session || session.status !== 'active') return;

    // If STT was active, stop it
    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
    }

    const tempUserMsg = {
      messageId: `temp-${Date.now()}`,
      role: 'user',
      content: text,
      timestamp: new Date().toISOString(),
      inputMethod: isListening ? 'voice' : 'text',
    };

    setMessages((prev) => [...prev, tempUserMsg]);
    if (!retryText) setInputText('');
    setIsSending(true);
    setErrorMessage(null);
    setLastFailedMessage(null);

    try {
      const res = await api.sendMessage(session.sessionId, text, tempUserMsg.inputMethod);
      setMessages((prev) => [
        ...prev.filter((m) => m.messageId !== tempUserMsg.messageId),
        res.userMessage,
        res.assistantMessage,
      ]);
    } catch (err) {
      console.error('[SEKA] Message send failed:', err.message);
      // Case C: Live provider failure -> preserve turn & allow retry without fallback to mock
      setErrorMessage(err.message || 'Unable to reach AI assistant. Your message is preserved—tap retry.');
      setLastFailedMessage(text);
      // Remove temporary message so user can retry cleanly
      setMessages((prev) => prev.filter((m) => m.messageId !== tempUserMsg.messageId));
      setInputText(text);
    } finally {
      setIsSending(false);
    }
  };

  // Finish check-in
  const handleFinish = async () => {
    if (isFinishing || !session || session.status !== 'active') return;

    setIsFinishing(true);
    setErrorMessage(null);

    try {
      const res = await conversationServiceFinish(session.sessionId);
      if (!res.isMeaningful) {
        setEmptyDialog({
          open: true,
          message: res.message || 'No specific wellbeing details were shared during this conversation.',
        });
        setIsFinishing(false);
        return;
      }

      sessionStorage.removeItem('seka_active_session_id');
      navigate('/check-ins', { state: { recapId: res.pendingRecapId } });
    } catch (err) {
      console.error('[SEKA] Finish check-in failed:', err.message);
      setErrorMessage(err.message || 'Failed to complete check-in. Please try again.');
      setIsFinishing(false);
    }
  };

  const conversationServiceFinish = async (sessionId) => {
    return await api.finishSession(sessionId);
  };

  const handleEmptyReturnHome = () => {
    sessionStorage.removeItem('seka_active_session_id');
    navigate('/');
  };

  return (
    <div className="flex flex-col h-screen max-w-md mx-auto bg-bg-canvas relative overflow-hidden">
      {/* Header */}
      <ScreenHeader
        title="Check-in"
        showBack={true}
        onBack={() => navigate('/')}
        rightElement={
          <button
            type="button"
            onClick={handleFinish}
            disabled={isFinishing || messages.length <= 1}
            className={`px-3.5 py-1.5 rounded-full text-[12px] font-medium transition-all ${
              messages.length <= 1
                ? 'bg-border-warm/60 text-text-secondary cursor-not-allowed opacity-60'
                : 'bg-primary-soft text-primary-terracotta border border-primary-coral/30 hover:bg-primary-soft/80 active:scale-95'
            }`}
          >
            {isFinishing ? (
              <span className="flex items-center gap-1.5">
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                <span>Finishing...</span>
              </span>
            ) : (
              <span>Finish check-in</span>
            )}
          </button>
        }
      />

      {/* Mode / Intelligence Badge */}
      <div className="px-4 py-1.5 bg-bg-canvas flex items-center justify-between border-b border-border-warm/40 text-[11px] text-text-secondary">
        <div className="flex items-center gap-1.5">
          {session?.isLiveAI ? (
            <>
              <Sparkles className="w-3.5 h-3.5 text-primary-coral" />
              <span className="font-medium text-text-charcoal">Live AI</span>
            </>
          ) : (
            <>
              <span className="w-2 h-2 rounded-full bg-border-warm"></span>
              <span>Demo Mode (Deterministic Mock)</span>
            </>
          )}
        </div>
        <span>At most 1 follow-up</span>
      </div>

      {/* Message Feed */}
      <div className="flex-1 overflow-y-auto px-4 py-3 space-y-3.5">
        {isLoadingSession ? (
          <div className="flex items-center justify-center h-full text-[13px] text-text-secondary">
            <Loader2 className="w-5 h-5 animate-spin mr-2 text-primary-coral" />
            <span>Connecting with Seka...</span>
          </div>
        ) : (
          messages.map((msg) => {
            const isUser = msg.role === 'user';
            const isSpeaking = speakingMessageId === msg.messageId;

            return (
              <div
                key={msg.messageId}
                className={`flex flex-col ${isUser ? 'items-end' : 'items-start'} space-y-1 animate-fade-in`}
              >
                <div
                  className={`max-w-[82%] px-3.5 py-2.5 rounded-2xl text-[13.5px] leading-relaxed shadow-sm ${
                    isUser
                      ? 'bg-primary-coral text-surface-white rounded-br-none'
                      : 'bg-surface-white text-text-charcoal border border-border-warm rounded-bl-none'
                  }`}
                >
                  <p>{msg.content}</p>
                </div>

                {/* Assistant Turn Audio TTS Toggle */}
                {!isUser && ttsSupported && (
                  <button
                    type="button"
                    onClick={() => handleToggleSpeak(msg.messageId, msg.content)}
                    aria-label={isSpeaking ? 'Stop listening' : 'Listen to message'}
                    className={`inline-flex items-center gap-1 text-[11px] px-2 py-0.5 rounded-full transition-colors ${
                      isSpeaking
                        ? 'bg-primary-soft text-primary-terracotta font-medium'
                        : 'text-text-secondary hover:text-text-charcoal'
                    }`}
                  >
                    {isSpeaking ? (
                      <>
                        <VolumeX className="w-3 h-3 text-primary-terracotta" />
                        <span>Stop</span>
                      </>
                    ) : (
                      <>
                        <Volume2 className="w-3 h-3 text-text-secondary" />
                        <span>Listen</span>
                      </>
                    )}
                  </button>
                )}
              </div>
            );
          })
        )}

        {isSending && (
          <div className="flex items-start space-y-1 animate-fade-in">
            <div className="bg-surface-white border border-border-warm rounded-2xl rounded-bl-none px-4 py-2.5 shadow-sm text-text-secondary flex items-center gap-2 text-[12px]">
              <Loader2 className="w-3.5 h-3.5 animate-spin text-primary-coral" />
              <span>Seka is reflecting...</span>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Error & Retry Banner */}
      {errorMessage && (
        <div className="mx-4 mb-2 p-2.5 rounded-lg bg-[#FFEFEF] border border-[#FFCDCD] flex items-center justify-between gap-2 text-[12px] text-[#A82A2A]">
          <div className="flex items-center gap-1.5 flex-1 leading-snug">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            <span>{errorMessage}</span>
          </div>
          {lastFailedMessage && (
            <button
              onClick={() => handleSend(null, lastFailedMessage)}
              className="px-2.5 py-1 bg-surface-white border border-[#FFCDCD] rounded-md font-medium text-[11px] text-[#A82A2A] hover:bg-[#FFF5F5] inline-flex items-center gap-1"
            >
              <RefreshCw className="w-3 h-3" />
              <span>Retry</span>
            </button>
          )}
        </div>
      )}

      {/* STT Feedback / Error Banner */}
      {sttError && (
        <div className="mx-4 mb-2 p-2 rounded-lg bg-bg-muted border border-border-warm flex items-center justify-between text-[11px] text-text-secondary">
          <span>{sttError}</span>
          <button onClick={() => setSttError(null)} className="font-semibold text-text-charcoal px-1.5">
            ✕
          </button>
        </div>
      )}

      {/* Input Area */}
      <div className="p-3 bg-surface-white border-t border-border-warm">
        {/* Active Listening Indicator */}
        {isListening && (
          <div className="flex items-center justify-between px-3 py-1 mb-2 rounded-full bg-primary-soft/50 border border-primary-coral/20 text-[11px] text-primary-terracotta animate-pulse">
            <span className="flex items-center gap-1.5 font-medium">
              <span className="w-2 h-2 rounded-full bg-primary-coral animate-ping"></span>
              Listening... Speak in English, Hindi, or Telugu
            </span>
            <button onClick={toggleListening} className="underline font-semibold">
              Stop
            </button>
          </div>
        )}

        <form onSubmit={(e) => handleSend(e)} className="flex items-center gap-2">
          {/* Microphone STT Button */}
          <button
            type="button"
            onClick={toggleListening}
            aria-label={isListening ? 'Stop microphone' : 'Start microphone speech-to-text'}
            className={`w-10 h-10 rounded-full flex items-center justify-center transition-all ${
              isListening
                ? 'bg-primary-coral text-surface-white shadow-md animate-pulse scale-105'
                : 'bg-bg-muted text-text-secondary hover:text-text-charcoal hover:bg-border-warm/60 active:scale-95'
            }`}
          >
            {isListening ? (
              <MicOff className="w-4 h-4 text-surface-white stroke-[2.2]" />
            ) : (
              <Mic className="w-4 h-4 stroke-[2]" />
            )}
          </button>

          {/* Text Input */}
          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder={isListening ? 'Listening...' : 'Type or speak about your day...'}
            disabled={isSending || isFinishing}
            className="flex-1 px-3.5 py-2.5 rounded-full border border-border-warm bg-bg-canvas text-[13px] text-text-charcoal placeholder:text-text-secondary focus:outline-none focus:border-primary-coral focus:ring-1 focus:ring-primary-coral transition-colors"
          />

          {/* Explicit Send Button */}
          <button
            type="submit"
            disabled={!inputText.trim() || isSending || isFinishing}
            aria-label="Send message"
            className="w-10 h-10 rounded-full bg-primary-coral text-surface-white flex items-center justify-center disabled:opacity-40 disabled:cursor-not-allowed hover:brightness-105 active:scale-95 transition-all shadow-sm"
          >
            <ArrowRight className="w-4 h-4 stroke-[2.4]" />
          </button>
        </form>
      </div>

      {/* Empty Conversation Modal Dialog */}
      {emptyDialog.open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-text-charcoal/40 backdrop-blur-sm animate-fade-in">
          <div className="bg-surface-white rounded-2xl max-w-[320px] w-full p-6 shadow-xl border border-border-warm text-center space-y-4">
            <h3 className="font-serif text-[20px] font-medium text-text-charcoal">
              Nothing to Save
            </h3>
            <p className="text-[13px] text-text-secondary leading-relaxed">
              {emptyDialog.message}
            </p>
            <div className="space-y-2 pt-2">
              <button
                type="button"
                onClick={() => setEmptyDialog({ open: false, message: '' })}
                className="w-full py-2.5 px-4 rounded-full bg-primary-coral text-surface-white font-medium text-[13px] shadow-sm hover:brightness-105 active:scale-95 transition-all"
              >
                Continue check-in
              </button>
              <button
                type="button"
                onClick={handleEmptyReturnHome}
                className="w-full py-2.5 px-4 rounded-full bg-bg-muted text-text-charcoal font-medium text-[13px] hover:bg-border-warm active:scale-95 transition-all"
              >
                Return Home
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
