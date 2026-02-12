import express, { Application } from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { createServer } from 'http';
import { Server as SocketServer } from 'socket.io';
import helmet from 'helmet';
import { config } from './config';
import logger from './config/logger';
import { errorHandler } from './middleware/errorHandler';
import { apiLimiter } from './middleware/rateLimiters';
import { requestLogger } from './middleware/requestLogger';

// Routes
import authRoutes from './routes/auth';
import requestRoutes from './routes/requests';
import sparePartsRoutes from './routes/spareParts';
import ratingsRoutes from './routes/ratings';
import scheduleRoutes from './routes/schedules';
import notificationRoutes from './routes/notifications';
import { initScheduler } from './utils/scheduler';

// تحميل المتغيرات البيئية
dotenv.config();

const app: Application = express();
const httpServer = createServer(app);

// إعداد Socket.IO
const io = new SocketServer(httpServer, {
    cors: {
        origin: config.corsOrigin,
        credentials: true,
    },
});

// Middleware
// Security headers
app.use(helmet({
    crossOriginResourcePolicy: { policy: "cross-origin" },
}));

// Request logging
app.use(requestLogger);

app.use(cors({
    origin: true, // Allow any origin in development
    credentials: true,
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Rate limiting للـ API العامة
app.use('/api/', apiLimiter);

// Static files for uploads
app.use('/uploads', express.static(config.uploadPath));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/requests', requestRoutes);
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

    // الانضمام لغرفة خاصة بالمستخدم لاستقبال تنبيهات خاصة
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

export default app;
