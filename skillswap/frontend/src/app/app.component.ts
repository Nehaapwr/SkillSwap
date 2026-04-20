// src/app/app.component.ts
import { Component, OnInit, OnDestroy } from '@angular/core';
import { RouterOutlet, Router, NavigationEnd } from '@angular/router';
import { CommonModule } from '@angular/common';
import { filter } from 'rxjs/operators';
import { AuthService } from './services/auth.service';
import { SocketService } from './services/socket.service';
import { NavbarComponent } from './components/shared/navbar/navbar.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, CommonModule, NavbarComponent],
  template: `
    <div class="app-wrapper">
      <app-navbar *ngIf="showNav"></app-navbar>
      <main [class.with-nav]="showNav">
        <router-outlet></router-outlet>
      </main>
    </div>
  `,
  styles: [`
    .app-wrapper { min-height: 100vh; background: #0f1117; }
    main { transition: padding 0.3s; }
    main.with-nav { padding-top: 64px; }
  `]
})
export class AppComponent implements OnInit, OnDestroy {
  showNav = false;

  constructor(
    private auth: AuthService,
    private socket: SocketService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.router.events.pipe(filter(e => e instanceof NavigationEnd)).subscribe((e: any) => {
      this.showNav = !['/login', '/register'].includes(e.url);
    });
    this.auth.currentUser$.subscribe(user => {
      if (user) this.socket.connect(user._id);
      else this.socket.disconnect();
    });
  }

  ngOnDestroy(): void { this.socket.disconnect(); }
}
