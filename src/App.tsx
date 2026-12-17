/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Footer } from './components/Footer';
import { Navbar } from './components/Navbar';
import { ToastContainer } from './components/ToastContainer';
import { AppProvider, useApp } from './context/AppContext';
import { AboutPage } from './pages/AboutPage';
import { AuthPage } from './pages/AuthPage';
import { DashboardPage } from './pages/DashboardPage';
import { FineCalculatorPage } from './pages/FineCalculatorPage';
import { HomePage } from './pages/HomePage';
import { PolicyCheckerPage } from './pages/PolicyCheckerPage';
import { PolicyRulesPage } from './pages/PolicyRulesPage';
import { TruthTablePage } from './pages/TruthTablePage';

function AppShell() {
  const { currentPage } = useApp();

  const renderPage = () => {
    switch (currentPage) {
      case 'home':
        return <HomePage />;
      case 'checker':
        return <PolicyCheckerPage />;
      case 'calculator':
        return <FineCalculatorPage />;
      case 'truth-table':
        return <TruthTablePage />;
      case 'rules':
        return <PolicyRulesPage />;
      case 'dashboard':
        return <DashboardPage />;
      case 'about':
        return <AboutPage />;
      case 'auth':
        return <AuthPage />;
      default:
        return <HomePage />;
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#0B0B0B] text-white">
      <Navbar />
      <main className="flex-1">{renderPage()}</main>
      <Footer />
      <ToastContainer />
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <AppShell />
    </AppProvider>
  );
}
