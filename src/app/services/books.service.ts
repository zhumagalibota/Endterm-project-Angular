import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class BooksService {
  private apiUrl = 'https://openlibrary.org/subjects/science_fiction.json?limit=20';

  constructor(private http: HttpClient) {}

  getPopularBooks(): Observable<any> {
    return this.http.get<any>(this.apiUrl);
  }
}