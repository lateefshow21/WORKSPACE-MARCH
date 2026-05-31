'use strict';
/**
 * Seeds 4 demo users — one per role.
 * Run: node backend/scripts/seedDemoUsers.js
 */
require('dotenv').config({ path: require('path').join(__dirname, '../.env') });
const mongoose = require('mongoose');
const User     = require('../models/User');

const DEMO_USERS = [
  {
    name: 'Chidi Okeke (Demo Farmer)',
    email: 'farmer@demo.ng',
    password: 'Demo@12345',
    role: 'farmer',
    phone: '08012345678',
    status: 'active',
    emailVerified: true,
    farmerProfile: {
      farmName: 'Agrifuture Demo Farm',
      farmLocation: 'Nasarawa State, Nigeria',
      farmSize: 45,
      primaryCrops: ['Rice', 'Chilli', 'Cabbage', 'Potato'],
      farmingMethod: 'integrated',
      certifications: ['GlobalG.A.P.', 'NAFDAC'],
      verified: true,
      verifiedAt: new Date(),
      rating: 4.9,
      totalSales: 23,
      yearsExperience: 8,
    },
  },
  {
    name: 'FoodMart Procurement (Demo Buyer)',
    email: 'buyer@demo.ng',
    password: 'Demo@12345',
    role: 'buyer',
    phone: '01441122334',
    status: 'active',
    emailVerified: true,
    buyerProfile: {
      companyName: 'FoodMart Superstores PLC',
      companyType: 'retailer',
      businessAddress: 'Garki Area 11, FCT Abuja',
      cacNumber: 'RC-1234567',
      volumeRequirement: 'large',
      paymentPreference: 'net30',
      verified: true,
      verifiedAt: new Date(),
      rating: 4.8,
      totalOrders: 23,
      totalSpent: 12840000,
      creditLimit: 5000000,
    },
  },
  {
    name: 'ABC Haulage Ltd (Demo Transporter)',
    email: 'transporter@demo.ng',
    password: 'Demo@12345',
    role: 'transporter',
    phone: '08087654321',
    status: 'active',
    emailVerified: true,
    transporterProfile: {
      companyName: 'ABC Haulage Ltd',
      operationType: 'fleet_owner',
      vehicleTypes: ['truck', 'refrigerated', 'pickup'],
      totalVehicles: 8,
      operatingStates: ['FCT', 'Nasarawa', 'Plateau', 'Kano', 'Lagos'],
      hasRefrigeration: true,
      maxLoadCapacity: 10000,
      baseLocation: 'Abuja, FCT',
      licenseNumber: 'ABJ-TRN-2024-001',
      pricePerKm: 450,
      verified: true,
      verifiedAt: new Date(),
      rating: 4.8,
      totalDeliveries: 842,
      onTimeRate: 97,
    },
  },
  {
    name: 'Platform Administrator',
    email: 'admin@demo.ng',
    password: 'Demo@12345',
    role: 'admin',
    phone: '07000000001',
    status: 'active',
    emailVerified: true,
    adminLevel: 'super',
  },
];

async function seed() {
  await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/agrifuture_v13');
  console.log('Connected to MongoDB — agrifuture_v13');

  let created = 0, skipped = 0;
  for (const userData of DEMO_USERS) {
    const exists = await User.findOne({ email: userData.email });
    if (exists) {
      console.log(`⏩ Skip: ${userData.email} already exists`);
      skipped++;
      continue;
    }
    await User.create(userData);
    console.log(`✅ Created: ${userData.role} — ${userData.email}`);
    created++;
  }

  console.log(`\n🌱 Seed complete: ${created} created, ${skipped} skipped`);
  console.log('\nDemo login credentials:');
  DEMO_USERS.forEach(u => console.log(`  ${u.role.padEnd(12)} ${u.email}  /  ${u.password}`));
  await mongoose.disconnect();
}

seed().catch(err => { console.error(err); process.exit(1); });
