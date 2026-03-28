// @ts-check
'use strict';

const vscode = require('vscode');
const child_process = require('child_process');
const fs = require('fs');
const path = require('path');
const os = require('os');
const { generateBeepWav, containsErrorPattern } = require('./lib/utils');

/** @type {string} Path to the cached beep WAV in the OS temp directory */
const BEEP_WAV_PATH = path.join(os.tmpdir(), 'vscode-error-sound-alert-beep.wav');

/**
 * Ensures the beep WAV file exists and plays it using a platform-appropriate command.
 */
function playErrorSound() {
    if (!fs.existsSync(BEEP_WAV_PATH)) {
        fs.writeFileSync(BEEP_WAV_PATH, generateBeepWav());
    }

    let command;
    const p = process.platform;
    if (p === 'darwin') {
        command = `afplay "${BEEP_WAV_PATH}"`;
    } else if (p === 'win32') {
        // Use PowerShell's SoundPlayer for synchronous playback
        command = `powershell -NoProfile -Command "(New-Object Media.SoundPlayer '${BEEP_WAV_PATH}').PlaySync()"`;
    } else {
        // Linux: try common audio players in order of preference
        command = `aplay "${BEEP_WAV_PATH}" 2>/dev/null || paplay "${BEEP_WAV_PATH}" 2>/dev/null || ffplay -nodisp -autoexit "${BEEP_WAV_PATH}" 2>/dev/null`;
    }

    child_process.exec(command, (err) => {
        if (err) {
            // Fallback: terminal bell character
            process.stdout.write('\x07');
        }
    });
}

/** @type {vscode.Disposable | undefined} */
let terminalDataListener;

/**
 * Registers the terminal-data listener and returns the disposable.
 * @returns {vscode.Disposable}
 */
function registerTerminalListener() {
    return vscode.window.onDidWriteTerminalData((event) => {
        const config = vscode.workspace.getConfiguration('errorSoundAlert');
        if (!config.get('enabled', true)) {
            return;
        }
        const patterns = config.get('errorPatterns', ['error', 'failed', 'exception', 'fatal', 'traceback']);
        if (containsErrorPattern(event.data, patterns)) {
            playErrorSound();
        }
    });
}

/**
 * Called when the extension is activated.
 * @param {vscode.ExtensionContext} context
 */
function activate(context) {
    terminalDataListener = registerTerminalListener();
    context.subscriptions.push(terminalDataListener);

    context.subscriptions.push(
        vscode.commands.registerCommand('errorSoundAlert.enable', () => {
            vscode.workspace.getConfiguration('errorSoundAlert').update('enabled', true, true);
            vscode.window.showInformationMessage('Error Sound Alert: Enabled ✅');
        })
    );

    context.subscriptions.push(
        vscode.commands.registerCommand('errorSoundAlert.disable', () => {
            vscode.workspace.getConfiguration('errorSoundAlert').update('enabled', false, true);
            vscode.window.showInformationMessage('Error Sound Alert: Disabled 🔇');
        })
    );
}

/**
 * Called when the extension is deactivated.
 */
function deactivate() {
    if (terminalDataListener) {
        terminalDataListener.dispose();
        terminalDataListener = undefined;
    }
}

module.exports = { activate, deactivate };
