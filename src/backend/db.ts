import mongoose from 'mongoose';

const connectDB = async () => {
  try {
    // Check for MONGODB_URI
    if (!process.env.MONGODB_URI) {
      console.error('❌ MONGODB_URI environment variable is not set');
      console.error('   Set it in your .env.local file or environment');
      console.error('   Example: mongodb+srv://user:password@cluster.mongodb.net/aura');
      throw new Error('MONGODB_URI not configured');
    }

    // Validate URI format
    if (!process.env.MONGODB_URI.startsWith('mongodb')) {
      console.error('❌ MONGODB_URI must start with "mongodb" or "mongodb+srv"');
      throw new Error('Invalid MongoDB URI format');
    }

    console.log('🔄 Connecting to MongoDB...');
    
    const conn = await mongoose.connect(process.env.MONGODB_URI, {
      serverSelectionTimeoutMS: 10000,
      socketTimeoutMS: 10000,
      maxPoolSize: 10,
      minPoolSize: 5,
    });

    console.log(`✅ MongoDB Connected Successfully`);
    console.log(`   Host: ${conn.connection.host}`);
    console.log(`   Database: ${conn.connection.name}`);
    
    return conn;
  } catch (error: any) {
    console.error('❌ MongoDB Connection Failed');
    console.error(`   Error: ${error.message}`);
    
    if (error.message.includes('ECONNREFUSED')) {
      console.error('   Hint: MongoDB server might not be running locally');
    } else if (error.message.includes('ENOTFOUND') || error.message.includes('getaddrinfo')) {
      console.error('   Hint: Check your network connection or MongoDB URI');
    } else if (error.message.includes('authentication failed')) {
      console.error('   Hint: Check your MongoDB credentials in the URI');
    }
    
    console.error('\n📋 To fix this:');
    console.error('   1. Set MONGODB_URI in .env.local');
    console.error('   2. Ensure MongoDB is running and accessible');
    console.error('   3. Check credentials in connection string');
    
    // Fail fast - do not continue without database
    process.exit(1);
  }
};

export default connectDB;
