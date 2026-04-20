// src/app/components/dashboard/dashboard.component.ts
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { ApiService } from '../../services/api.service';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <div class="dashboard">
      <div class="dash-header">
        <div>
          <h1>Welcome back, <span class="name">{{user?.name}}</span> 👋</h1>
          <p>Here's what's happening with your skill swaps</p>
        </div>
        <a routerLink="/matches" class="find-btn">Find Matches ✨</a>
      </div>

      <!-- Stats -->
      <div class="stats-grid">
        <div class="stat-card purple">
          <span class="stat-icon">🔄</span>
          <div class="stat-info">
            <span class="stat-num">{{stats.active}}</span>
            <span class="stat-label">Active Swaps</span>
          </div>
        </div>
        <div class="stat-card green">
          <span class="stat-icon">✅</span>
          <div class="stat-info">
            <span class="stat-num">{{stats.completed}}</span>
            <span class="stat-label">Completed</span>
          </div>
        </div>
        <div class="stat-card yellow">
          <span class="stat-icon">⏳</span>
          <div class="stat-info">
            <span class="stat-num">{{stats.pending}}</span>
            <span class="stat-label">Pending</span>
          </div>
        </div>
        <div class="stat-card blue">
          <span class="stat-icon">⭐</span>
          <div class="stat-info">
            <span class="stat-num">{{user?.rating?.toFixed(1) || '0.0'}}</span>
            <span class="stat-label">Your Rating</span>
          </div>
        </div>
      </div>

      <div class="dash-grid">
        <!-- Skills Summary -->
        <div class="card">
          <div class="card-header">
            <h2>Your Skills</h2>
            <a routerLink="/profile" class="edit-link">Edit Profile</a>
          </div>
          <div class="skills-section">
            <div class="skill-group">
              <span class="group-label offered">Offering</span>
              <div class="skill-chips">
                <span *ngFor="let s of user?.skills_offered" class="chip offered">{{s.name}}</span>
                <span *ngIf="!user?.skills_offered?.length" class="empty-chip">None added yet</span>
              </div>
            </div>
            <div class="skill-group">
              <span class="group-label wanted">Wanting</span>
              <div class="skill-chips">
                <span *ngFor="let s of user?.skills_wanted" class="chip wanted">{{s.name}}</span>
                <span *ngIf="!user?.skills_wanted?.length" class="empty-chip">None added yet</span>
              </div>
            </div>
          </div>
        </div>

        <!-- Recent Swaps -->
        <div class="card">
          <div class="card-header">
            <h2>Recent Swaps</h2>
            <a routerLink="/swaps" class="edit-link">View All</a>
          </div>
          <div class="swap-list" *ngIf="recentSwaps.length > 0; else noSwaps">
            <div *ngFor="let swap of recentSwaps" class="swap-item">
              <div class="swap-users">
                <img [src]="getOtherUser(swap)?.avatar || 'assets/default-avatar.png'" class="mini-avatar" alt="">
                <span class="swap-name">{{getOtherUser(swap)?.name}}</span>
              </div>
              <div class="swap-skills">
                <span class="sk offered">{{swap.skill_offered}}</span>
                <span class="arrow">⇄</span>
                <span class="sk wanted">{{swap.skill_requested}}</span>
              </div>
              <span class="status" [class]="swap.status">{{swap.status}}</span>
            </div>
          </div>
          <ng-template #noSwaps>
            <div class="empty-state">
              <span>🤝</span>
              <p>No swaps yet. <a routerLink="/matches">Find a match!</a></p>
            </div>
          </ng-template>
        </div>
      </div>

      <!-- Quick Actions -->
      <div class="quick-actions">
        <h2>Quick Actions</h2>
        <div class="action-grid">
          <a routerLink="/matches" class="action-card">
            <span class="ac-icon">🎯</span>
            <span class="ac-title">Find Matches</span>
            <span class="ac-desc">Based on your skills</span>
          </a>
          <a routerLink="/swaps" class="action-card">
            <span class="ac-icon">📋</span>
            <span class="ac-title">My Swaps</span>
            <span class="ac-desc">View all requests</span>
          </a>
          <a routerLink="/chat" class="action-card">
            <span class="ac-icon">💬</span>
            <span class="ac-title">Messages</span>
            <span class="ac-desc">Chat with partners</span>
          </a>
          <a routerLink="/profile" class="action-card">
            <span class="ac-icon">👤</span>
            <span class="ac-title">Edit Profile</span>
            <span class="ac-desc">Update your skills</span>
          </a>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .dashboard { max-width: 1100px; margin: 0 auto; padding: 32px 24px; }
    .dash-header {
      display: flex; justify-content: space-between; align-items: flex-start;
      margin-bottom: 32px;
    }
    h1 { color: #fff; font-size: 1.8rem; font-weight: 700; margin: 0 0 6px; }
    .name { background: linear-gradient(135deg, #6c63ff, #a78bfa); -webkit-background-clip: text; -webkit-text-fill-color: transparent; }
    .dash-header p { color: rgba(255,255,255,0.4); margin: 0; }
    .find-btn {
      background: linear-gradient(135deg, #6c63ff, #a78bfa); color: #fff;
      padding: 10px 20px; border-radius: 10px; text-decoration: none;
      font-weight: 600; font-size: 0.9rem; white-space: nowrap;
    }
    .stats-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 16px; margin-bottom: 24px; }
    .stat-card {
      padding: 20px; border-radius: 14px; display: flex; align-items: center;
      gap: 14px; border: 1px solid rgba(255,255,255,0.06);
    }
    .stat-card.purple { background: rgba(108,99,255,0.12); }
    .stat-card.green  { background: rgba(16,185,129,0.12); }
    .stat-card.yellow { background: rgba(245,158,11,0.12); }
    .stat-card.blue   { background: rgba(59,130,246,0.12); }
    .stat-icon { font-size: 1.8rem; }
    .stat-info { display: flex; flex-direction: column; }
    .stat-num { color: #fff; font-size: 1.6rem; font-weight: 700; line-height: 1; }
    .stat-label { color: rgba(255,255,255,0.4); font-size: 0.8rem; margin-top: 3px; }
    .dash-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; margin-bottom: 24px; }
    .card {
      background: #1a1d27; border: 1px solid rgba(255,255,255,0.08);
      border-radius: 16px; padding: 24px;
    }
    .card-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px; }
    .card-header h2 { color: #fff; font-size: 1rem; font-weight: 600; margin: 0; }
    .edit-link { color: #a78bfa; text-decoration: none; font-size: 0.85rem; }
    .skills-section { display: flex; flex-direction: column; gap: 16px; }
    .skill-group { display: flex; flex-direction: column; gap: 8px; }
    .group-label { font-size: 0.78rem; font-weight: 600; text-transform: uppercase; letter-spacing: 0.05em; }
    .group-label.offered { color: #10b981; }
    .group-label.wanted  { color: #6c63ff; }
    .skill-chips { display: flex; flex-wrap: wrap; gap: 6px; }
    .chip {
      padding: 4px 12px; border-radius: 20px; font-size: 0.82rem; font-weight: 500;
    }
    .chip.offered { background: rgba(16,185,129,0.15); color: #10b981; border: 1px solid rgba(16,185,129,0.3); }
    .chip.wanted  { background: rgba(108,99,255,0.15); color: #a78bfa; border: 1px solid rgba(108,99,255,0.3); }
    .empty-chip { color: rgba(255,255,255,0.25); font-size: 0.82rem; font-style: italic; }
    .swap-list { display: flex; flex-direction: column; gap: 10px; }
    .swap-item {
      display: flex; align-items: center; justify-content: space-between;
      padding: 10px 14px; background: rgba(255,255,255,0.03);
      border-radius: 10px; border: 1px solid rgba(255,255,255,0.05);
    }
    .swap-users { display: flex; align-items: center; gap: 8px; min-width: 100px; }
    .mini-avatar { width: 28px; height: 28px; border-radius: 50%; object-fit: cover; }
    .swap-name { color: rgba(255,255,255,0.8); font-size: 0.85rem; font-weight: 500; }
    .swap-skills { display: flex; align-items: center; gap: 6px; font-size: 0.82rem; }
    .sk.offered { color: #10b981; }
    .sk.wanted  { color: #a78bfa; }
    .arrow { color: rgba(255,255,255,0.3); }
    .status {
      padding: 3px 10px; border-radius: 20px; font-size: 0.75rem; font-weight: 600; text-transform: capitalize;
    }
    .status.pending   { background: rgba(245,158,11,0.15); color: #f59e0b; }
    .status.accepted  { background: rgba(16,185,129,0.15); color: #10b981; }
    .status.completed { background: rgba(59,130,246,0.15); color: #3b82f6; }
    .status.rejected  { background: rgba(239,68,68,0.15); color: #ef4444; }
    .empty-state { text-align: center; padding: 32px; color: rgba(255,255,255,0.3); }
    .empty-state span { font-size: 2rem; display: block; margin-bottom: 8px; }
    .empty-state a { color: #a78bfa; }
    .quick-actions { }
    .quick-actions h2 { color: #fff; font-size: 1rem; font-weight: 600; margin: 0 0 16px; }
    .action-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 14px; }
    .action-card {
      background: #1a1d27; border: 1px solid rgba(255,255,255,0.08);
      border-radius: 14px; padding: 20px; text-decoration: none;
      display: flex; flex-direction: column; gap: 6px;
      transition: all 0.2s; cursor: pointer;
    }
    .action-card:hover { border-color: rgba(108,99,255,0.5); transform: translateY(-2px); }
    .ac-icon { font-size: 1.6rem; }
    .ac-title { color: #fff; font-weight: 600; font-size: 0.95rem; }
    .ac-desc { color: rgba(255,255,255,0.35); font-size: 0.8rem; }
    @media (max-width: 768px) {
      .stats-grid, .action-grid { grid-template-columns: repeat(2, 1fr); }
      .dash-grid { grid-template-columns: 1fr; }
      .dash-header { flex-direction: column; gap: 16px; }
    }
  `]
})
export class DashboardComponent implements OnInit {
  user: any = null;
  stats = { active: 0, completed: 0, pending: 0 };
  recentSwaps: any[] = [];

  constructor(private auth: AuthService, private api: ApiService) {}

  ngOnInit(): void {
    this.user = this.auth.currentUser;
    this.loadSwaps();
  }

  loadSwaps(): void {
    this.api.getMySwaps().subscribe((res: any) => {
      this.stats.active    = res.active?.length || 0;
      this.stats.completed = res.completed?.length || 0;
      this.stats.pending   = res.pending?.length || 0;
      this.recentSwaps     = (res.all || []).slice(0, 5);
    });
  }

  getOtherUser(swap: any): any {
    if (!swap) return null;
    const myId = this.user?._id;
    return swap.sender_id?._id === myId ? swap.receiver_id : swap.sender_id;
  }
}
