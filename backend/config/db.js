const mongoose = require('mongoose');

const connectDB = async () => {
  const maxRetries = 5;
  let retries = 0;

  const attemptConnection = async () => {
    try {
      const conn = await mongoose.connect(process.env.MONGO_URI, {
        useUnifiedTopology: true,
        useNewUrlParser: true,
        useCreateIndex: true,
        connectTimeoutMS: 10000,
        socketTimeoutMS: 45000,
      });

      console.log(`MongoDB connected: ${conn.connection.host}`.cyan.underline);
      return conn;
    } catch (error) {
      retries++;
      console.error(
        `MongoDB connection attempt ${retries}/${maxRetries} failed: ${error.message}`.yellow
      );

      if (retries < maxRetries) {
        const delay = Math.min(1000 * Math.pow(2, retries), 10000); // Exponential backoff, max 10s
        console.log(`Retrying in ${delay}ms...`.yellow);
        await new Promise((resolve) => setTimeout(resolve, delay));
        return attemptConnection();
      } else {
        console.error(
          `Failed to connect to MongoDB after ${maxRetries} attempts.`.red.underline.bold
        );
        console.error(
          'Check your MongoDB Atlas IP whitelist or connection string.'.red
        );
        process.exit(1);
      }
    }
  };

  return attemptConnection();
};

module.exports = connectDB;
