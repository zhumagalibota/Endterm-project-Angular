import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { map, catchError, retry } from 'rxjs/operators';
import { Book, BookDetails, PaginationParams, SearchResponse } from '../interfaces/book.interface';

 
@Injectable({
  providedIn: 'root'
})
export class ItemsService {
   
  private http = inject(HttpClient);
 
  private readonly SEARCH_API = 'https://openlibrary.org/search.json';
  private readonly WORKS_API = 'https://openlibrary.org/works';
  
  
  getItems(
    query?: string, 
    paginationParams?: PaginationParams
  ): Observable<{ books: Book[], total: number }> {
    
    
    const page = paginationParams?.page || 1;
    const itemsPerPage = paginationParams?.itemsPerPage || 20;
    
    const offset = (page - 1) * itemsPerPage;
    
    
    const searchQuery = query && query.trim() ? query.trim() : 'fiction';
    
    
    let params = new HttpParams()
      .set('q', searchQuery)               
      .set('limit', itemsPerPage.toString())   
      .set('offset', offset.toString());        
     
    return this.http.get<SearchResponse>(this.SEARCH_API, { params }).pipe(
      
      map(response => {
         
        const books: Book[] = response.docs.map((doc: any) => ({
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
        
        
        return {
          books,
          total: response.numFound || response.num_found || 0
        };
      }),
      
     
      retry(1),
      
      
      catchError(error => {
        console.error('Error fetching books:', error);
        
         let errorMessage = 'Failed to load books. Please try again.';
        
        if (error.status === 0) {
          errorMessage = 'No internet connection. Please check your network.';
        } else if (error.status === 404) {
          errorMessage = 'Books not found.';
        } else if (error.status === 500) {
          errorMessage = 'Server error. Please try again later.';
        }
        
         return throwError(() => new Error(errorMessage));
      })
    );
  }

 
  getItemById(id: string): Observable<BookDetails> {
     
    const workKey = id.startsWith('/works/') ? id : `/works/${id}`;
    
    
    const url = `https://openlibrary.org${workKey}.json`;
     
    return this.http.get<BookDetails>(url).pipe(
       
      map(book => {
         
        let description = '';
        
        if (typeof book.description === 'object' && book.description?.value) {
           description = book.description.value;
        } else if (typeof book.description === 'string') {
           description = book.description;
        }
        
         
        return {
          ...book,
          key: workKey,
          description
        } as BookDetails;
      }),
      
       
      retry(1),
       
      catchError(error => {
        console.error('Error fetching book details:', error);
        
        let errorMessage = 'Failed to load book details.';
        
        if (error.status === 404) {
          errorMessage = 'Book not found.';
        } else if (error.status === 0) {
          errorMessage = 'No internet connection.';
        }
        
        return throwError(() => new Error(errorMessage));
      })
    );
  }

  
  getCoverUrl(coverId: number | undefined, size: 'S' | 'M' | 'L' = 'M'): string {
    if (!coverId) {
       return 'assets/images/no-cover.png';
    }
    
    return `https://covers.openlibrary.org/b/id/${coverId}-${size}.jpg`;
  }
 
  getAuthorPhotoUrl(authorKey: string, size: 'S' | 'M' | 'L' = 'M'): string {
    if (!authorKey) {
      return 'assets/images/no-author.png';
    }
    
    return `https://covers.openlibrary.org/a/olid/${authorKey}-${size}.jpg`;
  }
}