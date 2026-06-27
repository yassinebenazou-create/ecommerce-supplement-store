const path = require('path');
const http = require('http');
const dotenv = require('dotenv');
const colors = require('colors');
const { Server } = require('socket.io');

const createApp = require('./app');
const connectDB = require('./config/db');
const registerLocationSocket = require('./socket/locationSocket');

if (process.env.NODE_ENV === 'test') {
  dotenv.config({
    path: path.resolve(__dirname, '../.env.test.local'),
  });
} else {
  dotenv.config();
}

connectDB();

const PORT = process.env.PORT;
const app = createApp();
const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: true,
    credentials: true,
  },
});

registerLocationSocket(io);

server.listen(
  PORT,
  console.log(
    `Server running in ${process.env.NODE_ENV} mode on port ${PORT}`.yellow.bold
  )
);
