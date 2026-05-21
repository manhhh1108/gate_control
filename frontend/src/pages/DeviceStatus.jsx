import { useCallback, useEffect, useState } from 'react';
import { RefreshCw } from 'lucide-react';

import DeviceCard from '../components/DeviceCard.jsx';
import SectionHeader from '../components/SectionHeader.jsx';
import { mockDevices } from '../data/mockData.js';
import { api } from '../services/api.js';
import { formatDateTime } from '../utils/format.js';

export default function DeviceStatus() {
  const [devices, setDevices] = useState(mockDevices);
  const [activity, setActivity] = useState('Monitoring all connected IoT peripherals.');

  const loadDevices = useCallback(async () => {
    setDevices(await api.getDevices());
  }, []);

  useEffect(() => {
    loadDevices();
  }, [loadDevices]);

  const markAction = (device, action) => {
    setActivity(`${action} requested for ${device.device_name} at ${formatDateTime(new Date().toISOString())}`);
  };

  return (
    <div>
      <SectionHeader
        title="Hardware Overview"
        subtitle={activity}
        action={
          <button className="btn-secondary" onClick={loadDevices}>
            <RefreshCw className="h-5 w-5" />
            Refresh All
          </button>
        }
      />

      <div className="grid gap-6 md:grid-cols-2 2xl:grid-cols-4">
        {devices.map((device) => (
          <DeviceCard
            key={device.id}
            device={device}
            onCheck={(item) => markAction(item, item.status === 'ERROR' ? 'Diagnose' : 'Ping')}
            onReset={(item) => markAction(item, 'Reset')}
          />
        ))}
      </div>
    </div>
  );
}
