import React, { useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import HomeScreen from './screens/HomeScreen';
import ConversationScreen from './screens/ConversationScreen';
import CheckInsScreen from './screens/CheckInsScreen';
import CheckInDetailScreen from './screens/CheckInDetailScreen';
import PrivacyDataScreen from './screens/PrivacyDataScreen';

export default function App() {
  const [backendStatus, setBackendStatus] = useState('checking');

  // Verify frontend-backend connectivity via /api proxy on startup
  useEffect(() => {
    fetch('/api/v1/health')
      .then((res) => res.json())
      .then((data) => {
        if (data && data.status === 'ok') {
          setBackendStatus('connected');
        } else {
          setBackendStatus('unreachable');
        }
      })
      .catch((err) => {
        console.warn('[SEKA] Backend connection check warning:', err.message);
        setBackendStatus('unreachable');
      });
  }, []);

  return (
    <BrowserRouter>
      {/* Centered Mobile Frame (max-width: 480px) matching approved screen references */}
      <div className="min-h-screen bg-bg-muted/40 flex justify-center items-center sm:py-6">
        <main className="w-full max-w-[480px] min-h-screen sm:min-h-[720px] sm:max-h-[880px] bg-bg-cream shadow-2xl sm:rounded-[32px] overflow-hidden flex flex-col relative border border-border-warm/60">
          <Routes>
            <Route path="/" element={<HomeScreen />} />
            <Route path="/conversation" element={<ConversationScreen />} />
            <Route path="/check-ins" element={<CheckInsScreen />} />
            <Route path="/check-ins/:id" element={<CheckInDetailScreen />} />
            <Route path="/privacy" element={<PrivacyDataScreen />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  );
}
