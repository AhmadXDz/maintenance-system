import { io, Socket } from 'socket.io-client';
import { type Request } from './requestService';
import { type Notification } from './notificationService';

const configuredSocketUrl = import.meta.env.VITE_SOCKET_URL?.trim();
const isLocalBrowser = ['localhost', '127.0.0.1'].includes(window.location.hostname);
const SOCKET_URL = configuredSocketUrl
    || (isLocalBrowser ? 'http://localhost:3000' : window.location.origin);

class SocketService {
    private socket: Socket | null = null;

    connect(userId: string) {
        if (this.socket) return;

        this.socket = io(SOCKET_URL);

        this.socket.on('connect', () => {
            console.log('Connected to socket server');
            this.socket?.emit('join', userId);
        });

        this.socket.on('disconnect', () => {
            console.log('Disconnected from socket server');
        });
    }

    disconnect() {
        if (this.socket) {
            this.socket.disconnect();
            this.socket = null;
        }
    }

    onNewRequest(callback: (request: Request) => void) {
        this.socket?.on('new_request', callback);
    }

    onRequestStatusUpdated(callback: (request: Request) => void) {
        this.socket?.on('request_status_updated', callback);
    }

    onNewAssignment(callback: (request: Request) => void) {
        this.socket?.on('new_assignment', callback);
    }

    onNotification(callback: (notification: Notification) => void) {
        this.socket?.on('notification', callback);
    }

    off(event: string) {
        this.socket?.off(event);
    }
}

export const socketService = new SocketService();
