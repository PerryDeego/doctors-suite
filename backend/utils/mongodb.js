import mongoose from 'mongoose';

const connectDB = async () => {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error('MONGODB_URI is not set');
  }

  mongoose.connection.on('connected', () => {
    console.log('Database connected');
  });

  mongoose.connection.on('error', (err) => {
    console.error(`Database connection error: ${err}`);
  });

  await mongoose.connect(uri, {
    dbName: 'doctors_suite',
  });
};

export default connectDB;
