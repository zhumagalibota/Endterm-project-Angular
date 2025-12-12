import { Injectable, inject } from '@angular/core';
import { Auth, authState } from '@angular/fire/auth';
import { 
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  User
} from '@angular/fire/auth';
import { Observable, from, throwError } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
 
@Injectable({
  providedIn: 'root'  
})
export class AuthService {
 
  private auth = inject(Auth);

 
  currentUser$: Observable<User | null> = authState(this.auth);

 
  signup(email: string, password: string): Observable<any> {
    
    const passwordValidation = this.validatePassword(password);
   
    if (!passwordValidation.valid) {
      return throwError(() => new Error(passwordValidation.error || 'invalid password'));
    }

   
    return from(
      createUserWithEmailAndPassword(this.auth, email, password)
    ).pipe(
       catchError((error) => this.handleAuthError(error))
    );
  }
 
  login(email: string, password: string): Observable<any> {
     return from(
      signInWithEmailAndPassword(this.auth, email, password)
    ).pipe(
       catchError((error) => this.handleAuthError(error))
    );
  }

 
  logout(): Observable<void> {
    return from(signOut(this.auth)).pipe(
      catchError((error) => {
        console.error('Logout error:', error);
        return throwError(() => new Error('failed to logout'));
      })
    );
  }

   
  validatePassword(password: string): { valid: boolean; error?: string } {
 
    if (password.length < 8) {
      return { 
        valid: false, 
        error: 'password must be at least 8 characters' 
      };
    }
 
    const hasSpecialChar = /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password);
    if (!hasSpecialChar) {
      return { 
        valid: false, 
        error: 'password must contain at least one special character (!@#$%^&*)' 
      };
    }

   
    const hasNumber = /[0-9]/.test(password);
    if (!hasNumber) {
      return { 
        valid: false, 
        error: 'password must contain at least one number' 
      };
    }

     return { valid: true };
  }

  
  private handleAuthError(error: any): Observable<never> {
    console.error('Auth error:', error);
 
    let errorMessage = 'authentication failed';

    switch (error.code) {
      case 'auth/email-already-in-use':
        errorMessage = 'email is already registered';
        break;
      case 'auth/invalid-email':
        errorMessage = 'invalid email format';
        break;
      case 'auth/weak-password':
        errorMessage = 'password is too weak';
        break;
      case 'auth/user-not-found':
        errorMessage = 'email not found';
        break;
      case 'auth/wrong-password':
        errorMessage = 'incorrect password';
        break;
      case 'auth/invalid-credential':
        errorMessage = 'invalid email or password';
        break;
      case 'auth/too-many-requests':
        errorMessage = 'too many attempts. try again later';
        break;
      default:
        errorMessage = error.message || 'authentication failed';
    }
 
    return throwError(() => new Error(errorMessage));
  }
}