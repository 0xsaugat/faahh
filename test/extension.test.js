'use strict';

// Minimal test runner – no external test framework needed.
// Run with: node test/extension.test.js

const assert = require('assert');
const { containsErrorPattern, generateBeepWav } = require('../lib/utils');

let passed = 0;
let failed = 0;

function test(name, fn) {
    try {
        fn();
        console.log(`  ✅  ${name}`);
        passed++;
    } catch (err) {
        console.error(`  ❌  ${name}`);
        console.error(`     ${err.message}`);
        failed++;
    }
}

// ---------------------------------------------------------------------------
// containsErrorPattern
// ---------------------------------------------------------------------------
console.log('\ncontainsErrorPattern');

test('detects "error" keyword (exact match)', () => {
    assert.strictEqual(containsErrorPattern('npm error  E404', ['error', 'failed']), true);
});

test('detects "failed" keyword', () => {
    assert.strictEqual(containsErrorPattern('Build failed with exit code 1', ['error', 'failed']), true);
});

test('detects "exception" keyword', () => {
    assert.strictEqual(containsErrorPattern('Uncaught Exception: Cannot read property', ['exception']), true);
});

test('detects keyword case-insensitively', () => {
    assert.strictEqual(containsErrorPattern('ERROR: module not found', ['error']), true);
});

test('does NOT trigger on normal output', () => {
    assert.strictEqual(containsErrorPattern('Server started on port 3000', ['error', 'failed', 'exception']), false);
});

test('does NOT trigger on empty patterns list', () => {
    assert.strictEqual(containsErrorPattern('error occurred', []), false);
});

test('strips ANSI escape codes before matching', () => {
    // "\x1B[31merror\x1B[0m" is "error" in red ANSI colour
    assert.strictEqual(containsErrorPattern('\x1B[31merror\x1B[0m occurred', ['error']), true);
});

test('word-boundary check: "errors" should NOT match "error" pattern', () => {
    // \b boundary: "errors" starts with "error" but \b is after 'r' then 'o' is still \w
    // so "errors" should NOT match \berror\b
    assert.strictEqual(containsErrorPattern('no errors found', ['error']), false);
});

test('returns false when patterns is undefined', () => {
    // @ts-ignore – deliberately passing undefined to test resilience
    assert.strictEqual(containsErrorPattern('error here', undefined), false);
});

// ---------------------------------------------------------------------------
// generateBeepWav
// ---------------------------------------------------------------------------
console.log('\ngenerateBeepWav');

test('returns a Buffer', () => {
    const buf = generateBeepWav();
    assert.ok(Buffer.isBuffer(buf));
});

test('starts with RIFF header', () => {
    const buf = generateBeepWav();
    assert.strictEqual(buf.toString('ascii', 0, 4), 'RIFF');
});

test('contains WAVE identifier', () => {
    const buf = generateBeepWav();
    assert.strictEqual(buf.toString('ascii', 8, 12), 'WAVE');
});

test('contains fmt  chunk', () => {
    const buf = generateBeepWav();
    assert.strictEqual(buf.toString('ascii', 12, 16), 'fmt ');
});

test('reports correct data chunk size for default duration', () => {
    const sampleRate = 8000;
    const duration = 0.4;
    const numSamples = Math.floor(sampleRate * duration);
    const buf = generateBeepWav(880, duration, sampleRate);
    // Total buffer length = 44 (header) + numSamples
    assert.strictEqual(buf.length, 44 + numSamples);
});

test('respects custom frequency and duration', () => {
    const buf = generateBeepWav(440, 1.0, 8000);
    assert.strictEqual(buf.length, 44 + 8000);
});

// ---------------------------------------------------------------------------
// Summary
// ---------------------------------------------------------------------------
console.log(`\n${passed} passed, ${failed} failed\n`);
if (failed > 0) {
    process.exit(1);
}
