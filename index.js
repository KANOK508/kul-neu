// ===================================
// Khulna Association Website Template
// Easy to customize and extend
// ===================================

// ===================================
// Configuration - Easy Customization
// ===================================
const CONFIG = {
    // API endpoints - Replace with your actual API
    API_BASE_URL: 'https://your-api.com/api',
    
    // Website settings
    WEBSITE_NAME: 'Khulna Association',
    MEMBERS_PER_PAGE: 6,
    
    // Animation settings
    ANIMATION_DURATION: 300,
    SCROLL_OFFSET: 100,
    
    // Local storage keys
    STORAGE_KEYS: {
        MEMBERS: 'khulna_association_members',
        SETTINGS: 'khulna_association_settings'
    }
};

// ===================================
// Sample Data Structure - Replace with your actual data
// ===================================
let members = [
    {
        id: 1,
        name: "Md. Rahman",
        email: "rahman@example.com",
        phone: "+880 1234-567890",
        position: "President",
        joinDate: "2020-01-15",
        type: "committee",
        address: "Khulna, Bangladesh",
        photo: null // Replace with actual photo URL
    },
    {
        id: 2,
        name: "Fatema Begum",
        email: "fatema@example.com",
        phone: "+880 1234-567891",
        position: "Secretary",
        joinDate: "2020-02-20",
        type: "committee",
        address: "Khulna, Bangladesh",
        photo: null
    },
    {
        id: 3,
        name: "Abdul Karim",
        email: "karim@example.com",
        phone: "+880 1234-567892",
        position: "Member",
        joinDate: "2021-03-10",
        type: "general",
        address: "Khulna, Bangladesh",
        photo: null
    }
];

// ===================================
// State Management
// ===================================
let state = {
    currentFilter: 'all',
    searchTerm: '',
    membersToShow: CONFIG.MEMBERS_PER_PAGE,
    isLoading: false,
    isModalOpen: false
};

// ===================================
// DOM Elements - Cache for performance
// ===================================
const elements = {
    // Navigation
    navbar: document.querySelector('.navbar'),
    navMenu: document.querySelector('.nav-menu'),
    hamburger: document.querySelector('.hamburger'),
    navLinks: document.querySelectorAll('.nav-link'),
    
    // Members
    membersGrid: document.getElementById('membersGrid'),
    committeeGrid: document.getElementById('committeeGrid'),
    searchInput: document.getElementById('searchInput'),
    filterButtons: document.querySelectorAll('.filter-btn'),
    loadMoreBtn: document.getElementById('loadMoreBtn'),
    
    // Modal
    addMemberBtn: document.getElementById('addMemberBtn'),
    addMemberModal: document.getElementById('addMemberModal'),
    addMemberForm: document.getElementById('addMemberForm'),
    cancelBtn: document.getElementById('cancelBtn'),
    closeModal: document.querySelector('.close'),
    
    // Forms
    contactForm: document.getElementById('contactForm'),
    newsletterForm: document.querySelector('.newsletter-form'),
    
    // Stats
    totalMembers: document.getElementById('totalMembers'),
    committeeMembers: document.getElementById('committeeMembers'),
    
    // Other
    backToTop: document.getElementById('backToTop')
};

// ===================================
// Initialize Application
// ===================================
document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
});

function initializeApp() {
    // Load saved data
    loadFromLocalStorage();
    
    // Render initial content
    renderMembers();
    renderCommitteeMembers();
    updateStats();
    
    // Setup event listeners
    setupEventListeners();
    
    // Initialize animations
    initializeAnimations();
    
    console.log('Khulna Association Website initialized successfully!');
}

// ===================================
// Event Listeners Setup
// ===================================
function setupEventListeners() {
    // Mobile menu toggle
    if (elements.hamburger) {
        elements.hamburger.addEventListener('click', toggleMobileMenu);
    }
    
    // Navigation smooth scroll
    elements.navLinks.forEach(link => {
        link.addEventListener('click', handleNavLinkClick);
    });
    
    // Search functionality
    if (elements.searchInput) {
        elements.searchInput.addEventListener('input', handleSearch);
    }
    
    // Filter buttons
    elements.filterButtons.forEach(btn => {
        btn.addEventListener('click', handleFilter);
    });
    
    // Modal functionality
    if (elements.addMemberBtn) {
        elements.addMemberBtn.addEventListener('click', openAddMemberModal);
    }
    
    if (elements.cancelBtn) {
        elements.cancelBtn.addEventListener('click', closeAddMemberModal);
    }
    
    if (elements.closeModal) {
        elements.closeModal.addEventListener('click', closeAddMemberModal);
    }
    
    // Form submissions
    if (elements.addMemberForm) {
        elements.addMemberForm.addEventListener('submit', handleAddMember);
    }
    
    if (elements.contactForm) {
        elements.contactForm.addEventListener('submit', handleContactForm);
    }
    
    if (elements.newsletterForm) {
        elements.newsletterForm.addEventListener('submit', handleNewsletter);
    }
    
    // Load more button
    if (elements.loadMoreBtn) {
        elements.loadMoreBtn.addEventListener('click', loadMoreMembers);
    }
    
    // Back to top button
    if (elements.backToTop) {
        elements.backToTop.addEventListener('click', scrollToTop);
    }
    
    // Window scroll events
    window.addEventListener('scroll', handleScroll);
    
    // Window resize events
    window.addEventListener('resize', handleResize);
    
    // Close modal on outside click
    window.addEventListener('click', handleModalOutsideClick);
}

// ===================================
// Navigation Functions
// ===================================
function toggleMobileMenu() {
    if (elements.navMenu) {
        elements.navMenu.classList.toggle('active');
    }
}

function handleNavLinkClick(e) {
    e.preventDefault();
    const targetId = e.target.getAttribute('href');
    const targetElement = document.querySelector(targetId);
    
    if (targetElement) {
        const offsetTop = targetElement.offsetTop - 80;
        window.scrollTo({
            top: offsetTop,
            behavior: 'smooth'
        });
        
        // Close mobile menu if open
        if (elements.navMenu) {
            elements.navMenu.classList.remove('active');
        }
    }
}

// ===================================
// Search and Filter Functions
// ===================================
function handleSearch(e) {
    state.searchTerm = e.target.value.toLowerCase();
    renderMembers();
}

function handleFilter(e) {
    // Update active state
    elements.filterButtons.forEach(btn => btn.classList.remove('active'));
    e.target.classList.add('active');
    
    // Update filter
    state.currentFilter = e.target.dataset.filter;
    state.membersToShow = CONFIG.MEMBERS_PER_PAGE; // Reset pagination
    renderMembers();
}

function filterMembers() {
    return members.filter(member => {
        const matchesSearch = !state.searchTerm || 
            member.name.toLowerCase().includes(state.searchTerm) ||
            member.email.toLowerCase().includes(state.searchTerm) ||
            member.position.toLowerCase().includes(state.searchTerm);
        
        const matchesFilter = state.currentFilter === 'all' || 
            member.type === state.currentFilter;
        
        return matchesSearch && matchesFilter;
    });
}

// ===================================
// Member Management Functions
// ===================================
function renderMembers() {
    const filteredMembers = filterMembers();
    const membersToDisplay = filteredMembers.slice(0, state.membersToShow);
    
    if (!elements.membersGrid) return;
    
    elements.membersGrid.innerHTML = '';
    
    if (membersToDisplay.length === 0) {
        elements.membersGrid.innerHTML = '<div class="loading">No members found</div>';
        return;
    }
    
    membersToDisplay.forEach(member => {
        const memberCard = createMemberCard(member);
        elements.membersGrid.appendChild(memberCard);
    });
    
    // Update load more button
    updateLoadMoreButton(filteredMembers.length);
}

function renderCommitteeMembers() {
    const committeeMembers = members.filter(member => member.type === 'committee');
    
    if (!elements.committeeGrid) return;
    
    elements.committeeGrid.innerHTML = '';
    
    if (committeeMembers.length === 0) {
        elements.committeeGrid.innerHTML = '<div class="loading">No committee members found</div>';
        return;
    }
    
    committeeMembers.forEach(member => {
        const committeeCard = createCommitteeCard(member);
        elements.committeeGrid.appendChild(committeeCard);
    });
}

function createMemberCard(member) {
    const card = document.createElement('div');
    card.className = 'member-card';
    
    const initials = getInitials(member.name);
    const photoHtml = member.photo 
        ? `<img src="${member.photo}" alt="${member.name}" class="member-photo">`
        : `<div class="member-photo">${initials}</div>`;
    
    card.innerHTML = `
        ${photoHtml}
        <div class="member-info">
            <h3 class="member-name">${member.name}</h3>
            <p class="member-position">${member.position}</p>
            <div class="member-details">
                <div class="member-detail">
                    <i class="fas fa-envelope"></i>
                    <span>${member.email}</span>
                </div>
                <div class="member-detail">
                    <i class="fas fa-phone"></i>
                    <span>${member.phone}</span>
                </div>
                <div class="member-detail">
                    <i class="fas fa-calendar"></i>
                    <span>Joined: ${formatDate(member.joinDate)}</span>
                </div>
            </div>
            <span class="member-type ${member.type}">${member.type === 'committee' ? 'Committee' : 'General'} Member</span>
        </div>
    `;
    
    return card;
}

function createCommitteeCard(member) {
    const card = document.createElement('div');
    card.className = 'committee-card';
    
    const initials = getInitials(member.name);
    const photoHtml = member.photo 
        ? `<img src="${member.photo}" alt="${member.name}" class="committee-photo">`
        : `<div class="committee-photo">${initials}</div>`;
    
    card.innerHTML = `
        ${photoHtml}
        <h3 class="committee-name">${member.name}</h3>
        <p class="committee-role">${member.position}</p>
        <div class="member-details">
            <div class="member-detail">
                <i class="fas fa-envelope"></i>
                <span>${member.email}</span>
            </div>
            <div class="member-detail">
                <i class="fas fa-phone"></i>
                <span>${member.phone}</span>
            </div>
        </div>
    `;
    
    return card;
}

function loadMoreMembers() {
    state.membersToShow += CONFIG.MEMBERS_PER_PAGE;
    renderMembers();
}

function updateLoadMoreButton(totalMembers) {
    if (!elements.loadMoreBtn) return;
    
    if (totalMembers > state.membersToShow) {
        elements.loadMoreBtn.style.display = 'block';
    } else {
        elements.loadMoreBtn.style.display = 'none';
    }
}

// ===================================
// Modal Functions
// ===================================
function openAddMemberModal() {
    if (elements.addMemberModal) {
        elements.addMemberModal.style.display = 'block';
        state.isModalOpen = true;
        document.body.style.overflow = 'hidden';
    }
}

function closeAddMemberModal() {
    if (elements.addMemberModal) {
        elements.addMemberModal.style.display = 'none';
        state.isModalOpen = false;
        document.body.style.overflow = 'auto';
        
        // Reset form
        if (elements.addMemberForm) {
            elements.addMemberForm.reset();
        }
    }
}

function handleModalOutsideClick(e) {
    if (e.target === elements.addMemberModal) {
        closeAddMemberModal();
    }
}

// ===================================
// Form Handling Functions
// ===================================
function handleAddMember(e) {
    e.preventDefault();
    
    const formData = new FormData(elements.addMemberForm);
    const newMember = {
        id: members.length + 1,
        name: formData.get('name') || document.getElementById('memberName').value,
        email: formData.get('email') || document.getElementById('memberEmail').value,
        phone: formData.get('phone') || document.getElementById('memberPhone').value,
        position: formData.get('position') || document.getElementById('memberPosition').value || 'Member',
        joinDate: formData.get('joinDate') || document.getElementById('memberJoinDate').value || new Date().toISOString().split('T')[0],
        type: formData.get('type') || document.getElementById('memberType').value,
        address: formData.get('address') || document.getElementById('memberAddress').value,
        photo: formData.get('photo') || document.getElementById('memberPhoto').value || null
    };
    
    // Add member
    members.push(newMember);
    
    // Save to localStorage
    saveToLocalStorage();
    
    // Re-render
    renderMembers();
    renderCommitteeMembers();
    updateStats();
    
    // Close modal
    closeAddMemberModal();
    
    // Show success message
    showNotification('Member added successfully!', 'success');
}

function handleContactForm(e) {
    e.preventDefault();
    
    // Get form data
    const formData = new FormData(elements.contactForm);
    const contactData = {
        name: formData.get('name'),
        email: formData.get('email'),
        subject: formData.get('subject'),
        message: formData.get('message'),
        timestamp: new Date().toISOString()
    };
    
    // Here you would normally send this to your server
    console.log('Contact form submission:', contactData);
    
    // Show success message
    showNotification('Message sent successfully! We will get back to you soon.', 'success');
    
    // Reset form
    elements.contactForm.reset();
}

function handleNewsletter(e) {
    e.preventDefault();
    
    const email = e.target.querySelector('input[type="email"]').value;
    
    // Here you would normally send this to your newsletter service
    console.log('Newsletter subscription:', email);
    
    // Show success message
    showNotification('Successfully subscribed to newsletter!', 'success');
    
    // Reset form
    e.target.reset();
}

// ===================================
// Utility Functions
// ===================================
function getInitials(name) {
    return name.split(' ').map(n => n[0]).join('').toUpperCase();
}

function formatDate(dateString) {
    const options = { year: 'numeric', month: 'short', day: 'numeric' };
    return new Date(dateString).toLocaleDateString(undefined, options);
}

function updateStats() {
    const totalMembers = members.length;
    const committeeCount = members.filter(m => m.type === 'committee').length;
    
    if (elements.totalMembers) {
        elements.totalMembers.textContent = totalMembers;
    }
    
    if (elements.committeeMembers) {
        elements.committeeMembers.textContent = committeeCount;
    }
}

function showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.style.cssText = `
        position: fixed;
        top: 100px;
        right: 20px;
        background: ${type === 'success' ? '#4CAF50' : type === 'error' ? '#f44336' : '#2196F3'};
        color: white;
        padding: 15px 20px;
        border-radius: 8px;
        box-shadow: 0 4px 12px rgba(0,0,0,0.15);
        z-index: 3000;
        animation: slideIn 0.3s ease-out;
        max-width: 300px;
    `;
    notification.textContent = message;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.style.animation = 'slideOut 0.3s ease-out';
        setTimeout(() => {
            if (document.body.contains(notification)) {
                document.body.removeChild(notification);
            }
        }, 300);
    }, 3000);
}

// ===================================
// Scroll Functions
// ===================================
function handleScroll() {
    // Back to top button
    if (elements.backToTop) {
        if (window.pageYOffset > 300) {
            elements.backToTop.classList.add('show');
        } else {
            elements.backToTop.classList.remove('show');
        }
    }
    
    // Header shadow on scroll
    if (elements.navbar) {
        if (window.pageYOffset > 50) {
            elements.navbar.style.boxShadow = '0 2px 10px rgba(0,0,0,0.1)';
        } else {
            elements.navbar.style.boxShadow = 'none';
        }
    }
}

function scrollToTop() {
    window.scrollTo({
        top: 0,
        behavior: 'smooth'
    });
}

// ===================================
// Resize Handler
// ===================================
function handleResize() {
    // Close mobile menu on resize to desktop
    if (window.innerWidth > 768 && elements.navMenu) {
        elements.navMenu.classList.remove('active');
    }
}

// ===================================
// Animation Functions
// ===================================
function initializeAnimations() {
    // Add animation styles
    const style = document.createElement('style');
    style.textContent = `
        @keyframes slideIn {
            from {
                transform: translateX(100%);
                opacity: 0;
            }
            to {
                transform: translateX(0);
                opacity: 1;
            }
        }
        
        @keyframes slideOut {
            from {
                transform: translateX(0);
                opacity: 1;
            }
            to {
                transform: translateX(100%);
                opacity: 0;
            }
        }
        
        .notification {
            font-family: var(--font-family);
        }
    `;
    document.head.appendChild(style);
    
    // Initialize intersection observer for scroll animations
    initializeScrollAnimations();
}

function initializeScrollAnimations() {
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.animation = 'fadeInUp 0.6s ease-out';
                entry.target.style.opacity = '1';
            }
        });
    }, observerOptions);
    
    // Observe elements
    const animatedElements = document.querySelectorAll('.member-card, .committee-card, .event-card, .gallery-item');
    animatedElements.forEach(el => {
        el.style.opacity = '0';
        observer.observe(el);
    });
}

// ===================================
// Data Persistence Functions
// ===================================
function saveToLocalStorage() {
    try {
        localStorage.setItem(CONFIG.STORAGE_KEYS.MEMBERS, JSON.stringify(members));
    } catch (error) {
        console.error('Error saving to localStorage:', error);
    }
}

function loadFromLocalStorage() {
    try {
        const saved = localStorage.getItem(CONFIG.STORAGE_KEYS.MEMBERS);
        if (saved) {
            members = JSON.parse(saved);
            console.log('Loaded members from localStorage:', members.length);
        }
    } catch (error) {
        console.error('Error loading from localStorage:', error);
    }
}

// ===================================
// Data Export/Import Functions
// ===================================
function exportData() {
    const dataStr = JSON.stringify(members, null, 2);
    const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
    
    const exportFileDefaultName = 'khulna_association_members.json';
    
    const linkElement = document.createElement('a');
    linkElement.setAttribute('href', dataUri);
    linkElement.setAttribute('download', exportFileDefaultName);
    linkElement.click();
    
    showNotification('Data exported successfully!', 'success');
}

function importData(file) {
    const reader = new FileReader();
    reader.onload = function(e) {
        try {
            const importedMembers = JSON.parse(e.target.result);
            members = importedMembers;
            saveToLocalStorage();
            renderMembers();
            renderCommitteeMembers();
            updateStats();
            showNotification('Data imported successfully!', 'success');
        } catch (error) {
            showNotification('Error importing data. Please check the file format.', 'error');
        }
    };
    reader.readAsText(file);
}

// ===================================
// API Integration Functions (Placeholder)
// ===================================
async function fetchMembersFromAPI() {
    try {
        const response = await fetch(`${CONFIG.API_BASE_URL}/members`);
        const data = await response.json();
        return data;
    } catch (error) {
        console.error('Error fetching members from API:', error);
        return null;
    }
}

async function saveMemberToAPI(member) {
    try {
        const response = await fetch(`${CONFIG.API_BASE_URL}/members`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(member)
        });
        const data = await response.json();
        return data;
    } catch (error) {
        console.error('Error saving member to API:', error);
        return null;
    }
}

// ===================================
// Google Sheets Integration (Placeholder)
// ===================================
function loadFromGoogleSheets() {
    // This is a placeholder for Google Sheets integration
    // You would need to use Google Sheets API or a service like SheetDB
    console.log('Google Sheets integration - to be implemented');
    
    // Example using SheetDB (you need to sign up for an API key):
    /*
    fetch('https://api.sheetdb.io/api/v1/YOUR_SHEET_ID')
        .then(response => response.json())
        .then(data => {
            members = data;
            renderMembers();
            renderCommitteeMembers();
            updateStats();
        })
        .catch(error => console.error('Error loading from Google Sheets:', error));
    */
}

function saveToGoogleSheets(member) {
    // This is a placeholder for Google Sheets integration
    console.log('Saving to Google Sheets - to be implemented', member);
}
// ===================================
// Enhanced Gallery Functionality
// ===================================
function initializeEnhancedGallery() {
    const galleryItems = document.querySelectorAll('.gallery-item');
    
    galleryItems.forEach(item => {
        // Add hover effects
        item.addEventListener('mouseenter', function() {
            // Adjust z-index for proper layering
            this.style.zIndex = '1001';
        });
        
        item.addEventListener('mouseleave', function() {
            this.style.zIndex = 'auto';
        });
        
        // Add click to view full profile
        item.addEventListener('click', function(e) {
            if (!e.target.closest('.member-info-panel')) {
                const memberId = this.dataset.memberId;
                showFullMemberProfile(memberId);
            }
        });
    });
}

function showFullMemberProfile(memberId) {
    // Create modal for full member profile
    const modal = document.createElement('div');
    modal.className = 'member-profile-modal';
    modal.innerHTML = `
        <div class="modal-overlay" onclick="closeMemberProfile()"></div>
        <div class="modal-content">
            <div class="modal-header">
                <h2>Member Profile</h2>
                <button class="close-btn" onclick="closeMemberProfile()">
                    <i class="fas fa-times"></i>
                </button>
            </div>
            <div class="modal-body">
                <p>Loading member profile...</p>
            </div>
        </div>
    `;
    
    // Add modal styles
    modal.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        z-index: 3000;
        display: flex;
        align-items: center;
        justify-content: center;
        animation: fadeIn 0.3s ease-out;
    `;
    
    document.body.appendChild(modal);
    
    // Load member data (you can fetch from API or use existing data)
    loadMemberData(memberId);
}

function closeMemberProfile() {
    const modal = document.querySelector('.member-profile-modal');
    if (modal) {
        modal.style.animation = 'fadeOut 0.3s ease-out';
        setTimeout(() => {
            document.body.removeChild(modal);
        }, 300);
    }
}

function loadMemberData(memberId) {
    // Sample member data - replace with your actual data
    const memberData = {
        1: {
            name: 'Kanok Faisal Haque',
            position: 'Member',
            registration: '202204013',
            phone: '01581130808',
            email: 'kanokfaishalhaque018@gmail.com',
            permanentAddress: 'Chuadanga, Alamdanga',
            currentAddress: 'Rajur Bazar, Neteokona Sadar',
            department: 'CSE',
            session: '2022-23',
            gender: 'Male',
            bloodGroup: 'O+',
            photo: 'assets/kanok_001.png'
        },
        2: {
            name: 'Shemul Hossen',
            position: 'Member',
            registration: '202104030',
            phone: 'Not provided',
            email: 'shemulhossen2004@gmail.com',
            permanentAddress: 'Jessore Sadar, Rajurbazar',
            currentAddress: 'Netrokona',
            department: 'CSE',
            session: '2021-22',
            gender: 'Male',
            bloodGroup: 'B+',
            photo: 'assets/gallery2.jpg'
        },
        3: {
            name: 'Yeaseer Arafat',
            position: 'Member',
            registration: '202004012',
            phone: 'Not provided',
            email: 'yeaseerarafat185@gmail.com',
            permanentAddress: 'Mongla, Bagerhat',
            currentAddress: 'Satpai',
            department: 'CSE',
            session: '2020-21',
            gender: 'Male',
            bloodGroup: 'O+',
            photo: 'assets/kanok_001.png'
        },
        4: {
            name: 'Md Zuel Rana',
            position: 'Member',
            registration: '202204011',
            phone: 'Not provided',
            email: 'juelranajr111@gmail.com',
            permanentAddress: 'Moheshpur, Jhenaidah',
            currentAddress: 'Rajur Bajar, Netrokona',
            department: 'CSE',
            session: '2022-23',
            gender: 'Male',
            bloodGroup: 'O+',
            photo: 'assets/gallery3.jpg'
        },
        5: {
            name: 'Md. Arif Hossain',
            position: 'Member',
            registration: '202204014',
            phone: 'Not provided',
            email: 'mdarifhossainhridoy2004@gmail.com',
            permanentAddress: 'Boyra Bajar, Khulna',
            currentAddress: 'Satpay',
            department: 'CSE',
            session: '2022-23',
            gender: 'Male',
            bloodGroup: 'A+',
            photo: 'assets/gallery4.jpg'
        },
        6: {
            name: 'Md. Samrat Hosaain Rabbi',
            position: 'Member',
            registration: '202204007',
            phone: 'Not provided',
            email: 'mdsamrathosaain2003@gmail.com',
            permanentAddress: 'Kushtia',
            currentAddress: 'Netrokona, TTC(area)',
            department: 'CSE',
            session: '2022-23',
            gender: 'Male',
            bloodGroup: 'A+',
            photo: 'assets/gallery5.jpg'
        },
        7: {
            name: 'Tajri Tanha Biva',
            position: 'Member',
            registration: '1813789988',
            phone: 'Not provided',
            email: 'tajritanha09@gmail.com',
            permanentAddress: 'Mohammadpur, Magura',
            currentAddress: 'Satpai, Netrokona',
            department: 'Economics',
            session: '2024-25',
            gender: 'Female',
            bloodGroup: 'B+',
            photo: 'assets/gallery6.jpg'
        },
        8: {
            name: 'Arsel Shaikh',
            position: 'Member',
            registration: 'Male',
            phone: 'Not provided',
            email: 'smarsel318291@gmail.com',
            permanentAddress: 'Boira bajar, Khulna',
            currentAddress: 'Rajur bajar, netrokona',
            department: 'Economics',
            session: '2024-25',
            gender: 'Male',
            bloodGroup: 'AB+',
            photo: 'assets/gallery7.jpg'
        },
        9: {
            name: 'Avizeet Kumar Biswas',
            position: 'Member',
            registration: 'Male',
            phone: 'Not provided',
            email: 'avizeetkumar949@gmail.com',
            permanentAddress: 'Chuadanga sadar, chuadanga',
            currentAddress: 'Rajur Bazar, Netrokona',
            department: 'Economics',
            session: '2024-25',
            gender: 'Male',
            bloodGroup: 'AB+',
            photo: 'assets/gallery8.jpg'
        },
        10: {
            name: 'S M Arsel',
            position: 'Member',
            registration: 'Male',
            phone: 'Not provided',
            email: 'smarsel1435@gmail.com',
            permanentAddress: 'Bagerhat, Khulna',
            currentAddress: 'Rajur bajar, Netrokona',
            department: 'Economics',
            session: '2024-25',
            gender: 'Male',
            bloodGroup: 'AB+',
            photo: 'assets/gallery9.jpg'
        },
        11: {
            name: 'Mahmudul Hasan Faysal',
            position: 'Member',
            registration: '202102006',
            phone: 'Not provided',
            email: 'mahmudulhasanfoysal464@gmail.com',
            permanentAddress: 'Satkhira',
            currentAddress: 'Netrokona',
            department: 'English',
            session: '2021-22',
            gender: 'Male',
            bloodGroup: 'B+',
            photo: 'assets/gallery10.jpg'
        },
        12: {
            name: 'Maryam Jamilah',
            position: 'Member',
            registration: 'Female',
            phone: 'Not provided',
            email: 'maryamjamilah@gmail.com',
            permanentAddress: 'Fakirhat, Bagerhat',
            currentAddress: 'Satpai, Netrokona',
            department: 'English',
            session: '2023-24',
            gender: 'Female',
            bloodGroup: 'O+',
            photo: 'assets/gallery11.jpg'
        },
        13: {
            name: 'Rukaia Hossain Anika',
            position: 'Member',
            registration: 'Female',
            phone: 'Not provided',
            email: 'hossainanika57@gmail.com',
            permanentAddress: 'Road no:2, house no:c-48, housing state, Boyra, Khulna',
            currentAddress: 'TTC, Rajur bazar, Netrokona',
            department: 'English',
            session: '2023-24',
            gender: 'Female',
            bloodGroup: 'B+',
            photo: 'assets/gallery12.jpg'
        },
        14: {
            name: 'Mehedi Hasan',
            position: 'Member',
            registration: '202302023',
            phone: 'Not provided',
            email: 'mahirmehedi005@gmail.com',
            permanentAddress: 'Koyra, Khulna',
            currentAddress: 'Netrokona',
            department: 'English',
            session: '2023-24',
            gender: 'Male',
            bloodGroup: 'O+',
            photo: 'assets/gallery13.jpg'
        },
        15: {
            name: 'Special Character Name',
            position: 'Member',
            registration: 'Female',
            phone: 'Not provided',
            email: 'goetredam2708@gmail.com',
            permanentAddress: 'Tularampur, Narail, Khulna',
            currentAddress: 'Razur bazar, Netrokona',
            department: 'English',
            session: '2024-25',
            gender: 'Female',
            bloodGroup: 'A+',
            photo: 'assets/gallery14.jpg'
        },
        16: {
            name: 'Nazmus Sakib',
            position: 'Member',
            registration: '202204028',
            phone: 'Not provided',
            email: 'sakibarnab007@gmail.com',
            permanentAddress: 'Navaron, Jashore',
            currentAddress: 'Rajur Bazar, Netrokona',
            department: 'CSE',
            session: '2022-23',
            gender: 'Male',
            bloodGroup: 'O+',
            photo: 'assets/gallery15.jpg'
        },
        17: {
            name: 'Farhan Jaman',
            position: 'Member',
            registration: '202304011',
            phone: 'Not provided',
            email: 'jfarhan242@gmail.com',
            permanentAddress: '49, abdulhalim road, Stadiumpara, Jashore',
            currentAddress: '49, abdulhalim road, Stadiumpara, Jashore',
            department: 'CSE',
            session: '2023-24',
            gender: 'Male',
            bloodGroup: 'B+',
            photo: 'assets/gallery16.jpg'
        },
        18: {
            name: 'Himaloy Das',
            position: 'Member',
            registration: '1813751789',
            phone: 'Not provided',
            email: 'himaloydas05@gmail.com',
            permanentAddress: 'Mahajon, Kalia, Narail, Khulna',
            currentAddress: 'Mahajon, kalia, Narail, Kulna',
            department: 'CSE',
            session: '2024-25',
            gender: 'Male',
            bloodGroup: 'B+',
            photo: 'assets/gallery17.jpg'
        },
        19: {
            name: 'Sazim Biswas Ratul',
            position: 'Member',
            registration: 'Male',
            phone: 'Not provided',
            email: 'sajimbiswasratul@gmail.com',
            permanentAddress: 'Bheramara, Kushtia',
            currentAddress: 'Rajur Bazar, Netrokona',
            department: 'CSE',
            session: '2024-25',
            gender: 'Male',
            bloodGroup: 'O+',
            photo: 'assets/gallery18.jpg'
        },
        20: {
            name: 'Mir Safoan',
            position: 'Member',
            registration: '201803005',
            phone: 'Not provided',
            email: 'mir.safoan.128@gmail.com',
            permanentAddress: '124, B K Roy Road, Khulna',
            currentAddress: 'Mele Student hall, Satpai',
            department: 'Economics',
            session: '2018-19',
            gender: 'Male',
            bloodGroup: 'B+',
            photo: 'assets/gallery19.jpg'
        },
        21: {
            name: 'Md Rakibul Islam',
            position: 'Member',
            registration: '202103027',
            phone: 'Not provided',
            email: 'rakibul61islam@gmail.com',
            permanentAddress: 'Hazrahati, Shalikha, Magura',
            currentAddress: 'Newtown, Netrokona Shadar, Netrokona',
            department: 'Economics',
            session: '2021-22',
            gender: 'Male',
            bloodGroup: 'B+',
            photo: 'assets/gallery20.jpg'
        },
        22: {
            name: 'Zannatul Ferdus Jaba',
            position: 'Member',
            registration: '202203005',
            phone: 'Not provided',
            email: 'zannatulferdusjaba@gmail.com',
            permanentAddress: 'Kaligong, Jhenaidah',
            currentAddress: 'Nagra, Netrokona',
            department: 'Economics',
            session: '2022-23',
            gender: 'Female',
            bloodGroup: 'O+',
            photo: 'assets/gallery21.jpg'
        },
        23: {
            name: 'Special Character Name',
            position: 'Member',
            registration: 'Male',
            phone: 'Not provided',
            email: 'abidhasanbadol3@gmail.com',
            permanentAddress: 'খালিশপুর, হাউজিং এস্টেট, খুলনা',
            currentAddress: 'নিউটাউন, নেত্রকোনা সদর,নেত্রকোনা।',
            department: 'English',
            session: '2024-25',
            gender: 'Male',
            bloodGroup: 'B+',
            photo: 'assets/gallery22.jpg'
        },
        24: {
            name: 'Jannatul afrin liza',
            position: 'Member',
            registration: 'Female',
            phone: 'Not provided',
            email: 'jannatulafrin201@gmail.com',
            permanentAddress: 'Kalishonkorpur kushtia',
            currentAddress: 'Kalishonkorpur',
            department: 'Economics',
            session: '2024-25',
            gender: 'Female',
            bloodGroup: 'B+',
            photo: 'assets/gallery23.jpg'
        },
        25: {
            name: 'Sajib Mojumder',
            position: 'Member',
            registration: 'Male',
            phone: 'Not provided',
            email: 'sajibmojumdersajib@gmail.com',
            permanentAddress: 'Magura, Khulna',
            currentAddress: 'Railcrossing, Satpai. (Boys hall)',
            department: 'Bengla',
            session: '2021-22',
            gender: 'Male',
            bloodGroup: 'A+',
            photo: 'assets/gallery24.jpg'
        },
        26: {
            name: 'Sazidur Rahman',
            position: 'Member',
            registration: 'Male',
            phone: 'Not provided',
            email: 'sazidurrahman206@gmail.com',
            permanentAddress: 'Kushtia Sadar',
            currentAddress: 'Netrokona',
            department: 'Bengla',
            session: '2022-23',
            gender: 'Male',
            bloodGroup: 'AB+',
            photo: 'assets/gallery25.jpg'
        },
        27: {
            name: 'Eshrat Jahan Sneha',
            position: 'Member',
            registration: 'Female',
            phone: 'Not provided',
            email: 'eshretjhahan@gmail.com',
            permanentAddress: 'Debhata, Satkhira',
            currentAddress: 'Debhata, Satkhira',
            department: 'Bengla',
            session: '2024-25',
            gender: 'Female',
            bloodGroup: 'AB+',
            photo: 'assets/gallery26.jpg'
        },
        28: {
            name: 'Special Character 2',
            position: 'Member',
            registration: 'Female',
            phone: 'Not provided',
            email: 'azrunchoiti208@gmail.com',
            permanentAddress: 'মোছাঃ আযরুন রহমান চৈতি',
            currentAddress: 'কুষ্টিয়া',
            department: 'Bengla',
            session: '2024-25',
            gender: 'Female',
            bloodGroup: 'B+',
            photo: 'assets/gallery27.jpg'
        }
    };
    
    const member = memberData[memberId];
    if (member) {
        const modalBody = document.querySelector('.modal-body');
        modalBody.innerHTML = `
            <div class="profile-content">
                <div class="profile-header">
                    <div class="profile-avatar">
                        <img src="${member.photo}" alt="${member.name}">
                    </div>
                    <div class="profile-info">
                        <h3>${member.name}</h3>
                        <p class="profile-position">${member.position}</p>
                    </div>
                </div>
                <div class="profile-details">
                    <div class="detail-row">
                        <span class="detail-label">Registration Number:</span>
                        <span class="detail-value">${member.registration}</span>
                    </div>
                    <div class="detail-row">
                        <span class="detail-label">Phone:</span>
                        <span class="detail-value">${member.phone}</span>
                    </div>
                    <div class="detail-row">
                        <span class="detail-label">Email:</span>
                        <span class="detail-value">${member.email}</span>
                    </div>
                    <div class="detail-row">
                        <span class="detail-label">Permanent Address:</span>
                        <span class="detail-value">${member.permanentAddress}</span>
                    </div>
                    <div class="detail-row">
                        <span class="detail-label">Current Address:</span>
                        <span class="detail-value">${member.currentAddress}</span>
                    </div>
                    <div class="detail-row">
                        <span class="detail-label">Department:</span>
                        <span class="detail-value">${member.department}</span>
                    </div>
                    <div class="detail-row">
                        <span class="detail-label">Session:</span>
                        <span class="detail-value">${member.session}</span>
                    </div>
                    <div class="detail-row">
                        <span class="detail-label">Gender:</span>
                        <span class="detail-value">${member.gender}</span>
                    </div>
                    <div class="detail-row">
                        <span class="detail-label">Blood Group:</span>
                        <span class="detail-value">${member.bloodGroup}</span>
                    </div>
                </div>
            </div>
        `;
    }
}
// Add modal styles
const modalStyles = document.createElement('style');
modalStyles.textContent = `
    .member-profile-modal .modal-overlay {
        position: absolute;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background: rgba(0, 0, 0, 0.8);
        backdrop-filter: blur(5px);
    }
    
    .member-profile-modal .modal-content {
        background: white;
        border-radius: var(--border-radius-lg);
        max-width: 600px;
        width: 90%;
        max-height: 90vh;
        overflow-y: auto;
        position: relative;
        box-shadow: var(--shadow-hover);
    }
    
    .member-profile-modal .modal-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: var(--spacing-md);
        border-bottom: 1px solid var(--border-color);
    }
    
    .member-profile-modal .modal-header h2 {
        margin: 0;
        color: var(--primary-color);
    }
    
    .member-profile-modal .close-btn {
        background: none;
        border: none;
        font-size: 1.5rem;
        color: var(--text-lighter);
        cursor: pointer;
        padding: var(--spacing-xs);
        border-radius: var(--border-radius-sm);
        transition: all 0.3s ease;
    }
    
    .member-profile-modal .close-btn:hover {
        background: var(--bg-light);
        color: var(--accent-color);
    }
    
    .member-profile-modal .modal-body {
        padding: var(--spacing-md);
    }
    
    .profile-content {
        display: flex;
        flex-direction: column;
        gap: var(--spacing-lg);
    }
    
    .profile-header {
        display: flex;
        align-items: center;
        gap: var(--spacing-md);
        padding-bottom: var(--spacing-md);
        border-bottom: 1px solid var(--border-color);
    }
    
    .profile-avatar {
        width: 80px;
        height: 80px;
        border-radius: var(--border-radius-full);
        overflow: hidden;
        border: 3px solid var(--secondary-color);
    }
    
    .profile-avatar img {
        width: 100%;
        height: 100%;
        object-fit: cover;
    }
    
    .profile-info h3 {
        margin: 0 0 var(--spacing-xs) 0;
        color: var(--primary-color);
    }
    
    .profile-position {
        color: var(--secondary-color);
        font-weight: 500;
        margin: 0;
    }
    
    .profile-details {
        display: flex;
        flex-direction: column;
        gap: var(--spacing-sm);
    }
    
    .detail-row {
        display: flex;
        justify-content: space-between;
        padding: var(--spacing-sm);
        border-radius: var(--border-radius-sm);
        background: var(--bg-light);
        transition: background-color 0.3s ease;
    }
    
    .detail-row:hover {
        background: #e9ecef;
    }
    
    .detail-row .detail-label {
        font-weight: 600;
        color: var(--text-light);
    }
    
    .detail-row .detail-value {
        font-weight: 500;
        color: var(--text-color);
        text-align: right;
    }
    
    @keyframes fadeIn {
        from { opacity: 0; }
        to { opacity: 1; }
    }
    
    @keyframes fadeOut {
        from { opacity: 1; }
        to { opacity: 0; }
    }
    
    @media (max-width: 768px) {
        .member-profile-modal .modal-content {
            width: 95%;
            max-height: 95vh;
        }
        
        .profile-header {
            flex-direction: column;
            text-align: center;
        }
        
        .detail-row {
            flex-direction: column;
            gap: var(--spacing-xs);
        }
        
        .detail-row .detail-value {
            text-align: left;
        }
    }
`;
document.head.appendChild(modalStyles);

// Initialize gallery when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    initializeEnhancedGallery();
});

// Add to your existing initializeApp function
function initializeApp() {
    // ... existing code ...
    
    // Initialize enhanced gallery
    initializeEnhancedGallery();
    
    // ... rest of existing code ...
}

function openImageModal(src, alt) {
    const modal = document.createElement('div');
    modal.className = 'image-modal';
    modal.innerHTML = `
        <div class="image-modal-content">
            <span class="image-modal-close">&times;</span>
            <img src="${src}" alt="${alt}">
        </div>
    `;
    
    modal.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background: rgba(0,0,0,0.9);
        z-index: 3000;
        display: flex;
        align-items: center;
        justify-content: center;
    `;
    
    document.body.appendChild(modal);
    
    // Close modal
    modal.addEventListener('click', function(e) {
        if (e.target === modal || e.target.classList.contains('image-modal-close')) {
            document.body.removeChild(modal);
        }
    });
}

// ===================================
// Development/Debug Functions
// ===================================
function debugState() {
    console.log('Current State:', state);
    console.log('Members:', members);
    console.log('Configuration:', CONFIG);
}

function clearAllData() {
    if (confirm('Are you sure you want to clear all data? This cannot be undone.')) {
        localStorage.removeItem(CONFIG.STORAGE_KEYS.MEMBERS);
        members = [];
        renderMembers();
        renderCommitteeMembers();
        updateStats();
        showNotification('All data cleared!', 'info');
    }
}

// Make debug functions available in console
window.debugState = debugState;
window.clearAllData = clearAllData;
window.exportData = exportData;

// ===================================
// Error Handling
// ===================================
window.addEventListener('error', function(e) {
    console.error('JavaScript error:', e.error);
    showNotification('An error occurred. Please refresh the page.', 'error');
});

// ===================================
// Service Worker Registration (for PWA)
// ===================================
if ('serviceWorker' in navigator) {
    window.addEventListener('load', function() {
        // Uncomment when you create a service worker
        // navigator.serviceWorker.register('/sw.js')
        //     .then(function(registration) {
        //         console.log('ServiceWorker registration successful');
        //     })
        //     .catch(function(error) {
        //         console.log('ServiceWorker registration failed');
        //     });
    });
}

console.log('Khulna Association Website Template loaded successfully!');