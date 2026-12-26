import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AppShell } from './components/AppShell';
import { CreateListingWizardPage } from './pages/CreateListingWizardPage';
import { DashboardPage } from './pages/DashboardPage';
import { ExplorePage } from './pages/ExplorePage';
import { ManagePage } from './pages/ManagePage';
import { MessagesPage } from './pages/MessagesPage';
import { ServiceDetailPage } from './pages/ServiceDetailPage';
import { TaskDetailPage } from './pages/TaskDetailPage';
import { WorkerProfilePage } from './pages/WorkerProfilePage';
import { WorkersDirectoryPage } from './pages/WorkersDirectoryPage';
import { MarketplaceProvider } from './store/useMarketplaceStore';

export const App: React.FC = () => {
  return (
    <MarketplaceProvider>
      <BrowserRouter>
        <AppShell>
          <Routes>
            <Route path="/" element={<Navigate to="/panel" replace />} />
            <Route path="/panel" element={<DashboardPage />} />
            <Route path="/explorar" element={<ExplorePage />} />
            <Route path="/tareas/:slug" element={<TaskDetailPage />} />
            <Route path="/servicios/:slug" element={<ServiceDetailPage />} />
            <Route path="/maestros" element={<WorkersDirectoryPage />} />
            <Route path="/u/:username" element={<WorkerProfilePage />} />
            <Route path="/publicar" element={<CreateListingWizardPage />} />
            <Route path="/tratos" element={<ManagePage />} />
            <Route path="/mensajes" element={<MessagesPage />} />
            <Route path="*" element={<Navigate to="/panel" replace />} />
          </Routes>
        </AppShell>
      </BrowserRouter>
    </MarketplaceProvider>
  );
};

export default App;
