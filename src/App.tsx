import { Navigate, Route, Routes } from 'react-router-dom';
import { AppShell } from './components/AppShell';
import { RequireSession } from './components/RequireSession';
import { CategoriesPage } from './pages/CategoriesPage';
import { HomePage } from './pages/HomePage';
import { PeriodEditorPage } from './pages/PeriodEditorPage';
import { PeriodsPage } from './pages/PeriodsPage';
import { SignInPage } from './pages/SignInPage';
import { TemplatesPage } from './pages/TemplatesPage';

export function App() {
  return (
    <Routes>
      <Route path="/sign-in" element={<SignInPage />} />
      <Route
        element={
          <RequireSession>
            <AppShell />
          </RequireSession>
        }
      >
        <Route index element={<HomePage />} />
        <Route path="periods" element={<PeriodsPage />} />
        <Route path="periods/new" element={<PeriodEditorPage />} />
        <Route path="periods/:periodId" element={<PeriodEditorPage />} />
        <Route path="categories" element={<CategoriesPage />} />
        <Route path="templates" element={<TemplatesPage />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
