import { Injectable, inject } from '@angular/core';
import { 
  Firestore, 
  doc, 
  setDoc, 
  getDoc,
  updateDoc
} from '@angular/fire/firestore';
import { AuthService } from './auth.service';
import { Observable, from, throwError } from 'rxjs';
import { switchMap, map, take } from 'rxjs/operators';
import { UserProfile } from '../interfaces/book.interface';

 
@Injectable({
  providedIn: 'root'
})
export class ProfileService {
  private firestore = inject(Firestore);
  private authService = inject(AuthService);

  
  uploadProfilePicture(file: File): Observable<string> {
    console.log('=== UPLOAD STARTED ===');
    console.log('File:', file.name, file.type, Math.round(file.size / 1024) + 'KB');

    return this.authService.currentUser$.pipe(
      take(1),
      switchMap(user => {
        if (!user) {
          return throwError(() => new Error('You must be logged in'));
        }

         const validTypes = ['image/jpeg', 'image/jpg', 'image/png'];
        if (!validTypes.includes(file.type)) {
          return throwError(() => new Error('Only .jpg and .png files allowed'));
        }

         const maxSize = 5 * 1024 * 1024;
        if (file.size > maxSize) {
          return throwError(() => new Error('File must be under 5MB'));
        }

        console.log('Compressing image...');

         return from(this.compressAndConvertToBase64(file)).pipe(
          switchMap(base64String => {
            console.log('Compression complete. Base64 length:', base64String.length);
            console.log('Estimated size:', Math.round(base64String.length * 0.75 / 1024) + 'KB');

             const estimatedSize = base64String.length * 0.75;  
            if (estimatedSize > 900000) {  
              return throwError(() => new Error('Image too large after compression. Try a smaller image.'));
            }

             console.log('Saving to Firestore...');
            return this.saveProfilePictureBase64(user.uid, base64String, file.type);
          })
        );
      })
    );
  }

  
  private compressAndConvertToBase64(file: File): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      
      reader.onload = (e) => {
        const img = new Image();
        
        img.onload = () => {
          console.log('Original size:', img.width, 'x', img.height);
          
           let width = img.width;
          let height = img.height;
          const maxSize = 800;

          if (width > height) {
            if (width > maxSize) {
              height = (height * maxSize) / width;
              width = maxSize;
            }
          } else {
            if (height > maxSize) {
              width = (width * maxSize) / height;
              height = maxSize;
            }
          }

          console.log('Compressed size:', Math.round(width), 'x', Math.round(height));

           const canvas = document.createElement('canvas');
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          
          if (!ctx) {
            reject(new Error('Failed to get canvas context'));
            return;
          }

           ctx.drawImage(img, 0, 0, width, height);
           
          const dataURL = canvas.toDataURL('image/jpeg', 0.8);
          
           const base64String = dataURL.split(',')[1];
          
          resolve(base64String);
        };

        img.onerror = () => {
          reject(new Error('Failed to load image'));
        };

        img.src = e.target?.result as string;
      };

      reader.onerror = () => {
        reject(new Error('Failed to read file'));
      };

      reader.readAsDataURL(file);
    });
  }
 
  private saveProfilePictureBase64(uid: string, base64String: string, mimeType: string): Observable<string> {
    const userDocRef = doc(this.firestore, 'users', uid);
     
    const dataURL = `data:${mimeType};base64,${base64String}`;
    
    return from(setDoc(userDocRef, {
      profilePictureUrl: dataURL,   
      updatedAt: new Date()
    }, { merge: true })).pipe(
      map(() => {
        console.log('Saved to Firestore successfully');
        console.log('=== UPLOAD COMPLETE ===');
        return dataURL;
      })
    );
  }
 
  deleteProfilePicture(): Observable<void> {
    return this.authService.currentUser$.pipe(
      take(1),
      switchMap(user => {
        if (!user) {
          return throwError(() => new Error('Not logged in'));
        }

        const userDocRef = doc(this.firestore, 'users', user.uid);
        
        return from(updateDoc(userDocRef, {
          profilePictureUrl: null,
          updatedAt: new Date()
        }));
      })
    );
  }

   
  getUserProfile(uid: string): Observable<UserProfile | null> {
    const userDocRef = doc(this.firestore, 'users', uid);
    
    return from(getDoc(userDocRef)).pipe(
      map(docSnap => {
        if (docSnap.exists()) {
          const data = docSnap.data();
          return {
            uid: data['uid'],
            email: data['email'],
            favorites: data['favorites'] || [],
            profilePictureUrl: data['profilePictureUrl'],  
            createdAt: data['createdAt']?.toDate() || new Date(),
            updatedAt: data['updatedAt']?.toDate() || new Date()
          } as UserProfile;
        }
        return null;
      })
    );
  }
 
  initializeUserProfile(uid: string, email: string): Observable<void> {
    const userDocRef = doc(this.firestore, 'users', uid);
    
    const initialProfile: UserProfile = {
      uid,
      email,
      favorites: [],
      createdAt: new Date(),
      updatedAt: new Date()
    };
    
    return from(setDoc(userDocRef, initialProfile));
  }
}
 