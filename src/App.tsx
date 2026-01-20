/**
 * Main application component with React Router configuration.
 * Routes:
 * - /cases - Active targeting cases list
 * - /cases/:caseId - Individual case detail view
 * - / - Redirects to /cases
 * - * - 404 not found
 */

import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { CaseListPage } from './pages/CaseListPage';
import { CaseDetailPage } from './pages/CaseDetailPage';

export function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/cases" element={<CaseListPage />} />
        <Route path="/cases/:caseId" element={<CaseDetailPage />} />
        {/* Redirect root to cases list */}
        <Route path="/" element={<Navigate to="/cases" replace />} />
        {/* 404 fallback */}
        <Route path="*" element={<NotFound />} />
      </Routes>
    </BrowserRouter>
  );
}

function NotFound() {
  return (
    <div style={{ textAlign: 'center', padding: '48px' }}>
      <h1>Page Not Found</h1>
      <p>The page you're looking for doesn't exist.</p>
      <a href="/cases" style={{ color: '#1976d2' }}>Go to Case List</a>
    </div>
  );
}

export default App;
