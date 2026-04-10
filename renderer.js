const { ipcRenderer } = require('electron');
const config = require('./config.js');

let mediaRecorder;
let audioChunks = [];
let isRecording = false;

document.getElementById('recordBtn').addEventListener('click', toggleRecording);
ipcRenderer.on('toggle-recording', toggleRecording);

async function toggleRecording() {
    if (isRecording) {
        mediaRecorder.stop();
        updateUI("Start Recording (Ctrl+Shift+R)", false, "Processing audio...");
        isRecording = false;
    } else {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            mediaRecorder = new MediaRecorder(stream);
            audioChunks = [];
            
            mediaRecorder.ondataavailable = e => { if (e.data.size > 0) audioChunks.push(e.data); };
            mediaRecorder.onstop = processAudio;
            
            mediaRecorder.start();
            updateUI("Stop Recording (Ctrl+Shift+R)", true, "Listening...");
            isRecording = true;
        } catch (err) {
            document.getElementById('status').innerText = "Error: Microphone access denied.";
        }
    }
}

function updateUI(btnText, isRec, statusText) {
    const btn = document.getElementById('recordBtn');
    btn.innerText = btnText;
    isRec ? btn.classList.add('recording') : btn.classList.remove('recording');
    document.getElementById('status').innerText = statusText;
}

async function processAudio() {
    const audioBlob = new Blob(audioChunks, { type: 'audio/webm' });
    
    try {
        // 1. Deepgram STT
        const dgResponse = await fetch('https://api.deepgram.com/v1/listen?model=nova-2', {
            method: 'POST',
            headers: {
                'Authorization': `Token ${config.DEEPGRAM_API_KEY}`,
                'Content-Type': 'audio/webm'
            },
            body: audioBlob
        });
        
        const dgData = await dgResponse.json();
        const transcript = dgData.results?.channels[0]?.alternatives[0]?.transcript;

        if (!transcript) {
            document.getElementById('status').innerText = "Could not hear anything.";
            return;
        }

        document.getElementById('status').innerText = "Enhancing text via Groq...";

        // 2. Groq LLM (Fix grammar and format)
        const groqResponse = await fetch('https://api.groq.com/openai/v1/chat/completions', {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${config.GROQ_API_KEY}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                model: "llama-3.1-8b-instant",
                messages: [
                    { role: "system", content: "Fix the grammar and punctuation of the provided dictated text. Output ONLY the fixed text." },
                    { role: "user", content: transcript }
                ]
            })
        });

        const groqData = await groqResponse.json();
        const finalOutput = groqData.choices[0]?.message?.content?.trim();

        if (finalOutput) {
            ipcRenderer.send('inject-text', finalOutput);
            document.getElementById('status').innerText = "Text Injected successfully!";
        }

    } catch (err) {
        document.getElementById('status').innerText = "API Error processing audio.";
    }
}

async function fetchBalances() {
    // Fetch Deepgram Balance
    try {
        const projRes = await fetch('https://api.deepgram.com/v1/projects', {
            headers: { 'Authorization': `Token ${config.DEEPGRAM_API_KEY}` }
        });
        const projData = await projRes.json();
        const projectId = projData.projects[0]?.project_id;

        if (projectId) {
            const balRes = await fetch(`https://api.deepgram.com/v1/projects/${projectId}/balances`, {
                headers: { 'Authorization': `Token ${config.DEEPGRAM_API_KEY}` }
            });
            const balData = await balRes.json();
            const balance = balData.balances ? balData.balances[0].amount : 0;
            document.getElementById('dg-balance').innerText = `$${balance.toFixed(2)}`;
        } else {
            document.getElementById('dg-balance').innerText = `No Project Found`;
        }
    } catch (e) {
        document.getElementById('dg-balance').innerText = 'API Error';
    }

    // Mocking Groq balance (Public endpoint not currently available)
    document.getElementById('groq-balance').innerText = 'Simulated: $10.00';
}

fetchBalances();