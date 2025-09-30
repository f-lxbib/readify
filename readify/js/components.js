// Readify UI Components
class BookComponents {
    constructor() {
        this.notifications = [];
    }

    // Create book card HTML
    createBookCard(book, options = {}) {
        const info = bookAPI.extractBookInfo(book);
        const showActions = options.showActions !== undefined ? options.showActions : true;
        const isInCollection = options.isInCollection || false;
        const hasReview = options.hasReview || false;
        
        const imageUrl = bookAPI.getBookCover(book, 'thumbnail');
        const imageHTML = imageUrl ? 
            '<img src="' + imageUrl + '" alt="' + info.title + '" loading="lazy">' :
            '📖 No Image Available';

        // Create badges for rating, page count, and categories
        let badgesHTML = '<div class="book-badges">';
        
        if (info.averageRating > 0) {
            badgesHTML += '<span class="badge badge-rating">⭐ ' + info.averageRating + '/5</span>';
        }
        
        if (info.pageCount > 0) {
            badgesHTML += '<span class="badge badge-pages">📖 ' + info.pageCount + ' pages</span>';
        }
        
        if (info.categories && info.categories.length > 0) {
            badgesHTML += '<span class="badge badge-category">🏷️ ' + info.categories[0] + '</span>';
        }
        
        badgesHTML += '</div>';

        // Create description preview
        const descriptionHTML = info.description ? 
            '<div class="book-description">' + 
                this.escapeHtml(info.description.substring(0, 150)) + '...' +
            '</div>' : '';

        const actionsHTML = showActions ? 
            '<div class="book-actions">' +
                (isInCollection ? 
                    '<button class="btn btn-secondary" disabled>✓ In My Books</button>' :
                    '<button class="btn btn-primary" onclick="window.bookApp.addToMyBooks(\'' + book.id + '\')">➕ Add to My Books</button>'
                ) +
                (hasReview ? 
                    '<button class="btn btn-secondary" disabled>✓ Reviewed</button>' :
                    '<button class="btn btn-secondary" onclick="window.bookApp.showReviewForm(\'' + book.id + '\')">✍️ Write Review</button>'
                ) +
                (isInCollection ? 
                    '<button class="btn btn-secondary" onclick="window.bookApp.removeFromMyBooks(\'' + book.id + '\')">🗑️ Remove</button>' : 
                    ''
                ) +
            '</div>' : '';

        return '<div class="book-card" data-book-id="' + book.id + '">' +
                '<div class="book-image">' + imageHTML + '</div>' +
                '<div class="book-details">' +
                    '<div class="book-title">' + this.escapeHtml(info.title) + '</div>' +
                    '<div class="book-author">by ' + this.escapeHtml(info.authors.join(', ')) + '</div>' +
                    badgesHTML +
                    descriptionHTML +
                    actionsHTML +
                '</div>' +
            '</div>';
    }

// Create review form
createReviewForm(book) {
    const info = bookAPI.extractBookInfo(book);
    
    return '<div class="review-form" id="reviewForm">' +
            '<h3>Review: ' + this.escapeHtml(info.title) + '</h3>' +
            '<div style="margin-bottom: 15px;">' +
                '<label>Rating:</label>' +
                '<div class="rating" id="ratingStars">' +
                    '<span class="star" data-rating="1">⭐</span>' +
                    '<span class="star" data-rating="2">⭐</span>' +
                    '<span class="star" data-rating="3">⭐</span>' +
                    '<span class="star" data-rating="4">⭐</span>' +
                    '<span class="star" data-rating="5">⭐</span>' +
                '</div>' +
            '</div>' +
            '<div style="margin-bottom: 15px;">' +
                '<label for="reviewText">Your Review:</label>' +
                '<textarea id="reviewText" placeholder="Share your thoughts about this book..."></textarea>' +
            '</div>' +
            '<div style="display: flex; gap: 10px; margin-top: 15px;">' +
                '<button class="btn btn-primary" onclick="window.bookApp.saveReview(\'' + book.id + '\')">Save Review</button>' +
                '<button class="btn btn-secondary" onclick="window.bookApp.closeReviewForm()">Cancel</button>' +
            '</div>' +
        '</div>';
}

    // Create review display
    createReviewItem(review, options = {}) {
        const showActions = options.showActions !== undefined ? options.showActions : true;
        
        const actionsHTML = showActions ? 
            '<div style="text-align: right; margin-top: 10px;">' +
                '<div style="color: #e91e63; font-size: 14px; margin-bottom: 5px;">' + review.date + '</div>' +
                '<button class="btn btn-secondary" style="font-size: 12px;" onclick="window.bookApp.deleteReview(' + review.id + ')">Delete</button>' +
            '</div>' : 
            '<div style="color: #e91e63; font-size: 14px; margin-top: 10px;">' + review.date + '</div>';

        return '<div class="review-item" data-review-id="' + review.id + '">' +
                '<div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 10px;">' +
                    '<div style="flex: 1;">' +
                        '<div class="book-title" style="margin-bottom: 5px;">' +
                            this.escapeHtml(review.bookTitle) +
                        '</div>' +
                        '<div class="book-author" style="margin-bottom: 10px;">' +
                            this.escapeHtml(review.bookAuthor) +
                        '</div>' +
                        '<div style="margin-bottom: 10px;">' +
                            '⭐'.repeat(review.rating) + ' ' +
                            '<span style="color: #e91e63;">(' + review.rating + '/5)</span>' +
                        '</div>' +
                    '</div>' +
                    actionsHTML +
                '</div>' +
                '<div style="background: rgba(255, 255, 255, 0.7); padding: 15px; border-radius: 10px; line-height: 1.5;">' +
                    this.escapeHtml(review.text) +
                '</div>' +
            '</div>';
    }

    // Create empty state message
    createEmptyState(message, icon = '📚') {
        return '<div class="empty-state">' +
                '<div class="empty-state-icon">' + icon + '</div>' +
                '<div class="empty-state-message">' + message + '</div>' +
            '</div>';
    }

    // Create loading state
    createLoadingState(message = 'Loading...') {
        return '<div class="loading">' +
                '<div class="loading-spinner"></div>' +
                '<div>🌸 ' + message + '</div>' +
            '</div>';
    }

    // Create notification
    showNotification(message, type = 'success', duration = 3000) {
        const notification = document.createElement('div');
        const id = Date.now();
        
        notification.id = 'notification-' + id;
        notification.className = 'notification';
        notification.style.cssText = 
            'position: fixed;' +
            'top: 20px;' +
            'right: 20px;' +
            'background: ' + (type === 'error' ? 
                'linear-gradient(45deg, #ff4444, #ff6b6b)' : 
                'linear-gradient(45deg, #e91e63, #f06292)') + ';' +
            'color: white;' +
            'padding: 15px 25px;' +
            'border-radius: 25px;' +
            'box-shadow: 0 6px 20px rgba(233, 30, 99, 0.4);' +
            'z-index: 1000;' +
            'font-weight: bold;' +
            'animation: slideIn 0.3s ease;' +
            'max-width: 300px;' +
            'word-wrap: break-word;';
        
        notification.innerHTML = 
            '<div style="display: flex; align-items: center; gap: 10px;">' +
                '<span>' + (type === 'error' ? '❌' : '✨') + '</span>' +
                '<span>' + this.escapeHtml(message) + '</span>' +
                '<button onclick="this.parentElement.parentElement.remove()" style="background: none; border: none; color: white; font-size: 18px; cursor: pointer; margin-left: auto;">×</button>' +
            '</div>';
        
        document.body.appendChild(notification);
        this.notifications.push(id);
        
        // Auto remove
        setTimeout(() => {
            const element = document.getElementById('notification-' + id);
            if (element) {
                element.style.animation = 'slideOut 0.3s ease';
                setTimeout(() => {
                    element.remove();
                    this.notifications = this.notifications.filter(nId => nId !== id);
                }, 300);
            }
        }, duration);
        
        return id;
    }

    // Create search suggestions
    createSearchSuggestions(query) {
        if (!query || query.length < 2) return '';
        
        const suggestions = bookAPI.getSearchSuggestions(query);
        
        return '<div class="search-suggestions">' +
                suggestions.map(suggestion => 
                    '<button class="suggestion-item" onclick="window.bookApp.searchBooks(\'' + suggestion + '\')">' +
                        this.escapeHtml(suggestion) +
                    '</button>'
                ).join('') +
            '</div>';
    }

    // Create rating stars (interactive)
    setupRatingStars(containerId, initialRating = 0) {
        const container = document.getElementById(containerId);
        if (!container) return;

        const stars = container.querySelectorAll('.star');
        let currentRating = initialRating;

        stars.forEach((star, index) => {
            const rating = index + 1;
            
            // Set initial state
            if (rating <= currentRating) {
                star.classList.add('active');
            }
            
            // Click handler
            star.addEventListener('click', () => {
                currentRating = rating;
                this.updateStarDisplay(stars, currentRating);
            });
            
            // Hover handlers
            star.addEventListener('mouseenter', () => {
                this.updateStarDisplay(stars, rating);
            });
        });

        // Reset on mouse leave
        container.addEventListener('mouseleave', () => {
            this.updateStarDisplay(stars, currentRating);
        });

        return {
            getRating: () => currentRating,
            setRating: (rating) => {
                currentRating = rating;
                this.updateStarDisplay(stars, currentRating);
            }
        };
    }

    // Update star display
    updateStarDisplay(stars, rating) {
        stars.forEach((star, index) => {
            star.classList.toggle('active', (index + 1) <= rating);
        });
    }

    // Create book grid
    createBookGrid(books, options = {}) {
        if (!books || books.length === 0) {
            return this.createEmptyState(
                options.emptyMessage || 'No books found. Try a different search!',
                options.emptyIcon || '📚'
            );
        }

        const booksHTML = books.map(book => this.createBookCard(book, options)).join('');
        return '<div class="book-grid">' + booksHTML + '</div>';
    }

    // Escape HTML to prevent XSS
    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    // Animate element
    animateElement(element, animation) {
        element.style.animation = animation;
        
        return new Promise(resolve => {
            element.addEventListener('animationend', resolve, { once: true });
        });
    }

    // Clear all notifications
    clearAllNotifications() {
        this.notifications.forEach(id => {
            const element = document.getElementById('notification-' + id);
            if (element) element.remove();
        });
        this.notifications = [];
    }
}

// Create global components instance
const bookComponents = new BookComponents();