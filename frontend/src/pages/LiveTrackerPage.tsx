import React, { useEffect, useMemo, useState } from 'react';
import { io, Socket } from 'socket.io-client';
import { useNavigate } from 'react-router-dom';
import Meta from '../components/Meta';
import { useAppSelector } from '../app/hooks';
import LocationMap from '../features/location/LocationMap';
import type { TrackedLocation } from '../features/location/types';

const LiveTrackerPage = () => {
  const navigate = useNavigate();
  const user = useAppSelector((state) => state.auth.user);
  const [locations, setLocations] = useState<TrackedLocation[]>([]);
  const [statusMessage, setStatusMessage] = useState(
    'Connecting to live tracking...'
  );
  const [statusVariant, setStatusVariant] = useState<
    'success' | 'warning' | 'info' | 'danger'
  >('info');

  useEffect(() => {
    if (!user) {
      navigate('/login?redirect=/tracker');
      return;
    }

    const socket: Socket = io('/', {
      path: '/socket.io',
      auth: { token: user.token },
      transports: ['websocket', 'polling'],
    });

    let watchId: number | null = null;

    socket.on('connect', () => {
      setStatusVariant('success');
      setStatusMessage('Live tracking connected. Share your location below.');

      if (!navigator.geolocation) {
        setStatusVariant('danger');
        setStatusMessage('Geolocation is not supported in this browser.');
        return;
      }

      watchId = navigator.geolocation.watchPosition(
        (position) => {
          socket.emit('location:update', {
            lat: position.coords.latitude,
            lng: position.coords.longitude,
            accuracy: position.coords.accuracy,
          });
          setStatusVariant('success');
          setStatusMessage('Your live location is being shared.');
        },
        (error) => {
          setStatusVariant('warning');
          setStatusMessage(
            `Location permission is required: ${error.message}`
          );
        },
        {
          enableHighAccuracy: true,
          maximumAge: 10000,
          timeout: 15000,
        }
      );
    });

    socket.on('location:all', (payload: TrackedLocation[]) => {
      setLocations(payload);
    });

    socket.on('connect_error', (error) => {
      setStatusVariant('danger');
      setStatusMessage(error.message || 'Unable to connect to live tracking.');
    });

    return () => {
      if (watchId !== null) {
        navigator.geolocation.clearWatch(watchId);
      }
      socket.disconnect();
    };
  }, [navigate, user]);

  const sortedLocations = useMemo(
    () =>
      [...locations].sort((a, b) =>
        a.userId === user?._id ? -1 : b.userId === user?._id ? 1 : 0
      ),
    [locations, user?._id]
  );

  return (
    <>
      <Meta title="aloev-yassine Live Tracker" />
      <LocationMap
        locations={sortedLocations}
        currentUserId={user?._id}
        statusMessage={statusMessage}
        statusVariant={statusVariant}
        title="Live location tracker"
        description="Open this page on your device to share your live location with the admin map."
      />
    </>
  );
};

export default LiveTrackerPage;
