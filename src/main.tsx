import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App';
import { BrandProvider } from './context/BrandContext';
import { PortfolioProvider } from './context/PortfolioContext';
import './index.css';

const baseUrl = import.meta.env.BASE_URL;
const routerBasename =
  baseUrl === '/' ? undefined : baseUrl.replace(/\/$/, '');

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter basename={routerBasename}>
      <BrandProvider>
        <PortfolioProvider>
          <App />
        </PortfolioProvider>
      </BrandProvider>
    </BrowserRouter>
  </StrictMode>
);
