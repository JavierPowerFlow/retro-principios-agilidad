/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { Toaster } from 'sonner';
import { SessionProvider } from './context/SessionContext';
import { AuthPage } from './pages/AuthPage';
import { FacilitatorPage } from './pages/FacilitatorPage';
import { LandingPage } from './pages/LandingPage';
import { ParticipantPage } from './pages/ParticipantPage';

export default function App() {
  return (
    <BrowserRouter>
      <SessionProvider>
        <Toaster
          position="top-right"
          richColors
          closeButton
          toastOptions={{
            style: {
              fontFamily: 'var(--font-sans)',
            },
          }}
        />
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/acceso" element={<AuthPage />} />
          <Route path="/participante" element={<ParticipantPage />} />
          <Route path="/admin" element={<FacilitatorPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </SessionProvider>
    </BrowserRouter>
  );
}
