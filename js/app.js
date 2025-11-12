/*
 * =========================================
 * BỘ NÃO CHÍNH (app.js) - PHIÊN BẢN QUẢN LÝ KHO (v2.1 - FINAL)
 * =========================================
 * - Đã fix lỗi 5 "lệch pha" với giao diện mới
 */
document.addEventListener('DOMContentLoaded', () => {

    // === PART 0: LẤY DỮ LIỆU & DOM ELEMENTS ===
    let allUsers = JSON.parse(localStorage.getItem('users')) || [];
    let allCategories = JSON.parse(localStorage.getItem('categories')) || [];
    let allProducts = JSON.parse(localStorage.getItem('products')) || [];
    let allCart = JSON.parse(localStorage.getItem('cart')) || [];
    let allOrders = JSON.parse(localStorage.getItem('orders')) || [];
    let importSlips = JSON.parse(localStorage.getItem('import_slips')) || [];
    let profitRules = JSON.parse(localStorage.getItem('profit_rules')) || [];
    let loggedInUser = JSON.parse(sessionStorage.getItem('loggedInUser'));
    const headerContainer = document.getElementById('header-container');
    const modalOverlay = document.getElementById('auth-modal-overlay');
    const modalCloseBtn = document.getElementById('modal-close-btn');
    const allPages = document.querySelectorAll('.page-section');
    const pageHome = document.getElementById('page-home');
    const pageProducts = document.getElementById('page-products');
    const pageDetail = document.getElementById('page-detail');
    const pageCart = document.getElementById('page-cart');
    const pageCheckout = document.getElementById('page-checkout');
    const pageProfile = document.getElementById('page-profile');
    const pageContact = document.getElementById('page-contact');
    const pageFaqs = document.getElementById('page-faqs'); 
    const pagePolicy = document.getElementById('page-policy'); 
    const loginFormContainer = document.getElementById('login-form');
    const registerFormContainer = document.getElementById('register-form');
    const showRegisterLink = document.getElementById('show-register');
    const showLoginLink = document.getElementById('show-login');
    const formLogin = document.getElementById('form-login');
    const formRegister = document.getElementById('form-register');
    const productGrid = document.getElementById('product-grid');
    const filterCategorySelect = document.getElementById('filter-category');
    const searchFormBasic = document.getElementById('search-form-basic');
    const searchFormAdvanced = document.getElementById('search-form-advanced');
    const searchInput = document.getElementById('search-input');
    const searchResultMessage = document.getElementById('search-result-message');
    const paginationContainer = document.getElementById('pagination-container');
    const PRODUCTS_PER_PAGE = 6;
    let currentPage = 1;
    let currentFilteredProducts = []; 
    const detailContent = document.getElementById('product-detail-content');
    const detailBreadcrumb = document.getElementById('bc-product-name');
    const cartLayout = document.getElementById('cart-content');
    const cartItemsList = document.getElementById('cart-items-list');
    const cartSummarySubtotal = document.getElementById('summary-subtotal');
    const cartSummaryTotal = document.getElementById('summary-total');
    const cartCheckoutBtn = document.getElementById('checkout-btn');
    const cartEmptyMsg = document.getElementById('cart-empty-message');
    const cartLoginMsg = document.getElementById('cart-login-message');
    const cartLoginBtn = document.getElementById('cart-login-btn');
    const checkoutForm = document.getElementById('checkout-form');
    const checkoutSummaryList = document.getElementById('summary-items-list');
    const checkoutSummarySubtotal = document.getElementById('summary-subtotal-checkout');
    const checkoutSummaryTotal = document.getElementById('summary-total-checkout');
    const placeOrderBtn = document.getElementById('place-order-btn');
    const useAddressCheck = document.getElementById('use-account-address');
    const nameInput = document.getElementById('shipping-name');
    const phoneInput = document.getElementById('shipping-phone');
    const addressInput = document.getElementById('shipping-address');
    const profileNavItems = document.querySelectorAll('.profile-nav-item');
    const profileTabContents = document.querySelectorAll('.profile-tab-content');
    const infoForm = document.getElementById('info-form');
    const usernameInput = document.getElementById('profile-username');
    const profileNameInput = document.getElementById('profile-name');
    const profileEmailInput = document.getElementById('profile-email');
    const profilePhoneInput = document.getElementById('profile-phone');
    const profileAddressInput = document.getElementById('profile-address');
    const ordersTableBody = document.getElementById('orders-history-body');
    const formatPrice = (price) => Number(price).toLocaleString('vi-VN') + ' đ';
    // (Thêm vào gần chỗ const formLogin)
const loginUsernameInput = document.getElementById('login-username');
const loginPasswordInput = document.getElementById('login-password');

    // === PART 1: LOGIC TÍNH TOÁN ===
    function getProductMetrics(productId, categoryId) {
        const totalImported = importSlips.filter(s => s.status === 'completed').flatMap(s => s.items).filter(i => i.productId === productId).reduce((t, i) => t + i.quantity, 0);
        const totalSold = allOrders.filter(o => o.status !== 'da-huy').flatMap(o => o.items).filter(i => i.id === productId).reduce((t, i) => t + i.quantity, 0);
        const currentStock = totalImported - totalSold;
        const lastImport = importSlips.filter(s => s.status === 'completed' && s.items.some(i => i.productId === productId)).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))[0];
        let currentCostPrice = 0;
        if (lastImport) { const itemInSlip = lastImport.items.find(i => i.productId === productId); if (itemInSlip) currentCostPrice = itemInSlip.costPrice; }
        let rule = profitRules.find(r => r.type === 'product' && r.targetId == productId);
        if (!rule) rule = profitRules.find(r => r.type === 'category' && r.targetId == categoryId);
        const profitPercent = rule ? rule.percent : 0;
        const sellingPrice = Math.ceil((currentCostPrice * (1 + profitPercent)) / 1000) * 1000;
        return { stock: currentStock, costPrice: currentCostPrice, sellingPrice: sellingPrice };
    }
    function prepareDisplayProducts() {
        allProducts = JSON.parse(localStorage.getItem('products')) || [];
        importSlips = JSON.parse(localStorage.getItem('import_slips')) || [];
        profitRules = JSON.parse(localStorage.getItem('profit_rules')) || [];
        allOrders = JSON.parse(localStorage.getItem('orders')) || [];
        return allProducts.map(prod => { const metrics = getProductMetrics(prod.id, prod.category); return { ...prod, price: metrics.sellingPrice, stock: metrics.stock }; });
    }

    // === PART 2: ROUTER (ĐIỀU HƯỚNG) ===
    function handleRouteChange() {
        const hash = window.location.hash || '#/home';
        allPages.forEach(page => page.style.display = 'none');
        if (hash === '#/home') { pageHome.style.display = 'block'; } 
        else if (hash === '#/products') { pageProducts.style.display = 'block'; renderProductsPage(); } 
        else if (hash.startsWith('#/product/')) { pageDetail.style.display = 'block'; const productId = hash.split('/')[2]; renderDetailPage(productId); } 
        else if (hash === '#/cart') { pageCart.style.display = 'block'; renderCartPage(); } 
        else if (hash === '#/checkout') { pageCheckout.style.display = 'block'; renderCheckoutPage(); } 
        else if (hash === '#/profile') { pageProfile.style.display = 'block'; renderProfilePage(); } 
        else if (hash === '#/contact') { if (pageContact) pageContact.style.display = 'block'; }
        else if (hash === '#/faqs') { if (pageFaqs) pageFaqs.style.display = 'block'; }
        else if (hash === '#/policy') { if (pagePolicy) pagePolicy.style.display = 'block'; }
        else { pageHome.style.display = 'block'; }
        window.scrollTo(0, 0);
        renderHeader(); 
    }

    // === PART 3: GLOBAL COMPONENTS ===
    function renderHeader() {
        if (!headerContainer) return;
        const cartCount = getCartCount();
        const hash = window.location.hash || '#/home'; 
        let headerHTML = ''; let adminLink = '';
        if (loggedInUser) {
            if (loggedInUser.role === 'admin') { adminLink = '<li><a href="admin.html">Quản trị</a></li>'; }
            headerHTML = `
                <a href="#/home" class="logo">ICONIC</a>
                <nav class="main-nav">
                    <ul>
                        <li><a href="#/home" class="${hash === '#/home' ? 'active' : ''}">Trang chủ</a></li>
                        <li><a href="#/products" class="${hash === '#/products' || hash.startsWith('#/product/') ? 'active' : ''}">Bộ sưu tập</a></li>
                        ${adminLink}
                        <li><a href="#/contact" class="${hash === '#/contact' ? 'active' : ''}">Liên hệ</a></li>
                    </ul>
                </nav>
                <div class="user-actions">
                    <a href="#/profile" class="header-username" style="color: #EAAA00; margin-right: 15px;">Xin chào, ${loggedInUser.fullName || loggedInUser.username}</a>
                    <a href="#" id="logout-btn" class="btn btn-secondary">Đăng xuất</a>
                    <a href="#/cart" class="cart-icon"><i class="fas fa-shopping-bag"></i><span class="cart-count">${cartCount}</span></a>
                    <button class="mobile-menu-toggle" id="mobile-menu-toggle"><i class="fas fa-bars"></i></button>
                </div>`;
        } else {
            headerHTML = `
                <a href="#/home" class="logo">ICONIC</a>
                <nav class="main-nav">
                    <ul>
                        <li><a href="#/home" class="${hash === '#/home' ? 'active' : ''}">Trang chủ</a></li>
                        <li><a href="#/products" class="${hash === '#/products' || hash.startsWith('#/product/') ? 'active' : ''}">Bộ sưu tập</a></li>
                        <li><a href="#/contact" class="${hash === '#/contact' ? 'active' : ''}">Liên hệ</a></li>
                    </ul>
                </nav>
                <div class="user-actions">
                    <a href="#" id="login-btn" class="btn btn-secondary">Đăng nhập</a>
                    <a href="#" id="register-btn" class="btn btn-primary">Đăng ký</a>
                    <a href="#/cart" class="cart-icon"><i class="fas fa-shopping-bag"></i><span class="cart-count">${cartCount}</span></a>
                    <button class="mobile-menu-toggle" id="mobile-menu-toggle"><i class="fas fa-bars"></i></button>
                </div>`;
        }
        headerContainer.innerHTML = headerHTML;
        attachHeaderButtonEvents();
    }
    function attachHeaderButtonEvents() {
        const loginBtn = document.getElementById('login-btn');
        const registerBtn = document.getElementById('register-btn');
        const logoutBtn = document.getElementById('logout-btn');
        if (loginBtn) loginBtn.addEventListener('click', (e) => { e.preventDefault(); openModal(true); });
        if (registerBtn) registerBtn.addEventListener('click', (e) => { e.preventDefault(); openModal(false); });
        if (logoutBtn) logoutBtn.addEventListener('click', handleLogout);
        const mobileMenuToggle = document.getElementById('mobile-menu-toggle');
        const mainNav = document.querySelector('.main-nav');
        if (mobileMenuToggle && mainNav) { mobileMenuToggle.addEventListener('click', () => { mainNav.classList.toggle('active'); }); }
    }
    function openModal(showLogin = true) { if (!modalOverlay) return; if (showLogin) { loginFormContainer.style.display = 'block'; registerFormContainer.style.display = 'none'; } else { loginFormContainer.style.display = 'none'; registerFormContainer.style.display = 'block'; } modalOverlay.classList.remove('hidden'); }
    function closeModal() { if (!modalOverlay) return; modalOverlay.classList.add('hidden'); }
    function getCartCount() { if (!loggedInUser) return 0; allCart = JSON.parse(localStorage.getItem('cart')) || []; const userCart = allCart.filter(item => item.userId === loggedInUser.id); return userCart.reduce((total, item) => total + item.quantity, 0); }
    function updateCartCount() { const cartCountElement = document.querySelector('.cart-count'); if (cartCountElement) cartCountElement.textContent = getCartCount(); }
    
    // (FIX LỖI 5) HÀM MỚI ĐỂ RENDER GIÁ TRANG CHỦ
    function renderFeaturedPrices() {
        const allDisplayProducts = prepareDisplayProducts(); 
        const ids = ['SP001', 'SP005', 'SP008', 'SP011']; // ID khớp với HTML mới
        ids.forEach(id => {
            const product = allDisplayProducts.find(p => p.id === id);
            const priceElement = document.getElementById(`featured-price-${id}`);
            if (product && priceElement) {
                priceElement.textContent = formatPrice(product.price);
            } else if (priceElement) {
                priceElement.textContent = "Hết hàng";
            }
        });
    }

    // === PART 4: AUTH LOGIC ===
    function handleLogin(e) { e.preventDefault(); const username = document.getElementById('login-username').value; const password = document.getElementById('login-password').value; const errorElement = document.getElementById('login-error'); allUsers = JSON.parse(localStorage.getItem('users')) || [];const user = allUsers.find(u => (u.username && u.username.toLowerCase() === username.toLowerCase()) && u.password === password); if (user) { if (user.isLocked) { errorElement.textContent = 'Tài khoản này đã bị khóa!'; return; } errorElement.textContent = ''; loggedInUser = user; sessionStorage.setItem('loggedInUser', JSON.stringify(user)); alert('Đăng nhập thành công!'); closeModal(); if (user.role === 'admin') window.location.href = 'admin.html'; else handleRouteChange(); } else { errorElement.textContent = 'Tên đăng nhập hoặc mật khẩu không đúng!'; } }
    function handleRegister(e) { e.preventDefault(); const username = document.getElementById('reg-username').value.trim(); const password = document.getElementById('reg-password').value.trim(); const fullName = document.getElementById('reg-fullname').value.trim(); const email = document.getElementById('reg-email').value.trim(); const phone = document.getElementById('reg-phone').value.trim(); const address = document.getElementById('reg-address').value.trim(); const errorElement = document.getElementById('register-error'); errorElement.textContent = ''; if (!username || !password || !email) { errorElement.textContent = 'Vui lòng nhập các trường bắt buộc (*)!'; return; } if (password.length < 3) { errorElement.textContent = 'Mật khẩu phải có ít nhất 3 ký tự!'; return; } const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/; if (!emailRegex.test(email)) { errorElement.textContent = 'Định dạng email không hợp lệ!'; return; } allUsers = JSON.parse(localStorage.getItem('users')) || []; const isUserExist = allUsers.some(u => (u.username && u.username.toLowerCase() === username.toLowerCase()) || (u.email && u.email.toLowerCase() === email.toLowerCase())); if (isUserExist) { errorElement.textContent = 'Tên đăng nhập hoặc email đã được sử dụng!'; } else { const newUser = { id: allUsers.length > 0 ? Math.max(...allUsers.map(u => u.id)) + 1 : 1, username, password, fullName: fullName || username, email, phone, address, role: 'customer', isLocked: false }; allUsers.push(newUser); localStorage.setItem('users', JSON.stringify(allUsers)); alert('Đăng ký thành công! Vui lòng đăng nhập.'); formRegister.reset(); registerFormContainer.style.display = 'none'; loginFormContainer.style.display = 'block'; } }
    function handleLogout(e) { e.preventDefault(); if (confirm('Bạn có chắc muốn đăng xuất?')) { sessionStorage.removeItem('loggedInUser'); loggedInUser = null; alert('Đã đăng xuất.'); window.location.hash = '#/home'; handleRouteChange(); } }

    // === PART 5: PAGE RENDERER - PRODUCTS ===
    function renderProductsPage() { currentFilteredProducts = prepareDisplayProducts(); allCategories = JSON.parse(localStorage.getItem('categories')) || []; renderCategoryFilters(); displayProducts(currentFilteredProducts, 1); setupPagination(currentFilteredProducts); searchResultMessage.textContent = ''; }
    function renderCategoryFilters() { filterCategorySelect.innerHTML = '<option value="">Tất cả</option>'; allCategories.forEach(cat => { const option = document.createElement('option'); option.value = cat.id; option.textContent = cat.name; filterCategorySelect.appendChild(option); }); }
    function displayProducts(productsToDisplay, page) { productGrid.innerHTML = ''; const start = (page - 1) * PRODUCTS_PER_PAGE; const end = start + PRODUCTS_PER_PAGE; const paginatedProducts = productsToDisplay.slice(start, end); if (paginatedProducts.length === 0) { productGrid.innerHTML = '<p class="search-message" style="text-align: center; width: 100%; grid-column: 1 / -1;">Không tìm thấy sản phẩm nào.</p>'; return; } paginatedProducts.forEach(product => { const isOutOfStock = product.stock <= 0; productGrid.innerHTML += ` <div class="product-card"> <a href="#/product/${product.id}" class="product-card-image-container"> <img src="${product.image || 'images/placeholder.jpg'}" alt="${product.name}" class="product-card-image"> </a> <div class="product-card-info"> <a href="#/product/${product.id}"> <h3 class="product-card-name">${product.name}</h3> </a> <p class="product-card-price">${formatPrice(product.price)}</p> <button class="btn btn-primary btn-full add-to-cart-btn" data-id="${product.id}" ${isOutOfStock ? 'disabled' : ''}> ${isOutOfStock ? 'Hết hàng' : 'Thêm vào giỏ'} </button> </div> </div> `; }); }
    function setupPagination(products) { paginationContainer.innerHTML = ''; const pageCount = Math.ceil(products.length / PRODUCTS_PER_PAGE); if (pageCount <= 1) return; paginationContainer.appendChild(createPageButton(currentPage - 1, '«', currentPage === 1)); for (let i = 1; i <= pageCount; i++) { paginationContainer.appendChild(createPageButton(i, i, false, i === currentPage)); } paginationContainer.appendChild(createPageButton(currentPage + 1, '»', currentPage === pageCount)); }
    function createPageButton(page, text, isDisabled, isActive = false) { const button = document.createElement('button'); button.className = 'page-btn'; button.textContent = text; button.disabled = isDisabled; if (isActive) button.classList.add('active'); button.addEventListener('click', () => { currentPage = page; displayProducts(currentFilteredProducts, currentPage); setupPagination(currentFilteredProducts); productGrid.scrollIntoView({ behavior: 'smooth' }); }); return button; }
    
    // (FIX LỖI 1) Đã sửa hàm tìm kiếm nâng cao
    function handleAdvancedSearch(e) {
        e.preventDefault();
        const allDisplayProducts = prepareDisplayProducts();
        const name = document.getElementById('search-input').value.toLowerCase(); // Sửa: Lấy từ 'search-input'
        const category = document.getElementById('filter-category').value;
        const minPrice = parseFloat(document.getElementById('filter-price-min').value) || 0;
        const maxPrice = parseFloat(document.getElementById('filter-price-max').value) || Infinity;
        currentFilteredProducts = allDisplayProducts.filter(p => {
            const matchName = p.name.toLowerCase().includes(name);
            const matchCategory = !category || p.category == category;
            const matchPrice = p.price >= minPrice && p.price <= maxPrice;
            return matchName && matchCategory && matchPrice;
        });
        const nameTerm = document.getElementById('search-input').value.trim();
        if (nameTerm) { searchResultMessage.textContent = `Kết quả lọc cho: "${nameTerm}"`; } else { searchResultMessage.textContent = 'Kết quả lọc:'; }
        currentPage = 1;
        displayProducts(currentFilteredProducts, currentPage);
        setupPagination(currentFilteredProducts);
    }
    
    // === PART 6: PAGE RENDERER - DETAIL ===
    function renderDetailPage(productId) { const allDisplayProducts = prepareDisplayProducts(); const product = allDisplayProducts.find(p => p.id === productId); if (!product) { detailContent.innerHTML = `<p class="product-not-found">Sản phẩm không tồn tại.</p>`; detailBreadcrumb.textContent = "Lỗi"; return; } detailBreadcrumb.textContent = product.name; const isOutOfStock = product.stock <= 0; const stockText = isOutOfStock ? 'Hết hàng' : `Còn lại: ${product.stock}`; const stockClass = isOutOfStock ? 'out-of-stock' : ''; detailContent.innerHTML = ` <div class="product-detail-image"> <img src="${product.image || 'images/placeholder.jpg'}" alt="${product.name}"> </div> <div class="product-detail-info"> <h1 id="detail-product-name">${product.name}</h1> <p class="detail-product-price">${formatPrice(product.price)}</p> <p class="detail-product-stock ${stockClass}">${stockText}</p> <p class="detail-product-description">${product.description || 'Chưa có mô tả.'}</p> <div class="detail-actions"> <div class="quantity-selector"> <label for="quantity-input">Số lượng:</label> <input type="number" id="quantity-input" value="1" min="1" max="${product.stock}" ${isOutOfStock ? 'disabled' : ''}> </div> <button id="detail-add-to-cart" class="btn btn-primary btn-full" data-id="${product.id}" ${isOutOfStock ? 'disabled' : ''}> ${isOutOfStock ? 'Hết hàng' : 'Thêm vào giỏ'} </button> </div> </div> `; const addToCartBtn = document.getElementById('detail-add-to-cart'); const quantityInput = document.getElementById('quantity-input'); addToCartBtn.addEventListener('click', () => { const quantity = parseInt(quantityInput.value); if (quantity > 0) addToCart(product.id, quantity); }); quantityInput.addEventListener('change', () => { const maxStock = parseInt(quantityInput.max); if(parseInt(quantityInput.value) > maxStock) { alert(`Chỉ còn ${maxStock} sản phẩm.`); quantityInput.value = maxStock; } if(parseInt(quantityInput.value) < 1) quantityInput.value = 1; }); }

    // === PART 7: CART LOGIC ===
    function addToCart(productId, quantity = 1) { if (!loggedInUser) { alert('Vui lòng đăng nhập để sử dụng chức năng giỏ hàng!'); openModal(true); return; } const allDisplayProducts = prepareDisplayProducts(); const product = allDisplayProducts.find(p => p.id === productId); if (!product) { alert('Lỗi: Không tìm thấy sản phẩm.'); return; } allCart = JSON.parse(localStorage.getItem('cart')) || []; const existingItem = allCart.find(item => item.id === productId && item.userId === loggedInUser.id); if (existingItem) { const newQuantity = existingItem.quantity + quantity; if (newQuantity <= product.stock) { existingItem.quantity = newQuantity; alert(`Đã cập nhật số lượng trong giỏ!`); } else { alert(`Không thể thêm! Số lượng vượt quá tồn kho (${product.stock}).`); } } else { if (quantity <= product.stock) { allCart.push({ id: product.id, name: product.name, price: product.price, image: product.image, quantity: quantity, stock: product.stock, userId: loggedInUser.id }); alert(`Đã thêm ${quantity} sản phẩm vào giỏ hàng!`); } else { alert(`Không thể thêm! Số lượng (${quantity}) vượt quá tồn kho (${product.stock}).`); } } localStorage.setItem('cart', JSON.stringify(allCart)); updateCartCount(); }
    
    // === PART 8: PAGE RENDERER - CART ===
    function renderCartPage() { if (!loggedInUser) { cartLayout.classList.add('hidden'); cartEmptyMsg.classList.add('hidden'); cartLoginMsg.classList.remove('hidden'); return; } allCart = JSON.parse(localStorage.getItem('cart')) || []; const userCart = allCart.filter(item => item.userId === loggedInUser.id); const allDisplayProducts = prepareDisplayProducts(); if (userCart.length === 0) { cartLayout.classList.add('hidden'); cartLoginMsg.classList.add('hidden'); cartEmptyMsg.classList.remove('hidden'); return; } cartLayout.classList.remove('hidden'); cartLoginMsg.classList.add('hidden'); cartEmptyMsg.classList.add('hidden'); cartItemsList.innerHTML = ''; let hasStockError = false; userCart.forEach(item => { const productInfo = allDisplayProducts.find(p => p.id === item.id); const currentStock = productInfo ? productInfo.stock : 0; item.stock = currentStock; if (item.quantity > currentStock) { hasStockError = true; item.quantity = currentStock; } cartItemsList.innerHTML += ` <div class="cart-item"> <img src="${item.image || 'images/placeholder.jpg'}" alt="${item.name}" class="cart-item-image"> <div class="cart-item-info"> <a href="#/product/${item.id}" class="cart-item-name">${item.name}</a> <p class="cart-item-price">${formatPrice(item.price)}</p> ${(item.quantity > item.stock && currentStock > 0) ? `<p style="color:#ff6b6b; font-size:12px;">Chỉ còn ${item.stock} sản phẩm. Vui lòng cập nhật.</p>` : ''} ${currentStock <= 0 ? `<p style="color:#ff6b6b; font-size:12px;">Sản phẩm đã hết hàng.</p>` : ''} </div> <div class="cart-item-quantity"> <input type="number" value="${item.quantity}" min="1" max="${item.stock}" class="quantity-input" data-id="${item.id}" ${item.stock <= 0 ? 'disabled' : ''}> </div> <p class="cart-item-subtotal">${formatPrice(item.price * item.quantity)}</p> <button class="cart-item-remove" data-id="${item.id}" title="Xóa sản phẩm">&times;</button> </div> `; }); if (hasStockError) { localStorage.setItem('cart', JSON.stringify(allCart)); alert('Một vài sản phẩm trong giỏ đã hết hàng/không đủ số lượng. Giỏ hàng đã được tự động cập nhật.'); } updateCartSummary(userCart); }
    function updateCartSummary(userCart) { const validCart = userCart.filter(item => item.quantity > 0 && item.stock > 0); const subtotal = validCart.reduce((total, item) => total + (item.price * item.quantity), 0); cartSummarySubtotal.textContent = formatPrice(subtotal); cartSummaryTotal.textContent = formatPrice(subtotal); if (subtotal === 0) { cartCheckoutBtn.disabled = true; cartCheckoutBtn.textContent = 'Giỏ hàng trống'; } else { cartCheckoutBtn.disabled = false; cartCheckoutBtn.textContent = 'Tiến hành thanh toán'; } }
    function handleCartUpdate(e) { allCart = JSON.parse(localStorage.getItem('cart')) || []; let userCart = allCart.filter(item => item.userId === loggedInUser.id); const target = e.target; const productId = target.getAttribute('data-id'); if (!productId) return; if (target.classList.contains('cart-item-remove')) { if (confirm('Xóa sản phẩm này?')) { allCart = allCart.filter(item => !(item.id === productId && item.userId === loggedInUser.id)); localStorage.setItem('cart', JSON.stringify(allCart)); userCart = userCart.filter(item => item.id !== productId); renderCartPage(); updateCartCount(); } } if (target.classList.contains('quantity-input')) { const newQuantity = parseInt(target.value); const maxStock = parseInt(target.max); let finalQuantity = newQuantity; if (newQuantity > maxStock) { alert(`Chỉ còn ${maxStock} sản phẩm.`); target.value = maxStock; finalQuantity = maxStock; } if (newQuantity < 1) { target.value = 1; finalQuantity = 1; } const itemToUpdate = allCart.find(item => item.id === productId && item.userId === loggedInUser.id); if (itemToUpdate) itemToUpdate.quantity = finalQuantity; localStorage.setItem('cart', JSON.stringify(allCart)); userCart = allCart.filter(item => item.userId === loggedInUser.id); const itemElement = target.closest('.cart-item'); const subtotalElement = itemElement.querySelector('.cart-item-subtotal'); subtotalElement.textContent = formatPrice(itemToUpdate.price * finalQuantity); updateCartSummary(userCart); updateCartCount(); } }
    
    // === PART 9: PAGE RENDERER - CHECKOUT ===
    function renderCheckoutPage() { if (!loggedInUser) { alert('Vui lòng đăng nhập để thanh toán!'); window.location.hash = '#/cart'; return; } allCart = JSON.parse(localStorage.getItem('cart')) || []; let userCart = allCart.filter(item => item.userId === loggedInUser.id); const allDisplayProducts = prepareDisplayProducts(); let hasError = false; let validCartForCheckout = []; for (const item of userCart) { const productInfo = allDisplayProducts.find(p => p.id === item.id); const currentStock = productInfo ? productInfo.stock : 0; if (item.quantity > currentStock) { hasError = true; } else if (currentStock > 0 && item.quantity > 0) { item.price = productInfo.price; validCartForCheckout.push(item); } } localStorage.setItem('cart', JSON.stringify(allCart)); if (hasError) { alert('Một vài sản phẩm trong giỏ đã hết hàng. Vui lòng quay lại giỏ hàng kiểm tra!'); window.location.hash = '#/cart'; return; } if (validCartForCheckout.length === 0) { alert('Giỏ hàng trống!'); window.location.hash = '#/products'; return; } sessionStorage.setItem('checkoutCart', JSON.stringify(validCartForCheckout)); nameInput.value = loggedInUser.fullName || ''; phoneInput.value = loggedInUser.phone || ''; addressInput.value = loggedInUser.address || ''; useAddressCheck.checked = false; nameInput.disabled = false; phoneInput.disabled = false; addressInput.disabled = false; document.getElementById('payment-cod').checked = true; document.getElementById('bank-info').classList.add('hidden'); checkoutSummaryList.innerHTML = ''; let subtotal = 0; validCartForCheckout.forEach(item => { const itemTotal = item.price * item.quantity; subtotal += itemTotal; checkoutSummaryList.innerHTML += ` <div class="summary-item"> <img src="${item.image || 'images/placeholder.jpg'}" alt="${item.name}" class="summary-item-image"> <div class="summary-item-info"> <span class="summary-item-name">${item.name} (x ${item.quantity})</span> <span class="summary-item-price">${formatPrice(itemTotal)}</span> </div> </div> `; }); checkoutSummarySubtotal.textContent = formatPrice(subtotal); checkoutSummaryTotal.textContent = formatPrice(subtotal); }
    function handlePlaceOrder(e) { e.preventDefault(); const checkoutCart = JSON.parse(sessionStorage.getItem('checkoutCart')); if (!checkoutCart || checkoutCart.length === 0) { alert('Lỗi: Không có gì để thanh toán.'); return; } if (confirm('Xác nhận đặt hàng?')) { placeOrderBtn.disabled = true; placeOrderBtn.textContent = 'Đang xử lý...'; allProducts = JSON.parse(localStorage.getItem('products')) || []; allOrders = JSON.parse(localStorage.getItem('orders')) || []; allCart = JSON.parse(localStorage.getItem('cart')) || []; importSlips = JSON.parse(localStorage.getItem('import_slips')) || []; profitRules = JSON.parse(localStorage.getItem('profit_rules')) || []; for (const item of checkoutCart) { const metrics = getProductMetrics(item.id, item.category); if (metrics.stock < item.quantity) { alert(`Rất tiếc, sản phẩm "${item.name}" chỉ còn ${metrics.stock} cái.`); placeOrderBtn.disabled = false; placeOrderBtn.textContent = 'Hoàn tất đơn hàng'; window.location.hash = '#/cart'; return; } } const newOrder = { id: 'ORD-' + Date.now(), userId: loggedInUser.id, createdAt: new Date().toISOString(), items: checkoutCart, totalAmount: checkoutCart.reduce((total, item) => total + (item.price * item.quantity), 0), shippingInfo: { name: nameInput.value, phone: phoneInput.value, address: addressInput.value }, paymentMethod: document.querySelector('input[name="payment-method"]:checked').value, status: 'moi-dat' }; allOrders.push(newOrder); localStorage.setItem('orders', JSON.stringify(allOrders)); allCart = allCart.filter(item => item.userId !== loggedInUser.id); localStorage.setItem('cart', JSON.stringify(allCart)); sessionStorage.removeItem('checkoutCart'); alert('Đặt hàng thành công!'); updateCartCount(); window.location.hash = '#/profile'; placeOrderBtn.disabled = false; placeOrderBtn.textContent = 'Hoàn tất đơn hàng'; } }
    
    // === PART 10: PAGE RENDERER - PROFILE ===
    function renderProfilePage() { if (!loggedInUser) { alert('Vui lòng đăng nhập!'); window.location.hash = '#/home'; return; } allUsers = JSON.parse(localStorage.getItem('users')) || []; loggedInUser = allUsers.find(u => u.id === loggedInUser.id); sessionStorage.setItem('loggedInUser', JSON.stringify(loggedInUser)); showProfileTab('tab-info'); usernameInput.value = loggedInUser.username; profileNameInput.value = loggedInUser.fullName || ''; profileEmailInput.value = loggedInUser.email || ''; profilePhoneInput.value = loggedInUser.phone || ''; profileAddressInput.value = loggedInUser.address || ''; allOrders = JSON.parse(localStorage.getItem('orders')) || []; const userOrders = allOrders.filter(order => order.userId === loggedInUser.id).reverse(); if (userOrders.length === 0) { ordersTableBody.innerHTML = '<tr><td colspan="5" style="text-align:center;">Bạn chưa có đơn hàng nào.</td></tr>'; return; } ordersTableBody.innerHTML = ''; userOrders.forEach(order => { const statusInfo = getOrderStatusInfo(order.status); ordersTableBody.innerHTML += ` <tr> <td>${order.id}</td> <td>${new Date(order.createdAt).toLocaleDateString('vi-VN')}</td> <td>${formatPrice(order.totalAmount)}</td> <td><span class="status-badge ${statusInfo.class}">${statusInfo.text}</span></td> <td><button class="action-btn btn-process view-order-details" data-id="${order.id}">Xem</button></td> </tr> `; }); }
    function getOrderStatusInfo(status) { switch (status) { case 'moi-dat': return { text: 'Mới đặt', class: 'status-moi-dat' }; case 'da-xu-ly': return { text: 'Đã xử lý', class: 'status-da-xu-ly' }; case 'dang-giao': return { text: 'Đang giao', class: 'status-dang-giao' }; case 'da-giao': return { text: 'Đã giao', class: 'status-da-giao' }; case 'da-huy': return { text: 'Đã hủy', class: 'status-da-huy' }; default: return { text: status, class: '' }; } }
    function showProfileTab(targetTabId) { profileTabContents.forEach(tab => tab.classList.remove('active')); profileNavItems.forEach(item => item.classList.remove('active')); document.getElementById(targetTabId).classList.add('active'); document.querySelector(`.profile-nav-item[data-target="${targetTabId}"]`).classList.add('active'); }
    function handleUpdateProfile(e) { e.preventDefault(); loggedInUser.fullName = profileNameInput.value; loggedInUser.email = profileEmailInput.value; loggedInUser.phone = profilePhoneInput.value; loggedInUser.address = profileAddressInput.value; sessionStorage.setItem('loggedInUser', JSON.stringify(loggedInUser)); const userIndex = allUsers.findIndex(u => u.id === loggedInUser.id); if (userIndex !== -1) { allUsers[userIndex] = loggedInUser; localStorage.setItem('users', JSON.stringify(allUsers)); } alert('Cập nhật thông tin thành công!'); renderHeader(); }
    function handleViewOrderDetails(e) { if (e.target.classList.contains('view-order-details')) { const orderId = e.target.getAttribute('data-id'); const order = allOrders.find(o => o.id === orderId); if (!order) return; let details = `--- CHI TIẾT ĐƠN HÀNG ${order.id} ---\n`; details += `Ngày đặt: ${new Date(order.createdAt).toLocaleString('vi-VN')}\n`; details += `Trạng thái: ${getOrderStatusInfo(order.status).text}\n\n`; details += `--- Thông tin nhận hàng ---\n`; details += `Tên: ${order.shippingInfo.name}\n`; details += `SĐT: ${order.shippingInfo.phone}\n`; details += `Địa chỉ: ${order.shippingInfo.address}\n\n`; details += `--- Sản phẩm đã mua ---\n`; order.items.forEach(item => { details += `- ${item.name} (SL: ${item.quantity}) - ${formatPrice(item.price * item.quantity)}\n`; }); details += `------------------\n`; details += `Tổng tiền: ${formatPrice(order.totalAmount)}\n`; alert(details); } }
    
    // === PART 11: GẮN SỰ KIỆN (EVENT LISTENERS) ===
    function initializeApp() {
        if (pageHome) window.addEventListener('hashchange', handleRouteChange);
        if (modalCloseBtn) modalCloseBtn.addEventListener('click', closeModal);
        if (modalOverlay) modalOverlay.addEventListener('click', (e) => { if (e.target === modalOverlay) closeModal(); });
        if (showRegisterLink) showRegisterLink.addEventListener('click', (e) => { e.preventDefault(); openModal(false); });
        if (showLoginLink) showLoginLink.addEventListener('click', (e) => { e.preventDefault(); openModal(true); });
        if (formLogin) formLogin.addEventListener('submit', handleLogin);
        if (formRegister) formRegister.addEventListener('submit', handleRegister);
        if (loginUsernameInput && loginPasswordInput) {
    loginUsernameInput.addEventListener('keydown', (e) => {
        // Kiểm tra xem phím được nhấn có phải là 'Enter' không
        if (e.key === 'Enter' || e.keyCode === 13) {
            e.preventDefault(); // Ngăn form submit
            loginPasswordInput.focus(); // Chuyển focus xuống ô mật khẩu
        }
    });
}
        // (SỬA LỖI 1)
        if (searchFormBasic) searchFormBasic.addEventListener('submit', handleAdvancedSearch); // Gắn chung 1 hàm
        if (searchFormAdvanced) searchFormAdvanced.addEventListener('submit', handleAdvancedSearch);

        if (productGrid) productGrid.addEventListener('click', (e) => { if (e.target.classList.contains('add-to-cart-btn')) { addToCart(e.target.getAttribute('data-id'), 1); } });
        if (cartItemsList) cartItemsList.addEventListener('click', handleCartUpdate);
        if (cartItemsList) cartItemsList.addEventListener('change', handleCartUpdate);
        if (cartCheckoutBtn) cartCheckoutBtn.addEventListener('click', () => { window.location.hash = '#/checkout'; });
        if (cartLoginBtn) cartLoginBtn.addEventListener('click', () => openModal(true));
        
        if (useAddressCheck) useAddressCheck.addEventListener('change', () => {
            const isChecked = useAddressCheck.checked;
            nameInput.disabled = isChecked; phoneInput.disabled = isChecked; addressInput.disabled = isChecked;
            if (isChecked) { nameInput.value = loggedInUser.fullName || ''; phoneInput.value = loggedInUser.phone || ''; addressInput.value = loggedInUser.address || ''; }
        });
        if (checkoutForm) checkoutForm.addEventListener('submit', handlePlaceOrder);

        // (SỬA LỖI 2)
        const paymentCod = document.getElementById('payment-cod');
        const paymentBank = document.getElementById('payment-bank');
        const bankInfoBox = document.getElementById('bank-info');
        if (paymentCod && paymentBank && bankInfoBox) {
            paymentCod.addEventListener('change', () => { if (paymentCod.checked) bankInfoBox.classList.add('hidden'); });
            paymentBank.addEventListener('change', () => { if (paymentBank.checked) bankInfoBox.classList.remove('hidden'); });
        }
        
        // (SỬA LỖI 3)
        const contactForm = document.getElementById('contact-form');
        if (contactForm) {
            contactForm.addEventListener('submit', (e) => {
                e.preventDefault();
                alert('Cảm ơn bạn đã liên hệ! Chúng tôi sẽ phản hồi sớm nhất có thể.');
                contactForm.reset();
            });
        }
        
        // (SỬA LỖI 4)
        const subscribeBtn = document.querySelector('.btn-subscribe');
        if (subscribeBtn) {
            subscribeBtn.addEventListener('click', (e) => {
                e.preventDefault();
                const emailInput = document.querySelector('.footer-links input[type="email"]');
                if (emailInput && emailInput.value.includes('@')) {
                    alert('Đăng ký nhận tin thành công!');
                    emailInput.value = '';
                } else {
                    alert('Vui lòng nhập email hợp lệ!');
                }
            });
        }
        
        if (profileNavItems) profileNavItems.forEach(item => { item.addEventListener('click', (e) => { e.preventDefault(); showProfileTab(e.target.getAttribute('data-target')); }); });
        if (infoForm) infoForm.addEventListener('submit', handleUpdateProfile);
        if (ordersTableBody) ordersTableBody.addEventListener('click', handleViewOrderDetails);
        
        // (SỬA LỖI 5)
        renderFeaturedPrices();

        // === CHẠY LẦN ĐẦU ===
        handleRouteChange();
    }
    
    initializeApp();
});