import jwt from 'jsonwebtoken';
import { config } from '../config';

export interface JwtPayload {
    userId: string;
    role: string;
}

export const generateToken = (payload: JwtPayload): string => {
    return jwt.sign(payload, config.jwtSecret, {
        expiresIn: config.jwtExpire as any,
    });
};

export const generateRefreshToken = (payload: JwtPayload): string => {
    return jwt.sign(payload, config.refreshTokenSecret, {
        expiresIn: config.refreshTokenExpire as any,
    });
};

export const verifyToken = (token: string): JwtPayload => {
    return jwt.verify(token, config.jwtSecret) as JwtPayload;
};

export const verifyRefreshToken = (token: string): JwtPayload => {
    return jwt.verify(token, config.refreshTokenSecret) as JwtPayload;
};
