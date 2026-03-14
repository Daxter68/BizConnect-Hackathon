/*
  app.js - BizConnect
  
  This file handles everything that makes the site interactive:
  - Switching between pages (like a single-page app)
  - Showing business cards on the home and feed pages
  - Search and filter on the feed page
  - Rendering a full business profile page
  - The consulting board and post modal
  - Login and signup form handling
  - Toast notifications

  NOTE: There's no real backend here yet - forms show a success message
  and we navigate to another page. When we hook up PHP/MySQL, we'll
  replace those parts with fetch() calls to our API.
*/


// ============================================================
// BUSINESS DATA
// In a real app this would come from a database via PHP.
// For now we just hardcode it here as a JavaScript array.
// ============================================================

// Color pairs for the initials avatars - [background, text]
const AVATAR_COLORS = [
  { bg: '#e8e6fb', text: '#2520a8' }, // light blue
  { bg: '#dcfce7', text: '#166534' }, // light green
  { bg: '#fce7f3', text: '#9d174d' }, // light pink
  { bg: '#fef3c7', text: '#92400e' }, // light amber
  { bg: '#d1fae5', text: '#065f46' }, // light teal
  { bg: '#ede9fe', text: '#5b21b6' }, // light purple
];

// Array of all business objects
const BUSINESSES = [
  {
    id: 1,
    initials: 'SC',
    colorIdx: 0, // index into AVATAR_COLORS
    name: 'Sunrise Creative Co.',
    category: 'Marketing',
    location: 'Kingston',
    // Short desc shown on cards
    desc: 'Brand identity, social media management, and digital campaigns tailored for Caribbean businesses.',
    // Longer desc shown on the profile page
    about: 'Sunrise Creative Co. is a full-service branding and marketing agency based in Kingston. We specialise in helping Caribbean small businesses build strong, memorable identities that resonate with local and international audiences.',
    rating: 5.0,
    reviewCount: 18,
    tag: 'Consulting open', // optional badge shown on card
    website: 'sunrisecreative.jm',
    phone: '+1 (876) 555-0192',
    email: 'hello@sunrisecreative.jm',
    // List of services shown on profile page
    services: [
      { icon: '🎨', name: 'Brand Identity Package', desc: 'Logo, colours, typography, and brand guidelines', price: 'From $25,000 JMD' },
      { icon: '📱', name: 'Social Media Management', desc: 'Monthly content creation, scheduling, and analytics', price: 'From $15,000 JMD/mo' },
      { icon: '📢', name: 'Digital Campaigns', desc: 'Facebook/Instagram ad campaigns with targeting and reporting', price: 'From $20,000 JMD' },
    ],
    // Reviews shown at the bottom of the profile
    reviews: [
      { initials: 'JM', name: 'Jordan M.', rating: 5, date: 'Mar 10, 2026', text: 'Absolutely outstanding service. Delivered ahead of schedule and exceeded expectations.' },
      { initials: 'PS', name: 'Priya S.', rating: 4, date: 'Feb 28, 2026', text: 'Really solid work on our marketing materials. Minor hiccup early on but resolved quickly. Would hire again.' },
      { initials: 'CR', name: 'Carlos R.', rating: 5, date: 'Feb 14, 2026', text: 'Great results on our social campaign. Pricing is fair and the team is easy to work with.' },
    ]
  },
  {
    id: 2,
    initials: 'TL',
    colorIdx: 1,
    name: 'TechLab JA',
    category: 'Technology',
    location: 'St. James',
    desc: 'Custom web applications, IT support, and digital transformation consulting for local SMBs.',
    about: "TechLab JA is Montego Bay's premier software development and IT consulting firm. We build custom web and mobile applications, provide IT infrastructure support, and help small businesses navigate their digital transformation journeys.",
    rating: 4.2,
    reviewCount: 31,
    tag: 'Featured',
    website: 'techlab.jm',
    phone: '+1 (876) 555-0143',
    email: 'info@techlab.jm',
    services: [
      { icon: '💻', name: 'Custom Web Development', desc: 'Bespoke websites and web applications built to your spec', price: 'From $80,000 JMD' },
      { icon: '📲', name: 'Mobile App Development', desc: 'iOS and Android apps for your business', price: 'From $150,000 JMD' },
      { icon: '🛠️', name: 'IT Support Retainer', desc: 'Monthly IT support, maintenance, and security', price: 'From $30,000 JMD/mo' },
    ],
    reviews: [
      { initials: 'AB', name: 'Alexia B.', rating: 5, date: 'Mar 5, 2026', text: 'Built our entire e-commerce platform and it works flawlessly. Professional team.' },
      { initials: 'DK', name: 'Derek K.', rating: 4, date: 'Feb 18, 2026', text: 'Good technical work, project ran a little late but end result was excellent.' },
    ]
  },
  {
    id: 3,
    initials: 'HG',
    colorIdx: 3,
    name: 'Harvest & Grain',
    category: 'Food & Catering',
    location: 'St. Andrew',
    desc: 'Farm-to-table catering, corporate meal packages, and pop-up food experiences across the island.',
    about: 'Harvest & Grain brings farm-fresh Jamaican cuisine to corporate events and private functions. We partner directly with local farmers to deliver the freshest seasonal ingredients to your table.',
    rating: 4.7,
    reviewCount: 9,
    tag: 'New',
    website: 'harvestandgrain.jm',
    phone: '+1 (876) 555-0217',
    email: 'catering@harvestandgrain.jm',
    services: [
      { icon: '🍽️', name: 'Corporate Catering', desc: 'Daily or weekly meal service for offices and teams', price: 'From $2,500 JMD/head' },
      { icon: '🎉', name: 'Event Catering', desc: 'Full-service catering for launches, galas, and celebrations', price: 'From $5,000 JMD/head' },
      { icon: '📦', name: 'Meal Prep Packages', desc: 'Weekly prepared meals delivered to your door', price: 'From $8,500 JMD/wk' },
    ],
    reviews: [
      { initials: 'TW', name: 'Tamara W.', rating: 5, date: 'Mar 8, 2026', text: 'The food was incredible at our company event. Every single guest was raving about it.' },
      { initials: 'ML', name: 'Marcus L.', rating: 4, date: 'Feb 20, 2026', text: 'Great quality, fresh ingredients. Delivery was slightly late but food made up for it.' },
    ]
  },
  {
    id: 4,
    initials: 'LP',
    colorIdx: 2,
    name: 'LexPro Legal',
    category: 'Legal',
    location: 'Kingston',
    desc: 'Business formation, contracts, intellectual property, and commercial legal services for SMBs.',
    about: "LexPro Legal provides accessible, practical legal support tailored to Jamaican small and medium-sized businesses. We specialise in business formation, commercial contracts, employment law, and IP protection.",
    rating: 4.8,
    reviewCount: 22,
    tag: 'Consulting open',
    website: 'lexpro.jm',
    phone: '+1 (876) 555-0088',
    email: 'contact@lexpro.jm',
    services: [
      { icon: '📄', name: 'Business Formation', desc: 'Company registration, articles of incorporation, and setup', price: 'From $35,000 JMD' },
      { icon: '🤝', name: 'Contract Drafting', desc: 'Service agreements, NDAs, employment contracts', price: 'From $15,000 JMD' },
      { icon: '💡', name: 'IP Protection', desc: 'Trademark registration and intellectual property advice', price: 'From $45,000 JMD' },
    ],
    reviews: [
      { initials: 'NC', name: 'Nicole C.', rating: 5, date: 'Mar 1, 2026', text: 'Walked us through our entire business registration. Extremely professional and thorough.' },
      { initials: 'RS', name: 'Robert S.', rating: 5, date: 'Feb 10, 2026', text: 'Excellent contract work. Very detail-oriented and responsive to all our questions.' },
    ]
  },
  {
    id: 5,
    initials: 'PD',
    colorIdx: 5,
    name: 'Pixel & Draft Studio',
    category: 'Design',
    location: 'Manchester',
    desc: 'UI/UX design, print materials, packaging design, and creative direction for modern brands.',
    about: 'Pixel & Draft Studio is a boutique design house in Mandeville offering end-to-end creative services. We craft beautiful, functional designs for digital and print.',
    rating: 4.6,
    reviewCount: 14,
    tag: '',
    website: 'pixelanddraft.jm',
    phone: '+1 (876) 555-0334',
    email: 'studio@pixelanddraft.jm',
    services: [
      { icon: '🖥️', name: 'UI/UX Design', desc: 'User interface and experience design for web and mobile', price: 'From $60,000 JMD' },
      { icon: '📦', name: 'Packaging Design', desc: 'Product packaging that stands out on shelves', price: 'From $30,000 JMD' },
      { icon: '📊', name: 'Pitch Deck Design', desc: 'Investor and client presentation design', price: 'From $25,000 JMD' },
    ],
    reviews: [
      { initials: 'KJ', name: 'Keisha J.', rating: 5, date: 'Feb 25, 2026', text: 'Transformed our app concept into a stunning interface. Remarkable attention to detail.' },
      { initials: 'OB', name: 'Owen B.', rating: 4, date: 'Feb 5, 2026', text: 'Beautiful packaging design. A little slow on revisions but quality was top notch.' },
    ]
  },
  {
    id: 6,
    initials: 'CF',
    colorIdx: 4,
    name: 'ClearFlow Finance',
    category: 'Finance',
    location: 'St. Catherine',
    desc: 'Bookkeeping, tax preparation, payroll management, and financial advisory for growing businesses.',
    about: 'ClearFlow Finance helps small businesses in Jamaica get their finances in order. From day-to-day bookkeeping to annual tax filing and strategic financial planning, we provide the financial clarity founders need.',
    rating: 4.9,
    reviewCount: 27,
    tag: 'Consulting open',
    website: 'clearflowfinance.jm',
    phone: '+1 (876) 555-0456',
    email: 'accounts@clearflowfinance.jm',
    services: [
      { icon: '📒', name: 'Monthly Bookkeeping', desc: 'Reconciliation, categorisation, and monthly reports', price: 'From $12,000 JMD/mo' },
      { icon: '🧾', name: 'Tax Preparation', desc: 'Annual corporate and personal tax filings', price: 'From $25,000 JMD' },
      { icon: '💰', name: 'Payroll Management', desc: 'End-to-end payroll processing and compliance', price: 'From $8,000 JMD/mo' },
    ],
    reviews: [
      { initials: 'SM', name: 'Sandra M.', rating: 5, date: 'Mar 12, 2026', text: 'Finally found an accountant who explains everything clearly. Our books have never been so clean.' },
      { initials: 'VT', name: 'Victor T.', rating: 5, date: 'Mar 2, 2026', text: 'Saved us a significant amount on our tax filing this year. Highly recommend ClearFlow.' },
    ]
  },
];

// ============================================================
// CONSULTING BOARD DATA
// Same idea - this would come from the database in a real app
// ============================================================

// We use let here (not const) because new posts get added to this array
let CONSULT_POSTS = [
  { id: 1, type: 'need', title: 'Looking for a graphic designer — rebrand project', biz: 'TechLab JA', cat: 'Design', days: 2, desc: 'We need a skilled graphic designer to modernise our brand identity. Includes logo refresh, brand guidelines, and marketing collateral. Budget negotiable.' },
  { id: 2, type: 'need', title: 'Seeking a bookkeeper — open to revenue share', biz: 'Harvest & Grain', cat: 'Finance', days: 5, desc: 'Looking for an experienced bookkeeper for ongoing monthly support. Open to a revenue share or barter arrangement with catering services.' },
  { id: 3, type: 'offer', title: 'Offering SEO audits in exchange for catering partnership', biz: 'Sunrise Creative Co.', cat: 'Marketing', days: 7, desc: 'We will provide a comprehensive SEO audit and 3 months of optimisation work in exchange for catering at our events.' },
  { id: 4, type: 'need', title: 'Need a solicitor for commercial lease review', biz: 'Pixel & Draft Studio', cat: 'Legal', days: 9, desc: 'Expanding our studio and need a solicitor to review and negotiate a commercial lease. One-time engagement.' },
  { id: 5, type: 'offer', title: 'Offering financial workshops for SMB teams', biz: 'ClearFlow Finance', cat: 'Finance', days: 11, desc: 'We offer 2-hour financial literacy workshops for small business teams covering cash flow, tax planning, and growth financing.' },
  { id: 6, type: 'need', title: 'Looking for IT support partner — monthly retainer', biz: 'LexPro Legal', cat: 'Technology', days: 14, desc: 'Our law firm needs a reliable IT partner for monthly support, cloud setup, and cybersecurity. Looking for a long-term local provider.' },
];

// Keep track of which filter tab is active on the consulting page
let activeConsultFilter = 'all';


// ============================================================
// PAGE NAVIGATION
// We fake multi-page navigation by showing/hiding divs.
// This is called a Single Page Application (SPA) pattern.
// ============================================================

/*
  showPage(name, data)
  
  Hides all pages then shows just the one with id="page-{name}".
  The optional 'data' param is used when loading a profile page
  (we pass the business id so we know which business to show).
*/
function showPage(name, data) {
  // Hide every page first
  const allPages = document.querySelectorAll('.page');
  allPages.forEach(function(page) {
    page.classList.remove('active');
  });

  // Find the page we want and show it
  const targetPage = document.getElementById('page-' + name);
  if (!targetPage) {
    console.error('Page not found: ' + name);
    return;
  }
  targetPage.classList.add('active');

  // Scroll back to the top whenever we "navigate"
  window.scrollTo({ top: 0, behavior: 'smooth' });

  // Run page-specific setup functions
  if (name === 'home') {
    renderHomeCards();
  }
  if (name === 'feed') {
    renderFeed(BUSINESSES); // show all businesses by default
  }
  if (name === 'profile') {
    renderProfile(data); // data is the business id
  }
  if (name === 'consult') {
    renderConsult();
  }

  // Close the mobile nav if it was open
  document.getElementById('navLinks').classList.remove('open');
}


// ============================================================
// MOBILE MENU
// ============================================================

/*
  toggleMobileMenu()
  
  Adds/removes the 'open' class on the nav links container.
  CSS shows it as a dropdown when the class is present.
*/
function toggleMobileMenu() {
  const navLinks = document.getElementById('navLinks');
  navLinks.classList.toggle('open');
}

// Add a scroll listener to add a shadow to the navbar when scrolled
window.addEventListener('scroll', function() {
  const navbar = document.getElementById('navbar');
  // If user has scrolled more than 10px, add shadow via CSS class
  if (window.scrollY > 10) {
    navbar.style.boxShadow = '0 2px 12px rgba(50, 43, 212, 0.1)';
  } else {
    navbar.style.boxShadow = 'none';
  }
});


// ============================================================
// BUSINESS CARD HELPER
// Builds the HTML string for a single business card.
// Both the home page and feed page use this same function.
// ============================================================

/*
  buildCardHTML(biz)
  
  Takes a business object and returns an HTML string.
  We use template literals (backtick strings) to embed variables.
*/
function buildCardHTML(biz) {
  // Get the color pair for this business's avatar
  const color = AVATAR_COLORS[biz.colorIdx];

  // Round the rating to 1 decimal place
  const ratingText = biz.rating.toFixed(1);

  // Fill the 5 star slots with ★ or ☆
  const filledStars = Math.round(biz.rating);
  let starsHTML = '';
  for (let i = 0; i < 5; i++) {
    starsHTML += i < filledStars ? '★' : '☆';
  }

  // Build the optional tag badge (if the business has one)
  let tagHTML = '';
  if (biz.tag === 'Consulting open') {
    tagHTML = `<span class="tag-consult">${biz.tag}</span>`;
  } else if (biz.tag === 'New') {
    tagHTML = `<span class="tag-new">${biz.tag}</span>`;
  } else {
    // No tag - just show the location text instead
    tagHTML = `<span class="rating-text">${biz.location}</span>`;
  }

  // Return the full card HTML
  // Clicking a card calls showPage('profile', biz.id) to load that profile
  return `
    <div class="biz-card" onclick="showPage('profile', ${biz.id})">
      <div class="card-top">
        <div class="card-initials" style="background: ${color.bg}; color: ${color.text};">
          ${biz.initials}
        </div>
        <div>
          <div class="card-name">${biz.name}</div>
          <span class="card-category">${biz.category}</span>
        </div>
      </div>
      <p class="card-desc">${biz.desc}</p>
      <div class="card-footer">
        <div class="card-stars">
          <span class="stars">${starsHTML}</span>
          <span class="rating-text">${ratingText} (${biz.reviewCount})</span>
        </div>
        ${tagHTML}
      </div>
    </div>
  `;
}


// ============================================================
// HOME PAGE
// ============================================================

/*
  renderHomeCards()
  
  Puts 3 featured business cards on the home page.
  We just take the first 3 from our array.
*/
function renderHomeCards() {
  const container = document.getElementById('homeCards');
  if (!container) return;

  // .slice(0, 3) gives us just the first 3 items
  const featuredBusinesses = BUSINESSES.slice(0, 3);

  // Build all the card HTML and join into one string
  let html = '';
  featuredBusinesses.forEach(function(biz) {
    html += buildCardHTML(biz);
  });

  container.innerHTML = html;
}


// ============================================================
// FEED PAGE (Browse all businesses)
// ============================================================

/*
  renderFeed(businesses)
  
  Takes an array of businesses and renders them as cards.
  Updates the results count text too.
*/
function renderFeed(businesses) {
  const container = document.getElementById('feedCards');
  const metaText = document.getElementById('resultsMeta');
  const noResults = document.getElementById('noResults');
  if (!container) return;

  // If no businesses match, show the empty state message
  if (businesses.length === 0) {
    container.innerHTML = '';
    container.classList.add('hidden');
    noResults.classList.remove('hidden');
    metaText.textContent = 'No businesses found';
    return;
  }

  // Otherwise hide the empty state and show the cards
  container.classList.remove('hidden');
  noResults.classList.add('hidden');

  // Update the "Showing X of Y" counter text
  if (businesses.length === BUSINESSES.length) {
    metaText.textContent = 'Showing all ' + businesses.length + ' businesses';
  } else {
    metaText.textContent = 'Showing ' + businesses.length + ' of ' + BUSINESSES.length + ' businesses';
  }

  // Build and inject all the cards
  let html = '';
  businesses.forEach(function(biz) {
    html += buildCardHTML(biz);
  });
  container.innerHTML = html;
}

/*
  filterListings()
  
  Called whenever the search input or a dropdown changes.
  Reads all three filter values and filters the BUSINESSES array,
  then re-renders the feed with the matching results.
*/
function filterListings() {
  // Read current values from the inputs
  const searchQuery = document.getElementById('searchInput').value.toLowerCase().trim();
  const selectedCategory = document.getElementById('catFilter').value;
  const minRating = parseFloat(document.getElementById('ratingFilter').value) || 0;

  // Filter the businesses array
  const filtered = BUSINESSES.filter(function(biz) {
    // Check if the search query matches the name, category, or description
    const matchesSearch = !searchQuery
      || biz.name.toLowerCase().includes(searchQuery)
      || biz.category.toLowerCase().includes(searchQuery)
      || biz.desc.toLowerCase().includes(searchQuery);

    // Check if the category dropdown matches (empty string means "all")
    const matchesCategory = !selectedCategory || biz.category === selectedCategory;

    // Check if the rating meets the minimum
    const matchesRating = biz.rating >= minRating;

    // Business must pass ALL three checks
    return matchesSearch && matchesCategory && matchesRating;
  });

  // Re-render with just the matching businesses
  renderFeed(filtered);
}


// ============================================================
// PROFILE PAGE
// ============================================================

/*
  renderProfile(businessId)
  
  Finds the business by id, then builds and injects all the
  HTML for the profile page sections.
*/
function renderProfile(businessId) {
  // Find the business in our array by matching the id
  const biz = BUSINESSES.find(function(b) {
    return b.id === businessId;
  });

  // If we somehow got an invalid id, just go back to the feed
  if (!biz) {
    console.error('Business not found with id:', businessId);
    showPage('feed');
    return;
  }

  const color = AVATAR_COLORS[biz.colorIdx];

  // --- Build the hero section (cover + avatar + name) ---
  const heroHTML = `
    <div class="profile-hero-card">
      <div class="profile-cover"></div>
      <div class="profile-identity">
        <div style="display: flex; align-items: flex-end; gap: 14px; flex-wrap: wrap;">
          <div class="profile-avatar" style="background: ${color.bg}; color: ${color.text};">
            ${biz.initials}
          </div>
          <div>
            <div class="profile-name">${biz.name}</div>
            <div class="profile-sub">${biz.category} · ${biz.location}</div>
            <div class="profile-meta">
              <span>⭐ ${biz.rating.toFixed(1)} (${biz.reviewCount} reviews)</span>
              <span>🌐 ${biz.website}</span>
            </div>
          </div>
        </div>
        ${biz.tag === 'Consulting open' ? '<span class="tag-consult">Consulting open</span>' : ''}
      </div>
    </div>
  `;
  document.getElementById('profileHero').innerHTML = heroHTML;

  // --- Build the services list ---
  let servicesHTML = '';
  biz.services.forEach(function(service) {
    servicesHTML += `
      <div class="service-row">
        <div class="service-icon">${service.icon}</div>
        <div>
          <div class="service-name">${service.name}</div>
          <div class="service-desc">${service.desc}</div>
          <div class="service-price">${service.price}</div>
        </div>
      </div>
    `;
  });

  // --- Build the reviews list ---
  let reviewsHTML = '';
  biz.reviews.forEach(function(review) {
    // Fill stars for this review
    let reviewStars = '';
    for (let i = 0; i < 5; i++) {
      reviewStars += i < review.rating ? '★' : '☆';
    }

    reviewsHTML += `
      <div class="review">
        <div class="review-top">
          <div class="review-avatar">${review.initials}</div>
          <div>
            <div class="review-name">${review.name}</div>
            <span class="review-stars">${reviewStars}</span>
            <span class="review-date"> · ${review.date}</span>
          </div>
        </div>
        <p class="review-text">${review.text}</p>
      </div>
    `;
  });

  // --- Inject the main column (About + Services + Reviews) ---
  document.getElementById('profileMain').innerHTML = `
    <div class="profile-card">
      <h3>About</h3>
      <p>${biz.about}</p>
    </div>
    <div class="profile-card">
      <h3>Services</h3>
      <div class="services-list">
        ${servicesHTML}
      </div>
    </div>
    <div class="profile-card">
      <h3>Reviews (${biz.reviewCount})</h3>
      <div class="reviews-list">
        ${reviewsHTML}
      </div>
    </div>
  `;

  // Build star display for the big rating number
  let bigStars = '';
  for (let i = 0; i < 5; i++) {
    bigStars += i < Math.round(biz.rating) ? '★' : '☆';
  }

  // --- Inject the sidebar (Rating + Contact + Inquiry form) ---
  document.getElementById('profileSidebar').innerHTML = `
    <div class="sidebar-card">
      <div class="rating-big">
        <div class="rating-number">${biz.rating.toFixed(1)}</div>
        <div class="rating-stars">${bigStars}</div>
        <div class="rating-sub">Based on ${biz.reviewCount} reviews</div>
      </div>
    </div>

    <div class="sidebar-card">
      <h3>Contact</h3>
      <div class="contact-row">
        <span>📞</span>
        <div>
          <div class="contact-label">Phone</div>
          ${biz.phone}
        </div>
      </div>
      <div class="contact-row">
        <span>✉️</span>
        <div>
          <div class="contact-label">Email</div>
          ${biz.email}
        </div>
      </div>
      <div class="contact-row">
        <span>🌐</span>
        <div>
          <div class="contact-label">Website</div>
          ${biz.website}
        </div>
      </div>
      <div class="contact-row">
        <span>📍</span>
        <div>
          <div class="contact-label">Location</div>
          ${biz.location}, Jamaica
        </div>
      </div>
    </div>

    <div class="sidebar-card">
      <h3>Send an inquiry</h3>
      <!-- 
        When submitted, calls submitInquiry() and passes the business name.
        In a real app this would send data to a PHP endpoint.
      -->
      <form class="inquiry-form" onsubmit="submitInquiry(event, '${biz.name}')">
        <input type="text" placeholder="Your name" required />
        <input type="email" placeholder="Your email" required />
        <textarea placeholder="What are you looking for?" rows="3"></textarea>
        <button type="submit" class="btn-primary" style="width: 100%;">Send inquiry</button>
      </form>
    </div>
  `;
}


// ============================================================
// CONSULTING BOARD PAGE
// ============================================================

/*
  renderConsult()
  
  Renders the consulting posts based on the current activeConsultFilter.
  Called when the page loads or when a filter tab is clicked.
*/
function renderConsult() {
  const container = document.getElementById('consultGrid');
  if (!container) return;

  // Filter posts based on the active tab ('all', 'need', or 'offer')
  let postsToShow = CONSULT_POSTS;
  if (activeConsultFilter !== 'all') {
    postsToShow = CONSULT_POSTS.filter(function(post) {
      return post.type === activeConsultFilter;
    });
  }

  // Build the HTML for each post
  let html = '';
  postsToShow.forEach(function(post) {
    // Choose the right status badge color based on post type
    const badgeClass = post.type === 'need' ? 'status-open' : 'status-offer';
    const badgeText = post.type === 'need' ? 'Open' : 'Offer';
    const tagText = post.type === 'need' ? 'Looking for' : 'Offering';

    // Format the date text
    const dayText = post.days === 0 ? 'just now' : post.days + ' day' + (post.days !== 1 ? 's' : '') + ' ago';

    html += `
      <div class="consult-card">
        <div>
          <div class="consult-title">${post.title}</div>
          <div class="consult-meta">${post.biz} · ${post.cat} · Posted ${dayText}</div>
          <p class="consult-desc">${post.desc}</p>
          <div class="consult-tags">
            <span class="ctag">${post.cat}</span>
            <span class="ctag">${tagText}</span>
          </div>
        </div>
        <div class="consult-actions">
          <span class="${badgeClass}">${badgeText}</span>
          <button class="respond-btn" onclick="handleRespond('${post.biz}')">Respond →</button>
        </div>
      </div>
    `;
  });

  container.innerHTML = html;
}

/*
  filterConsult(type, clickedButton)
  
  Called when a filter tab button is clicked.
  Updates the active filter and re-renders the posts.
*/
function filterConsult(type, clickedButton) {
  // Update the state variable
  activeConsultFilter = type;

  // Remove 'active' from all tab buttons, then add to the clicked one
  const allTabs = document.querySelectorAll('.tab');
  allTabs.forEach(function(tab) {
    tab.classList.remove('active');
  });
  clickedButton.classList.add('active');

  // Re-render with the new filter applied
  renderConsult();
}

/*
  openPostModal() / closePostModal()
  
  Shows and hides the "Post a need" modal.
  We also lock/unlock the page scroll so it doesn't scroll behind the modal.
*/
function openPostModal() {
  document.getElementById('postModal').classList.remove('hidden');
  document.body.style.overflow = 'hidden'; // prevent background scroll
}

function closePostModal() {
  document.getElementById('postModal').classList.add('hidden');
  document.body.style.overflow = ''; // restore scroll
}

// Close modal if user clicks the dark overlay (outside the white box)
document.getElementById('postModal').addEventListener('click', function(e) {
  // e.target is what was actually clicked
  // 'this' is the overlay element
  // If they're the same, the user clicked the overlay (not the modal box)
  if (e.target === this) {
    closePostModal();
  }
});

/*
  submitPost(event)
  
  Handles the consulting board "Publish post" form submission.
  Adds the new post to the top of our data array and re-renders.
*/
function submitPost(event) {
  // Prevent the form from doing a page reload (default browser behaviour)
  event.preventDefault();

  // Read the form values
  const type = document.querySelector('input[name="ptype"]:checked').value;
  const title = document.getElementById('postTitle').value;
  const cat = document.getElementById('postCat').value;
  const desc = document.getElementById('postDetails').value;
  const bizName = document.getElementById('postBiz').value;

  // Create a new post object
  const newPost = {
    id: Date.now(), // use timestamp as a quick unique id
    type: type,
    title: title,
    biz: bizName,
    cat: cat,
    days: 0, // "just now"
    desc: desc || 'No additional details provided.'
  };

  // Add it to the beginning of the array so it shows up first
  CONSULT_POSTS.unshift(newPost);

  // Close the modal and reset the form
  closePostModal();
  event.target.reset();

  // Re-render the board (new post will appear at the top)
  renderConsult();

  showToast('Your post has been published to the consulting board!');
}

/*
  handleRespond(bizName)
  
  Called when "Respond" is clicked on a consulting post.
  In a real app this would open a messaging UI or email form.
  For now just tell the user to log in.
*/
function handleRespond(bizName) {
  showToast('Log in or sign up to respond to ' + bizName);
}


// ============================================================
// AUTH PAGES (Login + Sign Up)
// ============================================================

/*
  handleLogin(event)
  
  Handles the login form submission.
  TODO: Replace the fake redirect with a real fetch() to login.php
*/
function handleLogin(event) {
  event.preventDefault(); // stop page reload

  // TODO: Send email + password to PHP backend like this:
  // const email = document.getElementById('loginEmail').value;
  // const password = document.getElementById('loginPass').value;
  // const response = await fetch('login.php', { method: 'POST', body: ... });

  showToast('Welcome back! Taking you to the feed...');

  // Wait a moment then redirect so user can read the toast
  setTimeout(function() {
    showPage('feed');
  }, 1200);
}

/*
  handleSignup(event)
  
  Handles the sign up form submission.
  TODO: Replace with a fetch() to register.php
*/
function handleSignup(event) {
  event.preventDefault(); // stop page reload

  // Grab the business name to use in the success message
  const bizName = document.getElementById('bizName').value;

  // TODO: Collect all form data and POST to register.php

  showToast(bizName + ' is now listed on BizConnect!');

  setTimeout(function() {
    showPage('feed');
  }, 1400);
}

/*
  submitInquiry(event, bizName)
  
  Handles the inquiry form on a business profile page.
  TODO: Send the message data to inquiry.php (or an email service like Resend)
*/
function submitInquiry(event, bizName) {
  event.preventDefault();

  // TODO: POST the form data to a PHP endpoint that sends an email
  // For now just show a success message
  event.target.reset(); // clear the form fields
  showToast('Inquiry sent to ' + bizName + '! They\'ll be in touch soon.');
}


// ============================================================
// TOAST NOTIFICATION
// A small popup at the bottom of the screen for feedback.
// ============================================================

// Store the timer so we can cancel it if another toast shows up quickly
let toastTimer = null;

/*
  showToast(message)
  
  Shows the toast with the given message, then hides it after 3 seconds.
*/
function showToast(message) {
  const toast = document.getElementById('toast');

  // Set the message text
  toast.textContent = message;

  // Remove the hidden class to make it visible
  toast.classList.remove('hidden');

  // Cancel any previous timer (so toasts don't stack weirdly)
  if (toastTimer) {
    clearTimeout(toastTimer);
  }

  // Auto-hide after 3 seconds
  toastTimer = setTimeout(function() {
    toast.classList.add('hidden');
  }, 3000);
}


// ============================================================
// INIT
// Run when the page first loads
// ============================================================

// Show the home page (this also triggers renderHomeCards)
showPage('home');
