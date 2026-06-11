# CareerCraft | Premium Job Board Portal

CareerCraft is a modern, responsive, and highly interactive client-side Job Board application. It provides an intuitive interface for browsing, searching, sorting, bookmarking, and viewing detailed descriptions of career opportunities. Built from scratch with vanilla HTML5, CSS3, and JavaScript, it connects directly with a local JSON database consisting of 50 comprehensive, realistic job postings in key technical and corporate categories in India.

This project was built to meet the highest evaluation standards of an internship submission, demonstrating clean code quality, robust states, premium UI aesthetics (including glassmorphism, animations, and dark modes), and complete mobile responsiveness.

---

## Key Features

- **50 Realistic Job Listings**: Complete dataset (`jobs.json`) covering five business categories (IT, Design, Marketing, Finance, HR) across seven major Indian metropolitan hubs (Bangalore, Hyderabad, Pune, Mumbai, Delhi, Bhubaneswar, Chennai).
- **Search & Multi-Criteria Filters**: Instant search of titles, keywords, and skills matched with dropdown filters for category, city, and experience level (Fresher, Mid-Level, Senior) with a clear reset option. All queries render instantly without page reloads.
- **Off-Canvas Saved Jobs Drawer**: A sliding side drawer that uses HTML5 `localStorage` to save, persist, and manage users' bookmarked listings across browser sessions.
- **Interactive Details Modal**: Rich pop-up displaying in-depth job specs (full descriptions, checklists of requirements, skill tags, salary ranges, company background) and an animated application submission pipeline.
- **Premium Dark Mode**: Seamless toggle system that adjusts variables in CSS dynamically and stores preferences in local storage.
- **Smart Skeletons & Transitions**: Pulse skeleton loaders that display while simulated API calls parse the JSON data to give users a premium platform experience.
- **Additional Micro-interactions**:
  - Live count-up animations for statistics (Job counts, location diversity, active hiring firms).
  - Category selector chips that filter the main job list instantly.
  - Custom floating Toast Notifications (Success, Info, Error states).
  - Interactive FAQ accordions.
  - Newsletter validation forms.
  - Floating back-to-top buttons.

---

## Directory Structure

```
d:/Job Listing/
├── index.html       # Semantic layout, modular overlays, and SVG templates
├── styles.css       # Core design system, layout grids, variables, and dark theme
├── script.js        # Core states, filters, pagination, persistence, and transitions
├── jobs.json        # Structured database of 50 jobs with complete metadata
└── README.md        # Comprehensive setup and project documentation
```

---

## Technologies Used

- **HTML5**: Structured semantic web page markup.
- **CSS3 (Vanilla)**: Fully-custom responsive layouts (Flexbox, Grid, breakpoints), CSS custom variables themes, glassmorphism filters, scrollbars, and keyframe animations.
- **JavaScript (ES6+)**: Vanilla state management, local storage manipulation, asynchronous fetch APIs, modal actions, and DOM rendering.
- **Remix Icon**: Modern vector glyphs for navigation, buttons, and badges.
- **Google Fonts**: Clean sans-serif pairings using 'Outfit' for headers and 'Inter' for body readable copies.

---

## Installation & Local Execution

This project is built as a pure frontend application with no build-step compilers or server installations required. It requires a local development server to fetch the local database (`jobs.json`) due to standard browser CORS limitations.

### Setup Instructions

1. **Clone/Download the Workspace**:
   Ensure all files (`index.html`, `styles.css`, `script.js`, `jobs.json`) are located in the same directory.

2. **Run a Local Web Server**:
   To prevent CORS issues when reading `jobs.json`, open the project directory in a terminal and start any local server.
   
   *Using VS Code*: Install the **Live Server** extension, open `index.html`, and click the **Go Live** button.
   
   *Using Node.js / NPM* (Install a quick static server):
   ```bash
   npm install -g serve
   serve .
   ```
   
   *Using Python*:
   ```bash
   # Python 3
   python -m http.server 8000
   ```

3. **Browse the Site**:
   Navigate to the local port displayed (e.g. `http://localhost:5000` or `http://127.0.5.1:8000`) in your web browser.

---

## Customization & Extension

- **Modify Listings**: You can easily add, delete, or update job postings by editing the `jobs.json` file. The statistics dashboard, category opening numbers, and filtering select lists will automatically recalculate and update on reload.
- **Adjust Pagination**: To display more or fewer job cards per page, modify the `jobsPerPage` constant in `script.js` (currently set to `6`).
- **Simulate Real APIs**: The asynchronous `loadJobData` fetch function is prepared to connect with server endpoints or cloud databases (like Firebase, Supabase, or REST backends) by simply updating the URL target.

---

## Live Deployment

The project is structured and fully optimized for zero-configuration deployments on any static host:
- **Vercel**: Run `vercel` in the project root.
- **Netlify**: Drag-and-drop the directory into the Netlify Web app.
- **GitHub Pages**: Push to a repository, navigate to `Settings -> Pages`, and select the branch and folder to host.
