# Error Sound Alert 🔊

A lightweight **Visual Studio Code extension** that plays an audio alert whenever an error is detected in the integrated terminal — so you know instantly when something goes wrong, even if you're not watching the screen.

---

## ✨ Features

- 🔊 **Plays a beep sound** the moment an error keyword appears in terminal output
- ⚡ **Real-time monitoring** using VS Code's `onDidWriteTerminalData` API
- 🎯 **Keyword-based detection** – catches `error`, `failed`, `exception`, `fatal`, `traceback` (fully customisable)
- 🔧 **Enable / Disable** via Command Palette without reloading VS Code
- 🎵 Generates a clean sine-wave beep at runtime – no external audio files needed

---

## 🚀 Getting Started

### Install (from source)

```bash
git clone https://github.com/0xsaugat/faahh.git
cd faahh
npm install
```

Then press **F5** inside VS Code to launch the Extension Development Host.

---

## ⚙️ Configuration

All settings live under the `errorSoundAlert` namespace in your VS Code settings:

| Setting | Type | Default | Description |
|---|---|---|---|
| `errorSoundAlert.enabled` | `boolean` | `true` | Turn the alert on or off |
| `errorSoundAlert.errorPatterns` | `string[]` | `["error","failed","exception","fatal","traceback"]` | Keywords that trigger the alert (case-insensitive, whole-word) |

**Example `settings.json`:**

```json
{
  "errorSoundAlert.enabled": true,
  "errorSoundAlert.errorPatterns": ["error", "failed", "exception", "panic"]
}
```

---

## 🖥️ Commands

Open the Command Palette (`Ctrl+Shift+P` / `Cmd+Shift+P`) and search for:

| Command | Description |
|---|---|
| `Error Sound Alert: Enable` | Enable the sound alert |
| `Error Sound Alert: Disable` | Disable the sound alert |

---

## 🛠️ How It Works

1. The extension activates automatically on VS Code startup (`onStartupFinished`).
2. It subscribes to `vscode.window.onDidWriteTerminalData` to receive every line written to any integrated terminal.
3. ANSI escape codes are stripped from the raw output.
4. The cleaned text is matched against the configured keyword list using a whole-word, case-insensitive regular expression.
5. On a match, a 440 Hz sine-wave WAV is generated in the OS temp directory and played via the platform-native audio command (`afplay` on macOS, PowerShell `SoundPlayer` on Windows, `aplay`/`paplay`/`ffplay` on Linux). If no player is available the terminal bell (`\x07`) is used as a fallback.

---

## 🧪 Running Tests

```bash
npm test
```

---

## 🛠️ Technologies

- Visual Studio Code Extension API (`vscode`)
- Node.js built-ins (`child_process`, `fs`, `os`, `path`)
- JavaScript (ES2021)

---

## 🚀 Future Enhancements

- Smart error detection using the VS Code Diagnostics API
- Different sounds for warnings vs errors vs successes
- User-configurable sound file / volume
- Support for multiple programming environments

---

## 📄 License

MIT © [0xsaugat](https://github.com/0xsaugat)
