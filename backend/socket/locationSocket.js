const jwt = require('jsonwebtoken');
const User = require('../models/userModel');

const activeLocations = new Map();

const toPayload = (user, coords = {}) => ({
  userId: user._id.toString(),
  name: user.name,
  email: user.email,
  isAdmin: user.isAdmin,
  lat: coords.lat || 0,
  lng: coords.lng || 0,
  accuracy: coords.accuracy || 0,
  updatedAt: coords.updatedAt || new Date().toISOString(),
});

module.exports = (io) => {
  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth?.token;

      if (!token) {
        return next(new Error('Not authorized'));
      }

      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      const user = await User.findById(decoded.id).select('-password');

      if (!user) {
        return next(new Error('User not found'));
      }

      socket.user = user;
      return next();
    } catch (error) {
      return next(new Error('Socket authorization failed'));
    }
  });

  io.on('connection', (socket) => {
    const user = socket.user;

    if (!activeLocations.has(user._id.toString())) {
      activeLocations.set(user._id.toString(), toPayload(user));
    }

    io.emit('location:all', Array.from(activeLocations.values()));

    socket.on('location:update', (coords = {}) => {
      const lat = Number(coords.lat);
      const lng = Number(coords.lng);
      const accuracy = Number(coords.accuracy || 0);

      if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
        return;
      }

      activeLocations.set(
        user._id.toString(),
        toPayload(user, {
          lat,
          lng,
          accuracy,
          updatedAt: new Date().toISOString(),
        })
      );

      io.emit('location:all', Array.from(activeLocations.values()));
    });

    socket.on('disconnect', () => {
      activeLocations.delete(user._id.toString());
      io.emit('location:all', Array.from(activeLocations.values()));
    });
  });
};
