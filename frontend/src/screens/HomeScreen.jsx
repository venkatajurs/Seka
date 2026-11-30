import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Mic, Lock, Clock, ChevronRight } from 'lucide-react';
import BrandLogo from '../components/BrandLogo';
import { api } from '../services/api';

export default function HomeScreen() {
  const navigate = useNavigate();
  const [latestCheckIn, setLatestCheckIn] = useState(null);

  useEffect(() => {
    api.getLatestCheckIn()
      .then((data) => {
        if (data?.checkIn) {
          setLatestCheckIn(data.checkIn);
        }
      })
      .catch((err) => {
        console.warn('[SEKA] Could not fetch latest check-in:', err.message);
      });
  }, []);

  const formatTimestamp = (isoString) => {
    if (!isoString) return '';
    try {
      const date = new Date(isoString);
      return date.toLocaleDateString('en-US', {
        weekday: 'short',
        month: 'short',
        day: 'numeric',
      });
    } catch {
      return '';
    }
  };

  return (
    <div className="flex flex-col min-h-screen px-4 pb-8 pt-3 justify-between">
      {/* Top Header */}
      <header className="flex items-center justify-between min-h-[44px]">
        <BrandLogo size="md" />
        <button
          onClick={() => navigate('/privacy')}
          aria-label="Privacy & Data settings"
          className="w-9 h-9 flex items-center justify-center rounded-full bg-surface-white border border-border-warm text-text-charcoal shadow-card hover:bg-bg-muted transition-colors active:scale-95"
        >
          <Lock className="w-4 h-4 text-text-charcoal" />
        </button>
      </header>

      {/* Greeting Section */}
      <div className="mt-6 mb-2">
        <h1 className="font-serif text-[28px] font-medium text-text-charcoal leading-tight">
          How are you feeling, Ananya?
        </h1>
        <p className="text-[14px] text-text-secondary mt-1.5 leading-snug">
          I'm here to listen. Speak as little or as much as you like.
        </p>
      </div>

      {/* Primary Action Zone */}
      <div className="flex flex-col items-center justify-center py-6 my-auto text-center">
        <div className="relative flex items-center justify-center">
          {/* Pulsing halo rings */}
          <div className="absolute w-36 h-36 rounded-full bg-primary-soft/60 animate-pulse pointer-events-none"></div>
          <div className="absolute w-28 h-28 rounded-full bg-primary-soft"></div>

          <button
            onClick={() => navigate('/conversation')}
            aria-label="Talk to Seka - Start check-in"
            className="relative z-10 w-20 h-20 rounded-full bg-primary-coral flex items-center justify-center text-surface-white shadow-lg active:scale-95 transition-transform hover:brightness-105"
          >
            <Mic className="w-8 h-8 text-surface-white stroke-[2.2]" />
          </button>
        </div>

        <button
          onClick={() => navigate('/conversation')}
          className="mt-5 font-semibold text-[17px] text-text-charcoal hover:text-primary-coral transition-colors"
        >
          Talk to Seka
        </button>
        <p className="text-[12px] text-text-secondary mt-1 max-w-[220px]">
          Speak naturally in English, Hindi, or any mix
        </p>
      </div>

      {/* Bottom Check-in Section */}
      <div className="space-y-3 mt-auto">
        {/* Latest Check-in Card (renders if confirmed record exists) */}
        {latestCheckIn && (
          <div
            onClick={() => navigate(`/check-ins/${latestCheckIn.id}`)}
            role="button"
            tabIndex={0}
            className="bg-surface-white rounded-lg p-3.5 border border-border-warm shadow-card cursor-pointer hover:border-primary-soft transition-all"
          >
            <div className="flex items-center justify-between text-[11px] text-text-secondary mb-1">
              <span className="font-medium">Last check-in</span>
              <span className="text-[10px]">{formatTimestamp(latestCheckIn.confirmedAt)}</span>
            </div>
            <p className="text-[13px] text-text-charcoal leading-relaxed font-normal">
              {latestCheckIn.summary}
            </p>
          </div>
        )}

        {/* Past Check-ins Link Button */}
        <button
          onClick={() => navigate('/check-ins')}
          className="w-full flex items-center justify-between bg-surface-white rounded-full py-2.5 px-4 border border-border-warm shadow-card text-[13px] font-medium text-text-charcoal hover:bg-bg-muted transition-colors active:scale-[0.99]"
        >
          <div className="flex items-center gap-2.5">
            <Clock className="w-4 h-4 text-text-secondary" />
            <span>Past check-ins</span>
          </div>
          <ChevronRight className="w-4 h-4 text-text-secondary" />
        </button>
      </div>
    </div>
  );
}
