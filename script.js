document.addEventListener('DOMContentLoaded', () => {
    console.log('FDM TECH LAB App Initialized');

    // Navigation Toggle for Mobile
    const menuToggle = document.querySelector('.menu-toggle');
    const navLinks = document.querySelector('.nav-links');
    if (menuToggle) {
        menuToggle.addEventListener('click', () => {
            navLinks.style.display = navLinks.style.display === 'flex' ? 'none' : 'flex';
            if (window.innerWidth <= 768) {
                navLinks.style.flexDirection = 'column';
                navLinks.style.position = 'absolute';
                navLinks.style.top = '100%';
                navLinks.style.left = '0';
                navLinks.style.width = '100%';
                navLinks.style.background = 'rgba(10, 10, 15, 0.95)';
                navLinks.style.padding = '1rem';
            }
        });
    }

    // Smart Quotation System Logic
    const uploadArea = document.getElementById('upload-area');
    const fileInput = document.getElementById('stl-file');
    const fileNameDisplay = document.getElementById('file-name');
    const btnCalculate = document.getElementById('btn-calculate');
    const errorAlert = document.getElementById('error-message');

    // UI Elements for Calculation
    const matSelect = document.getElementById('material');
    const weightInput = document.getElementById('weight');
    const timeInput = document.getElementById('time');
    const discountInput = document.getElementById('discount');
    const dimX = document.getElementById('dim-x');
    const dimY = document.getElementById('dim-y');
    const dimZ = document.getElementById('dim-z');

    // Result Elements
    const resMaterial = document.getElementById('res-material');
    const resTime = document.getElementById('res-time');
    const resBase = document.getElementById('res-base');
    const resDiscount = document.getElementById('res-discount');
    const rowDiscount = document.getElementById('row-discount');
    const resTotal = document.getElementById('res-total');

    // Pricing Constants
    const BASE_CHARGE = 200;
    const FILAMENT_COST_PER_GRAM = {
        PLA: 1.5, // Mock rate per gram
        PETG: 2.0
    };
    const RATE_PER_HOUR = 20;
    const RATE_PER_HOUR_EXCEED = 30; // If hours > 5
    const MAX_BUILD_VOLUME = { x: 220, y: 220, z: 250 };

    // File Upload Handlers (Placeholder for actual STL parsing)
    if (uploadArea && fileInput) {
        uploadArea.addEventListener('click', () => fileInput.click());

        uploadArea.addEventListener('dragover', (e) => {
            e.preventDefault();
            uploadArea.classList.add('dragover');
        });

        uploadArea.addEventListener('dragleave', () => {
            uploadArea.classList.remove('dragover');
        });

        uploadArea.addEventListener('drop', (e) => {
            e.preventDefault();
            uploadArea.classList.remove('dragover');
            if (e.dataTransfer.files.length) {
                fileInput.files = e.dataTransfer.files;
                handleFileSelect(e.dataTransfer.files[0]);
            }
        });

        fileInput.addEventListener('change', (e) => {
            if (e.target.files.length) {
                handleFileSelect(e.target.files[0]);
            }
        });
    }

    function handleFileSelect(file) {
        if (!file.name.toLowerCase().endsWith('.stl')) {
            showError("Only .STL files are accepted.");
            fileNameDisplay.style.display = 'none';
            return;
        }
        hideError();
        fileNameDisplay.textContent = `Selected: ${file.name} (Ready for slicing upload)`;
        fileNameDisplay.style.display = 'block';

        // MOCK: Auto-fill some dimensions/weight to simulate slicing for demonstration
        dimX.value = Math.floor(Math.random() * 100) + 10;
        dimY.value = Math.floor(Math.random() * 100) + 10;
        dimZ.value = Math.floor(Math.random() * 100) + 10;
        weightInput.value = Math.floor(Math.random() * 200) + 20;
        timeInput.value = (Math.random() * 8 + 1).toFixed(1);
    }

    function showError(msg) {
        errorAlert.querySelector('span').textContent = msg;
        errorAlert.style.display = 'flex';
    }

    function hideError() {
        errorAlert.style.display = 'none';
    }

    // Calculation Logic
    if (btnCalculate) {
        btnCalculate.addEventListener('click', () => {
            hideError();

            // Validate Dimensions
            const x = parseFloat(dimX.value);
            const y = parseFloat(dimY.value);
            const z = parseFloat(dimZ.value);

            if (!x || !y || !z) {
                showError("Please enter valid dimensions (X, Y, Z).");
                return;
            }

            if (x > MAX_BUILD_VOLUME.x || y > MAX_BUILD_VOLUME.y || z > MAX_BUILD_VOLUME.z) {
                showError(`Model exceeds printer build volume (${MAX_BUILD_VOLUME.x}x${MAX_BUILD_VOLUME.y}x${MAX_BUILD_VOLUME.z} mm). Please resize or split the model.`);
                return;
            }

            const weight = parseFloat(weightInput.value);
            const time = parseFloat(timeInput.value);

            if (!weight || !time) {
                showError("Please enter Estimated Weight and Time.");
                return;
            }

            const material = matSelect.value;
            const filamentRate = FILAMENT_COST_PER_GRAM[material] || 1.5;

            // Formula: (Weight × Filament Cost per gram × 3)
            const materialCostTotal = weight * filamentRate * 3;

            // Formula: Time Cost (if > 5 hours => 30/hr, else 20/hr)
            const hourlyRate = time > 5 ? RATE_PER_HOUR_EXCEED : RATE_PER_HOUR;
            const timeCostTotal = time * hourlyRate;

            // Discount
            const discount = parseFloat(discountInput.value) || 0;

            // Final Price
            let finalPrice = materialCostTotal + timeCostTotal + BASE_CHARGE + discount;
            if (finalPrice < 0) finalPrice = 0;

            // Update UI
            resMaterial.textContent = `₹${materialCostTotal.toFixed(2)}`;
            resTime.textContent = `₹${timeCostTotal.toFixed(2)} (@ ₹${hourlyRate}/hr)`;
            resBase.textContent = `₹${BASE_CHARGE.toFixed(2)}`;

            if (discount !== 0) {
                rowDiscount.style.display = 'flex';
                resDiscount.textContent = discount > 0 ? `+₹${discount.toFixed(2)}` : `-₹${Math.abs(discount).toFixed(2)}`;
            } else {
                rowDiscount.style.display = 'none';
            }

            resTotal.textContent = `₹${finalPrice.toFixed(0)}`;
        });
    }

    // View Navigation Logic
    const mainContent = document.getElementById('main-content');
    const dashboardSection = document.getElementById('dashboard');
    const adminSection = document.getElementById('admin');

    const navLinksList = document.querySelectorAll('.nav-links a');
    const adminLink = document.querySelector('.admin-link');

    function hideAllViews() {
        // We hide the main content sections except footer/nav
        // It's easier to just hide sections inside main-content based on IDs, but let's just toggle visibility
        document.getElementById('home').style.display = 'none';
        document.getElementById('about').style.display = 'none';
        document.getElementById('services').style.display = 'none';
        document.getElementById('why-us').style.display = 'none';
        document.getElementById('packages').style.display = 'none';
        document.getElementById('process').style.display = 'none';
        document.getElementById('quote').style.display = 'none';
        document.getElementById('contact').style.display = 'none';
        dashboardSection.style.display = 'none';
        adminSection.style.display = 'none';
    }

    function showHomeViews() {
        document.getElementById('home').style.display = 'flex';
        document.getElementById('about').style.display = 'block';
        document.getElementById('services').style.display = 'block';
        document.getElementById('why-us').style.display = 'block';
        document.getElementById('packages').style.display = 'block';
        document.getElementById('process').style.display = 'block';
        document.getElementById('quote').style.display = 'block';
        document.getElementById('contact').style.display = 'block';
        dashboardSection.style.display = 'none';
        adminSection.style.display = 'none';
    }

    navLinksList.forEach(link => {
        link.addEventListener('click', (e) => {
            const targetId = link.getAttribute('href').substring(1);
            if (targetId === 'dashboard') {
                e.preventDefault();
                hideAllViews();
                dashboardSection.style.display = 'block';
            } else {
                showHomeViews();
                // smooth scroll handles the rest automatically if it's an anchor link
            }
        });
    });

    if (adminLink) {
        adminLink.addEventListener('click', () => {
            hideAllViews();
            adminSection.style.display = 'block';
        });
    }

    const logo = document.querySelector('.logo');
    if (logo) {
        logo.addEventListener('click', (e) => {
            e.preventDefault();
            showHomeViews();
            window.scrollTo(0, 0);
        });
    }

    // Authentication Logic & Modal Handling
    const loginBtn = document.getElementById('login-btn');
    const logoutBtn = document.getElementById('logout-btn');
    const loginModal = document.getElementById('login-modal');
    const closeLogin = document.getElementById('close-login');
    const loginForm = document.getElementById('login-form');
    const loginError = document.getElementById('login-error');

    const navLogin = document.getElementById('nav-login');
    const navLogout = document.getElementById('nav-logout');
    const navDashboard = document.getElementById('nav-dashboard');
    const navAdmin = document.getElementById('nav-admin');

    let currentUserRole = null; // 'customer' or 'admin'

    function openLoginModal(e) {
        if (e) e.preventDefault();
        loginModal.style.display = 'flex';
        loginError.style.display = 'none';
        document.body.style.overflow = 'hidden';
    }

    function closeLoginModal() {
        loginModal.style.display = 'none';
        document.body.style.overflow = 'auto';
        loginForm.reset();
    }

    if (loginBtn) loginBtn.addEventListener('click', openLoginModal);
    if (closeLogin) closeLogin.addEventListener('click', closeLoginModal);

    // Close on overlay click
    if (loginModal) {
        loginModal.addEventListener('click', (e) => {
            if (e.target === loginModal) closeLoginModal();
        });
    }

    if (loginForm) {
        loginForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const email = document.getElementById('login-email').value;
            const password = document.getElementById('login-password').value;

            // Mock Authentication Logic
            if (email === 'pranav@gmail.com' && password === 'pranav@123') {
                // Admin Login
                currentUserRole = 'admin';
                updateNavForRole();
                closeLoginModal();
                hideAllViews();
                adminSection.style.display = 'block';
            } else if (email && password.length >= 6) {
                // Any other valid looking credential = Customer Login
                currentUserRole = 'customer';
                updateNavForRole();
                closeLoginModal();
                hideAllViews();
                dashboardSection.style.display = 'block';
            } else {
                loginError.style.display = 'flex';
            }
        });
    }

    if (logoutBtn) {
        logoutBtn.addEventListener('click', (e) => {
            e.preventDefault();
            currentUserRole = null;
            updateNavForRole();
            showHomeViews();
            window.scrollTo(0, 0);
        });
    }

    function updateNavForRole() {
        if (!currentUserRole) {
            navLogin.style.display = 'block';
            navLogout.style.display = 'none';
            navDashboard.style.display = 'none';
            navAdmin.style.display = 'none';
        } else if (currentUserRole === 'admin') {
            navLogin.style.display = 'none';
            navLogout.style.display = 'block';
            navDashboard.style.display = 'none';
            navAdmin.style.display = 'block';
        } else if (currentUserRole === 'customer') {
            navLogin.style.display = 'none';
            navLogout.style.display = 'block';
            navDashboard.style.display = 'block';
            navAdmin.style.display = 'none';
        }
    }

});
