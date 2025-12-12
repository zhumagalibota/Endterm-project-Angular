import { Injectable, inject } from '@angular/core';
import { 
  Firestore, 
  doc, 
  setDoc, 
  getDoc, 
  updateDoc,
  arrayUnion,
  arrayRemove
} from '@angular/fire/firestore';
import { AuthService } from './auth.service';
import { BehaviorSubject, Observable, combineLatest } from 'rxjs';
import { map, take } from 'rxjs/operators';

 
@Injectable({
  providedIn: 'root'  
})
export class FavoritesService {
   
  private firestore = inject(Firestore);
  private authService = inject(AuthService);
 
  private readonly STORAGE_KEY = 'favorites';
 
  private favoritesSubject = new BehaviorSubject<string[]>(
    this.loadFromLocalStorage()
  );
 
  favorites$: Observable<string[]> = this.favoritesSubject.asObservable();

  
  constructor() {
     this.authService.currentUser$.subscribe(user => {
      if (user) {
         this.loadFromFirestoreAndMerge(user.uid);
      } else {
         this.favoritesSubject.next(this.loadFromLocalStorage());
      }
    });
  }

    
  async addFavorite(itemId: string): Promise<void> {
     const user = await this.authService.currentUser$.pipe(take(1)).toPromise();

    if (user) {
        
       const currentFavorites = this.favoritesSubject.value;
      if (currentFavorites.includes(itemId)) {
        return;  
      }

      try { 
        const userDocRef = doc(this.firestore, 'users', user.uid);
 
        await updateDoc(userDocRef, {
          favorites: arrayUnion(itemId),
          updatedAt: new Date()  
        });

         await this.loadFromFirestore(user.uid);

      } catch (error) {
        console.error('Error adding favorite to Firestore:', error);
         this.addToLocalStorage(itemId);
      }

    } else {
       this.addToLocalStorage(itemId);
    }
  }
 
  async removeFavorite(itemId: string): Promise<void> {
    const user = await this.authService.currentUser$.pipe(take(1)).toPromise();

    if (user) {
       
      try {
        const userDocRef = doc(this.firestore, 'users', user.uid);
 
        await updateDoc(userDocRef, {
          favorites: arrayRemove(itemId),
          updatedAt: new Date()
        });
 
        await this.loadFromFirestore(user.uid);

      } catch (error) {
        console.error('Error removing favorite from Firestore:', error);
         
        this.removeFromLocalStorage(itemId);
      }

    } else { 
      this.removeFromLocalStorage(itemId);
    }
  }
 
  isFavorite(itemId: string): Observable<boolean> {
    return this.favorites$.pipe(
      map(favorites => favorites.includes(itemId))
    );
  }

   
  getFavoritesCount(): Observable<number> {
    return this.favorites$.pipe(
      map(favorites => favorites.length)
    );
  }
 
  private loadFromLocalStorage(): string[] {
    try { 
      const stored = localStorage.getItem(this.STORAGE_KEY);
      
      if (stored) { 
        const parsed = JSON.parse(stored);
         
        if (Array.isArray(parsed)) {
          return parsed;
        }
      }
    } catch (error) {
      console.error('Error loading favorites from localStorage:', error);
    }
     
    return [];
  }

  
  private saveToLocalStorage(favorites: string[]): void {
    try {
     
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(favorites));
    } catch (error) {
      console.error('Error saving favorites to localStorage:', error);
    }
  }

  
  private addToLocalStorage(itemId: string): void {
    const currentFavorites = this.favoritesSubject.value;
    
     if (!currentFavorites.includes(itemId)) {
       const updatedFavorites = [...currentFavorites, itemId];
      
       this.saveToLocalStorage(updatedFavorites);
      
       this.favoritesSubject.next(updatedFavorites);
    }
  }

   
  private removeFromLocalStorage(itemId: string): void {
    const currentFavorites = this.favoritesSubject.value;
    
     const updatedFavorites = currentFavorites.filter(id => id !== itemId);
    
     this.saveToLocalStorage(updatedFavorites);
    
     this.favoritesSubject.next(updatedFavorites);
  }

   
  private async loadFromFirestore(uid: string): Promise<void> {
    try {
       const userDocRef = doc(this.firestore, 'users', uid);
      
       const docSnap = await getDoc(userDocRef);

      if (docSnap.exists()) {
         const data = docSnap.data();
        const favorites = data['favorites'] || [];
        
         this.favoritesSubject.next(favorites);
      } else {
         this.favoritesSubject.next([]);
      }

    } catch (error) {
      console.error('Error loading favorites from Firestore:', error);
    }
  }

  
  private async loadFromFirestoreAndMerge(uid: string): Promise<void> {
    try {
       const localFavorites = this.loadFromLocalStorage();

       const userDocRef = doc(this.firestore, 'users', uid);
      
       const docSnap = await getDoc(userDocRef);

      let cloudFavorites: string[] = [];

      if (docSnap.exists()) {
         const data = docSnap.data();
        cloudFavorites = data['favorites'] || [];
      }
 
      const mergedFavorites = Array.from(
        new Set([...localFavorites, ...cloudFavorites])
      );

       if (mergedFavorites.length > 0) {
        await setDoc(userDocRef, {
          uid: uid,
          favorites: mergedFavorites,
          updatedAt: new Date()
        }, { merge: true }); 
      }

       localStorage.removeItem(this.STORAGE_KEY);

       this.favoritesSubject.next(mergedFavorites);

    } catch (error) {
      console.error('Error merging favorites:', error);
      
       await this.loadFromFirestore(uid);
    }
  }
 
  async clearAllFavorites(): Promise<void> {
    const user = await this.authService.currentUser$.pipe(take(1)).toPromise();

    if (user) {
       try {
        const userDocRef = doc(this.firestore, 'users', user.uid);
        await updateDoc(userDocRef, {
          favorites: [],
          updatedAt: new Date()
        });
        this.favoritesSubject.next([]);
      } catch (error) {
        console.error('Error clearing Firestore favorites:', error);
      }
    } else {
       localStorage.removeItem(this.STORAGE_KEY);
      this.favoritesSubject.next([]);
    }
  }
}