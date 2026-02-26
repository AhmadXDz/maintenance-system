import express, { Application } from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { createServer } from 'http';
import { Server as SocketIOServer } from 'socket.io';
import helmet from 'helmet';
import { config } from './config';
import logger from './config/logger';
import { errorHandler } from './middleware/errorHandler';
import { apiLimiter } from './middleware/rateLimiters';
import { requestLogger } from './middleware/requestLogger';
import { initScheduler } from './utils/scheduler';
import { sanitizeInput } from './middleware/sanitize';

// Static route imports - No dynamic loading to avoid race conditions
import authRoutes from './routes/auth';
import requestRoutes from './routes/requests';
import sparePartsRoutes from './routes/spareParts';
import ratingsRoutes from './routes/ratings';
import scheduleRoutes from './routes/schedules';
import notificationRoutes from './routes/notifications';
import auditRoutes from './routes/audit';

// تحميل المتغيرات البيئية
dotenv.config();

const app: Application = express();
const httpServer = createServer(app);

// إعداد Socket.IO
const io = new SocketIOServer(httpServer, {
    cors: {
        origin: true,
        credentials: true,
    },
});

// Middleware
app.use(helmet({
    crossOriginResourcePolicy: { policy: "cross-origin" },
}));

app.use(requestLogger);

app.use(cors({
    origin: true,
    credentials: true,
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Input sanitization - تنظيف المدخلات من XSS attacks
app.use(sanitizeInput);

// Rate limiting للـ API العامة
app.use('/api/', apiLimiter);

// Static files for uploads
app.use('/uploads', express.static(config.uploadPath));

// Register all routes (synchronous - no race conditions)
app.use('/api/auth', authRoutes);
app.use('/api/requests', requestRoutes);
app.use('/api/audit', auditRoutes);
app.use('/api/spare-parts', sparePartsRoutes);
app.use('/api/ratings', ratingsRoutes);
app.use('/api/schedules', scheduleRoutes);
app.use('/api/notifications', notificationRoutes);

// Health check
app.get('/health', (req, res) => {
    res.json({
        success: true,
        message: 'الخادم يعمل بنجاح',
        timestamp: new Date().toISOString()
    });
});

// Root route
app.get('/', (req, res) => {
    res.json({
        success: true,
        message: 'نظام إدارة طلبات الصيانة - المستشفى الأهلي',
        version: '1.0.0',
    });
});

// Socket.IO connection
io.on('connection', (socket) => {
    logger.info(`مستخدم متصل: ${socket.id}`);

    socket.on('join', (userId: string) => {
        socket.join(`user_${userId}`);
        logger.info(`المستخدم ${userId} انضم لغرفته الخاصة`);
    });

    socket.on('disconnect', () => {
        logger.info(`مستخدم غادر: ${socket.id}`);
    });
});

// تصدير io لاستخدامه في أماكن أخرى
export { io };

// Error Handler (يجب أن يكون آخر middleware)
app.use(errorHandler);

// Start server
const PORT = config.port;
httpServer.listen(PORT, () => {
    logger.info(`🚀 الخادم يعمل على المنفذ ${PORT}`);
    logger.info(`🌍 البيئة: ${config.nodeEnv}`);
    logger.info(`📡 Socket.IO جاهز للاتصالات`);

    // تشغيل مُجدوِل الصيانة الوقائية
    initScheduler();
});

httpServer.on('error', (error: any) => {
    if (error.code === 'EADDRINUSE') {
        logger.error(`❌ Port ${PORT} is already in use. Please stop the other server first.`);
    } else {
        logger.error('❌ Server error:', error);
    }
    process.exit(1);
});

export default app;
