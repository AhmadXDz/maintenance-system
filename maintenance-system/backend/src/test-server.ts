import express from 'express';
import dotenv from 'dotenv';
import { config } from './config';
// import logger from './config/logger'; // تعطيل logger مؤقتاً

dotenv.config();

console.log('✅ Starting server WITHOUT logger...');

const app = express();

app.use(express.json());

app.get('/health', (req, res) => {
    res.json({ success: true, message: 'Working!' });
});

const PORT = config.port;
app.listen(PORT, () => {
    console.log(`🚀 Server running on port ${PORT} WITHOUT logger`);
});
