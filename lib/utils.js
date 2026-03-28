'use strict';

/**
 * Generates a simple sine-wave beep as a WAV buffer.
 * @param {number} frequency  - Frequency in Hz (default 880)
 * @param {number} duration   - Duration in seconds (default 0.4)
 * @param {number} sampleRate - Sample rate in Hz (default 8000)
 * @returns {Buffer}
 */
function generateBeepWav(frequency = 880, duration = 0.4, sampleRate = 8000) {
    const numSamples = Math.floor(sampleRate * duration);
    const dataSize = numSamples; // 8-bit mono = 1 byte per sample
    const buffer = Buffer.alloc(44 + dataSize);

    // RIFF header
    buffer.write('RIFF', 0, 'ascii');
    buffer.writeUInt32LE(36 + dataSize, 4);
    buffer.write('WAVE', 8, 'ascii');

    // fmt  chunk
    buffer.write('fmt ', 12, 'ascii');
    buffer.writeUInt32LE(16, 16);         // chunk size
    buffer.writeUInt16LE(1, 20);          // PCM format
    buffer.writeUInt16LE(1, 22);          // mono
    buffer.writeUInt32LE(sampleRate, 24);
    buffer.writeUInt32LE(sampleRate, 28); // byte rate (sampleRate * 1 channel * 1 byte)
    buffer.writeUInt16LE(1, 32);          // block align
    buffer.writeUInt16LE(8, 34);          // bits per sample

    // data chunk
    buffer.write('data', 36, 'ascii');
    buffer.writeUInt32LE(dataSize, 40);

    // Apply a short fade-in/out to avoid clicks
    const fadeSamples = Math.floor(sampleRate * 0.02); // 20ms fade
    for (let i = 0; i < numSamples; i++) {
        let amplitude = 1.0;
        if (i < fadeSamples) {
            amplitude = i / fadeSamples;
        } else if (i > numSamples - fadeSamples) {
            amplitude = (numSamples - i) / fadeSamples;
        }
        const sample = Math.sin(2 * Math.PI * frequency * i / sampleRate) * amplitude;
        buffer[44 + i] = Math.floor((sample + 1) * 127.5);
    }

    return buffer;
}

/**
 * Returns true when the terminal output string contains any of the given
 * error-keyword patterns (whole-word, case-insensitive match).
 * ANSI escape codes are stripped before matching.
 *
 * @param {string}   data     - Raw terminal output text.
 * @param {string[]} patterns - List of keyword strings to detect.
 * @returns {boolean}
 */
function containsErrorPattern(data, patterns) {
    if (!patterns || patterns.length === 0) {
        return false;
    }
    // Strip ANSI escape codes before matching
    // eslint-disable-next-line no-control-regex
    const clean = data.replace(/\x1B\[[0-9;]*[mGKHF]/g, '');
    const escaped = patterns.map((p) => p.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
    const regex = new RegExp(`\\b(${escaped.join('|')})\\b`, 'i');
    return regex.test(clean);
}

module.exports = { generateBeepWav, containsErrorPattern };
