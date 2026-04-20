// src/app/services/socket.service.ts
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { io, Socket } from 'socket.io-client';
import { environment } from '../../environments/environment';

@Injectable({ providedIn: 'root' })
export class SocketService {
  private socket!: Socket;

  connect(userId: string): void {
    this.socket = io(environment.socketUrl, { withCredentials: true });
    this.socket.on('connect', () => {
      this.socket.emit('user_online', userId);
    });
  }

  disconnect(): void {
    if (this.socket) this.socket.disconnect();
  }

  joinConversation(userId: string, otherId: string): void {
    this.socket.emit('join_conversation', { userId, otherId });
  }

  sendMessage(data: any): void {
    this.socket.emit('send_message', data);
  }

  onNewMessage(): Observable<any> {
    return new Observable(obs => {
      this.socket.on('new_message', (msg) => obs.next(msg));
    });
  }

  emitTyping(sender_id: string, receiver_id: string): void {
    this.socket.emit('typing', { sender_id, receiver_id });
  }

  emitStopTyping(sender_id: string, receiver_id: string): void {
    this.socket.emit('stop_typing', { sender_id, receiver_id });
  }

  onTyping(): Observable<any> {
    return new Observable(obs => {
      this.socket.on('user_typing', (data) => obs.next(data));
    });
  }

  onStopTyping(): Observable<any> {
    return new Observable(obs => {
      this.socket.on('user_stop_typing', (data) => obs.next(data));
    });
  }

  onUserStatus(): Observable<any> {
    return new Observable(obs => {
      this.socket.on('user_status', (data) => obs.next(data));
    });
  }

  onNotification(): Observable<any> {
    return new Observable(obs => {
      this.socket.on('new_notification', (data) => obs.next(data));
    });
  }

  emitSwapNotification(receiver_id: string, notification: any): void {
    this.socket.emit('swap_notification', { receiver_id, notification });
  }
}
