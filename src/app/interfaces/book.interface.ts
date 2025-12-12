 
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
  subtitle?: string;               
  description?: string | {         
    value: string;
  };
  authors?: Array<{               
    author: { key: string };
    name?: string;
  }>;
  covers?: number[];             
  subjects?: string[];             
  first_publish_date?: string;     
  number_of_pages?: number;        
  publishers?: string[];           
  isbn_13?: string[];              
  isbn_10?: string[];              
  physical_format?: string;        
}

 
export interface UserProfile {
  uid: string;                     
  email: string;                  
  favorites: string[];             
  profilePictureUrl?: string;      
  createdAt: Date;                 
  updatedAt: Date;                
}
 
export interface PaginationParams {
  page: number;                   
  itemsPerPage: number;            
  totalItems?: number;            
  totalPages?: number;          
}

 
export interface SearchResponse {
  numFound: number;               
  docs: Book[];                    
  start: number; 
  num_found?: number;            
}