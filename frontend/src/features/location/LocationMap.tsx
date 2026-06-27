import 'leaflet/dist/leaflet.css';
import React from 'react';
import { Alert, Badge, Card, Col, Row } from 'react-bootstrap';
import { MapContainer, Marker, Popup, TileLayer } from 'react-leaflet';
import type { TrackedLocation } from './types';
import '../../services/leaflet';

type Props = {
  locations: TrackedLocation[];
  currentUserId?: string;
  statusMessage: string;
  statusVariant?: 'success' | 'warning' | 'info' | 'danger';
  title: string;
  description: string;
};

const defaultCenter: [number, number] = [33.5731, -7.5898];

const LocationMap = ({
  locations,
  currentUserId,
  statusMessage,
  statusVariant = 'info',
  title,
  description,
}: Props) => {
  const center =
    locations.find((item) => item.userId === currentUserId) || locations[0];

  const mapCenter: [number, number] = center
    ? [center.lat, center.lng]
    : defaultCenter;

  return (
    <div className="location-map-page">
      <div className="location-map-header">
        <div>
          <h2>{title}</h2>
          <p>{description}</p>
        </div>
        <Badge bg="primary">{locations.length} active</Badge>
      </div>

      <Alert variant={statusVariant}>{statusMessage}</Alert>

      <Row className="g-4">
        <Col lg={8}>
          <div className="location-map-shell">
            <MapContainer
              center={mapCenter}
              zoom={13}
              scrollWheelZoom
              className="location-map-canvas"
            >
              <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              />
              {locations.map((location) => (
                <Marker
                  key={location.userId}
                  position={[location.lat, location.lng]}
                >
                  <Popup>
                    <strong>{location.name}</strong>
                    <br />
                    {location.email}
                    <br />
                    Accuracy: {Math.round(location.accuracy || 0)}m
                  </Popup>
                </Marker>
              ))}
            </MapContainer>
          </div>
        </Col>

        <Col lg={4}>
          <Card className="location-side-card">
            <Card.Body>
              <Card.Title>Active users</Card.Title>
              <div className="location-user-list">
                {locations.map((location) => (
                  <div key={location.userId} className="location-user-item">
                    <div>
                      <strong>
                        {location.name}
                        {location.userId === currentUserId ? ' (You)' : ''}
                      </strong>
                      <span>{location.email}</span>
                    </div>
                    <small>
                      {new Date(location.updatedAt).toLocaleTimeString()}
                    </small>
                  </div>
                ))}
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default LocationMap;
