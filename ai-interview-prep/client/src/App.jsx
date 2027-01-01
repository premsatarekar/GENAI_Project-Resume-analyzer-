import { Toaster } from 'react-hot-toast';
import { Navigate, Route, Routes } from 'react-router';
import DashboardLayout from './layouts/DashboardLayout.jsx';
import DashboardPage from './pages/DashboardPage.jsx';
import ForgotPasswordPage from './pages/ForgotPasswordPage.jsx';
import HomePage from './pages/HomePage.jsx';
import LoginPage from './pages/LoginPage.jsx';
import QuestionSetDetailPage from './pages/QuestionSetDetailPage.jsx';
import QuestionSetFormPage from './pages/QuestionSetFormPage.jsx';
import QuestionSetsPage from './pages/QuestionSetsPage.jsx';
import RegisterPage from './pages/RegisterPage.jsx';
import ResetPasswordPage from './pages/ResetPasswordPage.jsx';
import SettingsPage from './pages/SettingsPage.jsx';
import VerifyEmailPage from './pages/VerifyEmailPage.jsx';
import GuestRoute from './routes/GuestRoute.jsx';
import ProtectedRoute from './routes/ProtectedRoute.jsx';

function App() {
  return (
    <>
      <Toaster position="top-right" />
      <Routes>
        <Route path="/" element={<HomePage />} />

        <Route element={<GuestRoute />}>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        </Route>

        <Route path="/reset-password" element={<ResetPasswordPage />} />
        <Route path="/verify-email" element={<VerifyEmailPage />} />

        <Route element={<ProtectedRoute />}>
          <Route element={<DashboardLayout />}>
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/question-sets" element={<QuestionSetsPage />} />
            <Route
              path="/question-sets/new"
              element={<QuestionSetFormPage key="create" />}
            />
            <Route
              path="/question-sets/:id/edit"
              element={<QuestionSetFormPage key="edit" />}
            />
            <Route
              path="/question-sets/:id"
              element={<QuestionSetDetailPage />}
            />
            <Route path="/settings" element={<SettingsPage />} />
          </Route>
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  );
}

export default App;
