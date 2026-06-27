import React, { useEffect, useMemo, useState } from 'react';
import { io, Socket } from 'socket.io-client';
import { useNavigate } from 'react-router-dom';
import Meta from '../components/Meta';
import { useAppSelector } from '../app/hooks';
import LocationMap from '../features/location/LocationMap';
import type { TrackedLocation } from '../features/location/types';

const AdminLiveMapPage = () => {
  const navigate = useNavigate();
  const user = useAppSelector((state) => state.auth.user);
  const [locations, setLocations] = useState<TrackedLocation[]>([]);
  const [statusMessage, setStatusMessage] = useState(
    'Waiting for live user locations...'
  );
  const [statusVariant, setStatusVariant] = useState<
    'success' | 'warning' | 'info' | 'danger'
  >('info');

  useEffect(() => {
    if (!user) {
      navigate('/login?redirect=/admin/live-map');
      return;
    }

    if (!user.isAdmin) {
      navigate('/');
      return;
    }

    const socket: Socket = io('/', {
      path: '/socket.io',
      auth: { token: user.token },
      transports: ['websocket', 'polling'],
    });

    socket.on('connect', () => {
      setStatusVariant('success');
      setStatusMessage('Connected. Monitoring all active user locations.');
    });

    socket.on('location:all', (payload: TrackedLocation[]) => {
      setLocations(payload);
      if (payload.length === 0) {
        setStatusVariant('warning');
        setStatusMessage('No active users are currently sharing location.');
      } else {
        setStatusVariant('success');
        setStatusMessage('Live user locations are updating in real time.');
      }
    });

    socket.on('connect_error', (error) => {
      setStatusVariant('danger');
      setStatusMessage(error.message || 'Unable to connect to live tracking.');
    });

    return () => {
      socket.disconnect();
    };
  }, [navigate, user]);

  const sortedLocations = useMemo(
    () =>
      [...locations].sort((a, b) =>
        a.name.localeCompare(b.name, undefined, { sensitivity: 'base' })
      ),
    [locations]
  );

  return (
    <>
      <Meta title="aloev-yassine Admin Live Map" />
      <LocationMap
        locations={sortedLocations}
        currentUserId={user?._id}
        statusMessage={statusMessage}
        statusVariant={statusVariant}
        title="Admin live map"
        description="Track every connected user who has opened the live tracker page."
      />
    </>
  );
};

export default AdminLiveMapPage;
