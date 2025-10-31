#!/usr/bin/env node

const { execSync } = require('child_process');
const path = require('path');

// Test 1: Run Jest unit tests
try {
  execSync('npm test -- --passWithNoTests --verbose', { 
    stdio: 'inherit',
    cwd: process.cwd()
  });
} catch (error) {
  process.exit(1);
}

// Test 2: Run TypeScript compilation check
try {
  execSync('npx tsc --noEmit', { 
    stdio: 'inherit',
    cwd: process.cwd()
  });
} catch (error) {
  process.exit(1);
}

// Test 3: Run ESLint
try {
  execSync('npx eslint src --ext .ts,.tsx --max-warnings 0', { 
    stdio: 'inherit',
    cwd: process.cwd()
  });
} catch (error) {
  process.exit(1);
}

// Test 4: Run custom game logic tests
try {
  const { TestRunner } = require('../src/test/testRunner.ts');
  const runner = new TestRunner();
  await runner.runAllTests();
} catch (error) {
  process.exit(1);
}

