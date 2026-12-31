import React, { useState, useEffect } from 'react';
import { SitesProvider, useSites, getRedirectUrl } from './context/SitesContext';
import PortfolioPage from './components/PortfolioPage';
import DemoPage from './components/DemoPage';
import AdminPanel from './components/AdminPanel';

function parseHash() {
  const hash = window.location.hash;
  if (hash === '#/admin') return { view: 'admin', demoId: null };
  if (hash.startsWith('#/demo/')) {
    return { view: 'demo', demoId: hash.replace('#/demo/', '') };
  }
  return { view: 'portfolio', demoId: null };
}

function AppShell() {
  const { sites } = useSites();
  const [route, setRoute] = useState(parseHash);

  useEffect(() => {
    const onHashChange = () => setRoute(parseHash());
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const openDemo = (id, options = {}) => {
    const targetSite = sites.find((s) => s.id === id);
    const externalUrl = getRedirectUrl(targetSite);
    if (externalUrl) {
      if (options.newTab) {
        window.open(externalUrl, '_blank', 'noopener,noreferrer');
      } else {
        window.location.assign(externalUrl);
      }
      return;
    }
    window.location.hash = `#/demo/${id}`;
    setRoute({ view: 'demo', demoId: id });
  };

  const openPortfolio = () => {
    window.location.hash = '';
    setRoute({ view: 'portfolio', demoId: null });
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const activeDemo =
    route.view === 'demo' ? sites.find((s) => s.id === route.demoId) : null;

  if (route.view === 'admin') {
    return <AdminPanel onBackToPortfolio={openPortfolio} onOpenDemo={openDemo} />;
  }

  if (activeDemo) {
    return <DemoPage demo={activeDemo} onBack={openPortfolio} />;
  }

  return <PortfolioPage onOpenDemo={openDemo} />;
}

export default function App() {
  return (
    <SitesProvider>
      <AppShell />
    </SitesProvider>
  );
}
