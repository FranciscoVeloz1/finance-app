import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { App } from './App';
import { SessionProvider } from './components/SessionProvider';
import '@fontsource/open-sans/400.css';
import '@fontsource/open-sans/500.css';
import '@fontsource/open-sans/600.css';
import '@fontsource/open-sans/700.css';
import './index.css';

const container = document.getElementById('root');

if (container === null) {
  throw new Error('No se encontró el nodo raíz de la aplicación.');
}

const queryClient = new QueryClient();

// Vite's base is "/" locally and "/finance-app/" on GitHub Pages.
// The router must use the same prefix, or a link to "/" leaves the project site.
function routerBasename(): string | undefined {
  const base = import.meta.env.BASE_URL.replace(/\/$/, '');

  if (base === '') {
    return undefined;
  }

  return base;
}

createRoot(container).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <BrowserRouter basename={routerBasename()}>
        <SessionProvider>
          <App />
        </SessionProvider>
      </BrowserRouter>
    </QueryClientProvider>
  </StrictMode>,
);
