import {
  Camera,
  History,
  LayoutGrid,
  RadioTower,
  Router,
  Settings,
} from 'lucide-react';

export const navigation = [
  { path: '/dashboard', label: 'Overview', title: 'Dashboard Tổng quan', icon: LayoutGrid },
  { path: '/camera', label: 'Camera Monitor', title: 'Camera Monitor', icon: Camera },
  { path: '/access-logs', label: 'Access History', title: 'Access History', icon: History },
  { path: '/devices', label: 'Device Status', title: 'Device Status', icon: Router },
  { path: '/manual-control', label: 'Manual Control', title: 'Sentinel Gate Control', icon: RadioTower },
  { path: '/settings', label: 'System Configuration', title: 'System Configuration', icon: Settings },
];
