// Readify Main Application
class BookReviewApp {
    constructor() {
        this.currentTab = 'search';
        this.searchResults = [];
        this.currentRating = null;
        this.currentQuery = '';
        this.currentStartIndex = 0;
        
        this.init();
    }

    async init() {
        this.setupEventListeners();
        this.displayMyBooks();
        this.displayMyReviews();
        this.showWelcomeMessage();
        
        // Check API status
        const apiStatus = await bookAPI.checkAPIStatus();
        if (!apiStatus) {
            bookComponents.showNotification(
                'Google Books API may be unavailable. Some features might not work.',
                'error'
            );
        }
    }

    setupEventListeners() {
        // Search functionality
        const searchBtn = document.getElementById('searchBtn');
        const searchInput = document.getElementById('searchInput');
        
        if (searchBtn) {
            searchBtn.addEventListener('click', () => this.handleSearch());
        }
        
        if (searchInput) {
            searchInput.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') this.handleSearch();
            });
            
            // Add search suggestions (optional)
            searchInput.addEventListener('input', this.debounce(() => {
                // Could add real-time suggestions here
            }, 300));
        }

        // Genre filter
        const genreFilter = document.getElementById('genreFilter');
        if (genreFilter) {
            genreFilter.addEventListener('change', (e) => {
                const genre = e.target.value;
                if (this.searchResults.length > 0) {
                    this.filterBooksByGenre(genre);
                }
            });
        }

        // Load More button
        const loadMoreBtn = document.getElementById('loadMoreBtn');
        if (loadMoreBtn) {
            loadMoreBtn.addEventListener('click', () => {
                this.searchBooks(this.currentQuery, true);
            });
        }

        // Tab switching
        document.querySelectorAll('.tab').forEach(tab => {
            tab.addEventListener('click', (e) => {
                this.switchTab(e.target.dataset.tab);
            });
        });

        // Keyboard shortcuts
        document.addEventListener('keydown', (e) => {
            if (e.ctrlKey || e.metaKey) {
                switch(e.key) {
                    case 'k':
                        e.preventDefault();
                        searchInput?.focus();
                        break;
                    case '1':
                        e.preventDefault();
                        this.switchTab('search');
                        break;
                    case '2':
                        e.preventDefault();
                        this.switchTab('mybooks');
                        break;
                    case '3':
                        e.preventDefault();
                        this.switchTab('reviews');
                        break;
                }
            }
        });
    }

    async handleSearch() {
        const query = document.getElementById('searchInput').value.trim();
        const genre = document.getElementById('genreFilter')?.value || '';
        
        if (!query && !genre) {
            bookComponents.showNotification('Please enter a search term or select a genre!', 'error');
            return;
        }

        let searchQuery = query;
        
        // Add genre to search if selected
        if (genre) {
            searchQuery = query ? query + ' subject:' + genre : 'subject:' + genre;
        }

        await this.searchBooks(searchQuery);
    }

    async searchBooks(query, append = false) {
        const resultsDiv = document.getElementById('searchResults');
        const loadMoreContainer = document.getElementById('loadMoreContainer');
        
        if (!append) {
            // New search
            this.currentQuery = query;
            this.currentStartIndex = 0;
            resultsDiv.innerHTML = bookComponents.createLoadingState('Searching for books...');
            if (loadMoreContainer) loadMoreContainer.style.display = 'none';
        } else {
            // Loading more
            const loadMoreBtn = document.getElementById('loadMoreBtn');
            if (loadMoreBtn) {
                loadMoreBtn.textContent = '⏳ Loading...';
                loadMoreBtn.disabled = true;
            }
        }
        
        // Switch to search tab if not already there
        if (this.currentTab !== 'search') {
            this.switchTab('search');
        }

        try {
            const result = await bookAPI.searchBooks(query, {
                startIndex: this.currentStartIndex
            });
            
            if (result.books.length > 0) {
                if (append) {
                    this.searchResults = [...this.searchResults, ...result.books];
                } else {
                    this.searchResults = result.books;
                }
                
                this.displaySearchResults(this.searchResults);
                
                // Show/hide Load More button
                if (loadMoreContainer) {
                    if (result.hasMore) {
                        loadMoreContainer.style.display = 'block';
                        const loadMoreBtn = document.getElementById('loadMoreBtn');
                        if (loadMoreBtn) {
                            loadMoreBtn.textContent = '📚 Load More Books';
                            loadMoreBtn.disabled = false;
                        }
                        this.currentStartIndex += 12;
                    } else {
                        loadMoreContainer.style.display = 'none';
                    }
                }
                
                bookComponents.showNotification(
                    append ? 'Loaded ' + result.books.length + ' more books!' : 'Found ' + result.books.length + ' books! 📚'
                );
            } else {
                resultsDiv.innerHTML = bookComponents.createEmptyState(
                    'No books found. Try a different search term!<br><br>💡 <strong>Tips:</strong><br>• Try searching by author name<br>• Use fewer words<br>• Check your spelling',
                    '🔍'
                );
                if (loadMoreContainer) loadMoreContainer.style.display = 'none';
            }
        } catch (error) {
            console.error('Search error:', error);
            this.handleSearchError(error, resultsDiv);
            if (loadMoreContainer) loadMoreContainer.style.display = 'none';
        }
    }

    handleSearchError(error, resultsDiv) {
        let errorMessage = 'Oops! Something went wrong. 🌷<br><br>';
        
        if (error.message.includes('timed out')) {
            errorMessage += '⏰ The search took too long. Please try again.';
        } else if (error.message.includes('Network error')) {
            errorMessage += '🌐 <strong>Connection Issue:</strong><br>• Check your internet connection<br>• If opening from a file, try uploading to a web server<br>• Some browsers block local file API access';
        } else {
            errorMessage += '• Please check your internet connection<br>• Try again in a few moments<br>• The Google Books service might be temporarily unavailable';
        }
        
        resultsDiv.innerHTML = bookComponents.createEmptyState(errorMessage, '❌');
    }

    displaySearchResults(books) {
        const myBooks = storage.getBooks();
        const myReviews = storage.getReviews();
        
        const booksWithStatus = books.map(book => ({
            ...book,
            isInCollection: myBooks.some(b => b.id === book.id),
            hasReview: myReviews.some(r => r.bookId === book.id)
        }));

        const options = {
            showActions: true,
            emptyMessage: 'No search results to display'
        };

        const html = booksWithStatus.map(book => 
            bookComponents.createBookCard(book, {
                ...options,
                isInCollection: book.isInCollection,
                hasReview: book.hasReview
            })
        ).join('');

        document.getElementById('searchResults').innerHTML = '<div class="book-grid">' + html + '</div>';
    }

    filterBooksByGenre(genre) {
        if (!genre || genre === '') {
            this.displaySearchResults(this.searchResults);
            return;
        }
        
        const filtered = this.searchResults.filter(book => {
            const categories = book.volumeInfo?.categories || [];
            return categories.some(cat => 
                cat.toLowerCase().includes(genre.toLowerCase())
            );
        });
        
        if (filtered.length > 0) {
            this.displaySearchResults(filtered);
            bookComponents.showNotification('Found ' + filtered.length + ' ' + genre + ' books! 📚');
        } else {
            const resultsDiv = document.getElementById('searchResults');
            resultsDiv.innerHTML = bookComponents.createEmptyState(
                'No ' + genre + ' books found in current results. Try a new search!',
                '🔍'
            );
        }
    }

    async addToMyBooks(bookId) {
        console.log('Adding book with ID:', bookId);
        
        try {
            // Show loading notification
            const loadingId = bookComponents.showNotification('Adding book...', 'success', 10000);
            
            const book = await bookAPI.getBook(bookId);
            console.log('Book fetched:', book);
            
            // Remove loading notification
            const loadingElement = document.getElementById('notification-' + loadingId);
            if (loadingElement) loadingElement.remove();
            
            const added = storage.addBook(book);
            console.log('Book added to storage:', added);
            
            if (added) {
                this.displayMyBooks();
                this.updateSearchResults();
                bookComponents.showNotification('Book added to your collection! 🌸');
                
                // Switch to My Books tab to show the result
                setTimeout(() => {
                    if (confirm('Book added! Would you like to view your collection?')) {
                        this.switchTab('mybooks');
                    }
                }, 500);
            } else {
                bookComponents.showNotification('Book is already in your collection!', 'error');
            }
        } catch (error) {
            console.error('Error adding book:', error);
            console.error('Error details:', error.message, error.stack);
            bookComponents.showNotification('Failed to add book: ' + error.message, 'error');
        }
    }

    removeFromMyBooks(bookId) {
        if (confirm('Are you sure you want to remove this book from your collection?')) {
            if (storage.removeBook(bookId)) {
                this.displayMyBooks();
                this.updateSearchResults();
                bookComponents.showNotification('Book removed from your collection.');
            }
        }
    }

    displayMyBooks() {
        console.log('=== displayMyBooks called ===');
        const grid = document.getElementById('myBooksGrid');
        console.log('Grid element found:', !!grid);
        
        const books = storage.getBooks();
        console.log('Books from storage:', books.length, books);
        
        const reviews = storage.getReviews();
        console.log('Reviews from storage:', reviews.length);
        
        if (!grid) {
            console.error('ERROR: myBooksGrid element not found!');
            return;
        }
        
        if (books.length === 0) {
            console.log('No books in collection, showing empty state');
            grid.innerHTML = bookComponents.createEmptyState(
                'No books in your collection yet. Add some from search results!',
                '📚'
            );
            return;
        }

        console.log('Creating book cards for', books.length, 'books');
        
        const options = {
            showActions: true,
            isInCollection: true,
            emptyMessage: 'No books in your collection'
        };

        const html = books.map((book, index) => {
            console.log('Creating card for book', index, ':', book.volumeInfo?.title);
            const hasReview = reviews.some(r => r.bookId === book.id);
            return bookComponents.createBookCard(book, {
                ...options,
                hasReview
            });
        }).join('');

        console.log('Setting innerHTML with', html.length, 'characters');
        grid.innerHTML = '<div class="book-grid">' + html + '</div>';
        console.log('=== displayMyBooks complete ===');
    }

    async showReviewForm(bookId) {
        this.switchTab('reviews');
        
        try {
            const book = await bookAPI.getBook(bookId);
            const reviewsDiv = document.getElementById('myReviews');
            
            // Remove existing form if any
            this.closeReviewForm();
            
            const formHTML = bookComponents.createReviewForm(book);
            reviewsDiv.insertAdjacentHTML('afterbegin', formHTML);
            
            // Setup rating functionality
            this.currentRating = bookComponents.setupRatingStars('ratingStars', 0);
            
            // Focus on textarea
            const textarea = document.getElementById('reviewText');
            if (textarea) textarea.focus();
            
        } catch (error) {
            console.error('Error showing review form:', error);
            bookComponents.showNotification('Failed to load review form. Please try again.', 'error');
        }
    }

    closeReviewForm() {
        const form = document.getElementById('reviewForm');
        if (form) {
            form.remove();
        }
        this.currentRating = null;
    }

    async saveReview(bookId) {
        const rating = this.currentRating?.getRating() || 0;
        const textarea = document.getElementById('reviewText');
        const text = textarea ? textarea.value.trim() : '';
        
        // Validation
        if (rating === 0) {
            bookComponents.showNotification('Please select a rating!', 'error');
            return;
        }
        
        if (!text || text.length < 10) {
            bookComponents.showNotification('Please write at least 10 characters for your review!', 'error');
            return;
        }

        try {
            const book = await bookAPI.getBook(bookId);
            const bookInfo = bookAPI.extractBookInfo(book);
            
            const review = {
                bookId: bookId,
                bookTitle: bookInfo.title,
                bookAuthor: bookInfo.authors.join(', '),
                rating: rating,
                text: text
            };
            
            if (storage.addReview(review)) {
                this.displayMyReviews();
                this.displayMyBooks(); // Update "Write Review" buttons
                this.updateSearchResults();
                this.closeReviewForm();
                bookComponents.showNotification('Review saved successfully! 💕');
            } else {
                bookComponents.showNotification('Failed to save review. Please try again.', 'error');
            }
        } catch (error) {
            console.error('Error saving review:', error);
            bookComponents.showNotification('Failed to save review. Please try again.', 'error');
        }
    }

    displayMyReviews() {
        const reviewsDiv = document.getElementById('myReviews');
        const reviews = storage.getReviews();
        
        // Don't overwrite if there's a form
        if (document.getElementById('reviewForm')) {
            const existingContent = reviewsDiv.innerHTML;
            const formHTML = document.getElementById('reviewForm').outerHTML;
            const reviewsHTML = this.generateReviewsHTML(reviews);
            reviewsDiv.innerHTML = formHTML + reviewsHTML;
        } else {
            reviewsDiv.innerHTML = this.generateReviewsHTML(reviews);
        }
    }

    generateReviewsHTML(reviews) {
        if (reviews.length === 0) {
            return bookComponents.createEmptyState('No reviews yet. Write your first review! ✍️');
        }

        return reviews.map(review => bookComponents.createReviewItem(review)).join('');
    }

    deleteReview(reviewId) {
        if (confirm('Are you sure you want to delete this review?')) {
            if (storage.removeReview(reviewId)) {
                this.displayMyReviews();
                this.displayMyBooks(); // Update buttons
                this.updateSearchResults();
                bookComponents.showNotification('Review deleted.');
            }
        }
    }

    switchTab(tabName) {
        // Update tab buttons
        document.querySelectorAll('.tab').forEach(tab => {
            tab.classList.remove('active');
        });
        const activeTab = document.querySelector('[data-tab="' + tabName + '"]');
        if (activeTab) activeTab.classList.add('active');

        // Update tab content
        document.querySelectorAll('.tab-content').forEach(content => {
            content.style.display = 'none';
        });
        
        const targetTab = {
            'search': 'searchTab',
            'mybooks': 'mybooksTab',
            'reviews': 'reviewsTab'
        };
        
        const targetElement = document.getElementById(targetTab[tabName]);
        if (targetElement) {
            targetElement.style.display = 'block';
        }
        
        this.currentTab = tabName;
        
        // Update URL hash (optional)
        window.location.hash = tabName;
    }

    updateSearchResults() {
        if (this.searchResults.length > 0) {
            this.displaySearchResults(this.searchResults);
        }
    }

    showWelcomeMessage() {
        const books = storage.getBooks();
        const reviews = storage.getReviews();
        
        if (books.length === 0 && reviews.length === 0) {
            document.getElementById('searchResults').innerHTML = 
                bookComponents.createEmptyState('✨ Welcome to Readify! Start by searching for your favorite books above.');
        }
    }

    // Utility function for debouncing
    debounce(func, wait) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    }

    // Export user data
    exportData() {
        const data = storage.exportData();
        const dataStr = JSON.stringify(data, null, 2);
        const dataBlob = new Blob([dataStr], {type: 'application/json'});
        
        const link = document.createElement('a');
        link.href = URL.createObjectURL(dataBlob);
        link.download = 'readify-backup-' + new Date().toISOString().split('T')[0] + '.json';
        link.click();
        
        bookComponents.showNotification('Data exported successfully! 📁');
    }

    // Import user data
    importData(event) {
        const file = event.target.files[0];
        if (!file) return;
        
        const reader = new FileReader();
        reader.onload = (e) => {
            try {
                const data = JSON.parse(e.target.result);
                if (storage.importData(data)) {
                    this.displayMyBooks();
                    this.displayMyReviews();
                    bookComponents.showNotification('Data imported successfully! 🌸');
                } else {
                    bookComponents.showNotification('Failed to import data. Please check the file format.', 'error');
                }
            } catch (error) {
                console.error('Import error:', error);
                bookComponents.showNotification('Invalid file format. Please select a valid Readify backup file.', 'error');
            }
        };
        reader.readAsText(file);
    }
}

// Initialize the app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    console.log('Initializing Readify app...');
    window.bookApp = new BookReviewApp();
    console.log('BookApp initialized and assigned to window.bookApp');
    console.log('BookApp methods available:', Object.getOwnPropertyNames(Object.getPrototypeOf(window.bookApp)));
});

// Handle page navigation (if using hash-based routing)
window.addEventListener('hashchange', () => {
    const hash = window.location.hash.slice(1);
    if (['search', 'mybooks', 'reviews'].includes(hash)) {
        window.bookApp.switchTab(hash);
    }
});
