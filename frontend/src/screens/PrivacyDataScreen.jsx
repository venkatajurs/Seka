import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Lock, Radio, Clock, Trash2, ChevronRight, Loader2, AlertTriangle, CheckCircle } from 'lucide-react';
import ScreenHeader from '../components/ScreenHeader';
import { api } from '../services/api';

export default function PrivacyDataScreen() {
  const navigate = useNavigate();
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteSuccessMsg, setDeleteSuccessMsg] = useState(null);

  const handleConfirmDelete = async () => {
    setIsDeleting(true);
    try {
      const res = await api.purgeAllData();
      // Clear all browser session storage
      sessionStorage.removeItem('seka_active_session_id');
      sessionStorage.removeItem('seka_pending_recap_id');

      setShowConfirmModal(false);
      setDeleteSuccessMsg(`All data cleared successfully (${res.purgedCount} records removed).`);
    } catch (err) {
      console.error('[SEKA] Error purging data:', err.message);
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="flex flex-col min-h-screen px-4 pb-8 pt-1 justify-between">
      {/* Header */}
      <ScreenHeader
        showClose={true}
        onBack={() => navigate('/')}
      />

      <div className="space-y-4 mt-2 flex-1">
        {/* Title */}
        <div>
          <h1 className="font-serif text-[26px] font-medium text-text-charcoal leading-tight">
            Privacy & Data
          </h1>
          <p className="text-[13px] text-text-secondary mt-1">
            Your wellbeing conversations deserve care.
          </p>
        </div>

        {/* Success Banner if purged */}
        {deleteSuccessMsg && (
          <div className="bg-[#EBF7EE] border border-[#A6E1B6] rounded-lg p-3 flex items-start gap-2.5 text-[#1E6B35]">
            <CheckCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
            <div className="text-[12px] leading-snug">
              <span className="font-semibold block">Data Cleared</span>
              <span>{deleteSuccessMsg}</span>
            </div>
          </div>
        )}

        {/* Card 1: What Seka saves */}
        <div className="bg-surface-white rounded-lg p-4 border border-border-warm shadow-card space-y-3">
          <div className="flex items-center gap-2 text-primary-terracotta">
            <span className="w-6 h-6 rounded-full bg-primary-soft flex items-center justify-center">
              <Lock className="w-3.5 h-3.5 text-primary-terracotta" />
            </span>
            <h2 className="text-[14px] font-semibold text-text-charcoal">What Seka saves</h2>
          </div>
          <p className="text-[12px] text-text-secondary leading-relaxed">
            Your confirmed check-ins help Seka remember your wellbeing patterns over time.
          </p>

          <div className="space-y-2 pt-1">
            <div>
              <span className="text-[12px] font-semibold text-text-charcoal block">Check-in notes & history</span>
              <span className="text-[11px] text-text-secondary leading-snug block">
                Structured wellbeing notes (sleep, energy, meals, mood, discomfort) are stored in your device's persistent SQLite database only after you confirm.
              </span>
            </div>
            <div>
              <span className="text-[12px] font-semibold text-text-charcoal block">Conversations</span>
              <span className="text-[11px] text-text-secondary leading-snug block">
                Transcripts are ephemeral in memory during dialogue and not stored in the database. When live AI is enabled, conversation text and prior check-in summaries are processed via OpenRouter and its selected model provider to generate empathetic replies and structured recaps.
              </span>
            </div>
            <div>
              <span className="text-[12px] font-semibold text-text-charcoal block">Voice & Speech features</span>
              <span className="text-[11px] text-text-secondary leading-snug block">
                Speech recognition and voice playback use standard browser APIs (Web Speech API). Depending on your browser and platform, speech audio may be processed on-device or via browser vendor services.
              </span>
            </div>
          </div>
        </div>

        {/* Card 2: How Seka understands you */}
        <div className="bg-surface-white rounded-lg p-4 border border-border-warm shadow-card space-y-2.5">
          <div className="flex items-center gap-2 text-text-charcoal">
            <span className="w-6 h-6 rounded-full bg-bg-muted flex items-center justify-center">
              <Radio className="w-3.5 h-3.5 text-text-secondary" />
            </span>
            <h2 className="text-[14px] font-semibold text-text-charcoal">How Seka understands you</h2>
          </div>
          <p className="text-[12px] text-text-secondary leading-relaxed">
            Seka uses speech recognition and AI to understand your words and organise your check-in.
          </p>

          <div className="bg-bg-muted/80 rounded-md p-2.5 border border-border-warm text-[11px] text-text-secondary leading-relaxed space-y-1">
            <p>
              When live AI is enabled, Seka sends conversation content and relevant context to OpenRouter for processing by the selected model provider. In demo mode without an API key, deterministic local logic is used.
            </p>
            <p className="text-[10px] text-text-secondary/80">
              * Local data deletion clears 100% of records in this device's application database and memory, but does not claim deletion of data previously processed by external browser or cloud providers.
            </p>
          </div>
        </div>

        {/* Section: You're in control */}
        <div className="pt-1 space-y-2.5">
          <h3 className="font-serif text-[17px] font-medium text-text-charcoal">
            You're in control
          </h3>

          <div
            onClick={() => navigate('/check-ins')}
            role="button"
            tabIndex={0}
            className="bg-surface-white rounded-lg p-3.5 border border-border-warm shadow-card flex items-center justify-between cursor-pointer hover:border-primary-soft transition-colors"
          >
            <div className="flex items-center gap-3">
              <Clock className="w-4 h-4 text-text-secondary" />
              <div>
                <span className="text-[13px] font-semibold text-text-charcoal block">Manage my check-ins</span>
                <span className="text-[11px] text-text-secondary block">Review or edit your saved wellbeing notes.</span>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-text-secondary" />
          </div>

          {/* Delete All Data Trigger */}
          <div
            onClick={() => setShowConfirmModal(true)}
            role="button"
            tabIndex={0}
            className="bg-surface-white rounded-lg p-3.5 border border-primary-coral/20 shadow-card flex items-center justify-between cursor-pointer hover:bg-primary-soft/30 transition-colors"
          >
            <div className="flex items-center gap-3">
              <Trash2 className="w-4 h-4 text-primary-terracotta" />
              <div>
                <span className="text-[13px] font-semibold text-primary-terracotta block">Clear all my data</span>
                <span className="text-[11px] text-text-secondary block">Permanently remove all check-ins and pending notes.</span>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-text-secondary" />
          </div>
        </div>
      </div>

      {/* Confirmation Modal */}
      {showConfirmModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-text-charcoal/40 backdrop-blur-sm animate-fade-in">
          <div className="bg-surface-white rounded-2xl max-w-[320px] w-full p-6 shadow-xl border border-border-warm text-center space-y-4">
            <div className="w-12 h-12 rounded-full bg-primary-soft flex items-center justify-center mx-auto text-primary-terracotta">
              <AlertTriangle className="w-6 h-6 stroke-[2]" />
            </div>

            <div>
              <h3 className="font-serif text-[19px] font-medium text-text-charcoal">
                Clear all your data?
              </h3>
              <p className="text-[13px] text-text-secondary mt-1.5 leading-relaxed">
                This will permanently delete all confirmed check-ins, pending recaps, and active conversation drafts from this device and database. This action cannot be undone.
              </p>
            </div>

            <div className="space-y-2 pt-2">
              <button
                type="button"
                onClick={handleConfirmDelete}
                disabled={isDeleting}
                className="w-full py-2.5 px-4 rounded-full bg-primary-terracotta text-surface-white font-medium text-[13px] shadow-sm hover:brightness-110 active:scale-95 transition-all flex items-center justify-center gap-2"
              >
                {isDeleting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin text-surface-white" />
                    <span>Clearing...</span>
                  </>
                ) : (
                  <span>Yes, delete everything</span>
                )}
              </button>

              <button
                type="button"
                onClick={() => setShowConfirmModal(false)}
                disabled={isDeleting}
                className="w-full py-2.5 px-4 rounded-full bg-bg-muted text-text-charcoal font-medium text-[13px] hover:bg-border-warm active:scale-95 transition-all"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
