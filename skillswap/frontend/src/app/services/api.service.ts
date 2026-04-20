// src/app/services/api.service.ts
import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

@Injectable({ providedIn: 'root' })
export class ApiService {
  private api = environment.apiUrl;
  constructor(private http: HttpClient) {}

  // ── Users ─────────────────────────────────────────────
  getProfile(id: string): Observable<any> {
    return this.http.get(`${this.api}/users/profile/${id}`);
  }
  updateProfile(data: FormData | any): Observable<any> {
    return this.http.put(`${this.api}/users/profile`, data);
  }
  searchUsers(skill: string, level?: string): Observable<any> {
    let params = new HttpParams().set('skill', skill);
    if (level) params = params.set('level', level);
    return this.http.get(`${this.api}/users/search`, { params });
  }
  getNotifications(): Observable<any> {
    return this.http.get(`${this.api}/users/notifications`);
  }
  markNotificationsRead(): Observable<any> {
    return this.http.put(`${this.api}/users/notifications/read`, {});
  }

  // ── Matches ───────────────────────────────────────────
  getMatches(): Observable<any> {
    return this.http.get(`${this.api}/matches`);
  }
  getSuggestions(): Observable<any> {
    return this.http.get(`${this.api}/matches/suggestions`);
  }

  // ── Swaps ─────────────────────────────────────────────
  sendSwapRequest(data: any): Observable<any> {
    return this.http.post(`${this.api}/swaps`, data);
  }
  getMySwaps(): Observable<any> {
    return this.http.get(`${this.api}/swaps`);
  }
  respondToSwap(id: string, status: string): Observable<any> {
    return this.http.put(`${this.api}/swaps/${id}/respond`, { status });
  }
  completeSwap(id: string): Observable<any> {
    return this.http.put(`${this.api}/swaps/${id}/complete`, {});
  }
  cancelSwap(id: string): Observable<any> {
    return this.http.delete(`${this.api}/swaps/${id}`);
  }

  // ── Messages ──────────────────────────────────────────
  sendMessage(data: any): Observable<any> {
    return this.http.post(`${this.api}/messages`, data);
  }
  getConversation(userId: string): Observable<any> {
    return this.http.get(`${this.api}/messages/${userId}`);
  }
  getThreads(): Observable<any> {
    return this.http.get(`${this.api}/messages/threads`);
  }

  // ── Ratings ───────────────────────────────────────────
  submitRating(data: any): Observable<any> {
    return this.http.post(`${this.api}/ratings`, data);
  }
  getUserRatings(userId: string): Observable<any> {
    return this.http.get(`${this.api}/ratings/${userId}`);
  }
}
