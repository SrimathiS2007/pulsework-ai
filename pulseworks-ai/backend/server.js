const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');
const path = require('path');
const connectDB = require('./config/db');

dotenv.config({ override: true });

const app = express();

app.use(cors());
app.use(express.json());

// Serve saved pictures
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

connectDB();

app.get('/', (req, res) => {
    res.send('Welcome to PulseWorks AI Backend');
});

app.use('/api/upload', require('./routes/uploadRoutes'));
app.use('/api/tasks', require('./routes/taskRoutes'));

app.use((err, req, res, next) => {
    console.log("Error:", err.message);
    res.status(err.status || 400).json({ message: err.message });
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});