import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-about',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './about.component.html',
  styleUrls: ['./about.component.css']
})
export class AboutComponent {
  title = 'ReadFree Library';
  subtitle = 'Your gateway to unlimited free reading';
  mission = 'We believe knowledge should be free and accessible to everyone. Browse thousands of books and read them directly in your browser - no downloads, no fees, just pure reading pleasure.';
  
  photoUrl = 'https://images.unsplash.com/photo-1507842217343-583bb7270b66?w=500&h=600&fit=crop';
  
  likes = 0;
  showThankYouMessage = false;
  subscribed = false;
  isSubscribeDisabled = false;
  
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