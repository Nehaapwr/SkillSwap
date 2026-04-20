// src/app/components/shared/navbar/navbar.component.ts
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { AuthService } from '../../../services/auth.service';
import { ApiService } from '../../../services/api.service';
import { SocketService } from '../../../services/socket.service';
import { User } from '../../../models/index';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <nav class="navbar">
      <div class="nav-brand" routerLink="/dashboard">
        <span class="brand-icon">⚡</span>
        <span class="brand-text">SkillSwap</span>
      </div>
      <div class="nav-links" *ngIf="currentUser">
        <a routerLink="/dashboard"    routerLinkActive="active" class="nav-link">Dashboard</a>
        <a routerLink="/matches"      routerLinkActive="active" class="nav-link">Matches</a>
        <a routerLink="/swaps"        routerLinkActive="active" class="nav-link">Swaps</a>
        <a routerLink="/chat"         routerLinkActive="active" class="nav-link">Chat</a>
      </div>
      <div class="nav-actions" *ngIf="currentUser">
        <div class="notif-btn" (click)="toggleNotif()">
          <span class="icon">🔔</span>
          <span class="badge" *ngIf="unreadCount > 0">{{unreadCount}}</span>
          <div class="notif-dropdown" *ngIf="showNotif">
            <div class="notif-header">
              <span>Notifications</span>
              <button (click)="markAllRead()">Mark all read</button>
            </div>
            <div class="notif-list">
              <div *ngFor="let n of notifications" class="notif-item" [class.unread]="!n.read">
                <span class="notif-dot" *ngIf="!n.read"></span>
                <p>{{n.message}}</p>
                <small>{{n.createdAt | date:'short'}}</small>
              </div>
              <div *ngIf="notifications.length === 0" class="notif-empty">No notifications</div>
            </div>
          </div>
        </div>
        <div class="user-menu" (click)="toggleMenu()">
          <img [src]="currentUser.avatar || 'assets/default-avatar.png'" alt="avatar" class="avatar">
          <span class="user-name">{{currentUser.name}}</span>
          <div class="dropdown" *ngIf="showMenu">
            <a routerLink="/profile" class="dd-item">My Profile</a>
            <button class="dd-item logout" (click)="logout()">Logout</button>
          </div>
        </div>
      </div>
    </nav>
  `,
  styles: [`
    .navbar {
      position: fixed; top: 0; left: 0; right: 0; height: 64px;
      background: rgba(15,17,23,0.95); backdrop-filter: blur(12px);
      border-bottom: 1px solid rgba(255,255,255,0.08);
      display: flex; align-items: center; padding: 0 24px;
      z-index: 1000; gap: 32px;
    }
    .nav-brand {
      display: flex; align-items: center; gap: 8px; cursor: pointer;
      font-size: 1.3rem; font-weight: 700; color: #fff;
    }
    .brand-icon { font-size: 1.5rem; }
    .brand-text { background: linear-gradient(135deg, #6c63ff, #a78bfa); -webkit-background-clip: text; -webkit-text-fill-color: transparent; }
    .nav-links { display: flex; gap: 4px; flex: 1; }
    .nav-link {
      padding: 6px 16px; border-radius: 8px; text-decoration: none;
      color: rgba(255,255,255,0.6); font-size: 0.9rem; font-weight: 500;
      transition: all 0.2s;
    }
    .nav-link:hover, .nav-link.active {
      color: #fff; background: rgba(108,99,255,0.15);
    }
    .nav-link.active { color: #a78bfa; }
    .nav-actions { display: flex; align-items: center; gap: 16px; margin-left: auto; }
    .notif-btn {
      position: relative; cursor: pointer; padding: 8px;
      border-radius: 8px; transition: background 0.2s;
    }
    .notif-btn:hover { background: rgba(255,255,255,0.08); }
    .icon { font-size: 1.2rem; }
    .badge {
      position: absolute; top: 4px; right: 4px;
      background: #ef4444; color: #fff; border-radius: 50%;
      width: 16px; height: 16px; font-size: 10px;
      display: flex; align-items: center; justify-content: center;
    }
    .notif-dropdown {
      position: absolute; right: 0; top: 44px;
      background: #1a1d27; border: 1px solid rgba(255,255,255,0.1);
      border-radius: 12px; width: 320px; box-shadow: 0 20px 60px rgba(0,0,0,0.4);
      overflow: hidden; z-index: 999;
    }
    .notif-header {
      padding: 12px 16px; border-bottom: 1px solid rgba(255,255,255,0.08);
      display: flex; justify-content: space-between; align-items: center;
      color: #fff; font-weight: 600;
    }
    .notif-header button {
      background: none; border: none; color: #a78bfa; cursor: pointer; font-size: 0.8rem;
    }
    .notif-list { max-height: 300px; overflow-y: auto; }
    .notif-item {
      padding: 12px 16px; border-bottom: 1px solid rgba(255,255,255,0.05);
      display: flex; flex-direction: column; gap: 4px; position: relative;
    }
    .notif-item.unread { background: rgba(108,99,255,0.08); }
    .notif-dot {
      position: absolute; left: 8px; top: 50%;
      width: 6px; height: 6px; background: #6c63ff; border-radius: 50%;
    }
    .notif-item p { margin: 0; color: rgba(255,255,255,0.85); font-size: 0.85rem; padding-left: 8px; }
    .notif-item small { color: rgba(255,255,255,0.4); font-size: 0.75rem; padding-left: 8px; }
    .notif-empty { padding: 20px; text-align: center; color: rgba(255,255,255,0.3); }
    .user-menu {
      display: flex; align-items: center; gap: 8px;
      cursor: pointer; position: relative; padding: 6px 12px;
      border-radius: 10px; transition: background 0.2s;
    }
    .user-menu:hover { background: rgba(255,255,255,0.08); }
    .avatar { width: 32px; height: 32px; border-radius: 50%; object-fit: cover; border: 2px solid #6c63ff; }
    .user-name { color: rgba(255,255,255,0.85); font-size: 0.9rem; font-weight: 500; }
    .dropdown {
      position: absolute; right: 0; top: 48px;
      background: #1a1d27; border: 1px solid rgba(255,255,255,0.1);
      border-radius: 10px; min-width: 160px; overflow: hidden;
      box-shadow: 0 12px 40px rgba(0,0,0,0.4); z-index: 999;
    }
    .dd-item {
      display: block; padding: 10px 16px; color: rgba(255,255,255,0.8);
      text-decoration: none; font-size: 0.9rem; transition: all 0.15s;
      border: none; background: none; width: 100%; text-align: left; cursor: pointer;
    }
    .dd-item:hover { background: rgba(255,255,255,0.08); color: #fff; }
    .logout { color: #ef4444 !important; }
  `]
})
export class NavbarComponent implements OnInit {
  currentUser: User | null = null;
  notifications: any[] = [];
  unreadCount = 0;
  showNotif = false;
  showMenu = false;

  constructor(
    private auth: AuthService,
    private api: ApiService,
    private socket: SocketService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.auth.currentUser$.subscribe(user => {
      this.currentUser = user;
      if (user) this.loadNotifications();
    });
    this.socket.onNotification().subscribe(n => {
      this.notifications.unshift(n);
      this.unreadCount++;
    });
  }

  loadNotifications(): void {
    this.api.getNotifications().subscribe((res: any) => {
      this.notifications = res.notifications || [];
      this.unreadCount = this.notifications.filter((n: any) => !n.read).length;
    });
  }

  toggleNotif(): void {
    this.showNotif = !this.showNotif;
    this.showMenu = false;
  }

  toggleMenu(): void {
    this.showMenu = !this.showMenu;
    this.showNotif = false;
  }

  markAllRead(): void {
    this.api.markNotificationsRead().subscribe(() => {
      this.notifications.forEach(n => n.read = true);
      this.unreadCount = 0;
    });
  }

  logout(): void { this.auth.logout(); }
}
