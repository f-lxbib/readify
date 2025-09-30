// Readify API Management
class BookAPI {
    constructor() {
        this.BASE_URL = 'https://www.googleapis.com/books/v1/volumes';
        this.DEFAULT_PARAMS = {
            maxResults: 12,
            printType: 'books',
            langRestrict: 'en'
        };
    }

    buildURL(query, params = {}) {
        const url = new URL(this.BASE_URL);
        url.searchParams.set('q', query);
        
        Object.entries(this.DEFAULT_PARAMS).forEach(([key, value]) => {
            url.searchParams.set(key, value);
        });
        
        Object.entries(params).forEach(([key, value]) => {
            url.searchParams.set(key, value);
        });
        
        return url.toString();
    }

    async searchBooks(query, options = {}) {
        if (!query || query.trim().length === 0) {
            throw new Error('Search query cannot be empty');
        }

        const maxResults = options.maxResults || 12;
        const startIndex = options.startIndex || 0;
        const timeout = options.timeout || 10000;
        
        const params = { maxResults, startIndex };
        const url = this.buildURL(query, params);
        
        try {
            const controller = new AbortController();
            const timeoutId = setTimeout(() => controller.abort(), timeout);

            const response = await fetch(url, {
                signal: controller.signal,
                headers: {
                    'Accept': 'application/json',
                }
            });

            clearTimeout(timeoutId);

            if (!response.ok) {
                throw new Error('HTTP ' + response.status + ': ' + response.statusText);
            }

            const data = await response.json();
            
            return {
                books: data.items || [],
                totalItems: data.totalItems || 0,
                hasMore: (startIndex + maxResults) < (data.totalItems || 0)
            };

        } catch (error) {
            if (error.name === 'AbortError') {
                throw new Error('Search request timed out. Please try again.');
            }
            
            if (error.message.includes('Failed to fetch')) {
                throw new Error('Network error. Please check your internet connection.');
            }
            
            throw error;
        }
    }

    async getBook(bookId) {
        if (!bookId) {
            throw new Error('Book ID is required');
        }

        const url = this.BASE_URL + '/' + bookId;
        
        try {
            const response = await fetch(url);
            
            if (!response.ok) {
                if (response.status === 404) {
                    throw new Error('Book not found');
                }
                throw new Error('HTTP ' + response.status + ': ' + response.statusText);
            }

            return await response.json();
        } catch (error) {
            if (error.message.includes('Failed to fetch')) {
                throw new Error('Network error. Please check your internet connection.');
            }
            throw error;
        }
    }

    async searchByAuthor(author, options = {}) {
        return this.searchBooks('inauthor:"' + author + '"', options);
    }

    async searchByTitle(title, options = {}) {
        return this.searchBooks('intitle:"' + title + '"', options);
    }

    async searchByISBN(isbn, options = {}) {
        return this.searchBooks('isbn:' + isbn, options);
    }

    async searchBySubject(subject, options = {}) {
        return this.searchBooks('subject:"' + subject + '"', options);
    }

    async getPopularBooks() {
        const popularQueries = [
            'bestseller fiction 2024',
            'popular mystery novels',
            'trending romance books',
            'award winning literature'
        ];
        
        const randomQuery = popularQueries[Math.floor(Math.random() * popularQueries.length)];
        
        try {
            const result = await this.searchBooks(randomQuery, { maxResults: 8 });
            return result.books;
        } catch (error) {
            console.error('Error fetching popular books:', error);
            return [];
        }
    }

    extractBookInfo(book) {
        const info = book.volumeInfo || {};
        
        return {
            id: book.id,
            title: info.title || 'Unknown Title',
            authors: info.authors || ['Unknown Author'],
            description: info.description || 'No description available',
            publishedDate: info.publishedDate || 'Unknown',
            pageCount: info.pageCount || 0,
            categories: info.categories || [],
            averageRating: info.averageRating || 0,
            ratingsCount: info.ratingsCount || 0,
            imageLinks: info.imageLinks || {},
            language: info.language || 'en',
            previewLink: info.previewLink || '',
            infoLink: info.infoLink || ''
        };
    }

    async checkAPIStatus() {
        try {
            const response = await fetch(this.BASE_URL + '?q=test&maxResults=1');
            return response.ok;
        } catch (error) {
            return false;
        }
    }

    getBookCover(book, size = 'thumbnail') {
        const info = book.volumeInfo || {};
        const imageLinks = info.imageLinks || {};
        
        const sizeOptions = ['extraLarge', 'large', 'medium', 'small', 'thumbnail', 'smallThumbnail'];
        const startIndex = sizeOptions.indexOf(size);
        
        for (let i = startIndex; i >= 0; i--) {
            if (imageLinks[sizeOptions[i]]) {
                return imageLinks[sizeOptions[i]].replace('http://', 'https://');
            }
        }
        
        return null;
    }

    getSearchSuggestions(query) {
        if (!query || query.length < 2) {
            return [];
        }
        
        const suggestions = [
            query + ' bestseller',
            query + ' fiction',
            query + ' series',
            'author:' + query,
            'title:' + query
        ];
        
        return suggestions.slice(0, 5);
    }

    async handleRateLimit(retryAfter = 1000) {
        return new Promise(resolve => {
            setTimeout(resolve, retryAfter);
        });
    }
}

// Create global API instance
const bookAPI = new BookAPI();