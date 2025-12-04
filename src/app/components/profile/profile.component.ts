import { Component, inject, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { User } from '@angular/fire/auth';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './profile.component.html',
  styleUrls: ['./profile.component.css']
})
export class ProfileComponent implements OnInit, OnDestroy {
  user: User | null = null;
  loading = true;
  private userSubscription?: Subscription;

  private authService = inject(AuthService);
  private router = inject(Router);

  ngOnInit() {
    this.userSubscription = this.authService.currentUser$.subscribe({
      next: (user: User | null) => {
        this.user = user;
        this.loading = false;
      },
      error: (error) => {
        console.error('Error getting user:', error);
        this.loading = false;
        this.user = null;
      }
    });
  }

  logout() {
    this.authService.logout().subscribe({
      next: () => {
        this.router.navigate(['/login']);
      },
      error: (err: any) => {
        console.error('logout error:', err);
        this.router.navigate(['/login']);
      }
    });
  }

  ngOnDestroy() {
    if (this.userSubscription) {
      this.userSubscription.unsubscribe();
    }
  }
}