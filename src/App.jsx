import { HashRouter, Route, Routes } from 'react-router-dom';
import { SettingsProvider } from './context/SettingsContext.jsx';
import { ToastProvider } from './context/ToastContext.jsx';
import Layout from './components/Layout.jsx';
import ExplorerPage from './pages/ExplorerPage.jsx';
import DevicesPage from './pages/DevicesPage.jsx';
import TransfersPage from './pages/TransfersPage.jsx';
import DocsPage from './pages/DocsPage.jsx';
import SettingsPage from './pages/SettingsPage.jsx';
import NotFoundPage from './pages/NotFoundPage.jsx';

export default function App() {
  return (
    <SettingsProvider>
      <ToastProvider>
        <HashRouter>
          <Routes>
            <Route element={<Layout />}>
              <Route index element={<ExplorerPage />} />
              <Route path="devices" element={<DevicesPage />} />
              <Route path="transfers" element={<TransfersPage />} />
              <Route path="docs" element={<DocsPage />} />
              <Route path="settings" element={<SettingsPage />} />
              <Route path="*" element={<NotFoundPage />} />
            </Route>
          </Routes>
        </HashRouter>
      </ToastProvider>
    </SettingsProvider>
  );
}
