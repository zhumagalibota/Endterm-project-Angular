import { ApplicationConfig, isDevMode } from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { provideFirebaseApp, initializeApp } from '@angular/fire/app';
import { provideAuth, getAuth } from '@angular/fire/auth';
import { provideFirestore, getFirestore } from '@angular/fire/firestore';
import { provideServiceWorker } from '@angular/service-worker';
import { provideStore } from '@ngrx/store';
import { provideEffects } from '@ngrx/effects';
import { provideStoreDevtools } from '@ngrx/store-devtools';
import { environment } from '../environments/environment';
import { routes } from './app.routes';
import { itemsReducer } from './items/state/items.reducer';
import { ItemsEffects } from './items/state/items.effects';
 
export const appConfig: ApplicationConfig = {
  providers: [
     provideRouter(routes),
    
     provideHttpClient(),
    
     provideFirebaseApp(() => {
      console.log('Initializing Firebase...');
      const app = initializeApp(environment.firebase);
      console.log('Firebase initialized');
      return app;
    }),
    
     provideAuth(() => {
      console.log('Initializing Firebase Auth...');
      const auth = getAuth();
      console.log('Firebase Auth ready');
      return auth;
    }),
    
     provideFirestore(() => {
      console.log('Initializing Firestore...');
      const firestore = getFirestore();
      console.log('Firestore ready');
      return firestore;
    }),
    
 
    provideStore({ items: itemsReducer }),
    provideEffects([ItemsEffects]),
    provideStoreDevtools({ 
      maxAge: 25, 
      logOnly: !isDevMode() 
    }),
    
    provideServiceWorker('ngsw-worker.js', {
      enabled: !isDevMode(),
      registrationStrategy: 'registerWhenStable:30000'
    })
  ]
};
