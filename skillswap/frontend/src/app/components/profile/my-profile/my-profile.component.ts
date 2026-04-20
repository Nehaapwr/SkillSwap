// src/app/components/profile/my-profile/my-profile.component.ts
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { AuthService } from '../../../services/auth.service';
import { ApiService } from '../../../services/api.service';

@Component({
  selector: 'app-my-profile',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FormsModule, RouterModule],
  template: `
    <div class="profile-page">
      <div class="profile-container">
        <h1 class="page-title">My Profile</h1>

        <div class="profile-grid">
          <!-- Left: Avatar & Basic Info -->
          <div class="left-col">
            <div class="avatar-card">
              <div class="avatar-wrap">
                <img [src]="previewAvatar || user?.avatar || 'assets/default-avatar.png'" class="avatar" alt="">
                <label class="avatar-overlay" for="avatar-input">📷 Change</label>
                <input id="avatar-input" type="file" accept="image/*" (change)="onAvatarChange($event)" style="display:none">
              </div>
              <div class="user-quick">
                <h2>{{user?.name}}</h2>
                <div class="rating-row">
                  <span class="stars">{{getStars(user?.rating)}}</span>
                  <span class="rating-num">{{user?.rating?.toFixed(1) || '0.0'}}</span>
                  <span class="rating-count">({{user?.total_ratings || 0}} reviews)</span>
                </div>
                <span class="online-dot" *ngIf="user?.is_online">● Online</span>
              </div>
            </div>

            <!-- Availability -->
            <div class="card">
              <h3>Availability</h3>
              <div class="days-grid">
                <div *ngFor="let day of allDays" class="day-toggle"
                  [class.active]="isAvailable(day)"
                  (click)="toggleDay(day)">
                  {{day}}
                </div>
              </div>
            </div>
          </div>

          <!-- Right: Edit Form -->
          <div class="right-col">
            <div class="card">
              <h3>Basic Information</h3>
              <form [formGroup]="basicForm" class="edit-form">
                <div class="field-row">
                  <div class="field">
                    <label>Full Name</label>
                    <input type="text" formControlName="name" placeholder="Your name">
                  </div>
                  <div class="field">
                    <label>Location</label>
                    <input type="text" formControlName="location" placeholder="City, Country">
                  </div>
                </div>
                <div class="field">
                  <label>Bio</label>
                  <textarea formControlName="bio" placeholder="Tell others about yourself..." rows="3"></textarea>
                </div>
              </form>
            </div>

            <!-- Skills Offered -->
            <div class="card">
              <h3>Skills I Offer <span class="badge green">{{skillsOffered.length}}</span></h3>
              <div class="skill-chips">
                <div *ngFor="let skill of skillsOffered; let i = index" class="skill-tag offered">
                  <span>{{skill.name}}</span>
                  <span class="level-badge">{{skill.level}}</span>
                  <button class="remove-btn" (click)="removeSkill('offered', i)">×</button>
                </div>
              </div>
              <div class="add-skill-row">
                <input [(ngModel)]="newOfferedSkill" placeholder="Add a skill (e.g., Python)" class="skill-input"
                  (keyup.enter)="addSkill('offered')">
                <select [(ngModel)]="newOfferedLevel" class="level-select">
                  <option *ngFor="let l of levels" [value]="l">{{l}}</option>
                </select>
                <button class="add-btn green" (click)="addSkill('offered')">+ Add</button>
              </div>
            </div>

            <!-- Skills Wanted -->
            <div class="card">
              <h3>Skills I Want <span class="badge purple">{{skillsWanted.length}}</span></h3>
              <div class="skill-chips">
                <div *ngFor="let skill of skillsWanted; let i = index" class="skill-tag wanted">
                  <span>{{skill.name}}</span>
                  <span class="level-badge">{{skill.level}}</span>
                  <button class="remove-btn" (click)="removeSkill('wanted', i)">×</button>
                </div>
              </div>
              <div class="add-skill-row">
                <input [(ngModel)]="newWantedSkill" placeholder="Skill you want to learn" class="skill-input"
                  (keyup.enter)="addSkill('wanted')">
                <select [(ngModel)]="newWantedLevel" class="level-select">
                  <option *ngFor="let l of levels" [value]="l">{{l}}</option>
                </select>
                <button class="add-btn purple" (click)="addSkill('wanted')">+ Add</button>
              </div>
            </div>

            <div class="save-row">
              <span class="success-msg" *ngIf="saveSuccess">✅ Profile saved!</span>
              <span class="err-msg" *ngIf="saveError">{{saveError}}</span>
              <button class="save-btn" (click)="saveProfile()" [disabled]="saving">
                {{saving ? 'Saving...' : 'Save Profile'}}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .profile-page { padding: 32px 24px; }
    .profile-container { max-width: 1000px; margin: 0 auto; }
    .page-title { color: #fff; font-size: 1.6rem; font-weight: 700; margin: 0 0 28px; }
    .profile-grid { display: grid; grid-template-columns: 280px 1fr; gap: 24px; align-items: start; }
    .left-col, .right-col { display: flex; flex-direction: column; gap: 16px; }
    .card {
      background: #1a1d27; border: 1px solid rgba(255,255,255,0.08);
      border-radius: 16px; padding: 20px;
    }
    .card h3 { color: #fff; font-size: 0.95rem; font-weight: 600; margin: 0 0 16px; display: flex; align-items: center; gap: 8px; }
    .badge {
      padding: 2px 8px; border-radius: 20px; font-size: 0.75rem; font-weight: 600;
    }
    .badge.green  { background: rgba(16,185,129,0.2); color: #10b981; }
    .badge.purple { background: rgba(108,99,255,0.2); color: #a78bfa; }
    .avatar-card {
      background: #1a1d27; border: 1px solid rgba(255,255,255,0.08);
      border-radius: 16px; padding: 24px; display: flex; flex-direction: column; align-items: center; gap: 12px;
    }
    .avatar-wrap { position: relative; cursor: pointer; }
    .avatar { width: 100px; height: 100px; border-radius: 50%; object-fit: cover; border: 3px solid #6c63ff; }
    .avatar-overlay {
      position: absolute; inset: 0; background: rgba(0,0,0,0.5);
      border-radius: 50%; display: flex; align-items: center; justify-content: center;
      color: #fff; font-size: 0.75rem; font-weight: 600; opacity: 0; transition: opacity 0.2s; cursor: pointer;
    }
    .avatar-wrap:hover .avatar-overlay { opacity: 1; }
    .user-quick { text-align: center; }
    .user-quick h2 { color: #fff; font-size: 1.1rem; font-weight: 700; margin: 0 0 6px; }
    .rating-row { display: flex; align-items: center; gap: 4px; justify-content: center; }
    .stars { color: #f59e0b; font-size: 0.9rem; }
    .rating-num { color: #fff; font-weight: 600; font-size: 0.9rem; }
    .rating-count { color: rgba(255,255,255,0.3); font-size: 0.8rem; }
    .online-dot { color: #10b981; font-size: 0.8rem; font-weight: 500; }
    .days-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 6px; }
    .day-toggle {
      padding: 6px; text-align: center; border-radius: 8px; font-size: 0.75rem;
      font-weight: 600; cursor: pointer; color: rgba(255,255,255,0.4);
      border: 1px solid rgba(255,255,255,0.08); transition: all 0.15s;
    }
    .day-toggle.active { background: rgba(108,99,255,0.2); color: #a78bfa; border-color: rgba(108,99,255,0.4); }
    .edit-form { display: flex; flex-direction: column; gap: 14px; }
    .field-row { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; }
    .field { display: flex; flex-direction: column; gap: 6px; }
    label { color: rgba(255,255,255,0.6); font-size: 0.82rem; font-weight: 500; }
    input, textarea, select {
      background: rgba(255,255,255,0.05); border: 1px solid rgba(255,255,255,0.1);
      border-radius: 8px; padding: 10px 14px; color: #fff; font-size: 0.9rem;
      outline: none; transition: border-color 0.2s; width: 100%; box-sizing: border-box;
    }
    input:focus, textarea:focus { border-color: #6c63ff; }
    textarea { resize: vertical; font-family: inherit; }
    .skill-chips { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 12px; min-height: 32px; }
    .skill-tag {
      display: flex; align-items: center; gap: 6px; padding: 5px 10px;
      border-radius: 20px; font-size: 0.82rem; font-weight: 500;
    }
    .skill-tag.offered { background: rgba(16,185,129,0.15); color: #10b981; border: 1px solid rgba(16,185,129,0.3); }
    .skill-tag.wanted  { background: rgba(108,99,255,0.15); color: #a78bfa; border: 1px solid rgba(108,99,255,0.3); }
    .level-badge {
      font-size: 0.7rem; background: rgba(255,255,255,0.1);
      padding: 1px 6px; border-radius: 10px; color: rgba(255,255,255,0.5);
    }
    .remove-btn {
      background: none; border: none; color: currentColor; cursor: pointer;
      font-size: 1rem; line-height: 1; opacity: 0.6; padding: 0 2px;
    }
    .remove-btn:hover { opacity: 1; }
    .add-skill-row { display: flex; gap: 8px; align-items: center; }
    .skill-input { flex: 1; }
    .level-select { width: 130px; flex-shrink: 0; }
    .add-btn {
      padding: 9px 16px; border-radius: 8px; border: none; cursor: pointer;
      font-weight: 600; font-size: 0.85rem; white-space: nowrap; transition: opacity 0.2s;
    }
    .add-btn.green  { background: rgba(16,185,129,0.2); color: #10b981; border: 1px solid rgba(16,185,129,0.3); }
    .add-btn.purple { background: rgba(108,99,255,0.2); color: #a78bfa; border: 1px solid rgba(108,99,255,0.3); }
    .add-btn:hover { opacity: 0.8; }
    .save-row { display: flex; justify-content: flex-end; align-items: center; gap: 16px; margin-top: 4px; }
    .success-msg { color: #10b981; font-size: 0.9rem; }
    .err-msg { color: #ef4444; font-size: 0.9rem; }
    .save-btn {
      background: linear-gradient(135deg, #6c63ff, #a78bfa); border: none;
      border-radius: 10px; padding: 11px 28px; color: #fff;
      font-size: 0.95rem; font-weight: 600; cursor: pointer; transition: opacity 0.2s;
    }
    .save-btn:hover { opacity: 0.9; }
    .save-btn:disabled { opacity: 0.6; cursor: not-allowed; }
    @media (max-width: 768px) {
      .profile-grid { grid-template-columns: 1fr; }
      .field-row { grid-template-columns: 1fr; }
    }
  `]
})
export class MyProfileComponent implements OnInit {
  user: any = null;
  basicForm: FormGroup;
  skillsOffered: any[] = [];
  skillsWanted:  any[] = [];
  availability:  any[] = [];
  newOfferedSkill = '';
  newOfferedLevel = 'Intermediate';
  newWantedSkill  = '';
  newWantedLevel  = 'Beginner';
  levels = ['Beginner','Intermediate','Advanced','Expert'];
  allDays = ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];
  previewAvatar: string | null = null;
  avatarFile: File | null = null;
  saving = false;
  saveSuccess = false;
  saveError = '';

  constructor(private auth: AuthService, private api: ApiService, private fb: FormBuilder) {
    this.basicForm = this.fb.group({
      name:     ['', Validators.required],
      bio:      [''],
      location: ['']
    });
  }

  ngOnInit(): void {
    this.auth.getMe().subscribe((res: any) => {
      this.user = res.user;
      this.basicForm.patchValue({ name: res.user.name, bio: res.user.bio, location: res.user.location });
      this.skillsOffered = [...(res.user.skills_offered || [])];
      this.skillsWanted  = [...(res.user.skills_wanted  || [])];
      this.availability  = [...(res.user.availability   || [])];
    });
  }

  getStars(rating: number = 0): string {
    return '★'.repeat(Math.round(rating)) + '☆'.repeat(5 - Math.round(rating));
  }

  isAvailable(day: string): boolean {
    return this.availability.some(a => a.day === day);
  }

  toggleDay(day: string): void {
    const idx = this.availability.findIndex(a => a.day === day);
    if (idx >= 0) this.availability.splice(idx, 1);
    else this.availability.push({ day, startTime: '09:00', endTime: '17:00' });
  }

  addSkill(type: 'offered' | 'wanted'): void {
    const name  = type === 'offered' ? this.newOfferedSkill.trim() : this.newWantedSkill.trim();
    const level = type === 'offered' ? this.newOfferedLevel : this.newWantedLevel;
    if (!name) return;
    if (type === 'offered') { this.skillsOffered.push({ name, level }); this.newOfferedSkill = ''; }
    else                    { this.skillsWanted.push({ name, level });  this.newWantedSkill  = ''; }
  }

  removeSkill(type: 'offered' | 'wanted', i: number): void {
    if (type === 'offered') this.skillsOffered.splice(i, 1);
    else                    this.skillsWanted.splice(i, 1);
  }

  onAvatarChange(event: any): void {
    const file = event.target.files[0];
    if (!file) return;
    this.avatarFile = file;
    const reader = new FileReader();
    reader.onload = (e: any) => this.previewAvatar = e.target.result;
    reader.readAsDataURL(file);
  }

  saveProfile(): void {
    if (this.basicForm.invalid) return;
    this.saving = true;
    this.saveSuccess = false;
    this.saveError = '';

    const formData = new FormData();
    const { name, bio, location } = this.basicForm.value;
    formData.append('name', name);
    formData.append('bio', bio || '');
    formData.append('location', location || '');
    formData.append('skills_offered', JSON.stringify(this.skillsOffered));
    formData.append('skills_wanted',  JSON.stringify(this.skillsWanted));
    formData.append('availability',   JSON.stringify(this.availability));
    if (this.avatarFile) formData.append('avatar', this.avatarFile);

    this.api.updateProfile(formData).subscribe({
      next: (res: any) => {
        this.auth.updateCurrentUser(res.user);
        this.user = res.user;
        this.saving = false;
        this.saveSuccess = true;
        setTimeout(() => this.saveSuccess = false, 3000);
      },
      error: (err) => {
        this.saveError = err.error?.message || 'Failed to save';
        this.saving = false;
      }
    });
  }
}
