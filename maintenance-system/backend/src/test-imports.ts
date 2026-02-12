import dotenv from 'dotenv';
dotenv.config();

console.log('✅ Step 1: dotenv loaded');

import { config } from './config';
console.log('✅ Step 2: config loaded');

import logger from './config/logger';
console.log('✅ Step 3: logger loaded');

import prisma from './config/database';
console.log('✅ Step 4: prisma loaded');

import { initScheduler } from './utils/scheduler';
console.log('✅ Step 5: scheduler loaded');

console.log('✅ All imports successful!');

// Close prisma connection
prisma.$disconnect().then(() => {
    console.log('✅ Prisma disconnected');
    process.exit(0);
});
