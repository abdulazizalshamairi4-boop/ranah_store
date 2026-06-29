async function initAdmin() {
    // Menu Toggle for Mobile
    const menuToggle = document.querySelector('.menu-toggle');
    const sidebar = document.querySelector('.sidebar');
    const closeSidebarBtn = document.getElementById('closeSidebarBtn');
    const sidebarOverlay = document.getElementById('sidebarOverlay');
    
    if(menuToggle && sidebar) {
        menuToggle.addEventListener('click', () => {
            sidebar.classList.toggle('active');
            if(sidebarOverlay) sidebarOverlay.classList.toggle('active');
        });
    }

    if(closeSidebarBtn && sidebar) {
        closeSidebarBtn.addEventListener('click', () => {
            sidebar.classList.remove('active');
            if(sidebarOverlay) sidebarOverlay.classList.remove('active');
        });
    }

    if(sidebarOverlay) {
        sidebarOverlay.addEventListener('click', () => {
            sidebar.classList.remove('active');
            sidebarOverlay.classList.remove('active');
        });
    }

    const { collection, getDocs, setDoc, doc, addDoc, updateDoc, deleteDoc } = window.firestore;
    const db = window.firebaseDb;

    // Toggle original price field visibility based on "Has Offer" checkbox
    const prodHasOffer = document.getElementById('prodHasOffer');
    const prodOldPriceGroup = document.getElementById('prodOldPriceGroup');
    const lblProdPrice = document.getElementById('lblProdPrice');
    if (prodHasOffer && prodOldPriceGroup) {
        prodHasOffer.addEventListener('change', () => {
            if (prodHasOffer.checked) {
                prodOldPriceGroup.style.display = 'block';
                if (lblProdPrice) lblProdPrice.innerHTML = 'السعر الجديد بعد الخصم (ريال) <span style="color: var(--primary-color);">*</span>';
            } else {
                prodOldPriceGroup.style.display = 'none';
                if (lblProdPrice) lblProdPrice.innerHTML = 'السعر (ريال) <span style="color: var(--primary-color);">*</span>';
            }
        });
    }

    const editProdHasOffer = document.getElementById('editProdHasOffer');
    const editProdOldPriceGroup = document.getElementById('editProdOldPriceGroup');
    const lblEditProdPrice = document.getElementById('lblEditProdPrice');
    if (editProdHasOffer && editProdOldPriceGroup) {
        editProdHasOffer.addEventListener('change', () => {
            if (editProdHasOffer.checked) {
                editProdOldPriceGroup.style.display = 'block';
                if (lblEditProdPrice) lblEditProdPrice.innerHTML = 'السعر الجديد بعد الخصم (ريال) <span style="color: var(--primary-color);">*</span>';
            } else {
                editProdOldPriceGroup.style.display = 'none';
                if (lblEditProdPrice) lblEditProdPrice.innerHTML = 'السعر (ريال) <span style="color: var(--primary-color);">*</span>';
            }
        });
    }

    // Sidebar Navigation
    const menuItems = document.querySelectorAll('.sidebar-menu li[data-target]');
    const sections = document.querySelectorAll('.admin-section');
    
    // Restore active tab if exists
    const savedTab = sessionStorage.getItem('adminActiveTab');

    menuItems.forEach(item => {
        item.addEventListener('click', () => {
            // Remove active from all menu items
            menuItems.forEach(i => i.classList.remove('active'));
            // Add active to clicked item
            item.classList.add('active');

            // Hide all sections
            sections.forEach(s => s.classList.remove('active'));
            
            // Show target section
            const targetId = item.getAttribute('data-target');
            document.getElementById(targetId).classList.add('active');
            
            // Save state to sessionStorage
            sessionStorage.setItem('adminActiveTab', targetId);

            // On mobile, close sidebar after clicking
            if(window.innerWidth <= 768) {
                sidebar.classList.remove('active');
                const sidebarOverlay = document.getElementById('sidebarOverlay');
                if(sidebarOverlay) sidebarOverlay.classList.remove('active');
            }
        });
    });

    if (savedTab) {
        const tabToClick = document.querySelector(`.sidebar-menu li[data-target="${savedTab}"]`);
        if (tabToClick) {
            tabToClick.click();
        }
    }

    // Refresh Data Button
    const refreshAdminDataBtn = document.getElementById('refreshAdminData');
    if (refreshAdminDataBtn) {
        refreshAdminDataBtn.addEventListener('click', () => {
            window.location.reload();
        });
    }

    // Handle Status Select styling
    const statusSelects = document.querySelectorAll('.status-select');
    statusSelects.forEach(select => {
        select.addEventListener('change', (e) => {
            select.classList.remove('pending', 'completed', 'shipped', 'cancelled');
            select.classList.add(e.target.value);
        });
    });

    // Real-time Badges
    const badgeOrders = document.getElementById('badge-orders');
    const badgeUsers = document.getElementById('badge-users');
    const badgeFeedback = document.getElementById('badge-feedback');
    const badgeSupport = document.getElementById('badge-support');
    const { onSnapshot } = window.firestore;

    if (onSnapshot) {
        onSnapshot(collection(db, "orders"), (snapshot) => {
            const count = snapshot.size;
            if (badgeOrders) {
                badgeOrders.textContent = count;
                badgeOrders.style.display = count > 0 ? 'inline-block' : 'none';
            }
        });

        onSnapshot(collection(db, "users"), (snapshot) => {
            const count = snapshot.size;
            if (badgeUsers) {
                badgeUsers.textContent = count;
                badgeUsers.style.display = count > 0 ? 'inline-block' : 'none';
            }
        });

        onSnapshot(collection(db, "customerFeedback"), (snapshot) => { 
            const count = snapshot.size;
            if (badgeFeedback) {
                badgeFeedback.textContent = count;
                badgeFeedback.style.display = count > 0 ? 'inline-block' : 'none';
            }
        });

        onSnapshot(collection(db, "customerSupport"), (snapshot) => { 
            const count = snapshot.size;
            if (badgeSupport) {
                badgeSupport.textContent = count;
                badgeSupport.style.display = count > 0 ? 'inline-block' : 'none';
            }
        });
    }

    // Add Product Modal Logic
    const btnAdd = document.querySelector('.btn-add');
    const modal = document.getElementById('addProductModal');
    const closeModal = document.querySelector('.close-modal');
    const addProductForm = document.getElementById('addProductForm');
    const prodCategory = document.getElementById('prodCategory');
    const newCategoryGroup = document.getElementById('newCategoryGroup');
    const newCategoryName = document.getElementById('newCategoryName');
    const newCategoryId = document.getElementById('newCategoryId');
    const adminProductsList = document.getElementById('adminProductsList');

    if(btnAdd && modal && closeModal) {
        btnAdd.addEventListener('click', () => {
            modal.style.display = 'block';
        });

        closeModal.addEventListener('click', () => {
            modal.style.display = 'none';
        });

        window.addEventListener('click', (e) => {
            if (e.target == modal) {
                modal.style.display = 'none';
            }
        });
    }

    // Toggle new category fields
    if(prodCategory) {
        // Load custom categories from Firestore to populate the dropdown
        try {
            const catSnapshot = await getDocs(collection(db, "categories"));
            catSnapshot.forEach(docSnap => {
                const cat = docSnap.data();
                const newOption = document.createElement('option');
                newOption.value = cat.id;
                newOption.textContent = cat.name;
                prodCategory.insertBefore(newOption, prodCategory.querySelector('option[value="new_category"]'));
            });
        } catch (error) {
            console.error("Error loading categories", error);
        }

        prodCategory.addEventListener('change', (e) => {
            if (e.target.value === 'new_category') {
                newCategoryGroup.style.display = 'block';
                newCategoryName.required = true;
                newCategoryId.required = true;
            } else {
                newCategoryGroup.style.display = 'none';
                newCategoryName.required = false;
                newCategoryId.required = false;
            }
        });
    }

    // Display selected file name
    const prodImageInput = document.getElementById('prodImage');
    const fileNameDisplay = document.getElementById('fileName');
    if (prodImageInput && fileNameDisplay) {
        prodImageInput.addEventListener('change', (e) => {
            if (e.target.files.length > 0) {
                fileNameDisplay.textContent = e.target.files[0].name;
            } else {
                fileNameDisplay.textContent = 'لم يتم اختيار أي صورة';
            }
        });
    }

    // Load all products from Firestore and append to table
    const loadCustomProductsList = async () => {
        if(!adminProductsList) return;
        adminProductsList.innerHTML = '';
        
        // Add Custom Products from Firestore
        let customProducts = [];
        try {
            const prodSnapshot = await getDocs(collection(db, "products"));
            prodSnapshot.forEach(docSnap => {
                customProducts.push({ firestoreId: docSnap.id, ...docSnap.data() });
            });
        } catch (error) {
            console.error("Error loading products", error);
        }
        
        // Final array starts with custom products (reversed to show newest first)
        let finalProducts = [...customProducts].reverse();

        // Render
        if (finalProducts.length === 0) {
            adminProductsList.innerHTML = '<tr><td colspan="5" style="text-align:center;">لا يوجد منتجات متاحة بـ قاعدة البيانات.</td></tr>';
        } else {
            finalProducts.forEach(product => {
                const tr = document.createElement('tr');
                if(product.firestoreId) {
                    tr.dataset.id = product.firestoreId;
                }
                tr.dataset.name = product.name;
                tr.dataset.description = product.description || '';
                tr.dataset.category = product.category || '';
                tr.dataset.isFeatured = product.isFeatured ? "true" : "false";
                tr.dataset.hasOffer = product.hasOffer ? "true" : "false";
                tr.dataset.oldPrice = product.oldPrice || '';
                tr.innerHTML = `
                    <td><img src="${product.image}" alt="${product.name}" class="admin-prod-img"></td>
                    <td>${product.name}</td>
                    <td>${product.price} ريال</td>
                    <td>${product.quantity}</td>
                    <td>
                        <button class="btn-icon edit"><i class="fa-solid fa-pen"></i></button>
                        <button class="btn-icon delete"><i class="fa-solid fa-trash"></i></button>
                    </td>
                `;
                adminProductsList.appendChild(tr);
            });
        }

        // Refresh stats
        updateDashboardOverview();
    };
    loadCustomProductsList();

    // Handle Add Product Submit
    if(addProductForm) {
        addProductForm.addEventListener('submit', async (e) => {
            e.preventDefault();

            const name = document.getElementById('prodName').value;
            const price = parseFloat(document.getElementById('prodPrice').value) || 0;
            const quantity = parseInt(document.getElementById('prodQuantity').value, 10) || 0;
            const description = document.getElementById('prodDescription') ? document.getElementById('prodDescription').value.trim() : '';
            const imageFile = document.getElementById('prodImage').files[0];
            let categoryId = prodCategory.value;

            // Handle New Category
            if (categoryId === 'new_category') {
                categoryId = newCategoryId.value.trim().toLowerCase().replace(/\s+/g, '-');
                const categoryName = newCategoryName.value.trim();
                
                try {
                    // Save to Firestore
                    await setDoc(doc(collection(db, "categories"), categoryId), {
                        id: categoryId,
                        name: categoryName
                    });

                    // Add to dropdown immediately
                    const newOption = document.createElement('option');
                    newOption.value = categoryId;
                    newOption.textContent = categoryName;
                    prodCategory.insertBefore(newOption, prodCategory.querySelector('option[value="new_category"]'));
                } catch (error) {
                    console.error("Error adding category:", error);
                }
            }

            // Read image file as DataURL for localstorage logic
            if (imageFile) {
                const reader = new FileReader();
                reader.onload = async function(e) {
                    const imageData = e.target.result;
                    
                    const isFeatured = document.getElementById('prodIsFeatured') ? document.getElementById('prodIsFeatured').checked : false;
                    const hasOffer = document.getElementById('prodHasOffer') ? document.getElementById('prodHasOffer').checked : false;
                    const oldPrice = document.getElementById('prodOldPrice') && document.getElementById('prodOldPrice').value ? parseFloat(document.getElementById('prodOldPrice').value) || null : null;

                    const newProduct = {
                        id: Date.now(),
                        name: name,
                        price: price,
                        quantity: quantity,
                        category: categoryId,
                        image: imageData,
                        description: description,
                        isFeatured: isFeatured,
                        hasOffer: hasOffer,
                        oldPrice: oldPrice
                    };

                    let docRefId = null;
                    try {
                        const docRef = await addDoc(collection(db, "products"), newProduct);
                        docRefId = docRef.id;
                    } catch (error) {
                        console.error('Error adding product: ', error);
                    }

                    // Add visually to table
                    const tr = document.createElement('tr');
                    if (docRefId) tr.dataset.id = docRefId;
                    tr.dataset.name = newProduct.name;
                    tr.dataset.description = newProduct.description || '';
                    tr.dataset.category = newProduct.category;
                    tr.dataset.isFeatured = newProduct.isFeatured ? "true" : "false";
                    tr.dataset.hasOffer = newProduct.hasOffer ? "true" : "false";
                    tr.dataset.oldPrice = newProduct.oldPrice || '';
                    tr.innerHTML = `
                        <td><img src="${newProduct.image}" alt="${newProduct.name}" class="admin-prod-img"></td>
                        <td>${newProduct.name}</td>
                        <td>${newProduct.price} ريال</td>
                        <td>${newProduct.quantity}</td>
                        <td>
                            <button class="btn-icon edit"><i class="fa-solid fa-pen"></i></button>
                            <button class="btn-icon delete"><i class="fa-solid fa-trash"></i></button>
                        </td>
                    `;
                    adminProductsList.insertBefore(tr, adminProductsList.firstChild);

                    // Reset and close
                    addProductForm.reset();
                    if(document.getElementById('prodOldPriceGroup')) {
                        document.getElementById('prodOldPriceGroup').style.display = 'none';
                    }
                    if(fileNameDisplay) fileNameDisplay.textContent = 'لم يتم اختيار أي صورة';
                    newCategoryGroup.style.display = 'none';
                    modal.style.display = 'none';
                    // alert('تمت إضافة المنتج بنجاح ومزامنته!');
                };
                reader.readAsDataURL(imageFile);
            }
        });
    }

    // Edit Product Modal Logic
    const editModal = document.getElementById('editProductModal');
    const closeEditModal = document.querySelector('.close-edit-modal');
    const editProductForm = document.getElementById('editProductForm');
    
    if (closeEditModal && editModal) {
        closeEditModal.addEventListener('click', () => {
            editModal.style.display = 'none';
        });
        window.addEventListener('click', (e) => {
            if (e.target == editModal) {
                editModal.style.display = 'none';
            }
        });
    }

    // Display selected file name for edit
    const editProdImageInput = document.getElementById('editProdImage');
    const editFileNameDisplay = document.getElementById('editFileName');
    const editImagePreview = document.getElementById('editImagePreview');
    
    if (editProdImageInput && editFileNameDisplay) {
        editProdImageInput.addEventListener('change', (e) => {
            if (e.target.files.length > 0) {
                editFileNameDisplay.textContent = e.target.files[0].name;
                const reader = new FileReader();
                reader.onload = function(ev) {
                    editImagePreview.src = ev.target.result;
                    editImagePreview.style.display = 'block';
                };
                reader.readAsDataURL(e.target.files[0]);
            } else {
                editFileNameDisplay.textContent = 'لم يتم اختيار أي صورة';
            }
        });
    }

    // Event Delegation for Edit and Delete buttons on the products table
    let currentRowToEdit = null;

    if (adminProductsList) {
        // Remove deleted products from DOM on load
        const deletedProducts = JSON.parse(localStorage.getItem('deletedProducts') || '[]');
        Array.from(adminProductsList.children).forEach(row => {
            const nameCell = row.children[1];
            if (nameCell && deletedProducts.includes(nameCell.textContent.trim())) {
                row.remove();
            }
        });

        adminProductsList.addEventListener('click', async (e) => {
            const deleteBtn = e.target.closest('.btn-icon.delete');
            const editBtn = e.target.closest('.btn-icon.edit');
            
            if (deleteBtn) {
                const row = deleteBtn.closest('tr');
                const name = row.dataset.name || row.children[1].textContent.trim();
                const firestoreId = row.dataset.id;
                
                if (firestoreId) {
                    try {
                        await deleteDoc(doc(db, "products", firestoreId));
                        row.remove();
                    } catch (error) {
                        console.error("Error deleting document from Firestore", error);
                    }
                } else {
                    // Try to remove from customProducts (fallback)
                    let customProducts = JSON.parse(localStorage.getItem('customProducts') || '[]');
                    const index = customProducts.findIndex(p => p.name === name);
                    
                    if (index !== -1) {
                        customProducts.splice(index, 1);
                        localStorage.setItem('customProducts', JSON.stringify(customProducts));
                    }
                    
                    // Store its name in deletedProducts so it gets removed from shop UI fully and cart
                    const deleted = JSON.parse(localStorage.getItem('deletedProducts') || '[]');
                    if (!deleted.includes(name)) {
                        deleted.push(name);
                        localStorage.setItem('deletedProducts', JSON.stringify(deleted));
                    }
                    
                    row.remove();
                }
            }

            if (editBtn) {
                const row = editBtn.closest('tr');
                currentRowToEdit = row;
                
                const imgSrc = row.children[0].querySelector('img').src;
                const name = row.children[1].textContent.trim();
                const price = row.children[2].textContent.trim().replace(' ريال', '');
                const quantity = row.children[3].textContent.trim();
                
                document.getElementById('editOriginalName').value = name;
                document.getElementById('editProdName').value = name;
                document.getElementById('editProdPrice').value = price;
                document.getElementById('editProdQuantity').value = quantity;
                if (document.getElementById('editProdDescription')) {
                    document.getElementById('editProdDescription').value = row.dataset.description || '';
                }

                // Populate new fields from tr dataset
                const isFeatured = row.dataset.isFeatured === "true";
                const hasOffer = row.dataset.hasOffer === "true";
                const oldPrice = row.dataset.oldPrice || '';

                if (document.getElementById('editProdIsFeatured')) {
                    document.getElementById('editProdIsFeatured').checked = isFeatured;
                }
                if (document.getElementById('editProdHasOffer')) {
                    document.getElementById('editProdHasOffer').checked = hasOffer;
                    const editProdOldPriceGroup = document.getElementById('editProdOldPriceGroup');
                    if (editProdOldPriceGroup) {
                        editProdOldPriceGroup.style.display = hasOffer ? 'block' : 'none';
                    }
                    const lblEditProdPriceForModal = document.getElementById('lblEditProdPrice');
                    if (lblEditProdPriceForModal) {
                        lblEditProdPriceForModal.innerHTML = hasOffer ? 'السعر الجديد بعد الخصم (ريال) <span style="color: var(--primary-color);">*</span>' : 'السعر (ريال) <span style="color: var(--primary-color);">*</span>';
                    }
                }
                if (document.getElementById('editProdOldPrice')) {
                    document.getElementById('editProdOldPrice').value = oldPrice;
                }
                
                editFileNameDisplay.textContent = 'يمكنك اختيار صورة جديدة';
                editImagePreview.src = imgSrc;
                editImagePreview.style.display = 'block';

                // We try reading custom category if available
                let customCategory = 'smartphone'; // default
                let customProducts = JSON.parse(localStorage.getItem('customProducts') || '[]');
                const found = customProducts.find(p => p.name === name);
                if (found && found.category) {
                    customCategory = found.category;
                }
                
                // Add custom categories to the edit dropdown if not present
                const editProdCat = document.getElementById('editProdCategory');
                const customCats = JSON.parse(localStorage.getItem('customCategories') || '[]');
                customCats.forEach(cat => {
                    if (!editProdCat.querySelector(`option[value="${cat.id}"]`)) {
                        const opt = document.createElement('option');
                        opt.value = cat.id;
                        opt.textContent = cat.name;
                        editProdCat.appendChild(opt);
                    }
                });
                
                editProdCat.value = row.dataset.category || customCategory;
                editModal.style.display = 'block';
            }
        });
    }

    // Handle Edit Form Submission
    if (editProductForm) {
        editProductForm.addEventListener('submit', (e) => {
            e.preventDefault();
            
            const originalName = document.getElementById('editOriginalName').value;
            const newName = document.getElementById('editProdName').value;
            const newPrice = parseFloat(document.getElementById('editProdPrice').value) || 0;
            const newQuantity = parseInt(document.getElementById('editProdQuantity').value, 10) || 0;
            const newCategory = document.getElementById('editProdCategory').value;
            const newDescription = document.getElementById('editProdDescription') ? document.getElementById('editProdDescription').value.trim() : '';
            const imageFile = document.getElementById('editProdImage').files[0];

            const newIsFeatured = document.getElementById('editProdIsFeatured') ? document.getElementById('editProdIsFeatured').checked : false;
            const newHasOffer = document.getElementById('editProdHasOffer') ? document.getElementById('editProdHasOffer').checked : false;
            const newOldPrice = document.getElementById('editProdOldPrice') && document.getElementById('editProdOldPrice').value ? parseFloat(document.getElementById('editProdOldPrice').value) || null : null;
            
            const updateProduct = async (imageData) => {
                const firestoreId = currentRowToEdit ? currentRowToEdit.dataset.id : null;
                
                const newProductData = {
                    name: newName,
                    price: newPrice,
                    quantity: newQuantity,
                    category: newCategory,
                    description: newDescription,
                    isFeatured: newIsFeatured,
                    hasOffer: newHasOffer,
                    oldPrice: newOldPrice
                };
                if (imageData) {
                    newProductData.image = imageData;
                }

                if (firestoreId) {
                    try {
                        await updateDoc(doc(db, "products", firestoreId), newProductData);
                    } catch (error) {
                        console.error('Error updating product: ', error);
                    }
                } else {
                    let customProducts = JSON.parse(localStorage.getItem('customProducts') || '[]');
                    const idx = customProducts.findIndex(p => p.name === originalName);
                    
                    if (idx !== -1) {
                        // Update existing custom product
                        customProducts[idx].name = newName;
                        customProducts[idx].price = newPrice;
                        customProducts[idx].quantity = newQuantity;
                        customProducts[idx].category = newCategory;
                        customProducts[idx].description = newDescription;
                        customProducts[idx].isFeatured = newIsFeatured;
                        customProducts[idx].hasOffer = newHasOffer;
                        customProducts[idx].oldPrice = newOldPrice;
                        if (imageData) customProducts[idx].image = imageData;
                        localStorage.setItem('customProducts', JSON.stringify(customProducts));
                    } else {
                        // It was a static product, move to deleted and add as new custom product
                        const deleted = JSON.parse(localStorage.getItem('deletedProducts') || '[]');
                        if (!deleted.includes(originalName)) {
                            deleted.push(originalName);
                            localStorage.setItem('deletedProducts', JSON.stringify(deleted));
                        }
                        
                        customProducts.push({
                            id: Date.now(),
                            name: newName,
                            price: newPrice,
                            quantity: newQuantity,
                            category: newCategory,
                            description: newDescription,
                            image: imageData || document.getElementById('editImagePreview').src,
                            isFeatured: newIsFeatured,
                            hasOffer: newHasOffer,
                            oldPrice: newOldPrice
                        });
                        localStorage.setItem('customProducts', JSON.stringify(customProducts));
                    }
                }

                // Update Row in UI
                if (currentRowToEdit) {
                    currentRowToEdit.children[0].querySelector('img').src = imageData || document.getElementById('editImagePreview').src;
                    currentRowToEdit.children[1].textContent = newName;
                    currentRowToEdit.children[2].textContent = `${newPrice} ريال`;
                    currentRowToEdit.children[3].textContent = newQuantity;
                    currentRowToEdit.dataset.description = newDescription;
                    currentRowToEdit.dataset.category = newCategory;
                    currentRowToEdit.dataset.isFeatured = newIsFeatured ? "true" : "false";
                    currentRowToEdit.dataset.hasOffer = newHasOffer ? "true" : "false";
                    currentRowToEdit.dataset.oldPrice = newOldPrice || '';
                }
                
                editModal.style.display = 'none';
                editProductForm.reset();
                // alert('تم التعديل بنجاح!');
            };

            if (imageFile) {
                const reader = new FileReader();
                reader.onload = function(ev) {
                    updateProduct(ev.target.result);
                };
                reader.readAsDataURL(imageFile);
            } else {
                updateProduct(null); // Keep old image
            }
        });
    }

    // Render Contact Form Messages
    const feedbackContainer = document.getElementById('feedbackContainer');
    const supportContainer = document.getElementById('supportContainer');

    async function renderMessages() {
        if (!feedbackContainer && !supportContainer) return;

        const { collection, getDocs, query, orderBy } = window.firestore;

        if (feedbackContainer) {
            try {
                const q = query(collection(db, "customerFeedback"), orderBy("createdAt", "desc"));
                const querySnapshot = await getDocs(q);
                let html = '';
                querySnapshot.forEach((docSnap) => {
                    const msg = docSnap.data();
                    html += `
                        <div class="message-card">
                            <div class="message-header">
                                <h3>${msg.name}</h3>
                                <div style="display:flex; align-items:center; gap: 10px;">
                                    <span class="message-date">${msg.date || ''}</span>
                                    <button class="btn-icon delete-feedback" data-id="${docSnap.id}" style="color:var(--danger-color); background:none; border:none; cursor:pointer;" title="حذف الرأي">
                                        <i class="fa-solid fa-trash"></i>
                                    </button>
                                </div>
                            </div>
                            <div class="message-contact">
                                <span><i class="fa-solid fa-envelope"></i> ${msg.email}</span>
                                <span><i class="fa-solid fa-phone"></i> ${msg.phone}</span>
                            </div>
                            <div class="message-body">
                                ${msg.message}
                            </div>
                        </div>
                    `;
                });
                if (html) {
                    feedbackContainer.innerHTML = html;
                } else {
                    feedbackContainer.innerHTML = '<p class="empty-msg">لا توجد رسائل حالياً.</p>';
                }
            } catch (err) {
                console.error("Error fetching feedback: ", err);
                feedbackContainer.innerHTML = '<p class="empty-msg">حدث خطأ أثناء جلب الرسائل.</p>';
            }
        }

        if (supportContainer) {
            try {
                const q = query(collection(db, "customerSupport"), orderBy("createdAt", "desc"));
                const querySnapshot = await getDocs(q);
                let html = '';
                querySnapshot.forEach((docSnap) => {
                    const msg = docSnap.data();
                    html += `
                        <div class="message-card">
                            <div class="message-header">
                                <h3>${msg.name}</h3>
                                <div style="display:flex; align-items:center; gap: 10px;">
                                    <span class="message-date">${msg.date || ''}</span>
                                    <button class="btn-icon delete-support" data-id="${docSnap.id}" style="color:var(--danger-color); background:none; border:none; cursor:pointer;" title="حذف طلب الدعم">
                                        <i class="fa-solid fa-trash"></i>
                                    </button>
                                </div>
                            </div>
                            <div class="message-contact">
                                <span><i class="fa-solid fa-envelope"></i> ${msg.email}</span>
                                <span><i class="fa-solid fa-phone"></i> ${msg.phone}</span>
                            </div>
                            <div class="message-body">
                                ${msg.message}
                            </div>
                        </div>
                    `;
                });
                if (html) {
                    supportContainer.innerHTML = html;
                } else {
                    supportContainer.innerHTML = '<p class="empty-msg">لا توجد رسائل حالياً.</p>';
                }
            } catch (err) {
                console.error("Error fetching support: ", err);
                supportContainer.innerHTML = '<p class="empty-msg">حدث خطأ أثناء جلب الرسائل.</p>';
            }
        }
    }

    renderMessages();

    // Event Delegation for Deleting Messages
    if (feedbackContainer) {
        feedbackContainer.addEventListener('click', async (e) => {
            const deleteBtn = e.target.closest('.delete-feedback');
            if (deleteBtn) {
                const id = deleteBtn.getAttribute('data-id');
                const { deleteDoc, doc } = window.firestore;
                try {
                    await deleteDoc(doc(db, "customerFeedback", id));
                    renderMessages();
                } catch (err) {
                    console.error("Error deleting feedback: ", err);
                    alert("حدث خطأ أثناء الحذف");
                }
            }
        });
    }

    if (supportContainer) {
        supportContainer.addEventListener('click', async (e) => {
            const deleteBtn = e.target.closest('.delete-support');
            if (deleteBtn) {
                const id = deleteBtn.getAttribute('data-id');
                const { deleteDoc, doc } = window.firestore;
                try {
                    await deleteDoc(doc(db, "customerSupport", id));
                    renderMessages();
                } catch (err) {
                    console.error("Error deleting support: ", err);
                    alert("حدث خطأ أثناء الحذف");
                }
            }
        });
    }

    // ==========================================
    // Orders Management Logic
    // ==========================================
    const adminOrdersList = document.getElementById('adminOrdersList');
    const orderSearch = document.getElementById('orderSearch');
    const filterTabs = document.querySelectorAll('.btn-filter');
    const orderDetailsModal = document.getElementById('orderDetailsModal');
    const closeOrderModal = document.querySelector('.close-order-modal');
    
    let currentFilter = 'all';
    let adminOrdersCache = [];

    // Use robust event delegation for order list actions (view & delete)
    if (adminOrdersList) {
        adminOrdersList.addEventListener('click', async (e) => {
            const deleteBtn = e.target.closest('.order-delete-btn');
            if (deleteBtn) {
                const orderId = deleteBtn.getAttribute('data-order-id');
                if (!orderId || orderId === 'undefined' || orderId === 'null') {
                    return;
                }
                
                try {
                    const { doc, deleteDoc } = window.firestore;
                    await deleteDoc(doc(db, "orders", orderId));
                    
                    // Clear from local storage too
                    let localOrders = JSON.parse(localStorage.getItem('orders') || '[]');
                    localOrders = localOrders.filter(o => o.id !== orderId);
                    localStorage.setItem('orders', JSON.stringify(localOrders));

                    adminOrdersCache = adminOrdersCache.filter(o => o.id !== orderId);
                    renderOrders();
                    
                    // Update dashboard overview statistics dynamically
                    updateDashboardOverview();
                } catch(err) {
                    console.error("Error deleting order", err);
                    // Fallback
                    let orders = JSON.parse(localStorage.getItem('orders') || '[]');
                    orders = orders.filter(o => o.id !== orderId);
                    localStorage.setItem('orders', JSON.stringify(orders));
                    adminOrdersCache = orders;
                    renderOrders();
                }
                return;
            }

            const viewBtn = e.target.closest('.order-view-btn');
            if (viewBtn) {
                const orderId = viewBtn.getAttribute('data-order-id');
                openOrderDetails(orderId);
                return;
            }
        });
    }
    
    async function loadOrders() {
        if (!adminOrdersList) return;
        
        try {
            const { collection, getDocs } = window.firestore;
            const querySnapshot = await getDocs(collection(db, "orders"));
            adminOrdersCache = [];
            querySnapshot.forEach(docSnap => {
                const data = docSnap.data();
                data.id = docSnap.id;
                adminOrdersCache.push(data);
            });
            // Sort manually by date descending
            adminOrdersCache.sort((a,b) => new Date(b.date) - new Date(a.date));
            renderOrders();
        } catch(err) {
            console.error("Failed to fetch orders from firestore", err);
            // Fallback to local storage for backward compatibility
            adminOrdersCache = JSON.parse(localStorage.getItem('orders') || '[]');
            renderOrders();
        }
    }

    function renderOrders() {
        if (!adminOrdersList) return;

        const searchQuery = orderSearch ? orderSearch.value.toLowerCase() : '';
        
        let filteredOrders = adminOrdersCache;
        
        // Apply filter tab
        if (currentFilter !== 'all') {
            filteredOrders = filteredOrders.filter(o => o.status === currentFilter);
        }
        
        // Apply search query
        if (searchQuery) {
            filteredOrders = filteredOrders.filter(o => {
                return (o.id && o.id.toLowerCase().includes(searchQuery)) || 
                       (o.customer && o.customer.name && o.customer.name.toLowerCase().includes(searchQuery));
            });
        }
        
        // Sort descending by date (or let it reverse to show newest first)
        const displayOrders = [...filteredOrders].reverse();
        
        adminOrdersList.innerHTML = '';
        
        displayOrders.forEach((order, index) => {
            const tr = document.createElement('tr');
            
            // Handle status select colors
            let statusClasses = {
                'new': 'pending', 
                'processing': 'pending',
                'shipped': 'shipped',
                'completed': 'completed',
                'cancelled': 'cancelled'
            };
            let currentStatusClass = statusClasses[order.status] || 'pending';

            tr.innerHTML = `
                <td>${order.id || ('#ORD-M' + index)}</td>
                <td>${order.customer?.name || 'مستخدم غير معروف'}</td>
                <td>${order.date || '-'}</td>
                <td>${order.total || 0} ريال</td>
                <td>
                    <select class="status-select ${currentStatusClass}" data-order-id="${order.id}">
                        <option value="new" ${order.status === 'new' ? 'selected' : ''}>طلب جديد</option>
                        <option value="processing" ${order.status === 'processing' ? 'selected' : ''}>قيد التجهيز</option>
                        <option value="shipped" ${order.status === 'shipped' ? 'selected' : ''}>جاري التوصيل</option>
                        <option value="completed" ${order.status === 'completed' ? 'selected' : ''}>مكتمل</option>
                        <option value="cancelled" ${order.status === 'cancelled' ? 'selected' : ''}>ملغي</option>
                    </select>
                </td>
                <td>
                    <button class="btn-icon view order-view-btn" data-order-id="${order.id}"><i class="fa-solid fa-eye"></i></button>
                    <button class="btn-icon delete order-delete-btn" data-order-id="${order.id}"><i class="fa-solid fa-trash"></i></button>
                </td>
            `;
            adminOrdersList.appendChild(tr);
        });
        
        // Re-attach status change event listeners
        const statusSelects = adminOrdersList.querySelectorAll('.status-select');
        statusSelects.forEach(select => {
            select.addEventListener('change', (e) => {
                // Update styling
                select.classList.remove('pending', 'completed', 'shipped', 'cancelled', 'new', 'processing');
                
                const newStatus = e.target.value;
                let addClass = 'pending';
                if(newStatus === 'completed') addClass = 'completed';
                if(newStatus === 'shipped') addClass = 'shipped';
                if(newStatus === 'cancelled') addClass = 'cancelled';
                
                select.classList.add(addClass);
                
                // Update local storage
                const orderId = select.getAttribute('data-order-id');
                updateOrderStatus(orderId, newStatus);
            });
        });
    }

    // Function to handle order status update
    async function updateOrderStatus(orderId, newStatus) {
        const index = adminOrdersCache.findIndex(o => o.id === orderId);
        if (index !== -1) {
            const oldStatus = adminOrdersCache[index].status;
            adminOrdersCache[index].status = newStatus;
            
            // Product synchronization logic
            // If the order is cancelled, we should return quantities to stock
            if (newStatus === 'cancelled' && oldStatus !== 'cancelled') {
                restoreOrderStock(adminOrdersCache[index]);
            }
            // If it was cancelled but now changed to something else, we should deduct again
            else if (oldStatus === 'cancelled' && newStatus !== 'cancelled') {
                deductOrderStock(adminOrdersCache[index]);
            }

            try {
                const { doc, updateDoc } = window.firestore;
                await updateDoc(doc(db, "orders", orderId), { status: newStatus });
            } catch(e) {
                console.error("Error updating order status in firestore", e);
            }
        }
    }
    
    // Inventory sync logic
    function restoreOrderStock(order) {
        if(!order || !order.items) return;
        const customProducts = JSON.parse(localStorage.getItem('customProducts') || '[]');
        order.items.forEach(item => {
            const prodIdx = customProducts.findIndex(p => p.name === item.name);
            if(prodIdx !== -1) {
                const currentQty = parseInt(customProducts[prodIdx].quantity) || 0;
                customProducts[prodIdx].quantity = currentQty + parseInt(item.quantity || 1);
            }
        });
        localStorage.setItem('customProducts', JSON.stringify(customProducts));
        // Refresh products list if needed
        const adminProductsList = document.getElementById('adminProductsList');
        if(adminProductsList) {
            adminProductsList.innerHTML = '';
            loadCustomProductsList();
        }
    }
    
    function deductOrderStock(order) {
        if(!order || !order.items) return;
        const customProducts = JSON.parse(localStorage.getItem('customProducts') || '[]');
        order.items.forEach(item => {
            const prodIdx = customProducts.findIndex(p => p.name === item.name);
            if(prodIdx !== -1) {
                const currentQty = parseInt(customProducts[prodIdx].quantity) || 0;
                customProducts[prodIdx].quantity = Math.max(0, currentQty - parseInt(item.quantity || 1));
            }
        });
        localStorage.setItem('customProducts', JSON.stringify(customProducts));
        const adminProductsList = document.getElementById('adminProductsList');
        if(adminProductsList) {
            adminProductsList.innerHTML = '';
            loadCustomProductsList();
        }
    }

    function openOrderDetails(orderId) {
        const order = adminOrdersCache.find(o => o.id === orderId);
        if(!order) return;
        
        document.getElementById('modalCustomerName').textContent = order.customer?.name || '-';
        document.getElementById('modalCustomerPhone').textContent = order.customer?.phone || '-';
        document.getElementById('modalCustomerAddress').textContent = order.customer?.address || '-';
        document.getElementById('modalOrderTotal').textContent = order.total + ' ريال';
        
        const modalOrderItems = document.getElementById('modalOrderItems');
        modalOrderItems.innerHTML = '';
        
        if (order.items && order.items.length > 0) {
            order.items.forEach(item => {
                const tr = document.createElement('tr');
                tr.innerHTML = `
                    <td>
                        <div style="display: flex; align-items: center; gap: 10px;">
                            ${item.imgSrc ? `<img src="${item.imgSrc}" alt="${item.name}" style="width: 40px; height: 40px; object-fit: cover; border-radius: 4px;">` : ''}
                            <span>${item.name}</span>
                        </div>
                    </td>
                    <td>${item.quantity || 1}</td>
                    <td>${item.price} ريال</td>
                `;
                modalOrderItems.appendChild(tr);
            });
        }
        
        orderDetailsModal.style.display = 'block';
    }

    if (closeOrderModal && orderDetailsModal) {
        closeOrderModal.addEventListener('click', () => {
            orderDetailsModal.style.display = 'none';
        });
        window.addEventListener('click', (e) => {
            if (e.target == orderDetailsModal) {
                orderDetailsModal.style.display = 'none';
            }
        });
    }

    if (orderSearch) {
        orderSearch.addEventListener('input', () => {
            renderOrders();
        });
    }

    if (filterTabs.length > 0) {
        filterTabs.forEach(tab => {
            tab.addEventListener('click', (e) => {
                // Update active tab styling
                filterTabs.forEach(t => {
                    t.classList.remove('active');
                    t.style.background = 'white';
                    t.style.color = 'inherit';
                    t.style.border = '1px solid #ddd';
                });
                
                const target = e.target;
                target.classList.add('active');
                target.style.background = 'var(--primary-color)';
                target.style.color = 'white';
                target.style.border = 'none';
                
                currentFilter = target.getAttribute('data-filter');
                renderOrders();
            });
        });
    }

    // Initial load
    if(adminOrdersList) {
        // Only load if on orders section
        loadOrders();
    }

    // ==========================================
    // Dashboard Overview Logic
    // ==========================================
    async function updateDashboardOverview() {
        const dashboardSection = document.getElementById('dashboard');
        if(!dashboardSection) return;

        let orders = [];
        try {
            const { collection, getDocs } = window.firestore;
            const querySnapshot = await getDocs(collection(db, "orders"));
            querySnapshot.forEach(docSnap => {
                const data = docSnap.data();
                data.id = docSnap.id;
                orders.push(data);
            });
            orders.sort((a,b) => new Date(a.date) - new Date(b.date));
        } catch(err) {
            orders = JSON.parse(localStorage.getItem('orders') || '[]');
        }

        const customProducts = JSON.parse(localStorage.getItem('customProducts') || '[]');
        
        let totalSales = 0;
        let successfulOrdersCount = 0;
        
        orders.forEach(o => {
            if(o.status === 'completed' || o.status === 'shipped') {
                totalSales += parseFloat(o.total || 0);
            }
            if(o.status !== 'cancelled') {
                successfulOrdersCount++;
            }
        });

        // Update stats
        const statDetails = dashboardSection.querySelectorAll('.stat-details p');
        if(statDetails.length >= 4) {
            let totalProductsCount = 0;
            const adminProductsList = document.getElementById('adminProductsList');
            if (adminProductsList) {
                totalProductsCount = adminProductsList.querySelectorAll('tr').length;
                if (totalProductsCount === 1 && adminProductsList.innerHTML.includes('لا يوجد منتجات متاحة')) {
                    totalProductsCount = 0;
                }
            } else {
                totalProductsCount = customProducts.length; // Backup estimate
            }
            
            let usersCount = 0;
            try {
                if (window.firestore) {
                    const { collection, getDocs, getCountFromServer } = window.firestore;
                    const coll = collection(db, "users");
                    const snapshot = await getCountFromServer(coll);
                    usersCount = snapshot.data().count;
                } else {
                    const users = JSON.parse(localStorage.getItem('users') || '[]');
                    usersCount = users.length;
                }
            } catch(e) {
                const users = JSON.parse(localStorage.getItem('users') || '[]');
                usersCount = users.length;
            }
            statDetails[0].textContent = totalSales.toLocaleString() + ' ريال';
            statDetails[1].textContent = orders.length.toString();
            statDetails[2].textContent = totalProductsCount.toString();
            statDetails[3].textContent = usersCount.toString();
        }

        // Update Recent Orders Table
        const recentOrdersTableBody = dashboardSection.querySelector('.recent-orders-simple table tbody');
        if(recentOrdersTableBody) {
            const recentDisplay = [...orders].reverse().slice(0, 5); // top 5
            recentOrdersTableBody.innerHTML = '';
            
            if(recentDisplay.length === 0) {
                recentOrdersTableBody.innerHTML = '<tr><td colspan="5" style="text-align:center;">لا توجد طلبات بعد</td></tr>';
            } else {
                recentDisplay.forEach((order, idx) => {
                    let statusClasses = {
                        'new': 'pending', 
                        'processing': 'pending',
                        'shipped': 'shipped',
                        'completed': 'completed',
                        'cancelled': 'cancelled'
                    };
                    
                    let statusNames = {
                        'new': 'طلب جديد', 
                        'processing': 'قيد التجهيز',
                        'shipped': 'جاري التوصيل',
                        'completed': 'مكتمل',
                        'cancelled': 'ملغي'
                    };

                    const tr = document.createElement('tr');
                    tr.innerHTML = `
                        <td>${order.id || ('#ORD-M' + idx)}</td>
                        <td>${order.customer?.name || '-'}</td>
                        <td>${order.date || '-'}</td>
                        <td>${order.total || 0} ريال</td>
                        <td><span class="status-badge status-${statusClasses[order.status] || 'pending'}">${statusNames[order.status] || 'قيد المعالجة'}</span></td>
                    `;
                    recentOrdersTableBody.appendChild(tr);
                });
            }
        }
    }
    
    async function loadUsers() {
        const usersTableBody = document.getElementById('usersTableBody');
        if (!usersTableBody) return;

        // Fetch dynamic superAdminEmail configuration
        let superAdminEmail = 'abdulazizalshamairi4@gmail.com';
        try {
            if (window.firestore) {
                const { doc, getDoc } = window.firestore;
                const configDoc = await getDoc(doc(db, "settings", "admin_config"));
                if (configDoc.exists() && configDoc.data().superAdminEmail) {
                    superAdminEmail = configDoc.data().superAdminEmail;
                }
            }
        } catch(e) {
            console.warn("Could not retrieve admin_config from settings", e);
        }

        let users = [];
        try {
            const { collection, getDocs } = window.firestore;
            const querySnapshot = await getDocs(collection(db, "users"));
            querySnapshot.forEach((docSnap) => {
                users.push({ id: docSnap.id, ...docSnap.data() });
            });
            users.sort((a,b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
        } catch(err) {
            console.error("Failed to load users from Firestore", err);
            users = JSON.parse(localStorage.getItem('users') || '[]');
            users = [...users].reverse();
        }

        // Always ensure admin@ranah.com appears in the user list so they can easily upgrade/downgrade or change/delete it!
        const hasRanah = users.some(u => u.email && u.email.toLowerCase() === 'admin@ranah.com');
        if (!hasRanah) {
            users.push({
                id: 'ranah_default_uid',
                name: 'حساب رنه الافتراضي',
                email: 'admin@ranah.com',
                city: 'القطيف',
                branch: 'الفرع الرئيسي',
                role: 'supervisor',
                createdAt: new Date('2026-01-01').toISOString()
            });
        }
        
        usersTableBody.innerHTML = '';
        if (users.length === 0) {
            usersTableBody.innerHTML = '<tr><td colspan="6" style="text-align:center;">لا يوجد مستخدمين مسجلين حتى الآن.</td></tr>';
        } else {
            users.forEach(user => {
                const tr = document.createElement('tr');
                const role = user.role || 'user';
                const isProtected = user.email && user.email.toLowerCase() === superAdminEmail.toLowerCase();
                
                tr.innerHTML = `
                    <td>${user.name || 'مستخدم'}</td>
                    <td>${user.email || '-'}</td>
                    <td>${user.city || '-'}</td>
                    <td>${user.branch || '-'}</td>
                    <td>
                        ${isProtected ? `
                            <span style="color: #27ae60; font-weight: bold; background: #e8f8f5; padding: 4px 10px; border-radius: 6px; font-size: 0.9rem; border: 1px solid #2ecc71; display: inline-block;"><i class="fa-solid fa-shield-halved"></i> مدير عام محمي</span>
                        ` : `
                            <select class="user-role-select" data-user-id="${user.id}" data-user-email="${user.email || ''}">
                                <option value="user" ${role === 'user' ? 'selected' : ''}>عميل</option>
                                <option value="supervisor" ${role === 'supervisor' ? 'selected' : ''}>مدير مشرف</option>
                                <option value="admin" ${role === 'admin' ? 'selected' : ''}>مدير عام</option>
                            </select>
                        `}
                    </td>
                    <td>
                        ${isProtected ? `
                            <span style="color: #7f8c8d; font-size: 0.85rem;"><i class="fa-solid fa-lock"></i> محمي</span>
                        ` : `
                            <button class="btn-icon delete user-delete-btn" data-user-id="${user.id}"><i class="fa-solid fa-trash"></i></button>
                        `}
                    </td>
                `;
                usersTableBody.appendChild(tr);
            });

            // Event Listeners for Role update
            const roleSelects = usersTableBody.querySelectorAll('.user-role-select');
            roleSelects.forEach(select => {
                select.addEventListener('change', async (e) => {
                    const userId = select.getAttribute('data-user-id');
                    const userEmail = select.getAttribute('data-user-email');
                    const newRole = e.target.value;
                    try {
                        const { doc, setDoc } = window.firestore;
                        // Use setDoc with merge to support updating injected/virtual users seamlessly
                        await setDoc(doc(db, "users", userId), { 
                            role: newRole,
                            email: userEmail
                        }, { merge: true });
                        
                        // update local fallback
                        let localUsers = JSON.parse(localStorage.getItem('users') || '[]');
                        const idx = localUsers.findIndex(u => u.id === userId || u.email === userEmail);
                        if(idx !== -1) {
                            localUsers[idx].role = newRole;
                        } else {
                            localUsers.push({ id: userId, email: userEmail, role: newRole });
                        }
                        localStorage.setItem('users', JSON.stringify(localUsers));
                        
                        alert('تم تحديث صلاحية الحساب بنجاح!');
                    } catch(err) {
                        console.error('Error updating role:', err);
                        alert('حدث خطأ أثناء التحديث.');
                    }
                });
            });

            // Event Listeners for Delete user
            const deleteBtns = usersTableBody.querySelectorAll('.user-delete-btn');
            deleteBtns.forEach(btn => {
                btn.addEventListener('click', async () => {
                    if(confirm('هل أنت متأكد أنك تريد حذف هذا الحساب نهائياً؟')) {
                        const userId = btn.getAttribute('data-user-id');
                        try {
                            const { doc, deleteDoc } = window.firestore;
                            await deleteDoc(doc(db, "users", userId));

                            // fallback update
                            let localUsers = JSON.parse(localStorage.getItem('users') || '[]');
                            localUsers = localUsers.filter(u => u.id !== userId);
                            localStorage.setItem('users', JSON.stringify(localUsers));

                            loadUsers();
                            updateDashboardOverview();
                        } catch(err) {
                            console.error('Error deleting user:', err);
                            alert('حدث خطأ أثناء حذف المستخدم.');
                        }
                    }
                });
            });
        }
    }

    // Call on load
    updateDashboardOverview();
    loadUsers();

    // ==========================================
    // Admin Settings Logic with Secure 2-Step Handover
    // ==========================================
    const currentAdminPass = document.getElementById('currentAdminPass');
    const verifyPassBtn = document.getElementById('verifyPassBtn');
    const verifyPassStatus = document.getElementById('verifyPassStatus');
    const transferSettingsStep = document.getElementById('transferSettingsStep');

    const adminSettingsForm = document.getElementById('adminSettingsForm');
    const newAdminEmail = document.getElementById('newAdminEmail');
    const newAdminPass = document.getElementById('newAdminPass');

    // Step 1: Verify General Manager's Password
    if (verifyPassBtn && currentAdminPass && verifyPassStatus && transferSettingsStep) {
        verifyPassBtn.addEventListener('click', async () => {
            const enteredPass = currentAdminPass.value.trim();
            if (!enteredPass) {
                alert('الرجاء إدخال كلمة المرور للتحقق.');
                return;
            }

            verifyPassStatus.style.display = 'block';
            verifyPassStatus.style.color = '#e67e22';
            verifyPassStatus.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> جاري التحقق من الهوية...';
            verifyPassBtn.disabled = true;

            try {
                const auth = window.firebaseAuth;
                if (!auth || !auth.currentUser) {
                    throw new Error("لم يتم العثور على مدير عام مسجل حالياً لتأكيد هويته.");
                }
                
                const email = auth.currentUser.email;
                
                // Verify the current password via the signInUser helper
                await window.signInUser(auth, email, enteredPass);
                
                // If it passes, unlock Step 2!
                verifyPassStatus.style.color = '#27ae60';
                verifyPassStatus.innerHTML = '<i class="fa-solid fa-circle-check"></i> تم التحقق من هويتك بنجاح!';
                
                // Open step 2
                transferSettingsStep.style.display = 'block';
                currentAdminPass.disabled = true;
                verifyPassBtn.style.display = 'none';
            } catch (err) {
                console.error("Verification failed:", err);
                verifyPassStatus.style.color = '#e74c3c';
                verifyPassStatus.innerHTML = '<i class="fa-solid fa-triangle-exclamation"></i> كلمة المرور غير صحيحة! يرجى المحاولة مجدداً.';
                verifyPassBtn.disabled = false;
            }
        });
    }

    async function loadAdminSettings() {
        if(newAdminEmail && newAdminPass) {
            let superAdminEmail = 'abdulazizalshamairi4@gmail.com';
            try {
                if (window.firestore) {
                    const { doc, getDoc } = window.firestore;
                    const configDoc = await getDoc(doc(db, "settings", "admin_config"));
                    if (configDoc.exists() && configDoc.data().superAdminEmail) {
                        superAdminEmail = configDoc.data().superAdminEmail;
                    }
                }
            } catch(e) {
                console.warn("Could not load dynamic admin settings", e);
            }
            newAdminEmail.value = superAdminEmail;
            newAdminPass.value = ""; // Leave empty or prompt
        }
    }
    loadAdminSettings();

    if(adminSettingsForm && newAdminEmail && newAdminPass) {
        adminSettingsForm.addEventListener('submit', async function(e) {
            e.preventDefault();
            const newEmail = newAdminEmail.value.trim();
            const newPass = newAdminPass.value.trim();

            if (newEmail) {
                try {
                    const { doc, setDoc } = window.firestore;
                    
                    // Save superAdminEmail to Firestore dynamic settings
                    await setDoc(doc(db, "settings", "admin_config"), { 
                        superAdminEmail: newEmail 
                    }, { merge: true });

                    // Find if the user has an ID or register it
                    let matchedUserId = "super_admin_assigned_" + Date.now();
                    try {
                        const { collection, getDocs, query, where } = window.firestore;
                        const q = query(collection(db, "users"), where("email", "==", newEmail));
                        const snapshot = await getDocs(q);
                        if (!snapshot.empty) {
                            matchedUserId = snapshot.docs[0].id;
                        }
                    } catch(errQuery) {}

                    // Save the user role with admin and their virtual default fields
                    await setDoc(doc(db, "users", matchedUserId), {
                        email: newEmail,
                        role: "admin",
                        name: newEmail.split('@')[0],
                        city: "القطيف",
                        branch: "الفرع الرئيسي"
                    }, { merge: true });

                    // Also try to update their account password if they provided a new password
                    // Since registering is done by they themselves or if we use local memory credentials
                    localStorage.setItem('adminConfig', JSON.stringify({ email: newEmail, pass: newPass || 'admin123' }));
                    
                    // Update current session if the email has been updated
                    const currentUser = JSON.parse(localStorage.getItem('currentUser'));
                    if (currentUser && currentUser.email === newEmail) {
                        currentUser.role = 'admin';
                        localStorage.setItem('currentUser', JSON.stringify(currentUser));
                    }

                    alert('تم نقل وحفظ صلاحية الإدارة للبريد الجديد بنجاح! الآن يستطيع المدير الجديد الدخول وتغيير كلمة مروره لحماية حسابه.');
                    
                    // Reset to Step 1 securely so they can repeat or maintain security
                    if (currentAdminPass && verifyPassBtn && verifyPassStatus && transferSettingsStep) {
                        currentAdminPass.value = '';
                        currentAdminPass.disabled = false;
                        verifyPassBtn.disabled = false;
                        verifyPassBtn.style.display = 'inline-block';
                        verifyPassStatus.style.display = 'none';
                        verifyPassStatus.innerText = '';
                        transferSettingsStep.style.display = 'none';
                    }
                    if (adminSettingsForm) {
                        adminSettingsForm.reset();
                    }

                    // Reload table and steps
                    loadUsers();
                    updateDashboardOverview();
                    loadAdminSettings();
                } catch(error) {
                    console.error("Error setting super admin email", error);
                    alert("حدث خطأ أثناء حفظ الإعدادات في قاعدة البيانات.");
                }
            }
        });
    }
}

function checkAndInitAdmin() {
    if (window.firestore && window.firebaseDb && window.firebaseAuth) {
        initAdmin();
    } else {
        console.log("Waiting for Firebase initialization in admin.js...");
        setTimeout(checkAndInitAdmin, 100);
    }
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', checkAndInitAdmin);
} else {
    checkAndInitAdmin();
}
