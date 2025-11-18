// ============================
// IMPORTS
// ============================
const express = require('express');
const bodyParser = require('body-parser');
const path = require('path');
const fs = require('fs');
const cors = require('cors');
const { createToken, verifyToken } = require('./tokenStore');

// ============================
// APP SETUP
// ============================
const app = express();
app.use(cors());
app.use(bodyParser.json());

// Base URL (Fly.io or Localhost)
const BASE_URL = process.env.BASE_URL || "http://localhost:3000";

// Public folder for signature UI
app.use(express.static(path.join(__dirname, 'public')));

// Ensure signature folder exists
if (!fs.existsSync("signatures")) {
    fs.mkdirSync("signatures");
}

// ============================
// 1️⃣ GENERATE UNIQUE SIGNATURE LINK
// ============================
app.post('/create-link', (req, res) => {
    const { jobId, clientName } = req.body;

    if (!jobId || !clientName) {
        return res.status(400).send('Missing jobId or clientName');
    }

    const token = createToken(jobId, clientName);
    const link = `${BASE_URL}/signature.html?token=${token}`;

    res.json({ link });
});

// ============================
// 2️⃣ RECEIVE SIGNATURE
// ============================
app.post('/submit', (req, res) => {
    const { token, base64Signature } = req.body;

    const data = verifyToken(token);
    if (!data) return res.status(400).send('Invalid or expired token');

    console.log(`Signature received for job ${data.jobId}, client ${data.clientName}`);

    // Convert Base64 to PNG
    const base64Data = base64Signature.replace(/^data:image\/png;base64,/, "");
    const fileName = `signatures/signature_${data.jobId}_${Date.now()}.png`;

    fs.writeFile(fileName, base64Data, 'base64', (err) => {
        if (err) {
            console.error('Error saving signature:', err);
            return res.status(500).send('Failed to save signature');
        }

        console.log('Signature saved as:', fileName);

        // In future step: Upload to ServiceM8 Job Diary here
        res.send('Signature received and saved!');
    });
});

// ============================
// 3️⃣ DEFAULT ROUTE (SERVE UI)
// ============================
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'signature.html'));
});

// ============================
// 4️⃣ SERVER LISTENER FOR FLY.IO
// ============================
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`🚀 Server running on port ${PORT}`);
});
