// Readify Storage Management
class BookStorage {
    constructor() {
        this.BOOKS_KEY = 'readify_books';
        this.REVIEWS_KEY = 'readify_reviews';
        this.SETTINGS_KEY = 'readify_settings';
    }

    // Book Management
    getBooks() {
        try {
            const data = localStorage.getItem(this.BOOKS_KEY);
            console.log('getBooks - raw data from localStorage:', data ? data.substring(0, 100) + '...' : 'null');
            const books = data ? JSON.parse(data) : [];
            console.log('getBooks - parsed books count:', books.length);
            return books;
        } catch (error) {
            console.error('Error loading books:', error);
            return [];
        }
    }

    saveBooks(books) {
        try {
            console.log('saveBooks - attempting to save', books.length, 'books');
            const jsonString = JSON.stringify(books);
            console.log('saveBooks - JSON string length:', jsonString.length);
            localStorage.setItem(this.BOOKS_KEY, jsonString);
            console.log('saveBooks - saved to localStorage successfully');
            
            // Verify it was saved
            const verification = localStorage.getItem(this.BOOKS_KEY);
            console.log('saveBooks - verification check:', verification ? 'Data exists' : 'FAILED - No data!');
            
            return true;
        } catch (error) {
            console.error('Error saving books:', error);
            return false;
        }
    }

    addBook(book) {
        console.log('Storage: Adding book...', book.id);
        const books = this.getBooks();
        console.log('Storage: Current books count:', books.length);
        
        const exists = books.some(b => b.id === book.id);
        console.log('Storage: Book already exists?', exists);
        
        if (!exists) {
            books.push(book);
            const saved = this.saveBooks(books);
            console.log('Storage: Save successful?', saved);
            console.log('Storage: New books count:', books.length);
            return saved;
        }
        return false;
    }

    removeBook(bookId) {
        const books = this.getBooks();
        const filteredBooks = books.filter(book => book.id !== bookId);
        return this.saveBooks(filteredBooks);
    }

    isBookSaved(bookId) {
        const books = this.getBooks();
        return books.some(book => book.id === bookId);
    }

    // Review Management
    getReviews() {
        try {
            const data = localStorage.getItem(this.REVIEWS_KEY);
            return data ? JSON.parse(data) : [];
        } catch (error) {
            console.error('Error loading reviews:', error);
            return [];
        }
    }

    saveReviews(reviews) {
        try {
            localStorage.setItem(this.REVIEWS_KEY, JSON.stringify(reviews));
            return true;
        } catch (error) {
            console.error('Error saving reviews:', error);
            return false;
        }
    }

    addReview(review) {
        const reviews = this.getReviews();
        review.id = Date.now();
        review.date = new Date().toLocaleDateString();
        reviews.unshift(review);
        return this.saveReviews(reviews);
    }

    removeReview(reviewId) {
        const reviews = this.getReviews();
        const filteredReviews = reviews.filter(review => review.id !== reviewId);
        return this.saveReviews(filteredReviews);
    }

    hasReview(bookId) {
        const reviews = this.getReviews();
        return reviews.some(review => review.bookId === bookId);
    }

    getReviewByBookId(bookId) {
        const reviews = this.getReviews();
        return reviews.find(review => review.bookId === bookId);
    }

    // Settings Management
    getSettings() {
        try {
            const data = localStorage.getItem(this.SETTINGS_KEY);
            return data ? JSON.parse(data) : {};
        } catch (error) {
            console.error('Error loading settings:', error);
            return {};
        }
    }

    saveSetting(key, value) {
        const settings = this.getSettings();
        settings[key] = value;
        try {
            localStorage.setItem(this.SETTINGS_KEY, JSON.stringify(settings));
            return true;
        } catch (error) {
            console.error('Error saving setting:', error);
            return false;
        }
    }

    getSetting(key, defaultValue = null) {
        const settings = this.getSettings();
        return settings[key] !== undefined ? settings[key] : defaultValue;
    }

    // Data Export/Import
    exportData() {
        return {
            books: this.getBooks(),
            reviews: this.getReviews(),
            settings: this.getSettings(),
            exported: new Date().toISOString()
        };
    }

    importData(data) {
        try {
            if (data.books) this.saveBooks(data.books);
            if (data.reviews) this.saveReviews(data.reviews);
            if (data.settings) {
                localStorage.setItem(this.SETTINGS_KEY, JSON.stringify(data.settings));
            }
            return true;
        } catch (error) {
            console.error('Error importing data:', error);
            return false;
        }
    }

    clearAllData() {
        try {
            localStorage.removeItem(this.BOOKS_KEY);
            localStorage.removeItem(this.REVIEWS_KEY);
            localStorage.removeItem(this.SETTINGS_KEY);
            return true;
        } catch (error) {
            console.error('Error clearing data:', error);
            return false;
        }
    }

    getStorageInfo() {
        try {
            const books = this.getBooks();
            const reviews = this.getReviews();
            
            return {
                totalBooks: books.length,
                totalReviews: reviews.length,
                storageUsed: this.calculateStorageSize(),
                lastActivity: this.getLastActivity()
            };
        } catch (error) {
            console.error('Error getting storage info:', error);
            return {
                totalBooks: 0,
                totalReviews: 0,
                storageUsed: '0 KB',
                lastActivity: 'Unknown'
            };
        }
    }

    calculateStorageSize() {
        let total = 0;
        for (let key in localStorage) {
            if (localStorage.hasOwnProperty(key) && key.startsWith('readify_')) {
                total += localStorage[key].length;
            }
        }
        return (total / 1024).toFixed(2) + ' KB';
    }

    getLastActivity() {
        const reviews = this.getReviews();
        if (reviews.length > 0) {
            return reviews[0].date;
        }
        return 'No activity';
    }
}

// Create global storage instance
const storage = new BookStorage();