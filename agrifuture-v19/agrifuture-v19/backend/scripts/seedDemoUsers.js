'use strict';
/**
 * seedDemoUsers.js — v14 Zenith
 * Creates 4 demo accounts with rich profile data + demo products/orders
 * Run: node backend/scripts/seedDemoUsers.js
 */
const mongoose = require('mongoose');
require('dotenv').config();

const DB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/agrifuture_v19';

async function seed() {
  await mongoose.connect(DB_URI);
  console.log('✅ Connected to MongoDB:', DB_URI);

  const User    = require('../models/User');
  const Product = require('../models/Product');
  const Order   = require('../models/Order');

  // Demo users
  const users = [
    {
      name: 'Emeka Agrifuture', email: 'farmer@demo.ng', password: 'Demo@12345',
      role: 'farmer', status: 'active', isEmailVerified: true,
      farmerProfile: { farmName: 'Agrifuture Demo Farm', farmLocation: 'Nasarawa', farmSize: 24, primaryCrops: ['Rice','Chilli','Moringa'], rating: 4.9, totalProducts: 4 },
    },
    {
      name: 'FoodMart Demo Buyer', email: 'buyer@demo.ng', password: 'Demo@12345',
      role: 'buyer', status: 'active', isEmailVerified: true,
      buyerProfile: { companyName: 'FoodMart PLC', companyType: 'retailer', businessRegNumber: 'RC-884411', totalOrders: 23 },
    },
    {
      name: 'ABC Haulage Demo', email: 'transporter@demo.ng', password: 'Demo@12345',
      role: 'transporter', status: 'active', isEmailVerified: true,
      transporterProfile: { companyName: 'ABC Haulage', totalVehicles: 8, vehicleTypes: ['truck','van'], serviceAreas: ['FCT','Nasarawa','Plateau'], onTimeRate: 97, rating: 4.8, totalDeliveries: 842 },
    },
    {
      name: 'Platform Admin', email: 'admin@demo.ng', password: 'Demo@12345',
      role: 'admin', status: 'active', isEmailVerified: true,
    },
  ];

  let farmerId;
  for (const u of users) {
    const existing = await User.findOne({ email: u.email });
    if (existing) {
      console.log(`  ⏭️  ${u.email} already exists — skipping`);
      if (u.role === 'farmer') farmerId = existing._id;
      continue;
    }
    const created = await User.create(u);
    console.log(`  ✅ Created ${u.role}: ${u.email}`);
    if (u.role === 'farmer') farmerId = created._id;
  }

  // Seed demo products
  if (farmerId) {
    const existing = await Product.findOne({ farmer: farmerId });
    if (!existing) {
      await Product.insertMany([
        { farmer: farmerId, name: 'Rice FARO 44 (Milled)', category: 'grain', grade: 'A', pricePerUnit: 4800, unit: '50kg bags', availableQty: 120, status: 'approved', isAvailable: true, isOrganic: false, location: { state: 'Nasarawa', city: 'Karu', country: 'Nigeria' }, minimumOrder: 1, views: 284, totalOrders: 18 },
        { farmer: farmerId, name: 'Dried Red Chilli (Cayenne)', category: 'spice', grade: 'premium', pricePerUnit: 2400, unit: 'kg', availableQty: 280, status: 'approved', isAvailable: true, isOrganic: true, location: { state: 'Nasarawa', city: 'Lafia', country: 'Nigeria' }, minimumOrder: 5, views: 142, totalOrders: 9 },
        { farmer: farmerId, name: 'Moringa Leaf Powder', category: 'herbs', grade: 'organic', pricePerUnit: 3800, unit: 'kg', availableQty: 60, status: 'pending_approval', isAvailable: false, isOrganic: true, location: { state: 'Nasarawa', city: 'Karu', country: 'Nigeria' }, minimumOrder: 1 },
      ]);
      console.log('  🌾 Demo products created');
    } else {
      console.log('  ⏭️  Demo products already exist');
    }
  }

  console.log('\n🎉 Seed complete!');
  console.log('Demo accounts:');
  console.log('  farmer@demo.ng     / Demo@12345  (Farmer)');
  console.log('  buyer@demo.ng      / Demo@12345  (Buyer)');
  console.log('  transporter@demo.ng/ Demo@12345  (Transporter)');
  console.log('  admin@demo.ng      / Demo@12345  (Admin)\n');
  await mongoose.disconnect();
}

seed().catch(e => { console.error(e); process.exit(1); });
