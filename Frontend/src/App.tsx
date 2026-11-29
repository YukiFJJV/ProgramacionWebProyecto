import { BrowserRouter } from 'react-router-dom';
import { AppRouter } from './app/routes/AppRouter';
import { AuthProvider } from './shared/auth/AuthContext';

export function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRouter />
      </AuthProvider>
    </BrowserRouter>
  );
}
