import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { ProfileService } from '../../services/profile.service';
import { switchMap } from 'rxjs/operators';


@Component({
  selector: 'app-signup',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './signup.component.html',
  styleUrls: ['./signup.component.css']
})
export class SignupComponent {
 
  email = '';
  password = '';
  confirmPassword = '';
 
  loading = false;    
  error = '';         
  
  showPassword = false;
  showConfirmPassword = false;

  private authService = inject(AuthService);
  private profileService = inject(ProfileService);
  private router = inject(Router);

  signup() {
    this.error = '';

    if (this.password !== this.confirmPassword) {
      this.error = 'passwords do not match';
      return; 
    }

    this.loading = true;

    this.authService.signup(this.email, this.password).pipe(
  
      switchMap(userCredential => {
        return this.profileService.initializeUserProfile(
          userCredential.user.uid,
          userCredential.user.email
        );
      })
    ).subscribe({
   
      next: () => {
       
        this.router.navigate(['/profile']);
      },
     
      error: (err) => {
      
        this.error = err.message;
        
       
        this.loading = false;
      }
    });
  }


  togglePasswordVisibility() {
    this.showPassword = !this.showPassword;
  }

  toggleConfirmPasswordVisibility() {
    this.showConfirmPassword = !this.showConfirmPassword;
  }

  getPasswordStrength(): 'weak' | 'medium' | 'strong' {
    if (this.password.length < 8) {
      return 'weak';
    }
    
    const hasSpecial = /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(this.password);
    const hasNumber = /[0-9]/.test(this.password);
    
    if (hasSpecial && hasNumber) {
      return 'strong';
    }
    
    return 'medium';
  }
}