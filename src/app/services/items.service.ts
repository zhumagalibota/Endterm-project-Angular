import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

export interface Book {
  key: string;
  title: string;
  author_name?: string[];
  first_publish_year?: number;
  cover_i?: number;
  edition_count?: number;
  subject?: string[];
  isbn?: string[];
  publisher?: string[];
  language?: string[];
  number_of_pages_median?: number;
}

export interface BookDetails {
  key: string;
  title: string;
  description?: string | { value: string };
  authors?: Array<{ author: { key: string }; name?: string }>;
  covers?: number[];
  subjects?: string[];
  first_publish_date?: string;
  number_of_pages?: number;
  publishers?: string[];
  isbn_13?: string[];
  isbn_10?: string[];
  physical_format?: string;
  subtitle?: string;
}

@Injectable({
  providedIn: 'root'
})
export class ItemsService {
  private searchApiUrl = 'https://openlibrary.org/search.json';
  private worksApiUrl = 'https://openlibrary.org/works';

  constructor(private http: HttpClient) {}


  getItems(query?: string, page: number = 1): Observable<Book[]> {
    const limit = 20;
    const offset = (page - 1) * limit;
    const searchQuery = query && query.trim() ? query.trim() : 'fiction';
    const url = `${this.searchApiUrl}?q=${encodeURIComponent(searchQuery)}&limit=${limit}&offset=${offset}`;
    
    return this.http.get<any>(url).pipe(
      map(response => {
        return response.docs.map((doc: any) => ({
          key: doc.key,
          title: doc.title,
          author_name: doc.author_name,
          first_publish_year: doc.first_publish_year,
          cover_i: doc.cover_i,
          edition_count: doc.edition_count,
          subject: doc.subject,
          isbn: doc.isbn,
          publisher: doc.publisher,
          language: doc.language,
          number_of_pages_median: doc.number_of_pages_median
        }));
      })
    );
  }


  getItemById(id: string): Observable<BookDetails> {
    const workKey = id.startsWith('/works/') ? id : `/works/${id}`;
    const url = `https://openlibrary.org${workKey}.json`;
    
    return this.http.get<BookDetails>(url).pipe(
      map(book => {
        return {
          ...book,
          key: workKey,
          description: typeof book.description === 'object' 
            ? book.description.value 
            : book.description
        };
      })
    );
  }
}