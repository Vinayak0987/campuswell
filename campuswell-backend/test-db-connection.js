const mongoose = require('mongoose');
require('dotenv').config();

const testConnection = async () => {
  try {
    console.log('Testing MongoDB Atlas connection...');
    console.log('Connection string:', process.env.MONGODB_URI.replace(/\/\/[^:]+:[^@]+@/, '//***:***@'));
    
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Successfully connected to MongoDB Atlas!');
    
    // Test basic database operation
    const testCollection = mongoose.connection.db.collection('test');
    await testCollection.insertOne({ test: true, timestamp: new Date() });
    console.log('✅ Database write test successful!');
    
    await testCollection.deleteOne({ test: true });
    console.log('✅ Database delete test successful!');
    
  } catch (error) {
    console.error('❌ MongoDB Atlas connection failed:');
    console.error('Error:', error.message);
    
    if (error.message.includes('authentication failed')) {
      console.error('🔑 Check your username and password in the connection string');
    } else if (error.message.includes('ENOTFOUND')) {
      console.error('🌐 Check your cluster name in the connection string');
    } else if (error.message.includes('IP') || error.message.includes('whitelist')) {
      console.error('🚫 Add your IP address to MongoDB Atlas Network Access');
    }
  } finally {
    await mongoose.disconnect();
    process.exit();
  }
};

testConnection();