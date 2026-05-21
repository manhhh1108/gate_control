import { Navigate, Route, Routes } from 'react-router-dom';

import Layout from './components/Layout.jsx';
import AccessLogs from './pages/AccessLogs.jsx';
import CameraMonitor from './pages/CameraMonitor.jsx';
import Dashboard from './pages/Dashboard.jsx';
import DeviceStatus from './pages/DeviceStatus.jsx';
import ManualControl from './pages/ManualControl.jsx';
import SystemSettings from './pages/SystemSettings.jsx';

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Navigate to="/dashboard" replace />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/camera" element={<CameraMonitor />} />
        <Route path="/access-logs" element={<AccessLogs />} />
        <Route path="/devices" element={<DeviceStatus />} />
        <Route path="/manual-control" element={<ManualControl />} />
        <Route path="/settings" element={<SystemSettings />} />
      </Route>
    </Routes>
  );
}
