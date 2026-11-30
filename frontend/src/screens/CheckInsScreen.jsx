import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Moon, Zap, Utensils, Smile, User, Edit3, ChevronRight, Loader2, Check, X } from 'lucide-react';
import ScreenHeader from '../components/ScreenHeader';
import { api } from '../services/api';

export default function CheckInsScreen() {
  const navigate = useNavigate();
  const location = useLocation();

  // Pending Recap State
  const [pendingRecap, setPendingRecap] = useState(null);
  const [isLoadingRecap, setIsLoadingRecap] = useState(false);
  const [isConfirming, setIsConfirming] = useState(false);
  const [editingField, setEditingField] = useState(null);
  const [fieldDraftValue, setFieldDraftValue] = useState('');
  const [isSavingField, setIsSavingField] = useState(false);

  // Confirmed History State
  const [historyItems, setHistoryItems] = useState([]);
  const [isLoadingHistory, setIsLoadingHistory] = useState(true);

  // 1. Load Confirmed History
  const loadHistory = () => {
    setIsLoadingHistory(true);
    api.getCheckIns(20, 0)
      .then((data) => {
        setHistoryItems(data?.items || []);
      })
      .catch((err) => {
        console.warn('[SEKA] Error loading check-in history:', err.message);
      })
      .finally(() => {
        setIsLoadingHistory(false);
      });
  };

  useEffect(() => {
    loadHistory();
  }, []);

  // 2. Load Pending Recap (from location state or sessionStorage)
  useEffect(() => {
    const recapId = location.state?.recapId || sessionStorage.getItem('seka_pending_recap_id');
    if (recapId) {
      setIsLoadingRecap(true);
      api.getPendingRecap(recapId)
        .then((data) => {
          setPendingRecap(data);
          sessionStorage.setItem('seka_pending_recap_id', data.pendingRecapId);
        })
        .catch((err) => {
          // If recap no longer exists (e.g. was already confirmed or deleted)
          console.warn('[SEKA] Pending recap not found or already confirmed:', err.message);
          sessionStorage.removeItem('seka_pending_recap_id');
          setPendingRecap(null);
        })
        .finally(() => {
          setIsLoadingRecap(false);
        });
    }
  }, [location.state]);

  const getDimensionIcon = (key) => {
    switch (key) {
      case 'sleep': return <Moon className="w-4 h-4 text-text-secondary" />;
      case 'energy': return <Zap className="w-4 h-4 text-text-secondary" />;
      case 'meals': return <Utensils className="w-4 h-4 text-text-secondary" />;
      case 'mood': return <Smile className="w-4 h-4 text-text-secondary" />;
      case 'discomfort': return <User className="w-4 h-4 text-text-secondary" />;
      default: return null;
    }
  };

  const formatCardDate = (isoString) => {
    try {
      const d = new Date(isoString);
      return d.toLocaleDateString('en-US', {
        weekday: 'short',
        month: 'short',
        day: 'numeric',
      });
    } catch {
      return '';
    }
  };

  // Open inline edit for a pending recap field
  const handleStartEdit = (key, currentVal) => {
    setEditingField(key);
    setFieldDraftValue(currentVal === 'Not mentioned.' ? '' : currentVal);
  };

  // Save edited or cleared field to SQLite
  const handleSaveField = async (key) => {
    if (!pendingRecap) return;
    setIsSavingField(true);
    try {
      const updated = await api.updatePendingRecap(pendingRecap.pendingRecapId, {
        fields: {
          [key]: fieldDraftValue,
        },
      });
      setPendingRecap(updated);
      setEditingField(null);
    } catch (err) {
      console.error('[SEKA] Failed to update recap field:', err.message);
    } finally {
      setIsSavingField(false);
    }
  };

  // Remove / clear a field to "Not mentioned."
  const handleRemoveField = async (key) => {
    if (!pendingRecap) return;
    setIsSavingField(true);
    try {
      const updated = await api.updatePendingRecap(pendingRecap.pendingRecapId, {
        fields: {
          [key]: '',
        },
      });
      setPendingRecap(updated);
      setEditingField(null);
    } catch (err) {
      console.error('[SEKA] Failed to clear field:', err.message);
    } finally {
      setIsSavingField(false);
    }
  };

  // Confirm & Save
  const handleConfirmSave = async () => {
    if (!pendingRecap || isConfirming) return;
    setIsConfirming(true);
    try {
      const result = await api.confirmPendingRecap(pendingRecap.pendingRecapId);
      sessionStorage.removeItem('seka_pending_recap_id');
      setPendingRecap(null);
      // Reload history to show the newly confirmed check-in
      loadHistory();
      // Navigate to detail of newly confirmed check-in
      if (result?.checkInId) {
        navigate(`/check-ins/${result.checkInId}`);
      }
    } catch (err) {
      console.error('[SEKA] Confirmation failed:', err.message);
      setIsConfirming(false);
    }
  };

  return (
    <div className="flex flex-col min-h-screen px-4 pb-8 pt-1 justify-between">
      {/* Header */}
      <ScreenHeader
        title="Your check-ins"
        showBack={true}
        onBack={() => navigate('/')}
      />

      <div className="space-y-6 mt-3 flex-1">
        {isLoadingRecap ? (
          <div className="flex items-center justify-center py-6 text-[13px] text-text-secondary">
            <Loader2 className="w-4 h-4 animate-spin mr-2 text-primary-coral" />
            <span>Loading check-in recap...</span>
          </div>
        ) : pendingRecap ? (
          /* Real Pending Recap from SQLite */
          <div>
            <div className="flex items-center justify-between mb-1">
              <h2 className="font-serif text-[22px] font-medium text-text-charcoal">
                Today's check-in
              </h2>
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-primary-soft text-primary-terracotta text-[11px] font-medium border border-primary-coral/20">
                <span className="w-1.5 h-1.5 rounded-full bg-primary-terracotta"></span>
                Needs review
              </span>
            </div>
            <p className="text-[12px] text-text-secondary mb-3">
              Here's what I understood from our conversation. Tap any field to edit.
            </p>

            {/* Extracted Fields Card */}
            <div className="bg-surface-white rounded-lg border border-border-warm divide-y divide-border-warm shadow-card">
              {['sleep', 'energy', 'meals', 'mood', 'discomfort'].map((fieldKey) => {
                const field = pendingRecap.fields?.[fieldKey] || { status: 'not_mentioned', value: 'Not mentioned.' };
                const isMentioned = field.status === 'mentioned';
                const label = fieldKey.charAt(0).toUpperCase() + fieldKey.slice(1);
                const isEditing = editingField === fieldKey;

                return (
                  <div key={fieldKey} className="p-3">
                    {isEditing ? (
                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-[12px] font-medium text-text-secondary">
                            Editing {label}
                          </span>
                          <button
                            onClick={() => handleRemoveField(fieldKey)}
                            disabled={isSavingField}
                            className="text-[11px] text-text-secondary hover:text-primary-terracotta underline"
                          >
                            Mark as unmentioned
                          </button>
                        </div>
                        <input
                          type="text"
                          value={fieldDraftValue}
                          onChange={(e) => setFieldDraftValue(e.target.value)}
                          placeholder="e.g. Slept 7 hours peacefully"
                          className="w-full text-[13px] px-3 py-1.5 border border-border-warm rounded-md focus:outline-none focus:border-primary-coral bg-bg-canvas"
                          autoFocus
                        />
                        <div className="flex items-center justify-end gap-2 pt-1">
                          <button
                            onClick={() => setEditingField(null)}
                            disabled={isSavingField}
                            className="px-2.5 py-1 text-[11px] font-medium text-text-secondary hover:bg-bg-muted rounded"
                          >
                            Cancel
                          </button>
                          <button
                            onClick={() => handleSaveField(fieldKey)}
                            disabled={isSavingField}
                            className="px-3 py-1 text-[11px] font-medium bg-primary-coral text-surface-white rounded hover:brightness-105 inline-flex items-center gap-1"
                          >
                            {isSavingField ? <Loader2 className="w-3 h-3 animate-spin" /> : <Check className="w-3 h-3" />}
                            <span>Save</span>
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-start gap-2.5 flex-1">
                          <div className="mt-0.5">
                            {getDimensionIcon(fieldKey)}
                          </div>
                          <div className="flex-1">
                            <span className="text-[12px] font-medium text-text-secondary block">
                              {label}
                            </span>
                            <p className={`text-[13px] mt-0.5 leading-snug ${isMentioned ? 'text-text-charcoal' : 'text-text-secondary italic'}`}>
                              {field.value}
                            </p>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleStartEdit(fieldKey, field.value)}
                          aria-label={`Edit ${label}`}
                          className="p-1 text-text-secondary hover:text-primary-terracotta"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Confirm & Save Button */}
            <div className="mt-4">
              <button
                type="button"
                onClick={handleConfirmSave}
                disabled={isConfirming}
                className="w-full py-3 px-4 rounded-full bg-primary-coral text-surface-white font-medium text-[14px] shadow-sm hover:brightness-105 active:scale-[0.99] transition-all flex items-center justify-center gap-2"
              >
                {isConfirming ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin text-surface-white" />
                    <span>Saving check-in...</span>
                  </>
                ) : (
                  <span>Confirm & Save</span>
                )}
              </button>
            </div>
          </div>
        ) : null}

        {/* Section: Past Check-ins */}
        <div className="pt-2">
          <h3 className="font-serif text-[18px] font-medium text-text-charcoal mb-3">
            Past check-ins
          </h3>

          {isLoadingHistory ? (
            <div className="flex items-center justify-center py-6 text-[13px] text-text-secondary">
              <Loader2 className="w-4 h-4 animate-spin mr-2 text-primary-coral" />
              <span>Loading check-ins...</span>
            </div>
          ) : historyItems.length === 0 ? (
            <div className="bg-surface-white rounded-lg p-5 border border-border-warm text-center shadow-card">
              <p className="text-[13px] text-text-secondary leading-relaxed">
                No saved check-ins yet. Complete your first check-in to start your wellbeing history.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {historyItems.map((item) => (
                <div
                  key={item.id}
                  onClick={() => navigate(`/check-ins/${item.id}`)}
                  role="button"
                  tabIndex={0}
                  className="bg-surface-white rounded-lg p-3.5 border border-border-warm shadow-card cursor-pointer hover:border-primary-soft transition-all"
                >
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-[11px] font-medium text-text-secondary">
                      {formatCardDate(item.confirmedAt)}
                    </span>
                    <ChevronRight className="w-3.5 h-3.5 text-text-secondary" />
                  </div>
                  <p className="text-[13px] text-text-charcoal font-normal leading-relaxed">
                    {item.summary}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
