#!/usr/bin/env node

import { MongoClient } from 'mongodb';
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

// Load environment variables
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const envPath = join(__dirname, '..', '.env.local');

dotenv.config({ path: envPath });

async function testMongoDBConnection() {
  // Check if MONGODB_URI is set
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    console.error('❌ Error: MONGODB_URI is not set in .env.local');
    process.exit(1);
  }

  let client;
  try {
    // Step 1: Create connection
    client = new MongoClient(uri);

    // Step 2: Connect to MongoDB
    await client.connect();

    // Step 3: Ping the server
    await client.db('admin').command({ ping: 1 });

    // Step 4: List databases
    const adminDb = client.db('admin');
    await adminDb.admin().listDatabases();

    // Step 5: Test chainreaction database access
    const db = client.db('chainreaction');

    // Step 6: List collections
    const collections = await db.listCollections().toArray();

    // Step 7: Test rooms collection (if it exists)
    const roomsCollection = db.collection('rooms');
    await roomsCollection.countDocuments();

    // Step 8: Test write operation
    const testCollection = db.collection('_test_connection');
    const testDoc = {
      test: true,
      timestamp: new Date(),
      message: 'MongoDB connection test'
    };
    const insertResult = await testCollection.insertOne(testDoc);

    // Step 9: Test read operation
    const readDoc = await testCollection.findOne({ _id: insertResult.insertedId });
    if (!readDoc) {
      throw new Error('Read operation failed');
    }

    // Step 10: Clean up test document
    await testCollection.deleteOne({ _id: insertResult.insertedId });

  } catch (error) {
    console.error('\n================================');
    console.error('❌ MongoDB Connection Test FAILED');
    console.error('================================\n');
    console.error('Error details:');
    console.error('  Type:', error.constructor.name);
    console.error('  Message:', error.message);
    
    if (error.message.includes('ECONNREFUSED')) {
      console.error('\n💡 Hint: Make sure MongoDB is running on your machine.');
      console.error('   Try: brew services start mongodb-community (on macOS)');
      console.error('   Or: sudo systemctl start mongod (on Linux)');
    } else if (error.message.includes('authentication failed')) {
      console.error('\n💡 Hint: Check your MongoDB username and password in the connection string.');
    } else if (error.message.includes('ENOTFOUND') || error.message.includes('DNS')) {
      console.error('\n💡 Hint: Check your MongoDB Atlas cluster hostname.');
    } else if (error.message.includes('timeout')) {
      console.error('\n💡 Hint: Check your network connection and MongoDB server status.');
    }
    
    console.error();
    process.exit(1);
  } finally {
    // Close connection
    if (client) {
      await client.close();
    }
  }
}

// Run the test
testMongoDBConnection()
  .then(() => {
    process.exit(0);
  })
  .catch((error) => {
    console.error('Unexpected error:', error);
    process.exit(1);
  });
