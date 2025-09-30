# 📚 Readify

> Your paradise for discovering and reviewing books

A beautiful, modern book review website built with vanilla JavaScript. Search through millions of books, save your favorites, write reviews, and track your reading journey - all with a gorgeous pink-themed interface.

![Readify Banner](./assets/images/logo.png)

## ✨ Features

- 🔍 **Smart Book Search** - Search millions of books using the Google Books API
- 🏷️ **Genre Filtering** - Filter by Fiction, Fantasy, Mystery, Romance, Sci-Fi, and more
- 📚 **Load More Results** - Browse through unlimited search results
- 📖 **Personal Library** - Save and organize your book collection
- ⭐ **5-Star Reviews** - Write detailed reviews with ratings
- 💾 **Auto-Save** - All your data is saved locally in your browser
- 🎨 **Beautiful Pink Design** - Modern UI with smooth animations
- 📱 **Fully Responsive** - Perfect on desktop, tablet, and mobile
- 🌸 **Animated Buttons** - Eye-catching animations
- 🔖 **Book Badges** - See ratings, page counts, and categories at a glance
- ⚡ **Fast & Lightweight** - Pure vanilla JavaScript, no frameworks needed

## 📸 Screenshots

### Home Page & Search

![Search Interface](./screenshots/Readify-Homepage-Screenshot.png)

### Book Collection

![My Books](./screenshots/Readify-MyBooks-Screenshot.png)

### Reviews Dashboard

![Reviews](./screenshots/Readify-Reviews-Screenshot.png)

## 🚀 Getting Started

### Prerequisites

- A modern web browser (Chrome, Firefox, Safari, or Edge)
- Internet connection (for Google Books API)
- Basic knowledge of using a local web server

### Installation

1. **Clone the repository:**

   ```bash
   git clone https://github.com/f-lxbib/readify.git
   cd readify
   ```

2. **Run a local server:**

   **Option A - VS Code Live Server (Recommended):**

   - Install the "Live Server" extension in VS Code
   - Right-click `index.html`
   - Select "Open with Live Server"

   **Option B - Python:**

   ```bash
   python -m http.server 8000
   # Open http://localhost:8000
   ```

   **Option C - Node.js:**

   ```bash
   npx serve
   # Open http://localhost:3000
   ```

3. **Open in browser:**
   - Navigate to the URL provided by your local server
   - Start searching for books!

### Why Do I Need a Local Server?

Opening `index.html` directly (`file://`) will cause CORS errors with the Google Books API. A local server resolves this by serving your files over HTTP.

## 📖 How to Use

### Searching for Books

1. Type a book title or author name in the search bar
2. Optionally select a genre from the dropdown
3. Click "Search" or press Enter
4. Use "Load More" to see additional results

### Managing Your Collection

1. Click "➕ Add to My Books" on any search result
2. Navigate to the "📖 My Books" tab to view your collection
3. Click "🗑️ Remove" to delete books from your collection

### Writing Reviews

1. Find a book in your search results or collection
2. Click "✍️ Write Review"
3. Select a star rating (1-5 stars)
4. Write your review (minimum 10 characters)
5. Click "Save Review"
6. View all your reviews in the "💕 My Reviews" tab

### Genre Filtering

- Select a genre from the dropdown before searching
- Or use the dropdown to filter already-loaded search results
- Genres include: Fiction, Fantasy, Mystery, Romance, Sci-Fi, Biography, and more

## 🛠️ Technologies Used

### Frontend

- **HTML5** - Semantic markup
- **CSS3** - Custom animations, gradients, flexbox, and grid
- **JavaScript (ES6+)** - Classes, async/await, modules

### APIs & Services

- **Google Books API** - Book data and cover images
- **Local Storage API** - Client-side data persistence

### Design

- **Google Fonts** - Poppins font family
- **Custom CSS Animations** - Floating logo, fade-ins
- **Responsive Design** - Mobile-first approach

## 📁 Project Structure

```
readify/
│
├── index.html                 # Main HTML file
│
├── css/
│   ├── styles.css            # Main styles and animations
│   └── responsive.css        # Mobile and tablet styles
│
├── js/
│   ├── app.js               # Main application logic
│   ├── api.js               # Google Books API integration
│   ├── storage.js           # Local storage management
│   └── components.js        # UI components and templates
│
├── assets/
│   └── images/
│       ├── logo.png         # Site logo
│       └── favicon.png      # Browser tab icon
│
├── README.md                # This file
└── LICENSE                  # License terms
```

## 🎨 Design Highlights

### Key Features

- Floating logo animation
- Card hover effects with transform
- Responsive grid layouts
- Loading spinners and skeletons

## 💡 Key Components

### BookReviewApp

Main application class managing state and user interactions.

### BookAPI

Handles all Google Books API requests with error handling and rate limiting.

### BookStorage

Manages localStorage operations for books, reviews, and settings.

### BookComponents

Generates HTML for book cards, reviews, forms, and UI elements.

## 🔮 Future Enhancements

- [ ] Dark mode toggle
- [ ] Reading progress tracker (pages read, percentage)
- [ ] Multiple reading lists (Want to Read, Currently Reading, Finished)
- [ ] Book recommendations based on your reviews
- [ ] Social sharing features
- [ ] Export reviews to PDF or CSV
- [ ] Advanced search filters (publication date, language, etc.)
- [ ] User authentication with Firebase
- [ ] Cloud sync across devices
- [ ] Book notes and highlights
- [ ] Reading statistics and charts
- [ ] ISBN scanner using device camera

## 🐛 Known Issues

- Data is stored locally only (doesn't sync across browsers or devices)
- Some book covers may not load if unavailable from Google Books
- Genre filter works on current search results, not the entire database
- Browser cache must be cleared to reset all data

## 🤝 Contributing

Contributions, issues, and feature requests are welcome!

1. Fork the project
2. Create your feature branch:
   ```bash
   git checkout -b feature/AmazingFeature
   ```
3. Commit your changes:
   ```bash
   git commit -m 'Add some AmazingFeature'
   ```
4. Push to the branch:
   ```bash
   git push origin feature/AmazingFeature
   ```
5. Open a Pull Request

## 📝 Development Notes

### API Limitations

- Google Books API allows 1,000 requests per day (free tier)
- Maximum 40 results per request
- Some books may have incomplete data

### Browser Support

- Chrome/Edge 90+
- Firefox 88+
- Safari 14+
- Mobile browsers (iOS Safari, Chrome Mobile)

### Local Storage Limits

- ~5-10MB per domain (browser dependent)
- Data persists until manually cleared
- No data on private/incognito mode

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](./LICENSE) file for details.

## 👤 Author

**Farah L**

- GitHub: [@f-lxbib](https://github.com/f-lxbib)
- LinkedIn: [Farah L](www.linkedin.com/in/farah-labib0199)

## 🙏 Acknowledgments

- [Google Books API](https://developers.google.com/books) for providing book data
- [Google Fonts](https://fonts.google.com/) for the beautiful Poppins font
- Inspiration from [Goodreads](https://goodreads.com) and [StoryGraph](https://thestorygraph.com)
- The open-source community for endless learning resources

## 📊 Project Stats

- **Lines of Code:** ~2,500+
- **Files:** 8
- **Technologies:** 7
- **API Calls:** Google Books API v1
- **Development Time:** Built with love 💕

## 🌟 Show Your Support

Give a ⭐️ if you like this project!

---

**Built with 💕 and lots of ☕ by Farah L**

_Last Updated: September 2025_
