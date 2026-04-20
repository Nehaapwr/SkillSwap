// src/app/components/profile/view-profile/view-profile.component.ts
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, ActivatedRoute } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../../services/api.service';
import { AuthService } from '../../../services/auth.service';

@Component({
  selector: 'app-view-profile',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule],
  template: `
    <div class="view-profile-page">
      <div class="profile-container" *ngIf="!loading && user">
        <div class="profile-hero">
          <img [src]="user.avatar || 'assets/default-avatar.png'" class="hero-avatar" alt="">
          <div class="hero-info">
            <h1>{{user.name}}</h1>
            <div class="rating-row">
              <span class="stars">{{getStars(user.rating)}}</span>
              <span class="rating-num">{{user.rating?.toFixed(1) || '0.0'}}</span>
              <span class="rating-count">({{user.total_ratings || 0}} reviews)</span>
            </div>
            <p class="location" *ngIf="user.location">📍 {{user.location}}</p>
            <p class="bio" *ngIf="user.bio">{{user.bio}}</p>
            <div class="status-badge" [class.online]="user.is_online">
              {{user.is_online ? '● Online' : '○ Offline'}}
            </div>
          </div>
          <div class="hero-actions" *ngIf="!isOwnProfile">
            <button class="btn-swap" (click)="showSwapModal = true">🔄 Request Swap</button>
            <a [routerLink]="['/chat', user._id]" class="btn-chat">💬 Message</a>
          </div>
        </div>

        <div class="profile-body">
          <div class="left-col">
            <!-- Skills Offered -->
            <div class="card">
              <h3>Skills Offered</h3>
              <div class="skill-list">
                <div *ngFor="let s of user.skills_offered" class="skill-item offered">
                  <span class="sk-name">{{s.name}}</span>
                  <span class="sk-level">{{s.level}}</span>
                </div>
                <p *ngIf="user.skills_offered?.length === 0" class="empty-text">No skills listed</p>
              </div>
            </div>
            <!-- Skills Wanted -->
            <div class="card">
              <h3>Skills Wanted</h3>
              <div class="skill-list">
                <div *ngFor="let s of user.skills_wanted" class="skill-item wanted">
                  <span class="sk-name">{{s.name}}</span>
                  <span class="sk-level">{{s.level}}</span>
                </div>
                <p *ngIf="user.skills_wanted?.length === 0" class="empty-text">No skills listed</p>
              </div>
            </div>
            <!-- Availability -->
            <div class="card" *ngIf="user.availability?.length > 0">
              <h3>Availability</h3>
              <div class="days">
                <span *ngFor="let a of user.availability" class="day-chip">{{a.day}}</span>
              </div>
            </div>
          </div>

          <div class="right-col">
            <!-- Reviews -->
            <div class="card">
              <h3>Reviews <span class="count-badge">{{reviews.length}}</span></h3>
              <div *ngIf="reviews.length === 0" class="empty-text">No reviews yet</div>
              <div *ngFor="let r of reviews" class="review-item">
                <div class="review-header">
                  <img [src]="r.rater_id?.avatar || 'assets/default-avatar.png'" class="r-avatar" alt="">
                  <div>
                    <span class="r-name">{{r.rater_id?.name}}</span>
                    <div class="r-stars">
                      <span *ngFor="let s of [1,2,3,4,5]" class="star" [class.filled]="r.rating >= s">★</span>
                    </div>
                  </div>
                  <span class="r-date">{{r.createdAt | date:'mediumDate'}}</span>
                </div>
                <p class="r-text" *ngIf="r.review">{{r.review}}</p>
                <span class="r-skill" *ngIf="r.skill_name">{{r.skill_name}}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div *ngIf="loading" class="loading">Loading profile...</div>
    </div>

    <!-- Swap Modal -->
    <div class="modal-overlay" *ngIf="showSwapModal" (click)="showSwapModal = false">
      <div class="modal" (click)="$event.stopPropagation()">
        <h2>Request a Swap</h2>
        <p class="modal-sub">with <strong>{{user?.name}}</strong></p>
        <div class="modal-fields">
          <div class="field">
            <label>Skill You Offer</label>
            <select [(ngModel)]="swapOffered">
              <option value="">Select your skill...</option>
              <option *ngFor="let s of mySkills" [value]="s.name">{{s.name}}</option>
            </select>
          </div>
          <div class="field">
            <label>Skill You Want (from them)</label>
            <select [(ngModel)]="swapWanted">
              <option value="">Select their skill...</option>
              <option *ngFor="let s of user?.skills_offered" [value]="s.name">{{s.name}}</option>
            </select>
          </div>
          <div class="field">
            <label>Message</label>
            <textarea [(ngModel)]="swapMessage" rows="3" placeholder="Introduce yourself..."></textarea>
          </div>
        </div>
        <div class="modal-err" *ngIf="swapError">{{swapError}}</div>
        <div class="modal-actions">
          <button class="btn-ghost" (click)="showSwapModal = false">Cancel</button>
          <button class="btn-primary" (click)="sendSwap()" [disabled]="sendingSwap">
            {{sendingSwap ? 'Sending...' : 'Send Request 🚀'}}
          </button>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .view-profile-page { max-width: 1000px; margin: 0 auto; padding: 32px 24px; }
    .loading { text-align: center; padding: 60px; color: rgba(255,255,255,0.4); }
    .profile-hero {
      background: #1a1d27; border: 1px solid rgba(255,255,255,0.08);
      border-radius: 20px; padding: 32px; display: flex; gap: 24px;
      align-items: flex-start; margin-bottom: 24px;
    }
    .hero-avatar { width: 100px; height: 100px; border-radius: 50%; object-fit: cover; border: 3px solid #6c63ff; flex-shrink: 0; }
    .hero-info { flex: 1; }
    h1 { color: #fff; font-size: 1.6rem; font-weight: 700; margin: 0 0 8px; }
    .rating-row { display: flex; align-items: center; gap: 6px; margin-bottom: 6px; }
    .stars { color: #f59e0b; font-size: 1rem; }
    .rating-num { color: #fff; font-weight: 600; }
    .rating-count { color: rgba(255,255,255,0.35); font-size: 0.85rem; }
    .location { color: rgba(255,255,255,0.4); margin: 0 0 6px; font-size: 0.9rem; }
    .bio { color: rgba(255,255,255,0.6); margin: 0 0 10px; font-size: 0.9rem; line-height: 1.5; }
    .status-badge { font-size: 0.8rem; font-weight: 500; }
    .status-badge.online { color: #10b981; }
    .status-badge:not(.online) { color: rgba(255,255,255,0.3); }
    .hero-actions { display: flex; flex-direction: column; gap: 10px; flex-shrink: 0; }
    .btn-swap { padding: 10px 20px; border-radius: 10px; border: none; background: linear-gradient(135deg,#6c63ff,#a78bfa); color: #fff; cursor: pointer; font-weight: 600; font-size: 0.9rem; }
    .btn-chat { padding: 10px 20px; border-radius: 10px; border: 1px solid rgba(108,99,255,0.4); color: #a78bfa; text-decoration: none; font-weight: 600; font-size: 0.9rem; text-align: center; }
    .profile-body { display: grid; grid-template-columns: 300px 1fr; gap: 20px; }
    .left-col, .right-col { display: flex; flex-direction: column; gap: 16px; }
    .card { background: #1a1d27; border: 1px solid rgba(255,255,255,0.08); border-radius: 16px; padding: 20px; }
    .card h3 { color: #fff; font-size: 0.95rem; font-weight: 600; margin: 0 0 14px; display: flex; align-items: center; gap: 8px; }
    .count-badge { background: rgba(108,99,255,0.2); color: #a78bfa; border-radius: 10px; padding: 1px 8px; font-size: 0.75rem; }
    .skill-list { display: flex; flex-direction: column; gap: 8px; }
    .skill-item { display: flex; justify-content: space-between; align-items: center; padding: 8px 12px; border-radius: 8px; }
    .skill-item.offered { background: rgba(16,185,129,0.08); border: 1px solid rgba(16,185,129,0.15); }
    .skill-item.wanted  { background: rgba(108,99,255,0.08); border: 1px solid rgba(108,99,255,0.15); }
    .sk-name { color: #fff; font-size: 0.9rem; font-weight: 500; }
    .sk-level { font-size: 0.75rem; padding: 2px 8px; border-radius: 10px; background: rgba(255,255,255,0.08); color: rgba(255,255,255,0.4); }
    .days { display: flex; flex-wrap: wrap; gap: 6px; }
    .day-chip { background: rgba(108,99,255,0.12); color: #a78bfa; border-radius: 8px; padding: 4px 10px; font-size: 0.8rem; font-weight: 600; }
    .empty-text { color: rgba(255,255,255,0.25); font-size: 0.85rem; font-style: italic; }
    .review-item { padding: 14px 0; border-bottom: 1px solid rgba(255,255,255,0.05); }
    .review-item:last-child { border-bottom: none; padding-bottom: 0; }
    .review-header { display: flex; align-items: center; gap: 10px; margin-bottom: 8px; }
    .r-avatar { width: 32px; height: 32px; border-radius: 50%; object-fit: cover; }
    .r-name { display: block; color: #fff; font-size: 0.85rem; font-weight: 600; }
    .r-stars { display: flex; gap: 2px; }
    .star { color: rgba(255,255,255,0.15); font-size: 0.85rem; }
    .star.filled { color: #f59e0b; }
    .r-date { color: rgba(255,255,255,0.25); font-size: 0.75rem; margin-left: auto; }
    .r-text { color: rgba(255,255,255,0.6); font-size: 0.85rem; margin: 0 0 6px; line-height: 1.45; }
    .r-skill { background: rgba(16,185,129,0.1); color: #10b981; padding: 2px 10px; border-radius: 10px; font-size: 0.75rem; }
    /* Modal */
    .modal-overlay { position: fixed; inset: 0; background: rgba(0,0,0,0.6); display: flex; align-items: center; justify-content: center; z-index: 2000; }
    .modal { background: #1a1d27; border: 1px solid rgba(255,255,255,0.1); border-radius: 18px; padding: 32px; width: 100%; max-width: 440px; }
    .modal h2 { color: #fff; margin: 0 0 4px; }
    .modal-sub { color: rgba(255,255,255,0.4); margin: 0 0 20px; font-size: 0.9rem; }
    .modal-sub strong { color: #a78bfa; }
    .modal-fields { display: flex; flex-direction: column; gap: 14px; margin-bottom: 16px; }
    .field { display: flex; flex-direction: column; gap: 6px; }
    label { color: rgba(255,255,255,0.6); font-size: 0.82rem; font-weight: 500; }
    select, textarea { background: rgba(255,255,255,0.05); border: 1px solid rgba(255,255,255,0.1); border-radius: 8px; padding: 10px 14px; color: #fff; font-size: 0.9rem; outline: none; }
    textarea { font-family: inherit; resize: vertical; }
    .modal-err { color: #ef4444; font-size: 0.85rem; margin-bottom: 12px; }
    .modal-actions { display: flex; gap: 10px; }
    .btn-ghost { flex: 1; padding: 10px; border-radius: 8px; border: 1px solid rgba(255,255,255,0.12); background: none; color: rgba(255,255,255,0.7); cursor: pointer; }
    .btn-primary { flex: 2; padding: 10px; border-radius: 8px; border: none; background: linear-gradient(135deg,#6c63ff,#a78bfa); color: #fff; cursor: pointer; font-weight: 600; }
    .btn-primary:disabled { opacity: 0.5; cursor: not-allowed; }
    @media (max-width: 768px) {
      .profile-hero { flex-direction: column; }
      .profile-body { grid-template-columns: 1fr; }
    }
  `]
})
export class ViewProfileComponent implements OnInit {
  user: any = null;
  reviews: any[] = [];
  loading = true;
  isOwnProfile = false;
  mySkills: any[] = [];
  showSwapModal = false;
  swapOffered = '';
  swapWanted  = '';
  swapMessage = '';
  swapError   = '';
  sendingSwap = false;

  constructor(
    private route: ActivatedRoute,
    private api: ApiService,
    private auth: AuthService
  ) {}

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id')!;
    this.isOwnProfile = id === this.auth.currentUser?._id;
    this.mySkills = this.auth.currentUser?.skills_offered || [];

    this.api.getProfile(id).subscribe((res: any) => {
      this.user = res.user;
      this.loading = false;
    });
    this.api.getUserRatings(id).subscribe((res: any) => {
      this.reviews = res.ratings || [];
    });
  }

  getStars(r: number = 0): string {
    return '★'.repeat(Math.round(r)) + '☆'.repeat(5 - Math.round(r));
  }

  sendSwap(): void {
    if (!this.swapOffered || !this.swapWanted) {
      this.swapError = 'Please select both skills'; return;
    }
    this.sendingSwap = true;
    this.api.sendSwapRequest({
      receiver_id:     this.user._id,
      skill_offered:   this.swapOffered,
      skill_requested: this.swapWanted,
      message:         this.swapMessage
    }).subscribe({
      next: () => { this.sendingSwap = false; this.showSwapModal = false; alert('Request sent! 🎉'); },
      error: (err) => { this.swapError = err.error?.message || 'Failed'; this.sendingSwap = false; }
    });
  }
}
