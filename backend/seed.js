require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const Hub = require('./models/Hub');
const Customer = require('./models/Customer');

(async () => {
  await mongoose.connect(process.env.MONGO_URI);
  await Hub.deleteMany({});
  await Hub.insertMany([
    { name: 'Ahmedabad Central Hub', city: 'Ahmedabad', pincode: '380001', isOperational: true },
    { name: 'Vadodara Hub', city: 'Vadodara', pincode: '390001', isOperational: true },
    { name: 'Surat Hub', city: 'Surat', pincode: '395003', isOperational: false },
  ]);
  if (!(await Customer.findOne({ email: 'agent@swiftparcel.com' }))) {
    await Customer.create({
      name: 'Agent One',
      email: 'agent@swiftparcel.com',
      password: await bcrypt.hash('Agent@123', 10),
      role: 'agent',
    });
  }
  console.log('Seeded 3 hubs + agent (agent@swiftparcel.com / Agent@123)');
  await mongoose.disconnect();
})();