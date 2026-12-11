import dotenv from 'dotenv';
dotenv.config();

export const config = {
    port: process.env.PORT || 3000,
    nodeEnv: process.env.NODE_ENV || 'development',
    jwtSecret: process.env.JWT_SECRET || 'development-only-change-me',
    jwtExpire: process.env.JWT_EXPIRE || '7d',
    refreshTokenSecret: process.env.REFRESH_TOKEN_SECRET || 'development-only-refresh-change-me',
    refreshTokenExpire: process.env.REFRESH_TOKEN_EXPIRE || '30d',
    corsOrigin: process.env.CORS_ORIGIN || 'http://localhost:5173',
    uploadPath: process.env.UPLOAD_PATH || './uploads',
    maxFileSize: parseInt(process.env.MAX_FILE_SIZE || '5242880'), // 5MB
} as const;
