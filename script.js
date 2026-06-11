/**
 * CareerCraft Job Board Portal JS Logic - Enhanced Visual Edition
 * Preserves all original functional workflows (Search, Filters, Pagination, Saved Jobs drawer,
 * Details modal, Light/Dark theme sync) while implementing new visual triggers.
 */

// ==========================================================================
// STATE MANAGEMENT
// ==========================================================================
let allJobs = [];
let filteredJobs = [];
let savedJobIds = new Set();
let currentPage = 1;
const jobsPerPage = 6;

const activeFilters = {
  search: '',
  category: 'all',
  location: 'all',
  experience: 'all',
  featured: false,
  urgent: false,
  sort: 'default'
};

// Current reference date for relative "posted ago" times
const REF_DATE = new Date("2026-06-11");

// ==========================================================================
// DOM ELEMENTS REFERENCE
// ==========================================================================
const DOM = {
  // Themes & Nav
  html: document.documentElement,
  themeToggle: document.getElementById('theme-toggle'),
  themeIcon: document.getElementById('theme-icon'),
  mobileMenuToggle: document.getElementById('mobile-menu-toggle'),
  navLinks: document.getElementById('nav-links'),
  
  // Hero Search Panel
  heroSearchTitle: document.getElementById('hero-search-title'),
  heroSearchLocation: document.getElementById('hero-search-location'),
  heroSearchCategory: document.getElementById('hero-search-category'),
  heroSearchSubmit: document.getElementById('hero-search-submit'),
  
  // Stats
  statJobs: document.getElementById('stat-jobs'),
  statCompanies: document.getElementById('stat-companies'),
  statLocations: document.getElementById('stat-locations'),
  statSaved: document.getElementById('stat-saved'),
  
  // Search & Filters (Sidebar)
  searchInput: document.getElementById('search-input'),
  filterCategory: document.getElementById('filter-category'),
  filterLocation: document.getElementById('filter-location'),
  filterExperience: document.getElementById('filter-experience'),
  checkFeatured: document.getElementById('check-featured'),
  checkUrgent: document.getElementById('check-urgent'),
  resetFiltersBtn: document.getElementById('reset-filters'),
  clearFiltersLink: document.getElementById('clear-filters'),
  sortJobs: document.getElementById('sort-jobs'),
  categoryCards: document.querySelectorAll('.category-card'),
  
  // Mobile Filter Drawer
  mobileFilterToggle: document.getElementById('mobile-filter-toggle'),
  closeMobileFilters: document.getElementById('close-mobile-filters'),
  filterSidebar: document.getElementById('filter-sidebar'),
  
  // Listings & Grids
  jobsGrid: document.getElementById('jobs-grid'),
  resultsCount: document.getElementById('results-count'),
  emptyState: document.getElementById('empty-state'),
  emptyResetBtn: document.getElementById('empty-reset-btn'),
  pagination: document.getElementById('pagination'),
  featuredGrid: document.getElementById('featured-grid'),
  
  // Saved Jobs Drawer
  savedJobsToggle: document.getElementById('saved-jobs-toggle'),
  savedCountBadge: document.getElementById('saved-count'),
  savedDrawerCount: document.getElementById('saved-drawer-count'),
  drawerOverlay: document.getElementById('drawer-overlay'),
  savedDrawer: document.getElementById('saved-drawer'),
  drawerClose: document.getElementById('drawer-close'),
  savedList: document.getElementById('saved-list'),
  savedEmptyState: document.getElementById('saved-empty-state'),
  browseSavedBtn: document.getElementById('browse-saved-btn'),
  
  // Modal
  modalOverlay: document.getElementById('modal-overlay'),
  jobModal: document.getElementById('job-modal'),
  modalClose: document.getElementById('modal-close'),
  modalBodyContent: document.getElementById('modal-body-content'),
  
  // Footer Link Filtering
  footerLinksCat: document.querySelectorAll('[data-filter-cat]'),
  footerLinksLoc: document.querySelectorAll('[data-filter-loc]'),
  
  // Back To Top
  backToTop: document.getElementById('back-to-top'),
  
  // Newsletter
  newsletterForm: document.getElementById('newsletter-form'),
  newsletterEmail: document.getElementById('newsletter-email'),
  
  // Toast Container
  toastContainer: document.getElementById('toast-container')
};

// ==========================================================================
// TOAST SYSTEM
// ==========================================================================
function showToast(message, type = 'success') {
  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  
  let iconClass = 'ri-checkbox-circle-fill';
  if (type === 'error') iconClass = 'ri-error-warning-fill';
  if (type === 'info') iconClass = 'ri-information-fill';
  
  toast.innerHTML = `
    <i class="${iconClass} toast-icon"></i>
    <div class="toast-message">${message}</div>
    <i class="ri-close-line toast-close" aria-label="Close Notification"></i>
  `;
  
  toast.querySelector('.toast-close').addEventListener('click', () => {
    removeToast(toast);
  });
  
  DOM.toastContainer.appendChild(toast);
  
  setTimeout(() => {
    removeToast(toast);
  }, 4000);
}

function removeToast(toast) {
  toast.classList.add('removing');
  toast.addEventListener('transitionend', () => {
    toast.remove();
  });
}

// ==========================================================================
// THEME SWITCHER (DARK MODE)
// ==========================================================================
function initTheme() {
  const savedTheme = localStorage.getItem('career-theme') || 'light';
  DOM.html.setAttribute('data-theme', savedTheme);
  updateThemeIcon(savedTheme);
}

function updateThemeIcon(theme) {
  if (theme === 'dark') {
    DOM.themeIcon.className = 'ri-sun-line';
  } else {
    DOM.themeIcon.className = 'ri-moon-line';
  }
}

function toggleTheme() {
  const currentTheme = DOM.html.getAttribute('data-theme');
  const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
  
  DOM.html.setAttribute('data-theme', newTheme);
  localStorage.setItem('career-theme', newTheme);
  updateThemeIcon(newTheme);
  showToast(`Theme switched to ${newTheme === 'dark' ? 'Dark' : 'Light'} Mode`, 'info');
}

// ==========================================================================
// LOCAL STORAGE PERSISTENCE (SAVED JOBS)
// ==========================================================================
function initSavedJobs() {
  const stored = localStorage.getItem('career-saved-jobs');
  if (stored) {
    try {
      const ids = JSON.parse(stored);
      savedJobIds = new Set(ids);
    } catch (e) {
      savedJobIds = new Set();
    }
  }
  updateSavedBadgeCount();
}

function updateSavedBadgeCount() {
  const count = savedJobIds.size;
  DOM.savedCountBadge.textContent = count;
  DOM.savedDrawerCount.textContent = count;
}

function toggleSaveJob(jobId, event) {
  if (event) event.stopPropagation();
  
  const isSaved = savedJobIds.has(jobId);
  const job = allJobs.find(j => j.id === jobId);
  
  if (isSaved) {
    savedJobIds.delete(jobId);
    showToast(`Removed "${job ? job.title : 'Job'}" from bookmarks`, 'info');
  } else {
    savedJobIds.add(jobId);
    showToast(`Saved "${job ? job.title : 'Job'}" to bookmarks`, 'success');
  }
  
  localStorage.setItem('career-saved-jobs', JSON.stringify([...savedJobIds]));
  updateSavedBadgeCount();
  
  // Refresh job cards
  renderJobs();
  renderFeaturedJobs();
  
  if (DOM.savedDrawer.classList.contains('active')) {
    renderSavedJobsList();
  }
}

// ==========================================================================
// DATA LOADING & DYNAMIC COUNTERS
// ==========================================================================
async function loadJobData() {
  showSkeletons();
  
  try {
    const response = await fetch('jobs.json');
    if (!response.ok) throw new Error('Data fetch failed');
    allJobs = await response.json();
    
    // Quick artificial wait of 600ms for premium realistic UX
    setTimeout(() => {
      filteredJobs = [...allJobs];
      initDynamicCompanyOpenings();
      updateStatistics();
      updateCategoryBadgeCounts();
      renderFeaturedJobs();
      renderJobs();
      initScrollReveal();
    }, 600);
    
  } catch (error) {
    console.error(error);
    DOM.jobsGrid.innerHTML = `
      <div class="empty-state">
        <div class="empty-icon" style="color: var(--danger);"><i class="ri-error-warning-line"></i></div>
        <h3>Failed to Load Careers</h3>
        <p>There was an error retrieving the job listings. Please refresh the page or check your connection.</p>
      </div>
    `;
    showToast("Error loading careers database. Please refresh.", "error");
  }
}

function showSkeletons() {
  DOM.jobsGrid.innerHTML = '';
  for (let i = 0; i < jobsPerPage; i++) {
    const skeleton = document.createElement('div');
    skeleton.className = 'job-card skeleton-card';
    skeleton.innerHTML = `
      <div class="card-header">
        <div class="skeleton-pulse skeleton-logo"></div>
        <div class="company-meta" style="width: 100%;">
          <div class="skeleton-pulse skeleton-text title" style="height: 1.5rem; width: 65%;"></div>
          <div class="skeleton-pulse skeleton-text meta" style="height: 0.85rem; width: 35%; margin-top: 0.5rem;"></div>
        </div>
      </div>
      <div style="display: flex; gap: 0.5rem; margin: 1rem 0;">
        <div class="skeleton-pulse skeleton-text" style="width: 5rem; height: 1.25rem; border-radius: var(--radius-sm);"></div>
        <div class="skeleton-pulse skeleton-text" style="width: 6rem; height: 1.25rem; border-radius: var(--radius-sm);"></div>
      </div>
      <div>
        <div class="skeleton-pulse skeleton-text desc-line-1"></div>
        <div class="skeleton-pulse skeleton-text desc-line-2"></div>
      </div>
      <div class="card-footer" style="padding-top: 1.25rem;">
        <div>
          <div class="skeleton-pulse skeleton-text" style="width: 3rem; height: 0.75rem;"></div>
          <div class="skeleton-pulse skeleton-text" style="width: 6rem; height: 1.25rem; margin-top: 0.25rem;"></div>
        </div>
        <div class="skeleton-pulse skeleton-text button" style="width: 7rem; height: 2.25rem;"></div>
      </div>
    `;
    DOM.jobsGrid.appendChild(skeleton);
  }
}

function updateStatistics() {
  // Stats counter configurations
  DOM.statJobs.setAttribute('data-target', 50);
  DOM.statCompanies.setAttribute('data-target', 18);
  DOM.statLocations.setAttribute('data-target', 7);
  DOM.statSaved.setAttribute('data-target', 1200);
  
  // Run count animations
  animateCounter(DOM.statJobs);
  animateCounter(DOM.statCompanies);
  animateCounter(DOM.statLocations);
  animateCounter(DOM.statSaved);
}

function animateCounter(element) {
  const target = +element.getAttribute('data-target');
  let count = 0;
  const duration = 1200; // 1.2 seconds
  const stepTime = Math.max(Math.floor(duration / (target || 1)), 15);
  
  const timer = setInterval(() => {
    // scale increments logically
    const increment = Math.ceil(target / 40);
    count += increment;
    if (count >= target) {
      element.textContent = target + "+";
      clearInterval(timer);
    } else {
      element.textContent = count;
    }
  }, stepTime);
}

function updateCategoryBadgeCounts() {
  const categories = ['IT', 'Design', 'Marketing', 'Finance', 'HR'];
  categories.forEach(cat => {
    const count = allJobs.filter(j => j.category === cat).length;
    const badge = document.getElementById(`count-${cat.toLowerCase()}`);
    if (badge) {
      badge.textContent = `${count} Openings`;
    }
  });
}

// ==========================================================================
// DYNAMIC POPULAR COMPANIES COUNTS & FILTERS
// ==========================================================================
function initDynamicCompanyOpenings() {
  const companies = ['Google', 'Microsoft', 'Amazon', 'Infosys', 'TCS', 'Accenture'];
  companies.forEach(company => {
    const count = allJobs.filter(j => j.company.toLowerCase() === company.toLowerCase()).length;
    const countEl = document.getElementById(`open-${company.toLowerCase()}`);
    if (countEl) {
      countEl.textContent = `${count} Openings`;
    }
  });
  
  // Bind click handlers to company cards
  const companyCards = document.querySelectorAll('.company-brand-card');
  companyCards.forEach(card => {
    card.addEventListener('click', () => {
      const company = card.getAttribute('data-company');
      // Set company search filter
      DOM.searchInput.value = company;
      activeFilters.search = company;
      
      showToast(`Filtering for opportunities at ${company}`, 'success');
      
      // Scroll smoothly to jobs section
      DOM.searchInput.scrollIntoView({ behavior: 'smooth', block: 'start' });
      filterAndSortJobs(true);
    });
  });
}

// ==========================================================================
// FEATURED JOBS SECTION RENDERER
// ==========================================================================
function renderFeaturedJobs() {
  DOM.featuredGrid.innerHTML = '';
  
  // Extract top 3 featured jobs
  const featured = allJobs.filter(j => j.featured === true).slice(0, 3);
  
  featured.forEach(job => {
    const isSaved = savedJobIds.has(job.id);
    const initials = getCompanyInitials(job.company);
    
    const card = document.createElement('article');
    card.className = 'featured-card';
    
    card.innerHTML = `
      <div class="card-header" style="margin-bottom: 0.75rem;">
        <div class="company-logo-badge" style="background-color: ${job.logoBg}; color: ${job.logoColor};" aria-hidden="true">
          ${initials}
        </div>
        <div class="company-meta">
          <span class="company-name" style="font-weight: 700; color: var(--primary);">${job.company}</span>
          <a href="javascript:void(0)" class="job-title-link" onclick="openJobDetails(${job.id})" style="font-size: 1.15rem;">${job.title}</a>
        </div>
        <button class="save-card-btn ${isSaved ? 'saved' : ''}" onclick="toggleSaveJob(${job.id}, event)" aria-label="${isSaved ? 'Unsave Job' : 'Save Job'}">
          <i class="${isSaved ? 'ri-heart-3-fill' : 'ri-heart-3-line'}"></i>
        </button>
      </div>
      
      <div class="job-tags" style="margin-bottom: 1.25rem;">
        <span class="tag tag-featured"><i class="ri-sparkling-fill"></i> Featured</span>
        ${job.urgent ? '<span class="tag tag-urgent"><i class="ri-fire-fill"></i> Urgent</span>' : ''}
        <span class="tag tag-location"><i class="ri-map-pin-2-line"></i> ${job.location}</span>
      </div>
      
      <p class="job-desc" style="margin-bottom: 1.5rem; font-size: 0.875rem;">${job.shortDesc}</p>
      
      <div class="card-footer" style="padding-top: 1rem; margin-top: 0; border-top: 1px solid var(--border);">
        <div>
          <span class="salary-label">Estimated Salary</span>
          <span class="salary-value" style="font-size: 1rem;">${job.salary.split(' ')[0]} LPA</span>
        </div>
        <button class="btn btn-primary btn-sm" onclick="openJobDetails(${job.id})">Apply Now</button>
      </div>
    `;
    
    DOM.featuredGrid.appendChild(card);
  });
}

// ==========================================================================
// JOB LISTING RENDERER & PAGINATION
// ==========================================================================
function getCompanyInitials(companyName) {
  const parts = companyName.split(' ');
  if (parts.length >= 2) {
    return (parts[0][0] + parts[1][0]).toUpperCase();
  }
  return companyName.substring(0, 2).toUpperCase();
}

function calculateRelativeDate(postedDateStr) {
  const postedDate = new Date(postedDateStr);
  const diffTime = Math.abs(REF_DATE - postedDate);
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  
  if (diffDays === 0) return 'Posted today';
  if (diffDays === 1) return 'Posted 1 day ago';
  return `Posted ${diffDays} days ago`;
}

function renderJobs() {
  DOM.jobsGrid.innerHTML = '';
  
  if (filteredJobs.length === 0) {
    DOM.emptyState.classList.remove('hidden');
    DOM.pagination.innerHTML = '';
    DOM.resultsCount.textContent = 'Showing 0 of 0 jobs';
    return;
  }
  
  DOM.emptyState.classList.add('hidden');
  
  const totalPages = Math.ceil(filteredJobs.length / jobsPerPage);
  if (currentPage > totalPages) currentPage = totalPages || 1;
  
  const startIdx = (currentPage - 1) * jobsPerPage;
  const endIdx = startIdx + jobsPerPage;
  const activePageJobs = filteredJobs.slice(startIdx, endIdx);
  
  DOM.resultsCount.textContent = `Showing ${startIdx + 1} - ${Math.min(endIdx, filteredJobs.length)} of ${filteredJobs.length} jobs`;
  
  activePageJobs.forEach(job => {
    const isSaved = savedJobIds.has(job.id);
    const relativeTime = calculateRelativeDate(job.postedDate);
    const initials = getCompanyInitials(job.company);
    
    const card = document.createElement('article');
    card.className = `job-card ${job.featured ? 'featured-card-highlight' : ''}`;
    card.setAttribute('data-id', job.id);
    
    // Build Skills tags layout
    const skillsHtml = job.skills.slice(0, 4).map(skill => `<span class="skill-tag" style="padding: 0.15rem 0.5rem; font-size: 0.75rem;">${skill}</span>`).join(' ');
    
    card.innerHTML = `
      <div>
        <div class="card-header">
          <div class="company-logo-badge" style="background-color: ${job.logoBg}; color: ${job.logoColor};" aria-hidden="true">
            ${initials}
          </div>
          <div class="company-meta">
            <span class="company-name">${job.company}</span>
            <a href="javascript:void(0)" class="job-title-link" onclick="openJobDetails(${job.id})">${job.title}</a>
          </div>
          <button class="save-card-btn ${isSaved ? 'saved' : ''}" onclick="toggleSaveJob(${job.id}, event)" aria-label="${isSaved ? 'Unsave Job' : 'Save Job'}">
            <i class="${isSaved ? 'ri-heart-3-fill' : 'ri-heart-3-line'}"></i>
          </button>
        </div>
        
        <div class="job-tags" style="margin-top: 1rem;">
          ${job.featured ? '<span class="tag tag-featured"><i class="ri-sparkling-fill"></i> Featured</span>' : ''}
          ${job.urgent ? '<span class="tag tag-urgent"><i class="ri-fire-fill"></i> Urgent</span>' : ''}
          <span class="tag tag-category-${job.category.toLowerCase()}">${job.category}</span>
          <span class="tag tag-location"><i class="ri-map-pin-2-line"></i> ${job.location}</span>
          <span class="tag tag-experience"><i class="ri-briefcase-line"></i> ${job.experience}</span>
        </div>
        
        <p class="job-desc" style="margin-top: 1rem;">${job.shortDesc}</p>
        
        <div class="modal-skills-list" style="margin-top: 1rem; gap: 0.35rem;">
          ${skillsHtml}
          ${job.skills.length > 4 ? `<span class="skill-tag" style="padding: 0.15rem 0.5rem; font-size: 0.75rem; color: var(--primary); font-weight: 700;">+${job.skills.length - 4} more</span>` : ''}
        </div>
      </div>
      
      <div class="card-footer">
        <div class="job-salary">
          <span class="salary-label">Estimated Salary</span>
          <span class="salary-value">${job.salary.split(' ')[0]} LPA</span>
        </div>
        
        <div style="display: flex; align-items: center; gap: 0.75rem;">
          <span class="posted-date"><i class="ri-time-line"></i> ${relativeTime}</span>
          <button class="btn btn-secondary btn-sm" onclick="openJobDetails(${job.id})">Details</button>
          <button class="btn btn-primary btn-sm" onclick="applyDirectly(${job.id}, '${job.company}')">Apply Now</button>
        </div>
      </div>
    `;
    
    DOM.jobsGrid.appendChild(card);
  });
  
  renderPaginationControls(totalPages);
}

function renderPaginationControls(totalPages) {
  DOM.pagination.innerHTML = '';
  
  if (totalPages <= 1) return;
  
  const prevBtn = document.createElement('button');
  prevBtn.className = 'page-btn';
  prevBtn.innerHTML = '<i class="ri-arrow-left-s-line"></i>';
  prevBtn.disabled = currentPage === 1;
  prevBtn.setAttribute('aria-label', 'Previous Page');
  prevBtn.addEventListener('click', () => changePage(currentPage - 1));
  DOM.pagination.appendChild(prevBtn);
  
  for (let i = 1; i <= totalPages; i++) {
    const pageBtn = document.createElement('button');
    pageBtn.className = `page-btn ${currentPage === i ? 'active' : ''}`;
    pageBtn.textContent = i;
    pageBtn.setAttribute('aria-label', `Page ${i}`);
    if (currentPage === i) pageBtn.setAttribute('aria-current', 'page');
    
    pageBtn.addEventListener('click', () => changePage(i));
    DOM.pagination.appendChild(pageBtn);
  }
  
  const nextBtn = document.createElement('button');
  nextBtn.className = 'page-btn';
  nextBtn.innerHTML = '<i class="ri-arrow-right-s-line"></i>';
  nextBtn.disabled = currentPage === totalPages;
  nextBtn.setAttribute('aria-label', 'Next Page');
  nextBtn.addEventListener('click', () => changePage(currentPage + 1));
  DOM.pagination.appendChild(nextBtn);
}

function changePage(pageNumber) {
  currentPage = pageNumber;
  renderJobs();
  
  // Scroll smoothly up to search pane
  const elementPosition = DOM.searchInput.getBoundingClientRect().top + window.scrollY;
  const offsetPosition = elementPosition - 100;
  
  window.scrollTo({
    top: offsetPosition,
    behavior: 'smooth'
  });
}

// ==========================================================================
// SEARCH & FILTER SYSTEM
// ==========================================================================
function filterAndSortJobs(triggerSkeleton = true) {
  if (triggerSkeleton) {
    showSkeletons();
  }
  
  const query = activeFilters.search.toLowerCase().trim();
  const category = activeFilters.category;
  const location = activeFilters.location;
  const experience = activeFilters.experience;
  const featuredOnly = activeFilters.featured;
  const urgentOnly = activeFilters.urgent;
  const sortOption = activeFilters.sort;
  
  let matches = allJobs.filter(job => {
    const textMatch = !query || 
      job.title.toLowerCase().includes(query) ||
      job.company.toLowerCase().includes(query) ||
      job.shortDesc.toLowerCase().includes(query) ||
      job.skills.some(skill => skill.toLowerCase().includes(query));
      
    const categoryMatch = category === 'all' || job.category === category;
    const locationMatch = location === 'all' || job.location.toLowerCase() === location.toLowerCase();
    const experienceMatch = experience === 'all' || job.experience === experience;
    const featuredMatch = !featuredOnly || job.featured === true;
    const urgentMatch = !urgentOnly || job.urgent === true;
    
    return textMatch && categoryMatch && locationMatch && experienceMatch && featuredMatch && urgentMatch;
  });
  
  // Sorting matches
  if (sortOption === 'salary-high') {
    matches.sort((a, b) => {
      const getHighVal = str => {
        const numbers = str.replace(/[^0-9]/g, '');
        return parseFloat(str.split('-')[1] || str) || 0;
      };
      return getHighVal(b.salary) - getHighVal(a.salary);
    });
  } else if (sortOption === 'title-asc') {
    matches.sort((a, b) => a.title.localeCompare(b.title));
  } else {
    // default sorts by featured first, then ID
    matches.sort((a, b) => {
      if (a.featured !== b.featured) {
        return b.featured ? 1 : -1;
      }
      return a.id - b.id;
    });
  }
  
  filteredJobs = matches;
  currentPage = 1;
  
  if (triggerSkeleton) {
    setTimeout(() => {
      renderJobs();
    }, 300);
  } else {
    renderJobs();
  }
}

// Hero Search Panel Handler
function handleHeroSearchSubmit() {
  const titleVal = DOM.heroSearchTitle.value.trim();
  const locVal = DOM.heroSearchLocation.value.trim();
  const catVal = DOM.heroSearchCategory.value;
  
  // Sync to main filters
  DOM.searchInput.value = titleVal;
  activeFilters.search = titleVal;
  
  DOM.filterLocation.value = locVal ? locVal : 'all';
  activeFilters.location = locVal ? locVal : 'all';
  
  DOM.filterCategory.value = catVal;
  activeFilters.category = catVal;
  
  // Sync Category Cards styling active
  DOM.categoryCards.forEach(card => {
    if (card.getAttribute('data-category') === catVal) {
      card.classList.add('active');
    } else {
      card.classList.remove('active');
    }
  });
  
  showToast("Searching for matching job records...", "info");
  
  // Scroll to job listings
  DOM.searchInput.scrollIntoView({ behavior: 'smooth', block: 'start' });
  
  filterAndSortJobs(true);
}

// Reset/Clear Filters
function resetAllFilters() {
  DOM.searchInput.value = '';
  DOM.filterCategory.value = 'all';
  DOM.filterLocation.value = 'all';
  DOM.filterExperience.value = 'all';
  DOM.checkFeatured.checked = false;
  DOM.checkUrgent.checked = false;
  DOM.sortJobs.value = 'default';
  
  // Hero inputs
  DOM.heroSearchTitle.value = '';
  DOM.heroSearchLocation.value = '';
  DOM.heroSearchCategory.value = 'all';
  
  activeFilters.search = '';
  activeFilters.category = 'all';
  activeFilters.location = 'all';
  activeFilters.experience = 'all';
  activeFilters.featured = false;
  activeFilters.urgent = false;
  activeFilters.sort = 'default';
  
  DOM.categoryCards.forEach(c => c.classList.remove('active'));
  
  filterAndSortJobs(true);
  showToast("All filters and searches have been reset", "info");
}

let searchTimeout;
function handleSearchInput(e) {
  clearTimeout(searchTimeout);
  activeFilters.search = e.target.value;
  
  searchTimeout = setTimeout(() => {
    filterAndSortJobs(false);
  }, 300);
}

// Category Card Clicking
function handleCategoryCardClick(card) {
  const cat = card.getAttribute('data-category');
  
  if (activeFilters.category === cat) {
    activeFilters.category = 'all';
    DOM.filterCategory.value = 'all';
    card.classList.remove('active');
    showToast(`Removed "${cat}" category filter`, 'info');
  } else {
    activeFilters.category = cat;
    DOM.filterCategory.value = cat;
    
    DOM.categoryCards.forEach(c => c.classList.remove('active'));
    card.classList.add('active');
    showToast(`Filtering for "${cat}" opportunities`, 'success');
  }
  
  filterAndSortJobs(true);
  DOM.jobsGrid.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

// Direct card application action
function applyDirectly(jobId, companyName) {
  showToast(`Application submitted successfully to ${companyName}!`, 'success');
}

// ==========================================================================
// SAVED JOBS DRAWER LOGIC
// ==========================================================================
function openSavedDrawer() {
  renderSavedJobsList();
  DOM.drawerOverlay.classList.add('active');
  DOM.savedDrawer.classList.add('active');
  DOM.savedDrawer.setAttribute('aria-hidden', 'false');
  DOM.drawerOverlay.setAttribute('aria-hidden', 'false');
  document.body.style.overflow = 'hidden';
}

function closeSavedDrawer() {
  DOM.drawerOverlay.classList.remove('active');
  DOM.savedDrawer.classList.remove('active');
  DOM.savedDrawer.setAttribute('aria-hidden', 'true');
  DOM.drawerOverlay.setAttribute('aria-hidden', 'true');
  document.body.style.overflow = '';
}

function renderSavedJobsList() {
  DOM.savedList.innerHTML = '';
  
  if (savedJobIds.size === 0) {
    DOM.savedEmptyState.classList.remove('hidden');
    DOM.savedList.classList.add('hidden');
    return;
  }
  
  DOM.savedEmptyState.classList.add('hidden');
  DOM.savedList.classList.remove('hidden');
  
  savedJobIds.forEach(id => {
    const job = allJobs.find(j => j.id === id);
    if (!job) return;
    
    const initials = getCompanyInitials(job.company);
    const item = document.createElement('div');
    item.className = 'saved-item';
    
    item.innerHTML = `
      <div class="saved-item-logo" style="background-color: ${job.logoBg}; color: ${job.logoColor};" aria-hidden="true">
        ${initials}
      </div>
      <div class="saved-item-meta">
        <a href="javascript:void(0)" class="saved-item-title" onclick="openSavedJobDetails(${job.id})">${job.title}</a>
        <div class="saved-item-company">${job.company}</div>
        <div class="saved-item-details">
          <span><i class="ri-map-pin-2-line"></i> ${job.location}</span>
          <span><i class="ri-coins-line"></i> ${job.salary.split(' ')[0]} LPA</span>
        </div>
      </div>
      <button class="saved-item-remove-btn" onclick="toggleSaveJob(${job.id}, event)" aria-label="Remove Bookmarked Job">
        <i class="ri-delete-bin-7-line"></i>
      </button>
    `;
    
    DOM.savedList.appendChild(item);
  });
}

function openSavedJobDetails(id) {
  closeSavedDrawer();
  setTimeout(() => {
    openJobDetails(id);
  }, 250);
}

// ==========================================================================
// JOB DETAILS MODAL LOGIC
// ==========================================================================
function openJobDetails(id) {
  const job = allJobs.find(j => j.id === id);
  if (!job) return;
  
  const initials = getCompanyInitials(job.company);
  const relativeTime = calculateRelativeDate(job.postedDate);
  const isSaved = savedJobIds.has(job.id);
  
  const descParagraphs = job.fullDesc
    .split('\n\n')
    .map(p => `<p class="modal-desc-text" style="margin-bottom: 1rem;">${p}</p>`)
    .join('');
    
  DOM.modalBodyContent.innerHTML = `
    <div class="modal-header-section">
      <div class="company-logo-badge" style="background-color: ${job.logoBg}; color: ${job.logoColor}; width: 4.5rem; height: 4.5rem; font-size: 1.75rem;" aria-hidden="true">
        ${initials}
      </div>
      <div class="modal-header-meta">
        <h2>${job.title}</h2>
        <div class="company-row">
          <span>${job.company}</span>
          <span style="color: var(--text-muted); font-size: 1.25rem;">&bull;</span>
          <span style="color: var(--primary); font-size: 0.9rem;"><i class="ri-global-line"></i> Verified Employer</span>
        </div>
        <div class="job-tags" style="margin-top: 1rem;">
          ${job.featured ? '<span class="tag tag-featured"><i class="ri-sparkling-fill"></i> Premium Listing</span>' : ''}
          ${job.urgent ? '<span class="tag tag-urgent"><i class="ri-fire-fill"></i> Urgent Hiring</span>' : ''}
          <span class="tag tag-category-${job.category.toLowerCase()}">${job.category}</span>
          <span class="tag tag-location"><i class="ri-map-pin-2-line"></i> ${job.location}</span>
          <span class="tag tag-experience"><i class="ri-briefcase-line"></i> ${job.experience} Level</span>
        </div>
      </div>
    </div>
    
    <div class="modal-grid-content">
      <div class="modal-main-col">
        <div>
          <h3 class="modal-section-title"><i class="ri-article-line"></i> Job Description</h3>
          <div>${descParagraphs}</div>
        </div>
        
        <div>
          <h3 class="modal-section-title"><i class="ri-checkbox-circle-line"></i> Key Requirements</h3>
          <ul class="modal-list">
            ${job.requirements.map(req => `<li><i class="ri-checkbox-circle-fill"></i> ${req}</li>`).join('')}
          </ul>
        </div>
        
        <div>
          <h3 class="modal-section-title"><i class="ri-list-check-3"></i> Core Skills Required</h3>
          <div class="modal-skills-list">
            ${job.skills.map(skill => `<span class="skill-tag">${skill}</span>`).join('')}
          </div>
        </div>
      </div>
      
      <div class="modal-side-col">
        <div class="modal-info-widget">
          <div class="widget-item">
            <div class="widget-icon-wrapper"><i class="ri-coins-line"></i></div>
            <div class="widget-text">
              <span class="widget-label">Annual Salary</span>
              <span class="widget-value salary">${job.salary}</span>
            </div>
          </div>
          
          <div class="widget-item">
            <div class="widget-icon-wrapper"><i class="ri-map-pin-line"></i></div>
            <div class="widget-text">
              <span class="widget-label">Job Location</span>
              <span class="widget-value">${job.location}, India</span>
            </div>
          </div>
          
          <div class="widget-item">
            <div class="widget-icon-wrapper"><i class="ri-calendar-todo-line"></i></div>
            <div class="widget-text">
              <span class="widget-label">Post Date</span>
              <span class="widget-value">${relativeTime}</span>
            </div>
          </div>
          
          <div class="widget-item">
            <div class="widget-icon-wrapper"><i class="ri-user-star-line"></i></div>
            <div class="widget-text">
              <span class="widget-label">Experience Bracket</span>
              <span class="widget-value">${job.experience}</span>
            </div>
          </div>
        </div>
        
        <div class="modal-company-info-card">
          <h4>About ${job.company}</h4>
          <p>${job.companyDesc}</p>
          <span style="font-size: 0.8rem; font-weight: 600; color: var(--primary); margin-top: 0.5rem; display: flex; align-items: center; gap: 0.25rem;">
            Visit Website <i class="ri-external-link-line"></i>
          </span>
        </div>
        
        <div class="modal-actions">
          <button class="btn btn-primary" id="modal-apply-btn" onclick="handleJobApplication(${job.id}, '${job.company}')">
            Apply Now <i class="ri-send-plane-fill"></i>
          </button>
          
          <button class="btn btn-secondary" onclick="toggleSaveJob(${job.id}); syncModalSaveBtn(this, ${job.id});">
            <i class="${isSaved ? 'ri-heart-3-fill' : 'ri-heart-3-line'}" style="${isSaved ? 'color: var(--danger);' : ''}"></i>
            <span>${isSaved ? 'Saved to Bookmarks' : 'Save Job Position'}</span>
          </button>
        </div>
      </div>
    </div>
  `;
  
  DOM.modalOverlay.classList.add('active');
  DOM.jobModal.classList.add('active');
  DOM.jobModal.setAttribute('aria-hidden', 'false');
  DOM.modalOverlay.setAttribute('aria-hidden', 'false');
  document.body.style.overflow = 'hidden';
}

function syncModalSaveBtn(buttonEl, jobId) {
  const isSaved = savedJobIds.has(jobId);
  const icon = buttonEl.querySelector('i');
  const span = buttonEl.querySelector('span');
  
  if (isSaved) {
    icon.className = 'ri-heart-3-fill';
    icon.style.color = 'var(--danger)';
    span.textContent = 'Saved to Bookmarks';
  } else {
    icon.className = 'ri-heart-3-line';
    icon.style.color = '';
    span.textContent = 'Save Job Position';
  }
}

function closeJobModal() {
  DOM.modalOverlay.classList.remove('active');
  DOM.jobModal.classList.remove('active');
  DOM.jobModal.setAttribute('aria-hidden', 'true');
  DOM.modalOverlay.setAttribute('aria-hidden', 'true');
  document.body.style.overflow = '';
}

function handleJobApplication(jobId, companyName) {
  const applyBtn = document.getElementById('modal-apply-btn');
  applyBtn.disabled = true;
  applyBtn.innerHTML = `<i class="ri-loader-4-line" style="animation: rotate 1s linear infinite;"></i> Submitting Application...`;
  
  if (!document.getElementById('keyframes-rotate')) {
    const style = document.createElement('style');
    style.id = 'keyframes-rotate';
    style.innerHTML = `@keyframes rotate { 100% { transform: rotate(360deg); } }`;
    document.head.appendChild(style);
  }
  
  setTimeout(() => {
    closeJobModal();
    showToast(`Application submitted successfully to ${companyName}!`, 'success');
  }, 1200);
}

// Bind to window context
window.openJobDetails = openJobDetails;
window.handleJobApplication = handleJobApplication;
window.toggleSaveJob = toggleSaveJob;
window.syncModalSaveBtn = syncModalSaveBtn;
window.openSavedJobDetails = openSavedJobDetails;
window.applyDirectly = applyDirectly;

// ==========================================================================
// SCROLL REVEAL (INTERSECTION OBSERVER)
// ==========================================================================
function initScrollReveal() {
  // Add class reveal to sections
  const sections = [
    DOM.featuredGrid.parentElement,
    document.getElementById('categories-section'),
    document.getElementById('companies-section'),
    document.getElementById('jobs-section'),
    document.getElementById('testimonials'),
    document.getElementById('faq')
  ];
  
  sections.forEach(sec => {
    if (sec) {
      sec.classList.add('reveal');
    }
  });
  
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('active');
      }
    });
  }, {
    threshold: 0.15
  });
  
  const revealElements = document.querySelectorAll('.reveal');
  revealElements.forEach(el => observer.observe(el));
}

// ==========================================================================
// FAQ ACCORDION COMPONENT
// ==========================================================================
function initFaqAccordion() {
  const faqQuestions = document.querySelectorAll('.faq-question');
  
  faqQuestions.forEach(btn => {
    btn.addEventListener('click', () => {
      const item = btn.parentElement;
      const isExpanded = btn.getAttribute('aria-expanded') === 'true';
      
      document.querySelectorAll('.faq-item').forEach(otherItem => {
        if (otherItem !== item) {
          otherItem.classList.remove('active');
          otherItem.querySelector('.faq-question').setAttribute('aria-expanded', 'false');
        }
      });
      
      item.classList.toggle('active');
      btn.setAttribute('aria-expanded', !isExpanded);
    });
  });
}

// ==========================================================================
// NEWSLETTER NEWS/FORM SUBMISSION
// ==========================================================================
function initNewsletter() {
  DOM.newsletterForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const email = DOM.newsletterEmail.value.trim();
    
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      showToast("Please enter a valid email address.", "error");
      return;
    }
    
    showToast(`Successfully subscribed! Welcome to CareerCraft weekly letters.`, "success");
    DOM.newsletterEmail.value = '';
  });
}

// ==========================================================================
// DETECT VIEW SCROLLING (BACK TO TOP)
// ==========================================================================
function initScrollHandler() {
  window.addEventListener('scroll', () => {
    if (window.scrollY > 400) {
      DOM.backToTop.classList.add('visible');
    } else {
      DOM.backToTop.classList.remove('visible');
    }
  });
  
  DOM.backToTop.addEventListener('click', () => {
    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  });
}

// ==========================================================================
// INTERACTIVE NAVIGATION AND FOOTER FILTER BRIDGE
// ==========================================================================
function initNavigationBridges() {
  DOM.mobileMenuToggle.addEventListener('click', () => {
    DOM.navLinks.classList.toggle('mobile-active');
  });
  
  const navLinks = document.querySelectorAll('.nav-link');
  navLinks.forEach(link => {
    link.addEventListener('click', () => {
      navLinks.forEach(l => l.classList.remove('active'));
      link.classList.add('active');
      DOM.navLinks.classList.remove('mobile-active');
    });
  });
  
  DOM.footerLinksCat.forEach(link => {
    link.addEventListener('click', () => {
      const cat = link.getAttribute('data-filter-cat');
      DOM.filterCategory.value = cat;
      activeFilters.category = cat;
      filterAndSortJobs(true);
      
      DOM.categoryCards.forEach(card => {
        if (card.getAttribute('data-category') === cat) {
          card.classList.add('active');
        } else {
          card.classList.remove('active');
        }
      });
    });
  });
  
  DOM.footerLinksLoc.forEach(link => {
    link.addEventListener('click', () => {
      const loc = link.getAttribute('data-filter-loc');
      DOM.filterLocation.value = loc;
      activeFilters.location = loc;
      filterAndSortJobs(true);
    });
  });
}

// ==========================================================================
// EVENT LISTENERS INITIALIZATION
// ==========================================================================
function initEventListeners() {
  DOM.themeToggle.addEventListener('click', toggleTheme);
  
  // Hero Search Panel Submit click
  DOM.heroSearchSubmit.addEventListener('click', handleHeroSearchSubmit);
  
  // Saved drawer toggle clicks
  DOM.savedJobsToggle.addEventListener('click', openSavedDrawer);
  DOM.drawerClose.addEventListener('click', closeSavedDrawer);
  DOM.drawerOverlay.addEventListener('click', closeSavedDrawer);
  DOM.browseSavedBtn.addEventListener('click', closeSavedDrawer);
  
  // Modal close clicks
  DOM.modalClose.addEventListener('click', closeJobModal);
  DOM.modalOverlay.addEventListener('click', closeJobModal);
  
  // Real-time Search input
  DOM.searchInput.addEventListener('input', handleSearchInput);
  
  // Mobile filter drawer toggles
  DOM.mobileFilterToggle.addEventListener('click', () => {
    DOM.filterSidebar.classList.add('active');
    DOM.drawerOverlay.classList.add('active');
  });
  
  DOM.closeMobileFilters.addEventListener('click', () => {
    DOM.filterSidebar.classList.remove('active');
    DOM.drawerOverlay.classList.remove('active');
  });
  
  // Select filter drop-downs
  DOM.filterCategory.addEventListener('change', (e) => {
    activeFilters.category = e.target.value;
    DOM.categoryCards.forEach(card => {
      if (card.getAttribute('data-category') === e.target.value) {
        card.classList.add('active');
      } else {
        card.classList.remove('active');
      }
    });
    filterAndSortJobs(true);
  });
  
  DOM.filterLocation.addEventListener('change', (e) => {
    activeFilters.location = e.target.value;
    filterAndSortJobs(true);
  });
  
  DOM.filterExperience.addEventListener('change', (e) => {
    activeFilters.experience = e.target.value;
    filterAndSortJobs(true);
  });
  
  DOM.checkFeatured.addEventListener('change', (e) => {
    activeFilters.featured = e.target.checked;
    filterAndSortJobs(true);
  });
  
  DOM.checkUrgent.addEventListener('change', (e) => {
    activeFilters.urgent = e.target.checked;
    filterAndSortJobs(true);
  });
  
  // Sort listings dropdown
  DOM.sortJobs.addEventListener('change', (e) => {
    activeFilters.sort = e.target.value;
    filterAndSortJobs(false);
  });
  
  // Reset buttons
  DOM.resetFiltersBtn.addEventListener('click', resetAllFilters);
  DOM.clearFiltersLink.addEventListener('click', resetAllFilters);
  DOM.emptyResetBtn.addEventListener('click', resetAllFilters);
  
  // Category cards clicking
  DOM.categoryCards.forEach(card => {
    card.addEventListener('click', () => handleCategoryCardClick(card));
  });
  
  initTheme();
  initSavedJobs();
  initFaqAccordion();
  initNewsletter();
  initScrollHandler();
  initNavigationBridges();
}

// Start everything when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
  initEventListeners();
  loadJobData();
});
