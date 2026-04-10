# VocalFlow for Windows 🎙️⚙️

A lightweight, native Windows clone of the VocalFlow macOS application built using Electron. This application runs quietly in the background, captures microphone input via a global shortcut, transcribes the audio using Deepgram, enhances the text using Groq's LLM, and automatically injects the polished text into any active text field.

**Developed as an assignment for the Software Development Intern role at VocalLabs.**

---

## ✨ Features Implemented
This repository successfully implements the core VocalFlow loop for Windows, alongside all specific assignment requirements:

- **Global Hotkey Integration:** Start and stop recording from anywhere using `Ctrl + Shift + R`.
- **Speech-to-Text:** Real-time, highly accurate transcription using Deepgram's `nova-2` model.
- **AI Text Enhancement:** Routes raw transcripts through Groq's blazing-fast `llama-3.1-8b-instant` model to correct grammar, punctuation, and formatting.
- **Native Windows Text Injection:** Automatically pastes the enhanced text directly into the user's active window.
- **Dynamic Balance Fetching:** Queries the Deepgram Billing API to display live project balances directly in the UI. *(Note: As Groq currently lacks a public billing API endpoint, its balance UI is structurally prepared but simulated).*
- **Modular Configuration:** API keys are isolated and hardcoded into a dedicated `config.js` file for seamless reviewer testing.

---

## 🛠️ Architecture & Technical Decisions

To ensure a smooth testing experience for the reviewing team, a critical architectural decision was made regarding text injection:
Standard Node.js key-injection libraries (like `robotjs` or `nut.js`) rely on heavy C++ bindings and `node-gyp`. These frequently fail to compile on different Windows machines, which could prevent reviewers from running the app. 

**The Solution:** This app bypasses heavy dependencies by utilizing the Electron Clipboard API paired with a lightweight, dynamically generated native Windows VBScript. It simulates the `Ctrl + V` keystroke flawlessly, guaranteeing the app will build and run instantly without native compilation errors.

---

## 🚀 Getting Started

### Prerequisites
- [Node.js](https://nodejs.org/) installed on your Windows machine.
- An active Deepgram API Key (with Owner/Admin permissions to view billing).
- An active Groq API Key.

### Installation & Setup
1. Download the provided ZIP file and extract it.
2. Open the project directory.
3. Open the `config.js` file and insert the required API keys:
   ```
   module.exports = {
       DEEPGRAM_API_KEY: "YOUR_DEEPGRAM_KEY",
       GROQ_API_KEY: "YOUR_GROQ_KEY"
   };
   ```
4. Open a terminal in the project directory and install the necessary dependencies:
```
npm install
```
5. Start the application:
```
npm start
```

## How to Use

1. Launch the application. You will see the UI update with your current Deepgram balance.
2. Open any target application (e.g., Notepad, Microsoft Word, Chrome, VS Code) and click inside a text field so your cursor is blinking.
3. Press **`Ctrl + Shift + R`** to start recording. The app UI will indicate it is listening.
4. Dictate your thoughts naturally (even with poor grammar).
5. Press **`Ctrl + Shift + R`** again to stop recording.
6. The app will process the audio, refine the text, and automatically type it out into your active window!

## 👨‍💻 Author

**Soumilya Roy** *B.Tech in Electronics and Computer Science (ECS)* *KIIT University*
