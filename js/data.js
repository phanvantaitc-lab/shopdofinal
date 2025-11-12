/*
 * =========================================
 * DỮ LIỆU MẪU (SEED DATA) - PHIÊN BẢN "ĐẠI GIA" (15 SẢN PHẨM)
 * (v5 - Đã xóa gạch dưới "_" khỏi tên ảnh)
 * =========================================
 */
(function () {
    console.log("Đang kiểm tra dữ liệu khởi tạo (Bản 15 SP, Tên sạch)...");

    // === 1. USERS ===
    if (localStorage.getItem('users') === null) {
        const sampleUsers = [
            { id: 1, username: 'admin', password: '123', fullName: 'Quản Trị Viên', role: 'admin' },
            { id: 2, username: 'khachhang', password: '123', fullName: 'Khách Hàng A', email: 'khachhang@gmail.com', phone: '0900000002', address: '456 Đường Khách, TP. HCM', role: 'customer' }
        ];
        localStorage.setItem('users', JSON.stringify(sampleUsers));
    }

    // === 2. CATEGORIES ===
    if (localStorage.getItem('categories') === null) {
        const sampleCategories = [
            { id: 1, name: 'Áo (T-Shirts & Shirts)' }, { id: 2, name: 'Quần (Pants & Jeans)' },
            { id: 3, name: 'Áo khoác (Jackets)' }, { id: 4, name: 'Phụ kiện (Accessories)' }
        ];
        localStorage.setItem('categories', JSON.stringify(sampleCategories));
    }

    // === 3. PRODUCTS (ĐÃ SỬA TÊN ẢNH) ===
    if (localStorage.getItem('products') === null) {
        const sampleProducts = [
            // (LƯU Ý: ĐÃ XÓA GẠCH DƯỚI "_")
            { id: 'SP001', name: 'ICONIC Urban Tee', category: 1, image: '/images/product1.jpg', description: 'Áo thun cotton 100% họa tiết graphic.'},
            { id: 'SP002', name: 'Áo Thun Stussy', category: 1, image: '/images/productteebasic.webp', description: 'Áo thun trơn, chất vải thoáng mát, dễ phối đồ.'},
            { id: 'SP003', name: 'Áo Sơ Mi Tay ngắn', category: 1, image: '/images/productflannel.webp', description: 'Áo sơ mi flannel kẻ sọc, phong cách unisex.'},
            { id: 'SP004', name: 'Áo Polo ICONIC Logo', category: 1, image: '/images/productpolo.webp', description: 'Áo polo thêu logo, lịch sự nhưng vẫn trẻ trung.'},
            { id: 'SP005', name: 'Street Cargo Pants', category: 2, image: '/images/product2.jpg', description: 'Quần túi hộp chất liệu kaki bền bỉ, form rộng rãi.'},
            { id: 'SP006', name: 'Baggy Jeans', category: 2, image: '/images/productjeansripped.jpg', description: 'Quần jeans slim-fit, chi tiết rách gối cá tính.'},
            { id: 'SP007', name: 'Quần Short Kaki', category: 2, image: '/images/productshort.jpg', description: 'Quần short kaki basic, phù hợp mùa hè.'},
            { id: 'SP008', name: 'Varsity Jacket "The Original"', category: 3, image: '/images/product3.jpg', description: 'Áo khoác bóng chày thêu nổi logo ICONIC.'},
            { id: 'SP009', name: 'Áo Hoodie Nỉ Bông', category: 3, image: '/images/producthoodie.jpg', description: 'Áo hoodie nỉ bông cao cấp, giữ ấm tốt.'},
            { id: 'SP010', name: 'Áo khoác Denim Jacket', category: 3, image: '/images/productdenimjacket.jpg', description: 'Áo khoác bò (denim) bụi bặm, không bao giờ lỗi mốt.'},
            { id: 'SP011', name: 'ICONIC Logo Cap', category: 4, image: '/images/product4.jpg', description: 'Nón lưỡi trai basic thêu logo.'},
            { id: 'SP012', name: 'Kính mắt Cool', category: 4, image: '/images/productglasses.png', description: 'Kính mắt gọng đen, phong cách retro.'},
            { id: 'SP013', name: 'Túi Đeo Chéo Mini', category: 4, image: '/images/productcrossbag.webp', description: 'Túi đeo chéo nhỏ gọn, đựng vừa điện thoại, ví.'},
            { id: 'SP014', name: 'Vớ Cổ Cao (Set 3 đôi)', category: 4, image: '/images/productsocks.jpg', description: 'Set 3 đôi vớ (tất) cổ cao 3 màu cơ bản.'},
            { id: 'SP015', name: 'Thắt Lưng Vải Dù', category: 4, image: '/images/productbelt.jpg', description: 'Thắt lưng vải dù, khóa cài tiện lợi.'}
        ];
        localStorage.setItem('products', JSON.stringify(sampleProducts));
    }
    
    // === 4. IMPORT SLIPS ===
    if (localStorage.getItem('import_slips') === null) {
        const sampleImportSlips = [
            { id: 'PN001', createdAt: new Date('2025-10-30T10:00:00').toISOString(), items: [ { productId: 'SP001', quantity: 100, costPrice: 150000 }, { productId: 'SP002', quantity: 150, costPrice: 120000 }, { productId: 'SP003', quantity: 80, costPrice: 220000 }, { productId: 'SP004', quantity: 70, costPrice: 180000 } ], status: 'completed' },
            { id: 'PN002', createdAt: new Date('2025-10-30T11:00:00').toISOString(), items: [ { productId: 'SP005', quantity: 80, costPrice: 250000 }, { productId: 'SP006', quantity: 100, costPrice: 280000 }, { productId: 'SP007', quantity: 120, costPrice: 160000 } ], status: 'completed' },
            { id: 'PN003', createdAt: new Date('2025-10-31T14:00:00').toISOString(), items: [ { productId: 'SP008', quantity: 50, costPrice: 400000 }, { productId: 'SP009', quantity: 70, costPrice: 350000 }, { productId: 'SP010', quantity: 60, costPrice: 380000 } ], status: 'completed' },
            { id: 'PN004', createdAt: new Date('2025-10-31T15:00:00').toISOString(), items: [ { productId: 'SP011', quantity: 150, costPrice: 100000 }, { productId: 'SP012', quantity: 50, costPrice: 200000 }, { productId: 'SP013', quantity: 80, costPrice: 120000 }, { productId: 'SP014', quantity: 200, costPrice: 50000 }, { productId: 'SP015', quantity: 100, costPrice: 80000 } ], status: 'completed' }
        ];
        localStorage.setItem('import_slips', JSON.stringify(sampleImportSlips));
    }

    // === 5. PROFIT RULES ===
    if (localStorage.getItem('profit_rules') === null) {
        const sampleProfitRules = [
            { id: 1, type: 'category', targetId: 1, percent: 0.3 }, { id: 2, type: 'category', targetId: 2, percent: 0.4 }, 
            { id: 3, type: 'category', targetId: 3, percent: 0.35 },{ id: 4, type: 'category', targetId: 4, percent: 0.5 }
        ];
        localStorage.setItem('profit_rules', JSON.stringify(sampleProfitRules));
    }

    // === 6. CART & ORDERS ===
    if (localStorage.getItem('cart') === null) localStorage.setItem('cart', JSON.stringify([])); 
    if (localStorage.getItem('orders') === null) localStorage.setItem('orders', JSON.stringify([])); 

    console.log("Khởi tạo dữ liệu (15 SP, Tên sạch v5) hoàn tất!");
})();