import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource-variable/heebo';
import '@fontsource/suez-one';
import App from './App';
import './styles/app.css';
import './styles/visuals.css';
import './styles/valueslab.css';
import './styles/cbt.css';
import './styles/learning.css';
import './styles/conversation-gym.css';
import './styles/shell.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
