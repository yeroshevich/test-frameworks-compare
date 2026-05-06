import { Navigate, Route, Routes } from 'react-router-dom';
import { AppPage } from './pages/AppPage/AppPage';
import { LoginPage } from './pages/LoginPage/LoginPage';
import { IframeInnerPage } from './pages/MetricsIframeInnerPage/IframeInnerPage';
import { IframeParentPage } from './pages/MetricsIframeParentPage/IframeParentPage';
import { ReportPage } from './pages/MetricsReportPage/ReportPage';
import { GuestOnly } from './shared/routing/GuestOnly';
import { RequireAuth } from './shared/routing/RequireAuth';

export function App() {
  return (
    <Routes>
      <Route
        path="/login"
        element={
          <GuestOnly>
            <LoginPage />
          </GuestOnly>
        }
      />
      <Route
        path="/app"
        element={
          <RequireAuth>
            <AppPage />
          </RequireAuth>
        }
      />
      <Route
        path="/metrics/report"
        element={
          <RequireAuth>
            <ReportPage />
          </RequireAuth>
        }
      />
      <Route
        path="/metrics/iframe-parent"
        element={
          <RequireAuth>
            <IframeParentPage />
          </RequireAuth>
        }
      />
      <Route path="/metrics/iframe-inner" element={<IframeInnerPage />} />
      <Route path="/" element={<Navigate to="/login" replace />} />
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
}
