import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { ProfileService } from '../../services/profile.service';
import { FavoritesService } from '../../services/favorites.service';
import { Observable } from 'rxjs';
import { switchMap, tap } from 'rxjs/operators';
import { UserProfile } from '../../interfaces/book.interface';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './profile.component.html',
  styleUrls: ['./profile.component.css']
})
export class ProfileComponent implements OnInit {
   private authService = inject(AuthService);
  private profileService = inject(ProfileService);
  private favoritesService = inject(FavoritesService);
  private router = inject(Router);
 
  user$ = this.authService.currentUser$;
  profile$!: Observable<UserProfile | null>;
  favoritesCount$ = this.favoritesService.getFavoritesCount();
  
  uploadingPicture = false;
  uploadError = '';
  uploadSuccess = false;

  ngOnInit() {
    this.loadProfile();
  }

  loadProfile() {
    this.profile$ = this.user$.pipe(
      switchMap(user => {
        if (user) {
          console.log('Loading profile for user:', user.uid);
          return this.profileService.getUserProfile(user.uid).pipe(
            tap(profile => {
              console.log('Profile loaded:', profile);
            })
          );
        }
        return [];
      })
    );
  }

  onFileSelected(event: Event) {
    const input = event.target as HTMLInputElement;
    if (!input.files || input.files.length === 0) {
      return;
    }

    const file = input.files[0];
    
    console.log('File selected:', file.name, file.type, file.size);
    
    this.uploadError = '';
    this.uploadSuccess = false;
    this.uploadingPicture = true;

    this.profileService.uploadProfilePicture(file).subscribe({
      next: (url) => {
        console.log('Upload successful! URL:', url);
        this.uploadingPicture = false;
        this.uploadSuccess = true;
 
        setTimeout(() => {
          this.loadProfile();
          this.uploadSuccess = false;
        }, 1000);
      },
      error: (error) => {
        console.error('Upload failed:', error);
        this.uploadError = error.message;
        this.uploadingPicture = false;
      }
    });
  }

  deleteProfilePicture() {
    if (!confirm('Delete profile picture?')) {
      return;
    }

    this.profileService.deleteProfilePicture().subscribe({
      next: () => {
        console.log('Picture deleted');
        this.loadProfile();
      },
      error: (error) => {
        console.error('Delete failed:', error);
        alert('Failed to delete picture: ' + error.message);
      }
    });
  }

  logout() {
    this.authService.logout().subscribe(() => {
      this.router.navigate(['/login']);
    });
  }
}