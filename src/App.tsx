import { useStore } from './store/useStore';
import Layout from './components/Layout';
import LoginPage from './components/LoginPage';
import Dashboard from './pages/Dashboard';
import MatieresPremieresPage from './pages/MatieresPremieresPage';
import EmballagesPage from './pages/EmballagesPage';
import OrdresFabricationPage from './pages/OrdresFabricationPage';
import ProductionPage from './pages/ProductionPage';
import CuissonPage from './pages/CuissonPage';
import StockPFPage from './pages/StockPFPage';
import ExpeditionsPage from './pages/ExpeditionsPage';
import TracabilitePage from './pages/TracabilitePage';
import RetraitRappelPage from './pages/RetraitRappelPage';
import RapportsPage from './pages/RapportsPage';
import UtilisateursPage from './pages/UtilisateursPage';
import RecettesPage from './pages/RecettesPage';

const PAGES: Record<string, React.ComponentType> = {
  'dashboard': Dashboard,
  'matieres-premieres': MatieresPremieresPage,
  'emballages': EmballagesPage,
  'ordres-fabrication': OrdresFabricationPage,
  'production': ProductionPage,
  'cuisson': CuissonPage,
  'stock-pf': StockPFPage,
  'expeditions': ExpeditionsPage,
  'tracabilite': TracabilitePage,
  'retrait-rappel': RetraitRappelPage,
  'rapports': RapportsPage,
  'utilisateurs': UtilisateursPage,
  'recettes': RecettesPage,
};

import React from 'react';

export default function App() {
  const { isAuthenticated, currentModule } = useStore();

  if (!isAuthenticated) return <LoginPage />;

  const PageComponent = PAGES[currentModule] || Dashboard;

  return (
    <Layout>
      <PageComponent />
    </Layout>
  );
}
