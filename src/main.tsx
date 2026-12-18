import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import {MaintenanceGate} from './components/maintenance/MaintenanceGate';
import './index.css';
import {initNativePlatform} from './lib/platform';

// Native apps only (Tauri): external links open in the system browser. No-op on the web.
initNativePlatform();

createRoot(document.getElementById('root')!).render(
  <MaintenanceGate>
    <App />
  </MaintenanceGate>,
);
