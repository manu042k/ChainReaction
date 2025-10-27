#!/usr/bin/env node

const { execSync } = require('child_process');
const path = require('path');

console.log('🧪 Chain Reaction Game Test Suite');
console.log('==================================\n');

// Test 1: Run Jest unit tests
console.log('1️⃣ Running Jest Unit Tests...');
try {
  execSync('npm test -- --passWithNoTests --verbose', { 
    stdio: 'inherit',
    cwd: process.cwd()
  });
  console.log('✅ Jest tests completed successfully\n');
} catch (error) {
  console.log('❌ Jest tests failed\n');
  process.exit(1);
}

// Test 2: Run TypeScript compilation check
console.log('2️⃣ Checking TypeScript compilation...');
try {
  execSync('npx tsc --noEmit', { 
    stdio: 'inherit',
    cwd: process.cwd()
  });
  console.log('✅ TypeScript compilation successful\n');
} catch (error) {
  console.log('❌ TypeScript compilation failed\n');
  process.exit(1);
}

// Test 3: Run ESLint
console.log('3️⃣ Running ESLint...');
try {
  execSync('npx eslint src --ext .ts,.tsx --max-warnings 0', { 
    stdio: 'inherit',
    cwd: process.cwd()
  });
  console.log('✅ ESLint passed\n');
} catch (error) {
  console.log('❌ ESLint failed\n');
  process.exit(1);
}

// Test 4: Run custom game logic tests
console.log('4️⃣ Running Custom Game Logic Tests...');
try {
  const { TestRunner } = require('../src/test/testRunner.ts');
  const runner = new TestRunner();
  await runner.runAllTests();
  console.log('✅ Custom game tests completed\n');
} catch (error) {
  console.log('❌ Custom game tests failed:', error.message, '\n');
  process.exit(1);
}

console.log('🎉 All tests passed successfully!');
console.log('==================================');
