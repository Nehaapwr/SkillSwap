// src/app/components/chat/chat-list/chat-list.component.ts
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { ApiService } from '../../../services/api.service';
import { AuthService } from '../../../services/auth.service';

@Component({
  selector: 'app-chat-list',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <div class="chat-list-page">
      <div class="page-header">
        <h1>Messages</h1>
        <p>Your conversations with skill swap partners</p>
      </div>

      <div *ngIf="loading" class="loading">Loading messages...</div>

      <div class="threads" *ngIf="!loading">
        <div *ngIf="threads.length === 0" class="empty">
          <span>💬</span>
          <h3>No conversations yet</h3>
          <p>Accept a swap request to start chatting!</p>
          <a routerLink="/swaps" class="link-btn">View Swaps →</a>
        </div>

        <a *ngFor="let t of threads" [routerLink]="['/chat', t.user._id]" class="thread-item">
          <div class="thread-avatar-wrap">
            <img [src]="t.user.avatar || 'assets/default-avatar.png'" class="thread-avatar" alt="">
            <span class="online-indicator" *ngIf="t.user.is_online"></span>
          </div>
          <div class="thread-info">
            <div class="thread-top">
              <span class="thread-name">{{t.user.name}}</span>
              <span class="thread-time">{{t.lastMessage.timestamp | date:'shortTime'}}</span>
            </div>
            <div class="thread-bottom">
              <span class="thread-preview">{{t.lastMessage.message | slice:0:60}}{{t.lastMessage.message.length > 60 ? '...' : ''}}</span>
              <span class="unread-badge" *ngIf="t.unread > 0">{{t.unread}}</span>
            </div>
          </div>
        </a>
      </div>
    </div>
  `,
  styles: [`
    .chat-list-page { max-width: 680px; margin: 0 auto; padding: 32px 24px; }
    .page-header { margin-bottom: 24px; }
    h1 { color: #fff; font-size: 1.6rem; font-weight: 700; margin: 0 0 6px; }
    .page-header p { color: rgba(255,255,255,0.4); margin: 0; }
    .loading { color: rgba(255,255,255,0.4); text-align: center; padding: 60px; }
    .threads { display: flex; flex-direction: column; gap: 2px; }
    .empty { text-align: center; padding: 60px; color: rgba(255,255,255,0.3); }
    .empty span { font-size: 3rem; display: block; margin-bottom: 12px; }
    .empty h3 { color: rgba(255,255,255,0.6); margin: 0 0 8px; }
    .empty p { margin: 0 0 16px; }
    .link-btn { color: #a78bfa; text-decoration: none; font-size: 0.9rem; }
    .thread-item {
      display: flex; align-items: center; gap: 14px; padding: 14px 16px;
      border-radius: 12px; text-decoration: none; transition: background 0.15s; cursor: pointer;
    }
    .thread-item:hover { background: rgba(255,255,255,0.05); }
    .thread-avatar-wrap { position: relative; flex-shrink: 0; }
    .thread-avatar { width: 52px; height: 52px; border-radius: 50%; object-fit: cover; border: 2px solid rgba(108,99,255,0.25); }
    .online-indicator {
      position: absolute; bottom: 2px; right: 2px; width: 12px; height: 12px;
      background: #10b981; border-radius: 50%; border: 2px solid #0f1117;
    }
    .thread-info { flex: 1; min-width: 0; }
    .thread-top { display: flex; justify-content: space-between; align-items: center; margin-bottom: 4px; }
    .thread-name { color: #fff; font-weight: 600; font-size: 0.95rem; }
    .thread-time { color: rgba(255,255,255,0.25); font-size: 0.75rem; flex-shrink: 0; }
    .thread-bottom { display: flex; justify-content: space-between; align-items: center; }
    .thread-preview { color: rgba(255,255,255,0.4); font-size: 0.85rem; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .unread-badge {
      background: #6c63ff; color: #fff; border-radius: 50%;
      width: 20px; height: 20px; font-size: 0.72rem; font-weight: 700;
      display: flex; align-items: center; justify-content: center; flex-shrink: 0;
    }
  `]
})
export class ChatListComponent implements OnInit {
  threads: any[] = [];
  loading = true;
  currentUser: any;

  constructor(private api: ApiService, private auth: AuthService) {}

  ngOnInit(): void {
    this.currentUser = this.auth.currentUser;
    this.api.getThreads().subscribe((res: any) => {
      this.threads = res.threads || [];
      this.loading = false;
    });
  }
}
