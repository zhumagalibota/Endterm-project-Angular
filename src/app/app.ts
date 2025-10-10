import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { BooksListComponent } from './books-list/books-list.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, FormsModule, BooksListComponent],
  templateUrl: './app.html',
  styleUrls: ['./app.css']
})
export class AppComponent {
  title = 'ReadFree Library';
  subtitle = 'Your gateway to unlimited free reading';
  companyName = 'ReadFree Online Library';
  mission = 'We believe knowledge should be free and accessible to everyone. Browse thousands of books and read them directly in your browser - no downloads, no fees, just pure reading pleasure.';
  
  photoUrl = 'https://images.unsplash.com/photo-1507842217343-583bb7270b66?w=500&h=600&fit=crop';
  isSubscribeDisabled = false;
  likes = 0;
  
  showThankYouMessage = false;
  subscribed = false;
  
  visitorName = '';
  visitorEmail = '';
  
  incrementLikes() {
    this.likes++;
  }
  
  toggleThankYouMessage() {
    this.showThankYouMessage = !this.showThankYouMessage;
  }
  
  subscribe() {
    if (this.visitorEmail.trim() !== '') {
      this.subscribed = true;
      this.isSubscribeDisabled = true;
    }
  }
  
  resetSubscription() {
    this.subscribed = false;
    this.visitorEmail = '';
    this.isSubscribeDisabled = false;
  }
}