import React, { Suspense, lazy } from 'react';
import { BrowserRouter as Router, Route, Routes } from 'react-router-dom';
import PortfolioPage from '../features/portfolio/PortfolioPage';
import DocsPage from '../features/portfolio/DocsPage';
import DocsHubPage from '../features/portfolio/DocsHubPage';
import { SiteContentProvider } from '../shared/services/SiteContentContext';
import '../features/portfolio/portfolio.css';

const AdminPage = lazy(() => import('../features/portfolio/AdminPage'));

const getRouterBasename = () => {
  if (typeof window === 'undefined') return undefined;

  const [, firstSegment] = window.location.pathname.split('/');
  return window.location.hostname.endsWith('github.io') &&
    firstSegment === 'portfo1io'
    ? '/portfo1io'
    : undefined;
};

const App = () => (
  <SiteContentProvider>
    <Router basename={getRouterBasename()}>
      <Routes>
        <Route path="/" element={<PortfolioPage />} />
        <Route path="/docs" element={<DocsHubPage />} />
        <Route path="/docs/:repoId" element={<DocsPage />} />
        <Route
          path="/admin"
          element={
            <Suspense fallback={<main className="main admin-page">Opening owner workspace…</main>}>
              <AdminPage />
            </Suspense>
          }
        />
      </Routes>
    </Router>
  </SiteContentProvider>
);

export default App;
