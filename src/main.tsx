import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import {MaintenanceGate} from './components/maintenance/MaintenanceGate';
import './index.css';

createRoot(document.getElementById('root')!).render(
  <MaintenanceGate>
    <App />
  </MaintenanceGate>,
);
