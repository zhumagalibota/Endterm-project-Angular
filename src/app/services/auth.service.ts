import { Injectable, inject } from '@angular/core';
import { 
  Auth, 
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword, 
  signOut, 
  user,
  User
} from '@angular/fire/auth';
import { Observable, from } from 'rxjs';
import { map } from 'rxjs/operators';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private auth: Auth = inject(Auth);
  
  // Changed from authState() to user()
  currentUser$ = user(this.auth);

  signup(email: string, password: string): Observable<User> {
    return from(
      createUserWithEmailAndPassword(this.auth, email, password)
        .then((userCredential) => userCredential.user)
        .catch((error: any) => {
          throw this.handleError(error);
        })
    );
  }

  login(email: string, password: string): Observable<User> {
    return from(
      signInWithEmailAndPassword(this.auth, email, password)
        .then((userCredential) => userCredential.user)
        .catch((error: any) => {
          throw this.handleError(error);
        })
    );
  }

  logout(): Observable<void> {
    return from(signOut(this.auth));
  }

  private handleError(error: any): string {
    let message = 'an error occurred';
    
    switch (error.code) {
      case 'auth/email-already-in-use':
        message = 'email already in use';
        break;
      case 'auth/invalid-email':
        message = 'invalid email address';
        break;
      case 'auth/weak-password':
        message = 'password too weak';
        break;
      case 'auth/user-not-found':
        message = 'user not found';
        break;
      case 'auth/wrong-password':
        message = 'incorrect password';
        break;
      case 'auth/invalid-credential':
        message = 'invalid credentials';
        break;
      default:
        message = error.message || 'authentication failed';
    }
    
    return message;
  }
}