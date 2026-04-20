// src/app/components/swap/swap-list/swap-list.component.ts
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../../services/api.service';
import { AuthService } from '../../../services/auth.service';

@Component({
  selector: 'app-swap-list',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule],
  template: `
    <div class="swaps-page">
      <div class="page-header">
        <h1>My Swaps</h1>
        <p>Manage your skill exchange requests</p>
      </div>

      <div class="tab-bar">
        <button *ngFor="let t of tabs" [class.active]="activeTab === t.key" (click)="activeTab = t.key">
          {{t.label}}
          <span class="count" *ngIf="getSwaps(t.key).length > 0">{{getSwaps(t.key).length}}</span>
        </button>
      </div>

      <div *ngIf="loading" class="loading">Loading swaps...</div>

      <div class="swap-list" *ngIf="!loading">
        <div *ngIf="getSwaps(activeTab).length === 0" class="empty">
          <span>{{emptyIcons[activeTab]}}</span>
          <p>No {{activeTab}} swaps</p>
          <a routerLink="/matches" class="link-btn" *ngIf="activeTab === 'pending' || activeTab === 'active'">Find matches →</a>
        </div>

        <div *ngFor="let swap of getSwaps(activeTab)" class="swap-card">
          <div class="swap-header">
            <div class="swap-party">
              <img [src]="getOther(swap)?.avatar || 'assets/default-avatar.png'" class="avatar" alt="">
              <div>
                <span class="party-name">{{getOther(swap)?.name}}</span>
                <span class="party-role">{{issender(swap) ? 'You sent request' : 'Sent you request'}}</span>
              </div>
            </div>
            <span class="status-badge" [class]="swap.status">{{swap.status | titlecase}}</span>
          </div>

          <div class="swap-skills">
            <div class="skill-box offered">
              <span class="sk-label">You Offer</span>
              <span class="sk-name">{{swap.skill_offered}}</span>
            </div>
            <div class="arrow-box">⇄</div>
            <div class="skill-box wanted">
              <span class="sk-label">You Get</span>
              <span class="sk-name">{{swap.skill_requested}}</span>
            </div>
          </div>

          <p class="swap-msg" *ngIf="swap.message">"{{swap.message}}"</p>

          <div class="swap-footer">
            <span class="swap-date">{{swap.createdAt | date:'mediumDate'}}</span>
            <div class="actions">
              <!-- Receiver: Accept / Reject pending -->
              <ng-container *ngIf="!issender(swap) && swap.status === 'pending'">
                <button class="btn accept" (click)="respond(swap._id, 'accepted')">✓ Accept</button>
                <button class="btn reject" (click)="respond(swap._id, 'rejected')">✕ Reject</button>
              </ng-container>
              <!-- Sender: Cancel pending -->
              <button class="btn cancel" *ngIf="issender(swap) && swap.status === 'pending'"
                (click)="cancel(swap._id)">Cancel</button>
              <!-- Both: Mark complete -->
              <button class="btn complete" *ngIf="swap.status === 'accepted'"
                (click)="complete(swap._id)">Mark Complete</button>
              <!-- Chat button for accepted -->
              <a class="btn chat" *ngIf="swap.status === 'accepted'"
                [routerLink]="['/chat', getOther(swap)?._id]">💬 Chat</a>
              <!-- Rate button for completed -->
              <button class="btn rate" *ngIf="swap.status === 'completed' && canRate(swap)"
                (click)="openRating(swap)">⭐ Rate</button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Rating Modal -->
    <div class="modal-overlay" *ngIf="showRating" (click)="closeRating()">
      <div class="modal" (click)="$event.stopPropagation()">
        <h2>Rate Your Experience</h2>
        <p class="modal-sub">with <strong>{{getOther(ratingSwap)?.name}}</strong></p>
        <div class="stars-input">
          <span *ngFor="let s of [1,2,3,4,5]"
            class="star-btn" [class.active]="ratingValue >= s"
            (click)="ratingValue = s"
            (mouseover)="ratingHover = s"
            (mouseleave)="ratingHover = 0">
            {{(ratingHover || ratingValue) >= s ? '★' : '☆'}}
          </span>
        </div>
        <div class="field">
          <label>Review (optional)</label>
          <textarea [(ngModel)]="ratingReview" rows="3" placeholder="Share your experience..."></textarea>
        </div>
        <div class="modal-err" *ngIf="ratingError">{{ratingError}}</div>
        <div class="modal-actions">
          <button class="btn-ghost" (click)="closeRating()">Cancel</button>
          <button class="btn-primary" (click)="submitRating()" [disabled]="ratingValue === 0 || submittingRating">
            {{submittingRating ? 'Submitting...' : 'Submit Rating'}}
          </button>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .swaps-page { max-width: 800px; margin: 0 auto; padding: 32px 24px; }
    .page-header { margin-bottom: 24px; }
    h1 { color: #fff; font-size: 1.6rem; font-weight: 700; margin: 0 0 6px; }
    .page-header p { color: rgba(255,255,255,0.4); margin: 0; }
    .tab-bar { display: flex; gap: 4px; margin-bottom: 24px; background: rgba(255,255,255,0.04); border-radius: 12px; padding: 4px; }
    .tab-bar button {
      flex: 1; padding: 8px 12px; border-radius: 8px; border: none; cursor: pointer;
      color: rgba(255,255,255,0.5); background: none; font-size: 0.85rem; font-weight: 500;
      display: flex; align-items: center; justify-content: center; gap: 6px; transition: all 0.15s;
    }
    .tab-bar button.active { background: #6c63ff; color: #fff; }
    .count { background: rgba(255,255,255,0.2); border-radius: 10px; padding: 1px 7px; font-size: 0.72rem; }
    .loading { color: rgba(255,255,255,0.4); text-align: center; padding: 60px; }
    .swap-list { display: flex; flex-direction: column; gap: 14px; }
    .empty { text-align: center; padding: 60px; color: rgba(255,255,255,0.3); }
    .empty span { font-size: 2.5rem; display: block; margin-bottom: 10px; }
    .empty p { margin: 0 0 12px; }
    .link-btn { color: #a78bfa; text-decoration: none; font-size: 0.9rem; }
    .swap-card {
      background: #1a1d27; border: 1px solid rgba(255,255,255,0.08);
      border-radius: 16px; padding: 20px; display: flex; flex-direction: column; gap: 14px;
      transition: border-color 0.2s;
    }
    .swap-card:hover { border-color: rgba(108,99,255,0.3); }
    .swap-header { display: flex; justify-content: space-between; align-items: center; }
    .swap-party { display: flex; align-items: center; gap: 12px; }
    .avatar { width: 44px; height: 44px; border-radius: 50%; object-fit: cover; border: 2px solid rgba(108,99,255,0.3); }
    .party-name { display: block; color: #fff; font-weight: 600; font-size: 0.95rem; }
    .party-role { display: block; color: rgba(255,255,255,0.35); font-size: 0.78rem; margin-top: 2px; }
    .status-badge {
      padding: 5px 14px; border-radius: 20px; font-size: 0.8rem; font-weight: 600;
    }
    .status-badge.pending   { background: rgba(245,158,11,0.15); color: #f59e0b; }
    .status-badge.accepted  { background: rgba(16,185,129,0.15); color: #10b981; }
    .status-badge.completed { background: rgba(59,130,246,0.15); color: #3b82f6; }
    .status-badge.rejected  { background: rgba(239,68,68,0.15);  color: #ef4444; }
    .status-badge.cancelled { background: rgba(255,255,255,0.06); color: rgba(255,255,255,0.3); }
    .swap-skills { display: flex; align-items: center; gap: 10px; }
    .skill-box {
      flex: 1; padding: 12px 16px; border-radius: 10px; display: flex; flex-direction: column; gap: 4px;
    }
    .skill-box.offered { background: rgba(16,185,129,0.08); border: 1px solid rgba(16,185,129,0.2); }
    .skill-box.wanted  { background: rgba(108,99,255,0.08); border: 1px solid rgba(108,99,255,0.2); }
    .sk-label { font-size: 0.72rem; font-weight: 600; text-transform: uppercase; letter-spacing: 0.05em; }
    .skill-box.offered .sk-label { color: #10b981; }
    .skill-box.wanted  .sk-label { color: #a78bfa; }
    .sk-name { color: #fff; font-size: 0.95rem; font-weight: 600; }
    .arrow-box { color: rgba(255,255,255,0.2); font-size: 1.3rem; flex-shrink: 0; }
    .swap-msg {
      color: rgba(255,255,255,0.4); font-size: 0.85rem; font-style: italic;
      background: rgba(255,255,255,0.03); padding: 10px 14px; border-radius: 8px; margin: 0;
    }
    .swap-footer { display: flex; justify-content: space-between; align-items: center; }
    .swap-date { color: rgba(255,255,255,0.25); font-size: 0.78rem; }
    .actions { display: flex; gap: 8px; }
    .btn {
      padding: 7px 16px; border-radius: 8px; border: none; cursor: pointer;
      font-size: 0.82rem; font-weight: 600; transition: opacity 0.15s;
    }
    .btn:hover { opacity: 0.85; }
    .btn.accept   { background: rgba(16,185,129,0.2); color: #10b981; border: 1px solid rgba(16,185,129,0.3); }
    .btn.reject   { background: rgba(239,68,68,0.15); color: #ef4444; border: 1px solid rgba(239,68,68,0.3); }
    .btn.cancel   { background: rgba(255,255,255,0.06); color: rgba(255,255,255,0.5); border: 1px solid rgba(255,255,255,0.1); }
    .btn.complete { background: rgba(59,130,246,0.15); color: #3b82f6; border: 1px solid rgba(59,130,246,0.3); }
    .btn.chat     { background: rgba(108,99,255,0.15); color: #a78bfa; border: 1px solid rgba(108,99,255,0.3); text-decoration: none; }
    .btn.rate     { background: rgba(245,158,11,0.15); color: #f59e0b; border: 1px solid rgba(245,158,11,0.3); }
    /* Modal */
    .modal-overlay { position: fixed; inset: 0; background: rgba(0,0,0,0.6); display: flex; align-items: center; justify-content: center; z-index: 2000; }
    .modal { background: #1a1d27; border: 1px solid rgba(255,255,255,0.1); border-radius: 18px; padding: 32px; width: 100%; max-width: 420px; }
    .modal h2 { color: #fff; margin: 0 0 4px; }
    .modal-sub { color: rgba(255,255,255,0.4); margin: 0 0 20px; font-size: 0.9rem; }
    .modal-sub strong { color: #a78bfa; }
    .stars-input { display: flex; gap: 8px; justify-content: center; margin-bottom: 20px; }
    .star-btn { font-size: 2.2rem; cursor: pointer; color: rgba(255,255,255,0.2); transition: color 0.1s; }
    .star-btn.active { color: #f59e0b; }
    .field { display: flex; flex-direction: column; gap: 6px; margin-bottom: 16px; }
    label { color: rgba(255,255,255,0.6); font-size: 0.82rem; font-weight: 500; }
    textarea { background: rgba(255,255,255,0.05); border: 1px solid rgba(255,255,255,0.1); border-radius: 8px; padding: 10px 14px; color: #fff; font-size: 0.9rem; outline: none; font-family: inherit; resize: vertical; }
    .modal-err { color: #ef4444; font-size: 0.85rem; margin-bottom: 12px; }
    .modal-actions { display: flex; gap: 10px; }
    .btn-ghost { flex: 1; padding: 10px; border-radius: 8px; border: 1px solid rgba(255,255,255,0.12); background: none; color: rgba(255,255,255,0.7); cursor: pointer; font-size: 0.9rem; transition: all 0.15s; }
    .btn-ghost:hover { color: #fff; }
    .btn-primary { flex: 2; padding: 10px; border-radius: 8px; border: none; background: linear-gradient(135deg,#6c63ff,#a78bfa); color: #fff; cursor: pointer; font-size: 0.9rem; font-weight: 600; }
    .btn-primary:disabled { opacity: 0.5; cursor: not-allowed; }
  `]
})
export class SwapListComponent implements OnInit {
  tabs = [
    { key: 'pending', label: '⏳ Pending' },
    { key: 'active',  label: '🔄 Active' },
    { key: 'completed', label: '✅ Completed' },
    { key: 'all',     label: 'All' }
  ];
  activeTab = 'pending';
  emptyIcons: any = { pending: '⏳', active: '🔄', completed: '✅', all: '📋' };

  pending: any[] = [];
  active: any[] = [];
  completed: any[] = [];
  all: any[] = [];
  loading = true;
  currentUser: any;

  showRating = false;
  ratingSwap: any = null;
  ratingValue = 0;
  ratingHover = 0;
  ratingReview = '';
  ratingError = '';
  submittingRating = false;

  constructor(private api: ApiService, private auth: AuthService) {}

  ngOnInit(): void {
    this.currentUser = this.auth.currentUser;
    this.loadSwaps();
  }

  loadSwaps(): void {
    this.api.getMySwaps().subscribe((res: any) => {
      this.pending   = res.pending   || [];
      this.active    = res.active    || [];
      this.completed = res.completed || [];
      this.all       = res.all       || [];
      this.loading   = false;
    });
  }

  getSwaps(tab: string): any[] {
    return (this as any)[tab] || [];
  }

  issender(swap: any): boolean {
    return swap.sender_id?._id === this.currentUser?._id || swap.sender_id === this.currentUser?._id;
  }

  getOther(swap: any): any {
    if (!swap) return null;
    return this.issender(swap) ? swap.receiver_id : swap.sender_id;
  }

  canRate(swap: any): boolean {
    if (!swap) return false;
    if (this.issender(swap) && !swap.sender_rated) return true;
    if (!this.issender(swap) && !swap.receiver_rated) return true;
    return false;
  }

  respond(id: string, status: string): void {
    this.api.respondToSwap(id, status).subscribe(() => this.loadSwaps());
  }

  cancel(id: string): void {
    if (!confirm('Cancel this swap request?')) return;
    this.api.cancelSwap(id).subscribe(() => this.loadSwaps());
  }

  complete(id: string): void {
    if (!confirm('Mark this swap as completed?')) return;
    this.api.completeSwap(id).subscribe(() => this.loadSwaps());
  }

  openRating(swap: any): void {
    this.ratingSwap  = swap;
    this.ratingValue = 0;
    this.ratingHover = 0;
    this.ratingReview = '';
    this.ratingError  = '';
    this.showRating   = true;
  }

  closeRating(): void { this.showRating = false; }

  submitRating(): void {
    if (this.ratingValue === 0) return;
    this.submittingRating = true;
    const ratedUser = this.getOther(this.ratingSwap);
    this.api.submitRating({
      swap_id:  this.ratingSwap._id,
      rated_id: ratedUser?._id,
      rating:   this.ratingValue,
      review:   this.ratingReview
    }).subscribe({
      next: () => {
        this.submittingRating = false;
        this.closeRating();
        this.loadSwaps();
      },
      error: (err) => {
        this.ratingError = err.error?.message || 'Failed to submit';
        this.submittingRating = false;
      }
    });
  }
}
