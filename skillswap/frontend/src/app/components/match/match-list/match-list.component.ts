// src/app/components/match/match-list/match-list.component.ts
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../../services/api.service';
import { AuthService } from '../../../services/auth.service';

@Component({
  selector: 'app-match-list',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule],
  template: `
    <div class="matches-page">
      <div class="page-header">
        <div>
          <h1>Skill Matches</h1>
          <p>Users who match your skills — they want what you offer, and offer what you want</p>
        </div>
        <div class="tab-pills">
          <button [class.active]="tab === 'perfect'" (click)="tab='perfect'">Perfect Matches</button>
          <button [class.active]="tab === 'partial'" (click)="tab='partial'">Suggestions</button>
          <button [class.active]="tab === 'search'"  (click)="tab='search'">Search</button>
        </div>
      </div>

      <!-- Perfect Matches -->
      <div *ngIf="tab === 'perfect'">
        <div *ngIf="loading" class="loading">Finding your matches...</div>
        <div *ngIf="!loading && matches.length === 0" class="empty-state">
          <span>🔍</span>
          <h3>No matches found</h3>
          <p>Add more skills to your profile to get matched!</p>
          <a routerLink="/profile" class="btn-outline">Update Skills</a>
        </div>
        <div class="match-grid" *ngIf="!loading">
          <div *ngFor="let m of matches" class="match-card">
            <div class="match-score">
              <span class="score-num">{{(m.score * 20) | number:'1.0-0'}}%</span>
              <span class="score-label">match</span>
            </div>
            <div class="match-user">
              <img [src]="m.user.avatar || 'assets/default-avatar.png'" class="avatar" alt="">
              <div class="user-info">
                <h3>{{m.user.name}}</h3>
                <div class="rating-row">
                  <span class="stars">{{getStars(m.user.rating)}}</span>
                  <span class="rn">{{m.user.rating?.toFixed(1)}}</span>
                </div>
                <span class="location" *ngIf="m.user.location">📍 {{m.user.location}}</span>
              </div>
            </div>
            <div class="skills-match">
              <div class="skill-col">
                <span class="col-label offered">They Offer</span>
                <div class="chips">
                  <span *ngFor="let s of m.matched_skills_offered" class="chip offered">{{s}}</span>
                </div>
              </div>
              <div class="swap-icon">⇄</div>
              <div class="skill-col">
                <span class="col-label wanted">You Offer</span>
                <div class="chips">
                  <span *ngFor="let s of m.matched_skills_wanted" class="chip wanted">{{s}}</span>
                </div>
              </div>
            </div>
            <div class="card-actions">
              <a [routerLink]="['/profile', m.user._id]" class="btn-ghost">View Profile</a>
              <button class="btn-swap" (click)="openSwapModal(m)">Send Swap Request</button>
            </div>
          </div>
        </div>
      </div>

      <!-- Suggestions Tab -->
      <div *ngIf="tab === 'partial'">
        <div *ngIf="loadingSug" class="loading">Loading suggestions...</div>
        <div class="match-grid" *ngIf="!loadingSug">
          <div *ngFor="let u of suggestions" class="match-card">
            <div class="match-user">
              <img [src]="u.avatar || 'assets/default-avatar.png'" class="avatar" alt="">
              <div class="user-info">
                <h3>{{u.name}}</h3>
                <div class="rating-row">
                  <span class="stars">{{getStars(u.rating)}}</span>
                  <span class="rn">{{u.rating?.toFixed(1)}}</span>
                </div>
              </div>
            </div>
            <div class="sug-skills">
              <span class="col-label offered">Offers:</span>
              <div class="chips">
                <span *ngFor="let s of u.skills_offered" class="chip offered">{{s.name}}</span>
              </div>
            </div>
            <div class="card-actions">
              <a [routerLink]="['/profile', u._id]" class="btn-ghost">View Profile</a>
            </div>
          </div>
          <div *ngIf="suggestions.length === 0" class="empty-state">
            <span>💡</span><p>No suggestions yet</p>
          </div>
        </div>
      </div>

      <!-- Search Tab -->
      <div *ngIf="tab === 'search'">
        <div class="search-bar">
          <input [(ngModel)]="searchQuery" placeholder="Search by skill (e.g., Python, Figma...)" (keyup.enter)="doSearch()">
          <select [(ngModel)]="searchLevel">
            <option value="">Any Level</option>
            <option *ngFor="let l of levels" [value]="l">{{l}}</option>
          </select>
          <button class="search-btn" (click)="doSearch()">Search</button>
        </div>
        <div class="match-grid">
          <div *ngFor="let u of searchResults" class="match-card">
            <div class="match-user">
              <img [src]="u.avatar || 'assets/default-avatar.png'" class="avatar" alt="">
              <div class="user-info">
                <h3>{{u.name}}</h3>
                <p *ngIf="u.bio" class="bio">{{u.bio | slice:0:80}}{{u.bio.length > 80 ? '...' : ''}}</p>
              </div>
            </div>
            <div class="sug-skills">
              <span class="col-label offered">Offers:</span>
              <div class="chips">
                <span *ngFor="let s of u.skills_offered" class="chip offered">{{s.name}}</span>
              </div>
            </div>
            <div class="card-actions">
              <a [routerLink]="['/profile', u._id]" class="btn-ghost">View Profile</a>
            </div>
          </div>
          <div *ngIf="searched && searchResults.length === 0" class="empty-state">
            <span>🔎</span><p>No users found for "{{searchQuery}}"</p>
          </div>
        </div>
      </div>
    </div>

    <!-- Swap Modal -->
    <div class="modal-overlay" *ngIf="showModal" (click)="closeModal()">
      <div class="modal" (click)="$event.stopPropagation()">
        <h2>Send Swap Request</h2>
        <p class="modal-sub">to <strong>{{selectedMatch?.user?.name}}</strong></p>
        <div class="modal-fields">
          <div class="field">
            <label>Skill You Offer</label>
            <select [(ngModel)]="swapOffered">
              <option value="">Select...</option>
              <option *ngFor="let s of currentUser?.skills_offered" [value]="s.name">{{s.name}}</option>
            </select>
          </div>
          <div class="field">
            <label>Skill You Want</label>
            <select [(ngModel)]="swapWanted">
              <option value="">Select...</option>
              <option *ngFor="let s of selectedMatch?.user?.skills_offered" [value]="s.name">{{s.name}}</option>
            </select>
          </div>
          <div class="field">
            <label>Message (optional)</label>
            <textarea [(ngModel)]="swapMessage" rows="3" placeholder="Hi! I'd love to swap skills..."></textarea>
          </div>
        </div>
        <div class="modal-err" *ngIf="swapError">{{swapError}}</div>
        <div class="modal-actions">
          <button class="btn-ghost" (click)="closeModal()">Cancel</button>
          <button class="btn-swap" (click)="sendSwap()" [disabled]="sendingSwap">
            {{sendingSwap ? 'Sending...' : 'Send Request 🚀'}}
          </button>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .matches-page { max-width: 1100px; margin: 0 auto; padding: 32px 24px; }
    .page-header { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 28px; }
    h1 { color: #fff; font-size: 1.6rem; font-weight: 700; margin: 0 0 6px; }
    .page-header p { color: rgba(255,255,255,0.4); margin: 0; font-size: 0.9rem; }
    .tab-pills { display: flex; gap: 4px; background: rgba(255,255,255,0.05); border-radius: 10px; padding: 4px; }
    .tab-pills button {
      padding: 7px 16px; border-radius: 8px; border: none; cursor: pointer;
      color: rgba(255,255,255,0.5); background: none; font-size: 0.85rem; font-weight: 500; transition: all 0.15s;
    }
    .tab-pills button.active { background: #6c63ff; color: #fff; }
    .loading { color: rgba(255,255,255,0.4); text-align: center; padding: 60px; font-size: 1rem; }
    .empty-state { text-align: center; padding: 60px 20px; color: rgba(255,255,255,0.3); }
    .empty-state span { font-size: 3rem; display: block; margin-bottom: 12px; }
    .empty-state h3 { color: rgba(255,255,255,0.6); margin: 0 0 8px; }
    .empty-state p { margin: 0 0 16px; }
    .btn-outline {
      display: inline-block; padding: 9px 20px; border: 1px solid rgba(108,99,255,0.5);
      border-radius: 8px; color: #a78bfa; text-decoration: none; font-size: 0.9rem;
    }
    .match-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(300px, 1fr)); gap: 16px; }
    .match-card {
      background: #1a1d27; border: 1px solid rgba(255,255,255,0.08);
      border-radius: 16px; padding: 20px; display: flex; flex-direction: column; gap: 14px;
      transition: border-color 0.2s, transform 0.2s; position: relative;
    }
    .match-card:hover { border-color: rgba(108,99,255,0.4); transform: translateY(-2px); }
    .match-score {
      position: absolute; top: 16px; right: 16px;
      background: linear-gradient(135deg, #6c63ff, #a78bfa);
      border-radius: 10px; padding: 4px 10px; text-align: center;
    }
    .score-num { color: #fff; font-size: 0.95rem; font-weight: 700; display: block; }
    .score-label { color: rgba(255,255,255,0.7); font-size: 0.65rem; }
    .match-user { display: flex; gap: 12px; align-items: flex-start; }
    .avatar { width: 52px; height: 52px; border-radius: 50%; object-fit: cover; border: 2px solid rgba(108,99,255,0.4); flex-shrink: 0; }
    .user-info { display: flex; flex-direction: column; gap: 3px; }
    .user-info h3 { color: #fff; font-size: 1rem; font-weight: 600; margin: 0; }
    .rating-row { display: flex; gap: 4px; align-items: center; }
    .stars { color: #f59e0b; font-size: 0.8rem; }
    .rn { color: rgba(255,255,255,0.5); font-size: 0.8rem; }
    .location { color: rgba(255,255,255,0.3); font-size: 0.78rem; }
    .bio { color: rgba(255,255,255,0.4); font-size: 0.8rem; margin: 0; }
    .skills-match { display: flex; align-items: center; gap: 8px; }
    .skill-col { flex: 1; display: flex; flex-direction: column; gap: 6px; }
    .col-label { font-size: 0.72rem; font-weight: 600; text-transform: uppercase; letter-spacing: 0.05em; }
    .col-label.offered { color: #10b981; }
    .col-label.wanted  { color: #a78bfa; }
    .swap-icon { color: rgba(255,255,255,0.3); font-size: 1.2rem; flex-shrink: 0; }
    .chips { display: flex; flex-wrap: wrap; gap: 4px; }
    .chip { padding: 3px 10px; border-radius: 20px; font-size: 0.78rem; font-weight: 500; }
    .chip.offered { background: rgba(16,185,129,0.15); color: #10b981; }
    .chip.wanted  { background: rgba(108,99,255,0.15); color: #a78bfa; }
    .sug-skills { display: flex; flex-direction: column; gap: 6px; }
    .card-actions { display: flex; gap: 8px; margin-top: auto; }
    .btn-ghost {
      flex: 1; padding: 8px; border-radius: 8px;
      border: 1px solid rgba(255,255,255,0.12); background: none;
      color: rgba(255,255,255,0.7); cursor: pointer; font-size: 0.85rem;
      text-align: center; text-decoration: none; transition: all 0.15s;
    }
    .btn-ghost:hover { border-color: rgba(255,255,255,0.3); color: #fff; }
    .btn-swap {
      flex: 2; padding: 8px; border-radius: 8px; border: none;
      background: linear-gradient(135deg, #6c63ff, #a78bfa); color: #fff;
      cursor: pointer; font-size: 0.85rem; font-weight: 600; transition: opacity 0.2s;
    }
    .btn-swap:hover { opacity: 0.9; }
    .btn-swap:disabled { opacity: 0.5; cursor: not-allowed; }
    .search-bar { display: flex; gap: 10px; margin-bottom: 24px; }
    .search-bar input { flex: 1; background: rgba(255,255,255,0.05); border: 1px solid rgba(255,255,255,0.1); border-radius: 10px; padding: 11px 16px; color: #fff; outline: none; }
    .search-bar input:focus { border-color: #6c63ff; }
    .search-bar select { background: rgba(255,255,255,0.05); border: 1px solid rgba(255,255,255,0.1); border-radius: 10px; padding: 11px 14px; color: #fff; outline: none; }
    .search-btn { padding: 11px 20px; background: #6c63ff; border: none; border-radius: 10px; color: #fff; font-weight: 600; cursor: pointer; }
    /* Modal */
    .modal-overlay {
      position: fixed; inset: 0; background: rgba(0,0,0,0.6);
      display: flex; align-items: center; justify-content: center; z-index: 2000;
    }
    .modal {
      background: #1a1d27; border: 1px solid rgba(255,255,255,0.1);
      border-radius: 18px; padding: 32px; width: 100%; max-width: 460px;
    }
    .modal h2 { color: #fff; margin: 0 0 4px; font-size: 1.2rem; }
    .modal-sub { color: rgba(255,255,255,0.4); margin: 0 0 20px; font-size: 0.9rem; }
    .modal-sub strong { color: #a78bfa; }
    .modal-fields { display: flex; flex-direction: column; gap: 14px; margin-bottom: 16px; }
    .field { display: flex; flex-direction: column; gap: 6px; }
    label { color: rgba(255,255,255,0.6); font-size: 0.82rem; font-weight: 500; }
    select, textarea {
      background: rgba(255,255,255,0.05); border: 1px solid rgba(255,255,255,0.1);
      border-radius: 8px; padding: 10px 14px; color: #fff; font-size: 0.9rem; outline: none;
    }
    textarea { font-family: inherit; resize: vertical; }
    .modal-err { color: #ef4444; font-size: 0.85rem; margin-bottom: 12px; }
    .modal-actions { display: flex; gap: 10px; }
  `]
})
export class MatchListComponent implements OnInit {
  tab = 'perfect';
  matches: any[] = [];
  suggestions: any[] = [];
  searchResults: any[] = [];
  loading = true;
  loadingSug = true;
  searched = false;
  searchQuery = '';
  searchLevel = '';
  levels = ['Beginner','Intermediate','Advanced','Expert'];
  currentUser: any;

  showModal = false;
  selectedMatch: any = null;
  swapOffered = '';
  swapWanted  = '';
  swapMessage = '';
  swapError   = '';
  sendingSwap = false;

  constructor(private api: ApiService, private auth: AuthService) {}

  ngOnInit(): void {
    this.currentUser = this.auth.currentUser;
    this.api.getMatches().subscribe((res: any) => { this.matches = res.matches || []; this.loading = false; });
    this.api.getSuggestions().subscribe((res: any) => { this.suggestions = res.suggestions || []; this.loadingSug = false; });
  }

  getStars(r: number = 0): string {
    return '★'.repeat(Math.round(r)) + '☆'.repeat(5 - Math.round(r));
  }

  doSearch(): void {
    if (!this.searchQuery.trim()) return;
    this.searched = true;
    this.api.searchUsers(this.searchQuery, this.searchLevel || undefined).subscribe((res: any) => {
      this.searchResults = res.users || [];
    });
  }

  openSwapModal(m: any): void {
    this.selectedMatch = m;
    this.swapOffered = m.matched_skills_wanted[0] || '';
    this.swapWanted  = m.matched_skills_offered[0] || '';
    this.swapMessage = '';
    this.swapError   = '';
    this.showModal   = true;
  }

  closeModal(): void { this.showModal = false; }

  sendSwap(): void {
    if (!this.swapOffered || !this.swapWanted) {
      this.swapError = 'Please select both skills'; return;
    }
    this.sendingSwap = true;
    this.api.sendSwapRequest({
      receiver_id:     this.selectedMatch.user._id,
      skill_offered:   this.swapOffered,
      skill_requested: this.swapWanted,
      message:         this.swapMessage
    }).subscribe({
      next: () => { this.sendingSwap = false; this.closeModal(); alert('Swap request sent! 🎉'); },
      error: (err) => { this.swapError = err.error?.message || 'Failed to send'; this.sendingSwap = false; }
    });
  }
}
