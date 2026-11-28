import React from 'react';
import ReactDOM from 'react-dom/client';
import '@fontsource/montserrat/500.css';
import '@fontsource/montserrat/600.css';
import '@fontsource/montserrat/700.css';
import { LogProvider } from './state/LogContext';
import { AppStateProvider } from './state/AppState';
import App from './components/App';

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <React.StrictMode>
    <LogProvider>
      <AppStateProvider>
        <App />
      </AppStateProvider>
    </LogProvider>
  </React.StrictMode>
);
