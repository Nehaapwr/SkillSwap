// src/app/components/chat/chat-room/chat-room.component.ts
import { Component, OnInit, OnDestroy, ViewChild, ElementRef, AfterViewChecked } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule, ActivatedRoute } from '@angular/router';
import { Subscription } from 'rxjs';
import { ApiService } from '../../../services/api.service';
import { AuthService } from '../../../services/auth.service';
import { SocketService } from '../../../services/socket.service';

@Component({
  selector: 'app-chat-room',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  template: `
    <div class="chat-room">
      <!-- Header -->
      <div class="chat-header">
        <a routerLink="/chat" class="back-btn">← Back</a>
        <div class="header-user" *ngIf="otherUser">
          <div class="avatar-wrap">
            <img [src]="otherUser.avatar || 'assets/default-avatar.png'" class="avatar" alt="">
            <span class="online-dot" *ngIf="otherUser.is_online"></span>
          </div>
          <div>
            <span class="user-name">{{otherUser.name}}</span>
            <span class="user-status">{{otherUser.is_online ? 'Online' : 'Offline'}}</span>
          </div>
        </div>
        <a *ngIf="otherUser" [routerLink]="['/profile', otherUser._id]" class="view-profile-btn">View Profile</a>
      </div>

      <!-- Messages -->
      <div class="messages-area" #messagesArea>
        <div *ngIf="loading" class="loading-msgs">Loading messages...</div>
        <div *ngIf="!loading && messages.length === 0" class="no-msgs">
          <span>👋</span>
          <p>Say hello to start the conversation!</p>
        </div>

        <div *ngFor="let msg of messages; let i = index" class="msg-group">
          <!-- Date separator -->
          <div class="date-sep" *ngIf="showDateSep(i)">
            <span>{{msg.timestamp | date:'mediumDate'}}</span>
          </div>

          <div class="msg-row" [class.mine]="isMine(msg)">
            <img *ngIf="!isMine(msg)" [src]="otherUser?.avatar || 'assets/default-avatar.png'" class="msg-avatar" alt="">
            <div class="bubble" [class.mine]="isMine(msg)">
              <p>{{msg.message}}</p>
              <span class="msg-time">{{msg.timestamp | date:'shortTime'}}</span>
              <span class="read-check" *ngIf="isMine(msg)">{{msg.read ? '✓✓' : '✓'}}</span>
            </div>
          </div>
        </div>

        <!-- Typing indicator -->
        <div class="msg-row" *ngIf="otherTyping">
          <img [src]="otherUser?.avatar || 'assets/default-avatar.png'" class="msg-avatar" alt="">
          <div class="bubble typing">
            <span class="typing-dot"></span>
            <span class="typing-dot"></span>
            <span class="typing-dot"></span>
          </div>
        </div>
      </div>

      <!-- Input Area -->
      <div class="input-area">
        <input
          [(ngModel)]="newMessage"
          placeholder="Type a message..."
          (keyup.enter)="sendMessage()"
          (input)="onTyping()"
          class="msg-input"
          [disabled]="sending"
        >
        <button class="send-btn" (click)="sendMessage()" [disabled]="!newMessage.trim() || sending">
          {{sending ? '...' : '➤'}}
        </button>
      </div>
    </div>
  `,
  styles: [`
    .chat-room {
      display: flex; flex-direction: column; height: calc(100vh - 64px);
      max-width: 760px; margin: 0 auto; padding: 0 16px;
    }
    .chat-header {
      display: flex; align-items: center; gap: 16px; padding: 16px 0;
      border-bottom: 1px solid rgba(255,255,255,0.08); flex-shrink: 0;
    }
    .back-btn { color: #a78bfa; text-decoration: none; font-size: 0.9rem; font-weight: 500; flex-shrink: 0; }
    .header-user { display: flex; align-items: center; gap: 10px; flex: 1; }
    .avatar-wrap { position: relative; }
    .avatar { width: 40px; height: 40px; border-radius: 50%; object-fit: cover; border: 2px solid rgba(108,99,255,0.3); }
    .online-dot { position: absolute; bottom: 1px; right: 1px; width: 10px; height: 10px; background: #10b981; border-radius: 50%; border: 2px solid #0f1117; }
    .user-name { display: block; color: #fff; font-weight: 600; font-size: 0.95rem; }
    .user-status { display: block; color: rgba(255,255,255,0.35); font-size: 0.75rem; }
    .view-profile-btn { color: #a78bfa; text-decoration: none; font-size: 0.82rem; border: 1px solid rgba(108,99,255,0.3); padding: 5px 12px; border-radius: 8px; flex-shrink: 0; }
    .messages-area {
      flex: 1; overflow-y: auto; padding: 16px 0; display: flex;
      flex-direction: column; gap: 4px; scroll-behavior: smooth;
    }
    .messages-area::-webkit-scrollbar { width: 4px; }
    .messages-area::-webkit-scrollbar-track { background: transparent; }
    .messages-area::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.1); border-radius: 2px; }
    .loading-msgs, .no-msgs { text-align: center; padding: 40px; color: rgba(255,255,255,0.3); }
    .no-msgs span { font-size: 2rem; display: block; margin-bottom: 8px; }
    .date-sep { text-align: center; margin: 12px 0; }
    .date-sep span {
      background: rgba(255,255,255,0.06); color: rgba(255,255,255,0.3);
      padding: 3px 12px; border-radius: 10px; font-size: 0.75rem;
    }
    .msg-row { display: flex; align-items: flex-end; gap: 8px; margin: 2px 0; }
    .msg-row.mine { flex-direction: row-reverse; }
    .msg-avatar { width: 28px; height: 28px; border-radius: 50%; object-fit: cover; flex-shrink: 0; }
    .bubble {
      max-width: 70%; background: rgba(255,255,255,0.08); border-radius: 16px 16px 16px 4px;
      padding: 10px 14px; display: flex; flex-direction: column; gap: 2px;
    }
    .bubble.mine { background: linear-gradient(135deg, #6c63ff, #8b5cf6); border-radius: 16px 16px 4px 16px; }
    .bubble p { color: #fff; margin: 0; font-size: 0.9rem; line-height: 1.45; word-break: break-word; }
    .msg-time { color: rgba(255,255,255,0.35); font-size: 0.68rem; align-self: flex-end; }
    .read-check { color: rgba(255,255,255,0.5); font-size: 0.7rem; align-self: flex-end; }
    .bubble.typing { padding: 12px 16px; }
    .typing-dot {
      display: inline-block; width: 6px; height: 6px; background: rgba(255,255,255,0.4);
      border-radius: 50%; margin: 0 2px;
      animation: bounce 1.2s infinite;
    }
    .typing-dot:nth-child(2) { animation-delay: 0.2s; }
    .typing-dot:nth-child(3) { animation-delay: 0.4s; }
    @keyframes bounce {
      0%, 60%, 100% { transform: translateY(0); }
      30% { transform: translateY(-6px); }
    }
    .input-area {
      display: flex; gap: 10px; padding: 16px 0; border-top: 1px solid rgba(255,255,255,0.08); flex-shrink: 0;
    }
    .msg-input {
      flex: 1; background: rgba(255,255,255,0.06); border: 1px solid rgba(255,255,255,0.1);
      border-radius: 24px; padding: 12px 20px; color: #fff; font-size: 0.9rem;
      outline: none; transition: border-color 0.2s;
    }
    .msg-input:focus { border-color: #6c63ff; }
    .send-btn {
      width: 46px; height: 46px; border-radius: 50%; border: none;
      background: linear-gradient(135deg, #6c63ff, #a78bfa); color: #fff;
      font-size: 1rem; cursor: pointer; transition: opacity 0.2s; flex-shrink: 0;
    }
    .send-btn:hover { opacity: 0.9; }
    .send-btn:disabled { opacity: 0.4; cursor: not-allowed; }
  `]
})
export class ChatRoomComponent implements OnInit, OnDestroy, AfterViewChecked {
  @ViewChild('messagesArea') messagesArea!: ElementRef;
  messages: any[] = [];
  otherUser: any = null;
  newMessage = '';
  loading = true;
  sending = false;
  otherTyping = false;
  private otherId!: string;
  private currentUser: any;
  private subs: Subscription[] = [];
  private typingTimer: any;
  private shouldScroll = false;

  constructor(
    private route: ActivatedRoute,
    private api: ApiService,
    private auth: AuthService,
    private socket: SocketService
  ) {}

  ngOnInit(): void {
    this.currentUser = this.auth.currentUser;
    this.otherId = this.route.snapshot.paramMap.get('userId')!;
    this.loadConversation();
    this.socket.joinConversation(this.currentUser._id, this.otherId);

    this.subs.push(
      this.socket.onNewMessage().subscribe(msg => {
        this.messages.push(msg);
        this.shouldScroll = true;
      }),
      this.socket.onTyping().subscribe(data => {
        if (data.userId === this.otherId) this.otherTyping = true;
      }),
      this.socket.onStopTyping().subscribe(data => {
        if (data.userId === this.otherId) this.otherTyping = false;
      }),
      this.socket.onUserStatus().subscribe(data => {
        if (data.userId === this.otherId && this.otherUser) {
          this.otherUser.is_online = data.status === 'online';
        }
      })
    );
  }

  ngAfterViewChecked(): void {
    if (this.shouldScroll) {
      this.scrollToBottom();
      this.shouldScroll = false;
    }
  }

  loadConversation(): void {
    this.api.getProfile(this.otherId).subscribe((res: any) => {
      this.otherUser = res.user;
    });
    this.api.getConversation(this.otherId).subscribe((res: any) => {
      this.messages = res.messages || [];
      this.loading = false;
      this.shouldScroll = true;
    });
  }

  isMine(msg: any): boolean {
    const sid = msg.sender_id?._id || msg.sender_id;
    return sid === this.currentUser?._id;
  }

  showDateSep(i: number): boolean {
    if (i === 0) return true;
    const curr = new Date(this.messages[i].timestamp);
    const prev = new Date(this.messages[i - 1].timestamp);
    return curr.toDateString() !== prev.toDateString();
  }

  onTyping(): void {
    this.socket.emitTyping(this.currentUser._id, this.otherId);
    clearTimeout(this.typingTimer);
    this.typingTimer = setTimeout(() => {
      this.socket.emitStopTyping(this.currentUser._id, this.otherId);
    }, 2000);
  }

  sendMessage(): void {
    if (!this.newMessage.trim() || this.sending) return;
    const msgText = this.newMessage.trim();
    this.newMessage = '';
    this.sending = true;
    this.socket.emitStopTyping(this.currentUser._id, this.otherId);
    this.socket.sendMessage({
      sender_id:   this.currentUser._id,
      receiver_id: this.otherId,
      message:     msgText
    });
    this.sending = false;
    this.shouldScroll = true;
  }

  private scrollToBottom(): void {
    try {
      const el = this.messagesArea.nativeElement;
      el.scrollTop = el.scrollHeight;
    } catch {}
  }

  ngOnDestroy(): void {
    this.subs.forEach(s => s.unsubscribe());
    clearTimeout(this.typingTimer);
  }
}
