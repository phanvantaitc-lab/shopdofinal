/*
 * =========================================
 * LOGIC TRANG ADMIN (admin.js) - PHIÊN BẢN QUẢN LÝ KHO (v4 - FINAL)
 * =========================================
 * - Đã thêm logic cho BÁO CÁO TỒN KHO (I.8)
 */
document.addEventListener('DOMContentLoaded', function() {
    // === LẤY DỮ LIỆU ===
    let users = JSON.parse(localStorage.getItem('users')) || [];
    let categories = JSON.parse(localStorage.getItem('categories')) || [];
    let products = JSON.parse(localStorage.getItem('products')) || [];
    let orders = JSON.parse(localStorage.getItem('orders')) || [];
    let importSlips = JSON.parse(localStorage.getItem('import_slips')) || [];
    let profitRules = JSON.parse(localStorage.getItem('profit_rules')) || [];

    // === LẤY DOM ===
    const adminNavItems = document.querySelectorAll('.admin-nav-item');
    const adminTabContents = document.querySelectorAll('.admin-tab-content');
    const logoutBtn = document.getElementById('logout-btn');
    const usersTableBody = document.getElementById('users-table-body');
    const categoriesTableBody = document.getElementById('categories-table-body');
    const categoryForm = document.getElementById('category-form');
    const categoryIdInput = document.getElementById('category-id');
    const categoryNameInput = document.getElementById('category-name');
    const cancelEditCategoryBtn = document.getElementById('cancel-edit-category');
    const productsTableBody = document.getElementById('products-table-body');
    const productForm = document.getElementById('product-form');
    const productIdInput = document.getElementById('product-id');
    const productNameInput = document.getElementById('product-name');
    const productCategorySelect = document.getElementById('product-category');
    const productImageInput = document.getElementById('product-image');
    const productDescriptionInput = document.getElementById('product-description');
    const cancelEditProductBtn = document.getElementById('cancel-edit-product');
    const ordersTableBody = document.getElementById('orders-table-body');
    const importForm = document.getElementById('import-form');
    const importSlipDateInput = document.getElementById('import-slip-date');
    const importItemsContainer = document.getElementById('import-items-container');
    const importItemTemplate = document.getElementById('import-item-template');
    const addMoreItemBtn = document.getElementById('add-more-item-btn');
    const completedSlipsBody = document.getElementById('completed-slips-body');
    const profitForm = document.getElementById('profit-form');
    const profitRuleIdInput = document.getElementById('profit-rule-id');
    const profitTypeSelect = document.getElementById('profit-type');
    const profitCategoryGroup = document.getElementById('profit-category-group');
    const profitCategorySelect = document.getElementById('profit-category-select');
    const profitProductGroup = document.getElementById('profit-product-group');
    const profitProductSelect = document.getElementById('profit-product-select');
    const profitPercentInput = document.getElementById('profit-percent');
    const cancelEditProfitBtn = document.getElementById('cancel-edit-profit');
    const profitRulesBody = document.getElementById('profit-rules-body');
    const inventoryReportForm = document.getElementById('inventory-report-form');
    const inventoryProductSelect = document.getElementById('inventory-product-select');
    const inventoryStartDate = document.getElementById('inventory-start-date');
    const inventoryEndDate = document.getElementById('inventory-end-date');
    const summaryOpeningStock = document.getElementById('summary-opening-stock');
    const summaryTotalImport = document.getElementById('summary-total-import');
    const summaryTotalExport = document.getElementById('summary-total-export');
    const summaryClosingStock = document.getElementById('summary-closing-stock');
    const inventoryReportBody = document.getElementById('inventory-report-body');
    const formatPrice = (price) => Number(price).toLocaleString('vi-VN') + ' đ';

    // === PART 1: LOGIC TÍNH TOÁN ===
    function getProductMetrics(productId, categoryId) {
        const totalImported = importSlips.filter(s => s.status === 'completed').flatMap(s => s.items).filter(i => i.productId === productId).reduce((t, i) => t + i.quantity, 0);
        const totalSold = orders.filter(o => o.status !== 'da-huy').flatMap(o => o.items).filter(i => i.id === productId).reduce((t, i) => t + i.quantity, 0);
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

    // === PART 2: XỬ LÝ CÁC TAB ===
    // 1. CHUNG
    if (logoutBtn) { logoutBtn.addEventListener('click', (e) => { e.preventDefault(); if (confirm('Đăng xuất?')) { sessionStorage.removeItem('loggedInUser'); window.location.href = 'index.html'; } }); }
    adminNavItems.forEach(navItem => {
        navItem.addEventListener('click', (e) => {
            e.preventDefault();
            adminNavItems.forEach(item => item.classList.remove('active'));
            adminTabContents.forEach(tab => tab.classList.remove('active'));
            navItem.classList.add('active');
            document.getElementById(navItem.getAttribute('data-target')).classList.add('active');
        });
    });

    // 2. USERS
    function renderUsers() { if (!usersTableBody) return; usersTableBody.innerHTML = ''; const customers = users.filter(u => u.role === 'customer'); if (customers.length === 0) { usersTableBody.innerHTML = '<tr><td colspan="6">...</td></tr>'; return; } customers.forEach(user => { if (user.isLocked === undefined) user.isLocked = false; usersTableBody.innerHTML += `<tr> <td>${user.id}</td> <td>${user.username}</td> <td>${user.fullName}</td> <td>${user.email}</td> <td>${user.isLocked ? '<span style="color:#ff6b6b;">Bị khóa</span>' : '<span style="color:#82c91e;">Hoạt động</span>'}</td> <td> ${user.isLocked ? `<button class="action-btn btn-unlock" data-id="${user.id}">Mở</button>` : `<button class="action-btn btn-lock" data-id="${user.id}">Khóa</button>`} <button class="action-btn btn-delete" data-id="${user.id}">Reset Pass</button> </td></tr>`; }); attachUserActions(); }
    function attachUserActions() { usersTableBody.addEventListener('click', (e) => { const target = e.target; const userId = parseInt(target.getAttribute('data-id')); if (target.classList.contains('btn-lock')) toggleUserLock(userId, true); if (target.classList.contains('btn-unlock')) toggleUserLock(userId, false); if (target.classList.contains('btn-delete')) resetUserPassword(userId); }); }
    function toggleUserLock(userId, shouldLock) { if (confirm(`Bạn có chắc muốn ${shouldLock ? 'khóa' : 'mở khóa'} tài khoản này?`)) { const userIndex = users.findIndex(u => u.id === userId); if (userIndex !== -1) { users[userIndex].isLocked = shouldLock; localStorage.setItem('users', JSON.stringify(users)); renderUsers(); } } }
    function resetUserPassword(userId) { const newPassword = prompt("Nhập mật khẩu mới:", "123"); if (newPassword) { const userIndex = users.findIndex(u => u.id === userId); if (userIndex !== -1) { users[userIndex].password = newPassword; localStorage.setItem('users', JSON.stringify(users)); alert('Reset mật khẩu thành công!'); } } }

    // 3. CATEGORIES
    function renderCategories() { if (!categoriesTableBody) return; categoriesTableBody.innerHTML = ''; categories.forEach(cat => { categoriesTableBody.innerHTML += `<tr> <td>${cat.id}</td> <td>${cat.name}</td> <td><button class="action-btn btn-edit" data-id="${cat.id}">Sửa</button> <button class="action-btn btn-delete" data-id="${cat.id}">Xóa</button></td></tr>`; }); attachCategoryActions(); renderProductCategoryOptions(); renderProductOptionsForImport(); renderProfitRuleOptions(); }
    function attachCategoryActions() { categoriesTableBody.addEventListener('click', (e) => { const target = e.target; const catId = parseInt(target.getAttribute('data-id')); if (target.classList.contains('btn-edit')) { const category = categories.find(c => c.id === catId); categoryIdInput.value = category.id; categoryNameInput.value = category.name; cancelEditCategoryBtn.classList.remove('hidden'); } if (target.classList.contains('btn-delete')) { if (confirm('Xóa loại SP này?')) { categories = categories.filter(c => c.id !== catId); localStorage.setItem('categories', JSON.stringify(categories)); renderCategories(); } } }); }
    if (categoryForm) { categoryForm.addEventListener('submit', (e) => { e.preventDefault(); const id = categoryIdInput.value; const name = categoryNameInput.value.trim(); if (!name) { alert('Vui lòng nhập tên loại!'); return; } if (id) { const index = categories.findIndex(c => c.id == id); if (index !== -1) categories[index].name = name; } else { const newId = categories.length > 0 ? Math.max(...categories.map(c => c.id)) + 1 : 1; categories.push({ id: newId, name: name }); } localStorage.setItem('categories', JSON.stringify(categories)); renderCategories(); resetCategoryForm(); }); }
    if (cancelEditCategoryBtn) cancelEditCategoryBtn.addEventListener('click', resetCategoryForm);
    function resetCategoryForm() { categoryIdInput.value = ''; categoryNameInput.value = ''; cancelEditCategoryBtn.classList.add('hidden'); categoryForm.reset(); }

    // 4. PRODUCTS
    function renderProductCategoryOptions() { if (!productCategorySelect) return; productCategorySelect.innerHTML = '<option value="">-- Chọn loại --</option>'; categories.forEach(cat => { productCategorySelect.innerHTML += `<option value="${cat.id}">${cat.name}</option>`; }); }
    function renderProducts() { if (!productsTableBody) return; productsTableBody.innerHTML = ''; products.forEach(prod => { const metrics = getProductMetrics(prod.id, prod.category); const categoryName = categories.find(c => c.id == prod.category)?.name || 'N/A'; productsTableBody.innerHTML += `<tr> <td>${prod.id}</td> <td><img src="${prod.image || 'images/placeholder.jpg'}" alt="${prod.name}" class="table-product-image"></td> <td>${prod.name}</td> <td>${categoryName}</td> <td>${formatPrice(metrics.costPrice)}</td> <td>${formatPrice(metrics.sellingPrice)}</td> <td>${metrics.stock}</td> <td> <button class="action-btn btn-edit" data-id="${prod.id}">Sửa</button> <button class="action-btn btn-delete" data-id="${prod.id}">Xóa</button> </td></tr>`; }); attachProductActions(); renderProductOptionsForImport(); renderProfitRuleOptions(); renderInventoryReportOptions(); }
    function attachProductActions() { productsTableBody.addEventListener('click', (e) => { const target = e.target; const prodId = target.getAttribute('data-id'); if (target.classList.contains('btn-edit')) { const product = products.find(p => p.id === prodId); if (product) { productIdInput.value = product.id; productNameInput.value = product.name; productCategorySelect.value = product.category; productImageInput.value = product.image || ''; productDescriptionInput.value = product.description || ''; cancelEditProductBtn.classList.remove('hidden'); productForm.scrollIntoView({ behavior: 'smooth' }); } } if (target.classList.contains('btn-delete')) { if (confirm('Xóa sản phẩm này?')) { products = products.filter(p => p.id !== prodId); localStorage.setItem('products', JSON.stringify(products)); renderProducts(); } } }); }
    if (productForm) { productForm.addEventListener('submit', (e) => { e.preventDefault(); const id = productIdInput.value; const productData = { name: productNameInput.value.trim(), category: parseInt(productCategorySelect.value), image: productImageInput.value.trim(), description: productDescriptionInput.value.trim() }; if (!productData.name) { alert('Vui lòng nhập Tên!'); return; } if (isNaN(productData.category)) { alert('Vui lòng chọn Loại!'); return; } if (id) { const index = products.findIndex(p => p.id == id); if (index !== -1) { products[index] = { ...products[index], ...productData }; } } else { const maxIdNum = products.reduce((max, p) => (parseInt(p.id?.replace('SP', '') || 0) > max ? parseInt(p.id.replace('SP', '')) : max), 0); productData.id = 'SP' + String(maxIdNum + 1).padStart(3, '0'); products.push(productData); } localStorage.setItem('products', JSON.stringify(products)); renderProducts(); resetProductForm(); }); }
    if (cancelEditProductBtn) cancelEditProductBtn.addEventListener('click', resetProductForm);
    function resetProductForm() { productIdInput.value = ''; productForm.reset(); cancelEditProductBtn.classList.add('hidden'); }

    // 5. IMPORT (I.5)
    function renderProductOptionsForImport(selectElement = null) { let optionsHTML = '<option value="">-- Chọn sản phẩm --</option>'; products.forEach(prod => { optionsHTML += `<option value="${prod.id}">${prod.name} (ID: ${prod.id})</option>`; }); const allSelects = document.querySelectorAll('.import-product-select'); allSelects.forEach(select => { select.innerHTML = optionsHTML; }); }
    function renderCompletedSlips() { if (!completedSlipsBody) return; completedSlipsBody.innerHTML = ''; const completedSlips = importSlips.filter(slip => slip.status === 'completed').reverse(); if (completedSlips.length === 0) { completedSlipsBody.innerHTML = '<tr><td colspan="5">Chưa có phiếu nhập nào.</td></tr>'; return; } completedSlips.forEach(slip => { const totalQuantity = slip.items.reduce((total, item) => total + item.quantity, 0); const totalCost = slip.items.reduce((total, item) => total + (item.costPrice * item.quantity), 0); completedSlipsBody.innerHTML += `<tr> <td>${slip.id}</td> <td>${new Date(slip.createdAt).toLocaleString('vi-VN')}</td> <td>${totalQuantity}</td> <td>${formatPrice(totalCost)}</td> <td><button class="action-btn btn-process view-slip-details" data-id="${slip.id}">Xem</button></td> </tr>`; }); }
    function attachImportTabEvents() { if (!importForm) return; addMoreItemBtn.addEventListener('click', () => { const newRow = importItemTemplate.cloneNode(true); newRow.id = ''; newRow.style.display = 'flex'; newRow.querySelector('.remove-item-btn').style.display = 'inline-block'; renderProductOptionsForImport(newRow.querySelector('.import-product-select')); importItemsContainer.appendChild(newRow); }); importItemsContainer.addEventListener('click', (e) => { if (e.target.classList.contains('remove-item-btn')) { e.target.closest('.import-item-row').remove(); } }); importForm.addEventListener('submit', (e) => { e.preventDefault(); const slipDate = importSlipDateInput.value; if (!slipDate) { alert('Vui lòng chọn Ngày nhập!'); return; } const allRows = importItemsContainer.querySelectorAll('.import-item-row:not(#import-item-template)'); if (allRows.length === 0) { alert('Bạn phải thêm ít nhất 1 sản phẩm.'); return; } let isValid = true; let firstError = null; const newSlipItems = []; allRows.forEach(row => { const productId = row.querySelector('.import-product-select').value; const quantityStr = row.querySelector('.import-quantity').value; const costPriceStr = row.querySelector('.import-cost-price').value; if (!productId) { isValid = false; if (!firstError) firstError = 'Vui lòng chọn sản phẩm cho tất cả hàng.'; } if (!quantityStr || parseInt(quantityStr) <= 0) { isValid = false; if (!firstError) firstError = `Sản phẩm [${productId || '???'}] phải có Số lượng > 0.`; } if (!costPriceStr || parseFloat(costPriceStr) < 0) { isValid = false; if (!firstError) firstError = `Sản phẩm [${productId || '???'}] phải có Giá nhập >= 0.`; } if (isValid) { newSlipItems.push({ productId: productId, quantity: parseInt(quantityStr), costPrice: parseFloat(costPriceStr) }); } }); if (!isValid) { alert(firstError || 'Dữ liệu không hợp lệ!'); return; } if (!confirm('Xác nhận lưu và hoàn thành phiếu nhập này?')) return; const newSlip = { id: 'PN' + String(importSlips.length + 1).padStart(3, '0') + '-' + Date.now().toString().slice(-4), createdAt: new Date(slipDate).toISOString(), items: newSlipItems, status: 'completed' }; importSlips.push(newSlip); localStorage.setItem('import_slips', JSON.stringify(importSlips)); alert('Đã tạo phiếu nhập mới!'); renderCompletedSlips(); renderProducts(); importForm.reset(); allRows.forEach((row, index) => { if (index > 0) row.remove(); }); }); completedSlipsBody.addEventListener('click', (e) => { if (e.target.classList.contains('view-slip-details')) { const slipId = e.target.getAttribute('data-id'); const slip = importSlips.find(s => s.id === slipId); if (!slip) return; let details = `--- PHIẾU NHẬP ${slip.id} ---\nNgày: ${new Date(slip.createdAt).toLocaleString('vi-VN')}\n--- SẢN PHẨM ---\n`; slip.items.forEach(item => { const product = products.find(p => p.id === item.productId); const productName = product ? product.name : `(ID: ${item.productId})`; details += `- ${productName} (SL: ${item.quantity}) @ ${formatPrice(item.costPrice)}/cái\n`; }); alert(details); } }); }

    // 6. PRICING (I.6)
    function renderProfitRuleOptions() { if (!profitCategorySelect || !profitProductSelect) return; profitCategorySelect.innerHTML = '<option value="">-- Chọn loại --</option>'; categories.forEach(cat => { profitCategorySelect.innerHTML += `<option value="${cat.id}">${cat.name}</option>`; }); profitProductSelect.innerHTML = '<option value="">-- Chọn sản phẩm --</option>'; products.forEach(prod => { profitProductSelect.innerHTML += `<option value="${prod.id}">${prod.name}</option>`; }); }
    function renderProfitRules() { if (!profitRulesBody) return; profitRulesBody.innerHTML = ''; profitRules.forEach(rule => { let targetType = 'N/A'; let targetName = 'N/A'; if (rule.type === 'category') { targetType = 'Loại sản phẩm'; const category = categories.find(c => c.id == rule.targetId); targetName = category ? category.name : '(Đã bị xóa)'; } else if (rule.type === 'product') { targetType = 'Sản phẩm'; const product = products.find(p => p.id == rule.targetId); targetName = product ? product.name : '(Đã bị xóa)'; } profitRulesBody.innerHTML += `<tr> <td>${targetType}</td> <td>${targetName}</td> <td>${(rule.percent * 100).toFixed(0)}%</td> <td> <button class="action-btn btn-edit" data-id="${rule.id}">Sửa</button> <button class="action-btn btn-delete" data-id="${rule.id}">Xóa</button> </td> </tr>`; }); }
    function attachPricingTabEvents() { if (!profitForm) return; profitTypeSelect.addEventListener('change', () => { if (profitTypeSelect.value === 'category') { profitCategoryGroup.style.display = 'block'; profitProductGroup.style.display = 'none'; } else { profitCategoryGroup.style.display = 'none'; profitProductGroup.style.display = 'block'; } }); profitForm.addEventListener('submit', (e) => { e.preventDefault(); const id = profitRuleIdInput.value; const type = profitTypeSelect.value; const percent = parseFloat(profitPercentInput.value) / 100; let targetId = null; if (type === 'category') targetId = profitCategorySelect.value; if (type === 'product') targetId = profitProductSelect.value; if (!targetId || isNaN(percent) || percent < 0) { alert('Vui lòng chọn đối tượng và nhập % lợi nhuận hợp lệ (>= 0)!'); return; } if (id) { const index = profitRules.findIndex(r => r.id == id); if (index !== -1) { profitRules[index] = { ...profitRules[index], type, targetId, percent }; } } else { const newId = profitRules.length > 0 ? Math.max(...profitRules.map(r => r.id)) + 1 : 1; profitRules.push({ id: newId, type, targetId, percent }); } localStorage.setItem('profit_rules', JSON.stringify(profitRules)); alert('Đã lưu luật lợi nhuận!'); renderProfitRules(); renderProducts(); resetProfitForm(); }); profitRulesBody.addEventListener('click', (e) => { const target = e.target; const ruleId = parseInt(target.getAttribute('data-id')); if (target.classList.contains('btn-edit')) { const rule = profitRules.find(r => r.id === ruleId); if (!rule) return; profitRuleIdInput.value = rule.id; profitTypeSelect.value = rule.type; profitPercentInput.value = rule.percent * 100; if (rule.type === 'category') { profitCategoryGroup.style.display = 'block'; profitProductGroup.style.display = 'none'; profitCategorySelect.value = rule.targetId; } else { profitCategoryGroup.style.display = 'none'; profitProductGroup.style.display = 'block'; profitProductSelect.value = rule.targetId; } cancelEditProfitBtn.classList.remove('hidden'); } if (target.classList.contains('btn-delete')) { if (confirm('Bạn có chắc muốn xóa luật này?')) { profitRules = profitRules.filter(r => r.id !== ruleId); localStorage.setItem('profit_rules', JSON.stringify(profitRules)); renderProfitRules(); renderProducts(); } } }); if (cancelEditProfitBtn) cancelEditProfitBtn.addEventListener('click', resetProfitForm); }
    function resetProfitForm() { profitRuleIdInput.value = ''; profitForm.reset(); profitCategoryGroup.style.display = 'block'; profitProductGroup.style.display = 'none'; cancelEditProfitBtn.classList.add('hidden'); }
    
    // 7. INVENTORY (I.8)
    function renderInventoryReportOptions() { if (!inventoryProductSelect) return; inventoryProductSelect.innerHTML = '<option value="">-- Chọn sản phẩm để xem báo cáo --</option>'; products.forEach(prod => { inventoryProductSelect.innerHTML += `<option value="${prod.id}">${prod.name} (ID: ${prod.id})</option>`; }); }
    function attachInventoryTabEvents() {
        if (!inventoryReportForm) return;
        inventoryReportForm.addEventListener('submit', (e) => {
            e.preventDefault(); // (FIX LỖI) Ngăn trang tải lại
            const productId = inventoryProductSelect.value;
            const startDate = inventoryStartDate.value ? new Date(inventoryStartDate.value).setHours(0, 0, 0, 0) : new Date('1970-01-01').getTime();
            const endDate = inventoryEndDate.value ? new Date(inventoryEndDate.value).setHours(23, 59, 59, 999) : new Date().getTime();
            if (!productId) { alert('Vui lòng chọn một sản phẩm!'); return; }
            let transactions = [];
            importSlips.filter(s => s.status === 'completed').forEach(s => { s.items.forEach(item => { if (item.productId === productId) { transactions.push({ date: new Date(s.createdAt).getTime(), slipId: s.id, type: 'import', quantity: item.quantity }); } }); });
            orders.filter(o => o.status !== 'da-huy').forEach(o => { o.items.forEach(item => { if (item.id === productId) { transactions.push({ date: new Date(o.createdAt).getTime(), slipId: o.id, type: 'export', quantity: item.quantity }); } }); });
            transactions.sort((a, b) => a.date - b.date);
            let openingStock = 0; let totalImportInPeriod = 0; let totalExportInPeriod = 0; let currentStock = 0;
            inventoryReportBody.innerHTML = '';
            transactions.filter(t => t.date < startDate).forEach(t => { if (t.type === 'import') openingStock += t.quantity; if (t.type === 'export') openingStock -= t.quantity; });
            currentStock = openingStock;
            const transactionsInPeriod = transactions.filter(t => t.date >= startDate && t.date <= endDate);
            if (transactionsInPeriod.length === 0) { inventoryReportBody.innerHTML = '<tr><td colspan="5">Không có giao dịch nào trong kỳ.</td></tr>'; }
            else { transactionsInPeriod.forEach(t => { if (t.type === 'import') { totalImportInPeriod += t.quantity; currentStock += t.quantity; } if (t.type === 'export') { totalExportInPeriod += t.quantity; currentStock -= t.quantity; } inventoryReportBody.innerHTML += `<tr> <td>${new Date(t.date).toLocaleString('vi-VN')}</td> <td>${t.slipId}</td> <td class="type-${t.type}">${t.type === 'import' ? 'NHẬP' : 'XUẤT'}</td> <td>${t.type === 'import' ? '+' : '-'}${t.quantity}</td> <td>${currentStock}</td> </tr>`; }); }
            summaryOpeningStock.textContent = openingStock;
            summaryTotalImport.textContent = `+${totalImportInPeriod}`;
            summaryTotalExport.textContent = `-${totalExportInPeriod}`;
            summaryClosingStock.textContent = currentStock;
        });
    }

    // 8. ORDERS (I.7)
    function renderOrders() { if (!ordersTableBody) return; ordersTableBody.innerHTML = ''; const sortedOrders = [...orders].reverse(); if (sortedOrders.length === 0) { ordersTableBody.innerHTML = '<tr><td colspan="6">...</td></tr>'; return; } sortedOrders.forEach(order => { const customer = users.find(u => u.id == order.userId); const customerName = customer ? customer.fullName : 'N/A'; ordersTableBody.innerHTML += `<tr> <td>${order.id}</td> <td>${customerName}</td> <td>${new Date(order.createdAt).toLocaleDateString('vi-VN')}</td> <td>${formatPrice(order.totalAmount)}</td> <td> <select class="order-status-select" data-id="${order.id}"> <option value="moi-dat" ${order.status === 'moi-dat' ? 'selected' : ''}>Mới đặt</option> <option value="da-xu-ly" ${order.status === 'da-xu-ly' ? 'selected' : ''}>Đã xử lý</option> <option value="dang-giao" ${order.status === 'dang-giao' ? 'selected' : ''}>Đang giao</option> <option value="da-giao" ${order.status === 'da-giao' ? 'selected' : ''}>Đã giao</option> <option value="da-huy" ${order.status === 'da-huy' ? 'selected' : ''}>Đã hủy</option> </select> </td> <td><button class="action-btn btn-process" data-id="${order.id}">Xem</button></td></tr>`; }); attachOrderActions(); }
    function attachOrderActions() { ordersTableBody.addEventListener('click', (e) => { const target = e.target; const orderId = target.getAttribute('data-id'); if (target.classList.contains('btn-process')) { const order = orders.find(o => o.id === orderId); if (!order) return; let details = `ĐƠN HÀNG ${order.id}\nKhách: ${order.shippingInfo.name}\nSĐT: ${order.shippingInfo.phone}\n--- SẢN PHẨM ---\n`; order.items.forEach(item => { details += `- ${item.name} (SL: ${item.quantity})\n`; }); details += `------------------\nTổng tiền: ${formatPrice(order.totalAmount)}\n`; alert(details); } if (target.classList.contains('order-status-select')) { updateOrderStatus(orderId, target.value); } }); }
    function updateOrderStatus(orderId, newStatus) { const index = orders.findIndex(o => o.id === orderId); if (index !== -1) { orders[index].status = newStatus; localStorage.setItem('orders', JSON.stringify(orders)); } }

    // === HÀM CHẠY KHỞI ĐẦU ===
    function initializeAdminPage() {
        renderCategories(); 
        renderUsers();
        renderProducts();
        renderOrders();
        renderCompletedSlips();
        attachImportTabEvents(); 
        renderProfitRules(); 
        attachPricingTabEvents(); 
        renderInventoryReportOptions();
        attachInventoryTabEvents();
    }
    initializeAdminPage(); // Chạy!
});