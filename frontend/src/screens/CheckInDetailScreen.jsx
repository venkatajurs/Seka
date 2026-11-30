import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Moon, Zap, Utensils, Smile, User, Edit3, ChevronDown, ChevronUp, Loader2, Check, X } from 'lucide-react';
import ScreenHeader from '../components/ScreenHeader';
import { api } from '../services/api';

export default function CheckInDetailScreen() {
  const navigate = useNavigate();
  const { id } = useParams();

  const [checkIn, setCheckIn] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [accordionOpen, setAccordionOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  // Form draft state for editing
  const [draftFields, setDraftFields] = useState({
    sleep: '',
    energy: '',
    meals: '',
    mood: '',
    discomfort: '',
  });

  useEffect(() => {
    if (!id) return;
    setIsLoading(true);
    api.getCheckInById(id)
      .then((data) => {
        setCheckIn(data);
        initDraftState(data);
      })
      .catch((err) => {
        console.error('[SEKA] Failed to fetch check-in details:', err.message);
      })
      .finally(() => {
        setIsLoading(false);
      });
  }, [id]);

  const initDraftState = (data) => {
    if (!data?.fields) return;
    setDraftFields({
      sleep: data.fields.sleep?.status === 'mentioned' ? data.fields.sleep.value : '',
      energy: data.fields.energy?.status === 'mentioned' ? data.fields.energy.value : '',
      meals: data.fields.meals?.status === 'mentioned' ? data.fields.meals.value : '',
      mood: data.fields.mood?.status === 'mentioned' ? data.fields.mood.value : '',
      discomfort: data.fields.discomfort?.status === 'mentioned' ? data.fields.discomfort.value : '',
    });
  };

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

  const formatFullDate = (isoString) => {
    try {
      const d = new Date(isoString);
      return d.toLocaleDateString('en-US', {
        weekday: 'long',
        month: 'long',
        day: 'numeric',
      });
    } catch {
      return '';
    }
  };

  const formatTimeLabel = (isoString) => {
    try {
      const d = new Date(isoString);
      return d.toLocaleTimeString('en-US', {
        hour: 'numeric',
        minute: '2-digit',
      });
    } catch {
      return '';
    }
  };

  const handleCancelEdit = () => {
    setIsEditing(false);
    initDraftState(checkIn);
  };

  const handleSaveChanges = async () => {
    if (!checkIn || isSaving) return;
    setIsSaving(true);
    try {
      const updated = await api.updateCheckIn(checkIn.id, {
        fields: draftFields,
      });
      setCheckIn(updated);
      initDraftState(updated);
      setIsEditing(false);
    } catch (err) {
      console.error('[SEKA] Failed to save check-in changes:', err.message);
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex flex-col min-h-screen px-4 pb-8 pt-1">
        <ScreenHeader title="Check-in details" showBack={true} onBack={() => navigate('/check-ins')} />
        <div className="flex items-center justify-center py-20 text-[13px] text-text-secondary">
          <Loader2 className="w-5 h-5 animate-spin mr-2 text-primary-coral" />
          <span>Loading check-in...</span>
        </div>
      </div>
    );
  }

  if (!checkIn) {
    return (
      <div className="flex flex-col min-h-screen px-4 pb-8 pt-1">
        <ScreenHeader title="Check-in details" showBack={true} onBack={() => navigate('/check-ins')} />
        <div className="bg-surface-white rounded-lg p-6 border border-border-warm text-center shadow-card mt-6">
          <p className="text-[13px] text-text-secondary">Check-in record not found.</p>
          <button
            onClick={() => navigate('/check-ins')}
            className="mt-4 px-4 py-2 bg-primary-soft text-primary-terracotta rounded-full text-[12px] font-medium"
          >
            Back to check-ins
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col min-h-screen px-4 pb-8 pt-1 justify-between">
      {/* Header */}
      <ScreenHeader
        title="Check-in details"
        showBack={true}
        onBack={() => navigate('/check-ins')}
      />

      <div className="space-y-4 mt-3 flex-1">
        {/* Date Title */}
        <div>
          <h2 className="font-serif text-[24px] font-medium text-text-charcoal leading-tight">
            {formatFullDate(checkIn.confirmedAt)}
          </h2>
          <span className="text-[12px] text-text-secondary">
            Check-in • {formatTimeLabel(checkIn.confirmedAt)}
          </span>
        </div>

        {/* Narrative Summary Card */}
        <div className="bg-surface-white rounded-lg p-3.5 border border-border-warm shadow-card">
          <p className="text-[13px] text-text-charcoal leading-relaxed">
            {checkIn.summary}
          </p>
        </div>

        {/* Section: What you shared */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <h3 className="font-serif text-[18px] font-medium text-text-charcoal">
              What you shared
            </h3>
            {!isEditing && (
              <button
                type="button"
                onClick={() => setIsEditing(true)}
                className="inline-flex items-center gap-1 text-[12px] font-medium text-primary-terracotta hover:text-primary-coral"
              >
                <Edit3 className="w-3.5 h-3.5" />
                <span>Edit details</span>
              </button>
            )}
          </div>

          <div className="bg-surface-white rounded-lg border border-border-warm divide-y divide-border-warm shadow-card">
            {['sleep', 'energy', 'meals', 'mood', 'discomfort'].map((fieldKey) => {
              const field = checkIn.fields?.[fieldKey] || { status: 'not_mentioned', value: 'Not mentioned.' };
              const label = fieldKey.charAt(0).toUpperCase() + fieldKey.slice(1);
              const isMentioned = field.status === 'mentioned';

              return (
                <div key={fieldKey} className="p-3">
                  {isEditing ? (
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between">
                        <span className="text-[12px] font-medium text-text-secondary flex items-center gap-1.5">
                          {getDimensionIcon(fieldKey)}
                          <span>{label}</span>
                        </span>
                        {draftFields[fieldKey] && (
                          <button
                            onClick={() => setDraftFields({ ...draftFields, [fieldKey]: '' })}
                            className="text-[11px] text-text-secondary hover:text-primary-terracotta"
                          >
                            Clear
                          </button>
                        )}
                      </div>
                      <input
                        type="text"
                        value={draftFields[fieldKey]}
                        onChange={(e) => setDraftFields({ ...draftFields, [fieldKey]: e.target.value })}
                        placeholder="Leave empty for Not mentioned"
                        className="w-full text-[13px] px-3 py-1.5 border border-border-warm rounded-md focus:outline-none focus:border-primary-coral bg-bg-canvas"
                      />
                    </div>
                  ) : (
                    <div className="flex items-start gap-2.5">
                      <div className="mt-0.5">
                        {getDimensionIcon(fieldKey)}
                      </div>
                      <div>
                        <span className="text-[12px] font-medium text-text-secondary block">
                          {label}
                        </span>
                        <p className={`text-[13px] mt-0.5 leading-snug ${isMentioned ? 'text-text-charcoal' : 'text-text-secondary italic'}`}>
                          {field.value}
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Edit Actions: Save / Cancel */}
          {isEditing && (
            <div className="flex items-center justify-end gap-3 mt-3">
              <button
                type="button"
                onClick={handleCancelEdit}
                disabled={isSaving}
                className="px-4 py-2 text-[13px] font-medium text-text-secondary hover:bg-bg-muted rounded-full transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSaveChanges}
                disabled={isSaving}
                className="px-5 py-2 text-[13px] font-medium bg-primary-coral text-surface-white rounded-full hover:brightness-105 active:scale-95 transition-all inline-flex items-center gap-1.5 shadow-sm"
              >
                {isSaving ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Saving...</span>
                  </>
                ) : (
                  <>
                    <Check className="w-3.5 h-3.5" />
                    <span>Save changes</span>
                  </>
                )}
              </button>
            </div>
          )}
        </div>

        {/* Accordion: About this conversation */}
        <div className="bg-surface-white rounded-lg border border-border-warm shadow-card overflow-hidden">
          <button
            onClick={() => setAccordionOpen(!accordionOpen)}
            className="w-full flex items-center justify-between p-3.5 text-left text-[13px] font-medium text-text-charcoal hover:bg-bg-muted/50 transition-colors"
          >
            <span>About this conversation</span>
            {accordionOpen ? (
              <ChevronUp className="w-4 h-4 text-text-secondary" />
            ) : (
              <ChevronDown className="w-4 h-4 text-text-secondary" />
            )}
          </button>
          {accordionOpen && (
            <div className="px-3.5 pb-3.5 pt-1 text-[12px] text-text-secondary border-t border-border-warm leading-relaxed">
              <p>
                This check-in was saved after your confirmation. In accordance with privacy rules, full conversation transcripts are ephemeral and not retained in the database.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
