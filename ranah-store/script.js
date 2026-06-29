
window.showAlert = function(message) {
    let alertBox = document.getElementById('customAlertBox');
    if (!alertBox) {
        alertBox = document.createElement('div');
        alertBox.id = 'customAlertBox';
        alertBox.style.cssText = 'position:fixed; top:20px; left:50%; transform:translateX(-50%); background:#e74c3c; color:white; padding:15px 30px; border-radius:5px; z-index:999999; text-align:center; box-shadow:0 4px 6px rgba(0,0,0,0.1); direction:rtl; transition:opacity 0.3s; pointer-events:none; font-family:inherit;';
        document.body.appendChild(alertBox);
    }
    alertBox.innerText = message;
    alertBox.style.opacity = '1';
    alertBox.style.display = 'block';
    if(window._alertTimeout) clearTimeout(window._alertTimeout);
    window._alertTimeout = setTimeout(() => {
        alertBox.style.opacity = '0';
        setTimeout(() => { alertBox.style.display = 'none'; }, 300);
    }, 4000);
};

window.showAlertAndRedirect = function(message, url) {
    window.location.href = url;
};
document.addEventListener("DOMContentLoaded", function () {
  // --- Default Admin Config ---
  if (!localStorage.getItem("adminConfig")) {
    localStorage.setItem(
      "adminConfig",
      JSON.stringify({ email: "admin@ranah.com", pass: "admin123" }),
    );
  }

  // --- Authentication UI Logic ---
  function updateAuthUI() {
    const userDropdownList = document.querySelectorAll(".user-dropdown");
    const currentUserStr = localStorage.getItem("currentUser");

    // Hide/Show cart box based on auth state
    document.querySelectorAll(".cart-box").forEach((box) => {
      if (currentUserStr) {
        box.style.display = ""; // Shown
      } else {
        box.style.display = "none"; // Hidden
      }
    });

    // Add to wishlist restriction handling
    document.querySelectorAll(".wishlist-btn").forEach((btn) => {
      btn.onclick = function (e) {
        if (!localStorage.getItem("currentUser")) {
          e.preventDefault();
          e.stopPropagation();
          window.showAlertAndRedirect("يرجى تسجيل الدخول أولاً لإضافة منتجات إلى المفضلة.", "login.html");
        }
      };
    });

    if (currentUserStr) {
      const currentUser = JSON.parse(currentUserStr);
      let menuLinks = `
                <li><a href="account.html">حسابي</a></li>
                <li><a href="orders.html">طلباتي</a></li>
                <li><a href="wishlist.html">مفضلتي</a></li>
            `;

      if (currentUser.role === "admin" || currentUser.role === "supervisor") {
        menuLinks = `
                    <li><a href="admin.html">لوحة تحكم الإدارة</a></li>
                    <li><a href="account.html">حسابي</a></li>
                    <li><a href="orders.html">طلباتي</a></li>
                    <li><a href="wishlist.html">مفضلتي</a></li>
                `;
      }

      userDropdownList.forEach((dropdown) => {
        dropdown.innerHTML = `
                    <a href="javascript:void(0)" class="user-account" title="حسابي">
                        <i class="fa-solid fa-user"></i>
                        <span class="login-text">${currentUser.name}</span>
                        <i class="fa-solid fa-chevron-down" style="font-size: 12px; margin-right: 5px;"></i>
                    </a>
                    <div class="user-sub-drop">
                        <ul>
                            ${menuLinks}
                            <li><a href="javascript:void(0)" class="logoutBtn">تسجيل الخروج</a></li>
                        </ul>
                    </div>
                `;
      });

      // Attach logout event listeners
      document.querySelectorAll(".logoutBtn").forEach((btn) => {
        btn.addEventListener("click", () => {
          if (window.signOutUser) {
            window.signOutUser(window.firebaseAuth).then(() => {
              localStorage.removeItem("currentUser");
              window.location.reload();
            });
          } else {
            localStorage.removeItem("currentUser");
            window.location.reload();
          }
        });
      });
    }
  }
  updateAuthUI();
  window.addEventListener("authStateUpdate", updateAuthUI);

  // Determine deleted products and remove them from all possible product cards in the UI
  const deletedProducts = JSON.parse(
    localStorage.getItem("deletedProducts") || "[]",
  );
  if (deletedProducts.length > 0) {
    document
      .querySelectorAll(".product-card, .prodect-item, .cart-item")
      .forEach((card) => {
        const h3 = card.querySelector("h3");
        const h4 = card.querySelector("h4"); // For cart items
        const titleElement = h3 || h4;
        if (titleElement) {
          const titleText = titleElement.textContent.trim();
          // Handle cart item name formatting (might have " - " or just be raw)
          let nameToMatch = titleText;
          if (
            titleElement.tagName.toLowerCase() === "h4" &&
            titleElement.closest(".cart-item-info")
          ) {
            // Cart items usually just have the name in H4 directly
            nameToMatch = titleText;
          }

          if (deletedProducts.includes(nameToMatch)) {
            card.remove();
          }
        }
      });

    // Also remove from cart array if they were deleted by admin
    let cart = JSON.parse(localStorage.getItem("cartItems")) || [];
    const originalLength = cart.length;
    cart = cart.filter((item) => !deletedProducts.includes(item.name));
    if (cart.length !== originalLength) {
      localStorage.setItem("cartItems", JSON.stringify(cart));
    }
  }

  window.rebindFilters = function () {
    const filterBtns = document.querySelectorAll(".filter-box");
    const products = document.querySelectorAll(".product-card");

    // Guarantee static cards have data-category
    products.forEach((product) => {
      if (!product.hasAttribute("data-category")) {
        const altText = product.querySelector("img")
          ? product.querySelector("img").alt
          : "";
        if (altText === "هاتف ذكي") {
          product.setAttribute("data-category", "smartphone");
        } else if (altText === "تابلت") {
          product.setAttribute("data-category", "tablet");
        } else if (altText === "إكسسوارات") {
          product.setAttribute("data-category", "accessory");
        }
      }
    });

    // Use event delegation for filters to avoid removing/re-adding listeners
    const productFilter = document.getElementById("productFilter");
    if (productFilter && !productFilter.hasAttribute("data-events-bound")) {
      productFilter.setAttribute("data-events-bound", "true");
      productFilter.addEventListener("click", (e) => {
        const btn = e.target.closest(".filter-box");
        if (!btn) return;

        document
          .querySelectorAll(".filter-box")
          .forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");

        const filterValue = btn.getAttribute("data-filter");

        document.querySelectorAll(".product-card").forEach((product) => {
          if (
            filterValue === "all" ||
            product.getAttribute("data-category") === filterValue
          ) {
            product.style.display = "flex";
            product.style.animation = "fadeIn 0.5s ease forwards";
          } else {
            product.style.display = "none";
          }
        });
      });
    }
  };

  // Update Category Filters Visibility on shop.html
  window.updateCategoryVisibility = function () {
    if (
      window.location.pathname.endsWith("shop.html") ||
      window.location.pathname === "/" ||
      window.location.pathname === ""
    ) {
      window.rebindFilters(); // ensures data-category exists

      const activeCategories = new Set();
      document.querySelectorAll(".product-card").forEach((card) => {
        const cat = card.getAttribute("data-category");
        if (cat) {
          activeCategories.add(cat);
        }
      });

      document.querySelectorAll(".filter-box").forEach((btn) => {
        const filterValue = btn.getAttribute("data-filter");
        if (filterValue !== "all") {
          if (activeCategories.has(filterValue)) {
            btn.style.display = "";
          } else {
            btn.style.display = "none";
            // If the active filter is deleted, switch to 'all'
            if (btn.classList.contains("active")) {
              btn.classList.remove("active");
              const allBtn = document.querySelector(
                '.filter-box[data-filter="all"]',
              );
              if (allBtn) {
                allBtn.classList.add("active");
                allBtn.click();
              }
            }
          }
        } else {
          if (activeCategories.size === 0) {
            btn.style.display = "none";
          } else {
            btn.style.display = "";
          }
        }
      });
    }
  };

  // Call it initially
  window.updateCategoryVisibility();

  function showMessage(elementId, text, type) {
    const messageBox = document.getElementById(elementId);
    if (!messageBox) return;
    messageBox.innerText = text;
    messageBox.className = "";
    messageBox.classList.add(type === "success" ? "msg-success" : "msg-error");
    messageBox.style.display = "block";
  }
  // Inject Wishlist Heart into all products
  window.initWishlistIcons = function () {
    const products = document.querySelectorAll(".product-card, .prodect-item");
    const wishlist = JSON.parse(localStorage.getItem("wishlist") || "[]");

    products.forEach((card) => {
      // Avoid duplicate injection
      if (card.querySelector(".wishlist-btn")) return;

      // Find title to check if in wishlist
      let name = card.querySelector("h3")
        ? card.querySelector("h3").innerText
        : "";
      if (!name && card.querySelector("h2"))
        name = card.querySelector("h2").innerText;

      const isFav = wishlist.some((item) => item.name === name);

      const btn = document.createElement("button");
      btn.className = "wishlist-btn";
      btn.style.position = "absolute";
      btn.style.top = "10px";
      btn.style.left = "10px"; // Arabic is RTL, left is left side
      btn.style.background = "white";
      btn.style.border = "none";
      btn.style.borderRadius = "50%";
      btn.style.width = "35px";
      btn.style.height = "35px";
      btn.style.cursor = "pointer";
      btn.style.boxShadow = "0 2px 5px rgba(0,0,0,0.1)";
      btn.style.zIndex = "10";
      btn.style.display = "flex";
      btn.style.alignItems = "center";
      btn.style.justifyContent = "center";
      btn.style.color = isFav ? "#e74c3c" : "#777";
      btn.innerHTML = isFav
        ? '<i class="fa-solid fa-heart"></i>'
        : '<i class="fa-regular fa-heart"></i>';

      // Ensure card is relative positioned
      if (getComputedStyle(card).position === "static") {
        card.style.position = "relative";
      }

      card.appendChild(btn);
    });
  };
  window.initWishlistIcons();

  const loginForm = document.getElementById("loginForm");
  if (loginForm) {
    const loginBtn = document.getElementById("loginBtn");
    const eyeIcon = document.getElementById("eyeIcon");
    const passInput = document.getElementById("userPass");

    if (eyeIcon && passInput) {
      eyeIcon.addEventListener("click", function () {
        if (passInput.type === "password") {
          passInput.type = "text";
          this.classList.replace("fa-eye", "fa-eye-slash");
        } else {
          passInput.type = "password";
          this.classList.replace("fa-eye-slash", "fa-eye");
        }
      });
    }

    loginForm.onsubmit = async function (e) {
      e.preventDefault();
      const email = document.getElementById("userEmail").value.trim();
      const pass = document.getElementById("userPass").value.trim();

      if (email === "" || pass === "") {
        showMessage(
          "messageBox",
          "عذراً.. يرجى ملء جميع الحقول أولًا",
          "error",
        );
        return;
      }

      loginBtn.innerText = "جاري التحقق...";
      loginBtn.disabled = true;

      try {
        const userCredential = await window.signInUser(window.firebaseAuth, email, pass);
        showMessage(
          "messageBox",
          "تم تسجيل دخولك بنجاح! جاري التحويل...",
          "success",
        );
        
        // Determine role and redirect
        let role = 'user';
        if (window.firestore && window.firebaseDb) {
            try {
                const { doc, getDoc } = window.firestore;
                
                const fetchWithTimeout = (promise, ms) => {
                    return Promise.race([
                        promise,
                        new Promise((_, reject) => setTimeout(() => reject(new Error('timeout')), ms))
                    ]);
                };

                // Fetch dynamic admin settings configuration
                let superAdminEmail = 'abdulazizalshamairi4@gmail.com';
                const configDoc = await fetchWithTimeout(getDoc(doc(window.firebaseDb, "settings", "admin_config")), 10000);
                if (configDoc.exists() && configDoc.data().superAdminEmail) {
                    superAdminEmail = configDoc.data().superAdminEmail;
                }

                if (email === superAdminEmail) {
                    role = 'admin';
                } else {
                    const userDoc = await fetchWithTimeout(getDoc(doc(window.firebaseDb, "users", userCredential.user.uid)), 10000);
                    if (userDoc.exists() && userDoc.data().role) {
                        role = userDoc.data().role;
                    } else if (email === 'admin@ranah.com') {
                        role = 'supervisor';
                    }
                }
            } catch(e) {
                if (email === 'abdulazizalshamairi4@gmail.com') {
                    role = 'admin';
                } else if (email === 'admin@ranah.com') {
                    role = 'supervisor';
                }
            }
        } else {
            if (email === 'abdulazizalshamairi4@gmail.com') {
                role = 'admin';
            } else if (email === 'admin@ranah.com') {
                role = 'supervisor';
            }
        }
        
        setTimeout(() => {
          if (role === 'admin' || role === 'supervisor') {
            window.location.href = "admin.html";
          } else {
            window.location.href = "index.html";
          }
        }, 800);
      } catch (error) {
        showMessage(
          "messageBox",
          "البريد الإلكتروني أو كلمة المرور غير صحيحة.",
          "error",
        );
        loginBtn.innerText = "دخول";
        loginBtn.disabled = false;
      }
    };
  }
  const registerForm = document.getElementById("registerForm");
  if (registerForm) {
    const registerBtn = document.getElementById("registerBtn");
    const registerEye = document.getElementById("registerEye");
    const passInput = document.getElementById("registerPass");

    if (registerEye && passInput) {
      registerEye.addEventListener("click", function () {
        if (passInput.type === "password") {
          passInput.type = "text";
          this.classList.replace("fa-eye", "fa-eye-slash");
        } else {
          passInput.type = "password";
          this.classList.replace("fa-eye-slash", "fa-eye");
        }
      });
    }

    registerForm.onsubmit = async function (e) {
      e.preventDefault();
      const nameEl = document.getElementById("registerName");
      const name = nameEl ? nameEl.value.trim() : "مستخدم جديد";
      const email = document.getElementById("registerEmail").value.trim();
      const pass = document.getElementById("registerPass").value.trim();
      const city = document.getElementById("citySelect").value;
      const branch = document.getElementById("branchSelect").value;

      if (!email || !pass || !city || !branch) {
        showMessage(
          "messageBox",
          "يرجى ملء جميع الحقول واختيار المدينة والفرع.",
          "error",
        );
        return;
      }

      registerBtn.innerText = "جاري التسجيل...";
      registerBtn.disabled = true;

      try {
        const userCredential = await window.createUser(
          window.firebaseAuth,
          email,
          pass,
        );
        await window.updateProfileText(userCredential.user, {
          displayName: name,
        });

        // Store user in Firestore
        if (window.firestore && window.firebaseDb) {
          const { doc, setDoc } = window.firestore;
          await setDoc(doc(window.firebaseDb, "users", userCredential.user.uid), {
            name: name,
            email: email,
            city: city,
            branch: branch,
            role: "user",
            createdAt: new Date().toISOString()
          });
        }

        // Keep keeping track of custom fields in localStorage as fallback
        const users = JSON.parse(localStorage.getItem("users") || "[]");
        const newUser = { id: userCredential.user.uid, name, email, city, branch };
        users.push(newUser);
        localStorage.setItem("users", JSON.stringify(users));

        // Let's set currentUser immediately with city and branch to prevent any dynamic loading delay
        localStorage.setItem("currentUser", JSON.stringify({
          uid: userCredential.user.uid,
          email: email,
          name: name,
          role: "user",
          city: city,
          branch: branch
        }));

        showMessage(
          "messageBox",
          "تم إنشاء الحساب بنجاح! جاري التحويل...",
          "success",
        );
        setTimeout(() => {
          window.location.href = "index.html";
        }, 1000);
      } catch (error) {
        console.error("Registration Error details:", error);
        let textObj = "حدث خطأ أثناء إنشاء الحساب: " + error.message;
        if (error.code === "auth/email-already-in-use")
          textObj = "البريد الإلكتروني مستخدم بالفعل.";
        if (error.code === "auth/weak-password")
          textObj = "كلمة المرور ضعيفة جداً.";

        showMessage("messageBox", textObj, "error");
        registerBtn.innerText = "إنشاء الحساب";
        registerBtn.disabled = false;
      }
    };
  }

  // --- Cart Logic ---
  let cart = JSON.parse(localStorage.getItem("cartItems")) || [];

  function updateCartCounter() {
    const cartCounts = document.querySelectorAll(".cart-count");
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    cartCounts.forEach((el) => (el.innerText = totalItems));
  }

  // Initialize counter on every page
  updateCartCounter();

  // Make cart box clickable
  const cartBoxes = document.querySelectorAll(".cart-box");
  cartBoxes.forEach((box) => {
    box.style.cursor = "pointer";
    box.addEventListener("click", () => {
      window.location.href = "cart.html";
    });
  });

  // Product Clicks and Add to cart buttons using event delegation
  document.body.addEventListener("click", async function (e) {
    // --- 1. Product auth check ---
    const productCardEl =
      e.target.closest(".product-card") || e.target.closest(".prodect-item");
    if (productCardEl && !e.target.closest(".wishlist-btn")) {
      // Check if user is logged in
      if (!localStorage.getItem("currentUser")) {
        e.preventDefault();
        window.location.href = "login.html";
        return;
      }
    }

    // --- 2. Wishlist Logic ---
    const wishlistBtn = e.target.closest(".wishlist-btn");
    if (wishlistBtn && productCardEl) {
      e.preventDefault();
      e.stopPropagation();
      if (!localStorage.getItem("currentUser")) {
        window.location.href = "login.html";
        return;
      }

      let name = productCardEl.querySelector("h3")
        ? productCardEl.querySelector("h3").innerText
        : "منتج";
      if (
        !productCardEl.querySelector("h3") &&
        productCardEl.querySelector("h2")
      ) {
        name = productCardEl.querySelector("h2").innerText;
      }
      let priceText = productCardEl.querySelector(".new-price-orange")
        ? productCardEl.querySelector(".new-price-orange").innerText
        : "0";
      const arabicNumbers = ["٠", "١", "٢", "٣", "٤", "٥", "٦", "٧", "٨", "٩"];
      for (let i = 0; i < 10; i++) {
        priceText = priceText.split(arabicNumbers[i]).join(i.toString());
      }
      let price = parseFloat(priceText.replace(/[^\d.]/g, "")) || 0;
      let imgSrc = productCardEl.querySelector("img")
        ? productCardEl.querySelector("img").src
        : "";

      let wishlist = JSON.parse(localStorage.getItem("wishlist") || "[]");
      const existingIndex = wishlist.findIndex((item) => item.name === name);
      if (existingIndex > -1) {
        wishlist.splice(existingIndex, 1);
        wishlistBtn.innerHTML = '<i class="fa-regular fa-heart"></i>';
        wishlistBtn.style.color = "#777";
      } else {
        wishlist.push({ name, price, imgSrc });
        wishlistBtn.innerHTML = '<i class="fa-solid fa-heart"></i>';
        wishlistBtn.style.color = "#e74c3c";
      }
      localStorage.setItem("wishlist", JSON.stringify(wishlist));
      return;
    }

    // --- 3. Add to cart Logic ---
    const btn =
      e.target.closest(".buy-btn") || e.target.closest(".add-to-cart-btn");
    if (btn) {
      e.preventDefault();
      e.stopPropagation(); // prevent triggering again on product-card if we do not want to

      if (!localStorage.getItem("currentUser")) {
        window.showAlertAndRedirect("يرجى تسجيل الدخول أولاً لإضافة منتجات إلى السلة.", "login.html");
        return;
      }

      const productCard =
        btn.closest(".product-card") || btn.closest(".prodect-item");
      if (productCard) {
        let name = productCard.querySelector("h3")
          ? productCard.querySelector("h3").innerText
          : "منتج";

        // Some cards use h3, some might use different. Let's make sure:
        if (
          !productCard.querySelector("h3") &&
          productCard.querySelector("h2")
        ) {
          name = productCard.querySelector("h2").innerText;
        }

        let priceText = productCard.querySelector(".new-price-orange")
          ? productCard.querySelector(".new-price-orange").innerText
          : "";

        // Convert Arabic numbers to English numbers
        const arabicNumbers = [
          "٠",
          "١",
          "٢",
          "٣",
          "٤",
          "٥",
          "٦",
          "٧",
          "٨",
          "٩",
        ];
        for (let i = 0; i < 10; i++) {
          priceText = priceText.split(arabicNumbers[i]).join(i.toString());
        }

        // Clean price text to get number
        let price = parseFloat(priceText.replace(/[^\d.]/g, ""));
        if (isNaN(price)) price = 0;

        let imgSrc = productCard.querySelector("img")
          ? productCard.querySelector("img").src
          : "";

        // Add to cart array
        const existingItem = cart.find((item) => item.name === name);
        let currentAddedQuantity = existingItem ? existingItem.quantity : 0;

        // Get available stock
        let availableStock = null;
        try {
          if (window.firebaseDb) {
            const { collection, getDocs, query, where } = window.firestore;
            const q = query(
              collection(window.firebaseDb, "products"),
              where("name", "==", name),
            );
            const snapshot = await getDocs(q);
            if (!snapshot.empty) {
              availableStock = parseInt(snapshot.docs[0].data().quantity) || 0;
            }
          }
        } catch (err) {
          console.error("Failed to fetch product stock", err);
        }

        // Fallback to local customProducts if not found in Firestore
        if (availableStock === null) {
          const customProducts = JSON.parse(
            localStorage.getItem("customProducts") || "[]",
          );
          const customProduct = customProducts.find((p) => p.name === name);
          if (customProduct) {
            availableStock = parseInt(customProduct.quantity) || 0;
          }
        }

        if (availableStock !== null) {
          if (currentAddedQuantity >= availableStock) {
            window.showAlert("عذراً، لا توجد كمية كافية في المخزون من هذا المنتج!");
            return; // Prevent adding
          }
        }

        if (existingItem) {
          existingItem.quantity += 1;
        } else {
          cart.push({ name, price, imgSrc, quantity: 1 });
        }

        // Save to local storage
        localStorage.setItem("cartItems", JSON.stringify(cart));

        // Update counter
        updateCartCounter();

        // Show basic visual feedback
        const originalText = btn.innerHTML;
        btn.innerHTML = '<i class="fa-solid fa-check"></i> تمت الاضافة';
        btn.style.backgroundColor = "#2ecc71";
        setTimeout(() => {
          btn.innerHTML = originalText;
          btn.style.backgroundColor = "";
        }, 2000);
      }
    }
  });

  // Render Cart Page
  const cartItemsContainer = document.getElementById("cartItemsContainer");
  if (cartItemsContainer) {
    renderCartPage();
  }

  function renderCartPage() {
    cartItemsContainer.innerHTML = "";
    if (cart.length === 0) {
      cartItemsContainer.innerHTML =
        '<p class="empty-cart-msg">السلة فارغة حالياً. <a href="shop.html">تصفح المنتجات</a></p>';
      document.getElementById("subtotalPrice").innerText = "0 ريال";
      document.getElementById("totalPrice").innerText = "0 ريال";
      return;
    }

    let subtotal = 0;
    cart.forEach((item, index) => {
      const itemTotal = item.price * item.quantity;
      subtotal += itemTotal;

      const cartItemHTML = `
                <div class="cart-item">
                    <img src="${item.imgSrc}" alt="${item.name}" class="cart-item-img">
                    <div class="cart-item-details">
                        <h4>${item.name}</h4>
                        <div class="cart-item-price">${item.price} ريال</div>
                    </div>
                    <div class="cart-item-quantity">
                        <button class="qty-btn desc-qty" data-index="${index}">-</button>
                        <input type="text" value="${item.quantity}" readonly>
                        <button class="qty-btn inc-qty" data-index="${index}">+</button>
                    </div>
                    <div class="cart-item-total">
                        ${itemTotal} ريال
                    </div>
                    <button class="remove-item-btn" data-index="${index}"><i class="fa-solid fa-trash"></i></button>
                </div>
            `;
      cartItemsContainer.insertAdjacentHTML("beforeend", cartItemHTML);
    });

    const total = subtotal;

    document.getElementById("subtotalPrice").innerText =
      `${subtotal.toFixed(2)} ريال`;
    document.getElementById("totalPrice").innerText =
      `${total.toFixed(2)} ريال`;

    attachCartListeners();

    const checkoutBtn = document.querySelector(".checkout-btn");
    if (checkoutBtn) {
      checkoutBtn.addEventListener("click", function () {
        window.location.href = "checkout.html";
      });
    }
  }

  function attachCartListeners() {
    const descBtns = document.querySelectorAll(".desc-qty");
    const incBtns = document.querySelectorAll(".inc-qty");
    const removeBtns = document.querySelectorAll(".remove-item-btn");

    descBtns.forEach((btn) => {
      btn.addEventListener("click", function () {
        const idx = parseInt(this.getAttribute("data-index"));
        if (cart[idx].quantity > 1) {
          cart[idx].quantity -= 1;
          updateCartState();
        }
      });
    });

    incBtns.forEach((btn) => {
      btn.addEventListener("click", async function () {
        const idx = parseInt(this.getAttribute("data-index"));
        const item = cart[idx];

        // Get available stock
        let availableStock = null;
        try {
          if (window.firebaseDb) {
            const { collection, getDocs, query, where } = window.firestore;
            const q = query(
              collection(window.firebaseDb, "products"),
              where("name", "==", item.name),
            );
            const snapshot = await getDocs(q);
            if (!snapshot.empty) {
              availableStock = parseInt(snapshot.docs[0].data().quantity) || 0;
            }
          }
        } catch (err) {
          console.error("Failed to fetch product stock", err);
        }

        if (availableStock === null) {
          const customProducts = JSON.parse(
            localStorage.getItem("customProducts") || "[]",
          );
          const customProduct = customProducts.find(
            (p) => p.name === item.name,
          );
          if (customProduct) {
            availableStock = parseInt(customProduct.quantity) || 0;
          }
        }

        if (availableStock !== null) {
          if (item.quantity >= availableStock) {
            window.showAlert("عذراً، لا توجد كمية كافية في المخزون من هذا المنتج!");
            return; // Prevent adding
          }
        }

        cart[idx].quantity += 1;
        updateCartState();
      });
    });

    removeBtns.forEach((btn) => {
      btn.addEventListener("click", function () {
        const idx = parseInt(this.getAttribute("data-index"));
        cart.splice(idx, 1);
        updateCartState();
      });
    });
  }

  function updateCartState() {
    localStorage.setItem("cartItems", JSON.stringify(cart));
    updateCartCounter();
    renderCartPage();
  }

  // Render Checkout Page
  const checkoutItemsContainer = document.getElementById(
    "checkoutItemsContainer",
  );
  if (checkoutItemsContainer) {
    renderCheckoutPage();
  }

  function renderCheckoutPage() {
    checkoutItemsContainer.innerHTML = "";
    if (cart.length === 0) {
      checkoutItemsContainer.innerHTML =
        '<p class="empty-cart-msg">لا يوجد منتجات للدفع. <a href="shop.html">تصفح المنتجات</a></p>';
      const placeOrderBtn = document.querySelector(".place-order-btn");
      if (placeOrderBtn) placeOrderBtn.disabled = true;
      return;
    }

    let subtotal = 0;
    cart.forEach((item) => {
      const itemTotal = item.price * item.quantity;
      subtotal += itemTotal;

      const checkoutItemHTML = `
                <div class="checkout-item">
                    <img src="${item.imgSrc}" alt="${item.name}" class="checkout-item-img">
                    <div class="checkout-item-info">
                        <h4>${item.name}</h4>
                        <span>الكمية: ${item.quantity}</span>
                    </div>
                    <div class="checkout-item-price">${itemTotal} ريال</div>
                </div>
            `;
      checkoutItemsContainer.insertAdjacentHTML("beforeend", checkoutItemHTML);
    });

    const total = subtotal;

    document.getElementById("checkoutSubtotal").innerText =
      `${subtotal.toFixed(2)} ريال`;
    document.getElementById("checkoutTotal").innerText =
      `${total.toFixed(2)} ريال`;

    const checkoutForm = document.getElementById("checkoutForm");
    if (checkoutForm) {
      const paymentRadios = document.querySelectorAll('input[name="payment"]');
      const creditCardDetails = document.getElementById("creditCardDetails");

      paymentRadios.forEach((radio) => {
        radio.addEventListener("change", function () {
          if (this.value === "card") {
            creditCardDetails.style.display = "block";
            document
              .getElementById("cardName")
              .setAttribute("required", "true");
            document
              .getElementById("cardNumber")
              .setAttribute("required", "true");
            document
              .getElementById("cardExpiry")
              .setAttribute("required", "true");
            document.getElementById("cardCvv").setAttribute("required", "true");
          } else {
            creditCardDetails.style.display = "none";
            document.getElementById("cardName").removeAttribute("required");
            document.getElementById("cardNumber").removeAttribute("required");
            document.getElementById("cardExpiry").removeAttribute("required");
            document.getElementById("cardCvv").removeAttribute("required");
          }
        });
      });

      checkoutForm.addEventListener("submit", async function (e) {
        e.preventDefault();

        if (!localStorage.getItem("currentUser")) {
          window.showAlertAndRedirect("يرجى تسجيل الدخول أولاً لإتمام الطلب.", "login.html");
          return;
        }

        // Construct the order object
        const fullName = document.getElementById("fullName").value;
        const email = document.getElementById("email").value;
        const phone = document.getElementById("phone").value;
        const address = document.getElementById("address").value;
        const orderId = "ORD-" + Math.floor(1000 + Math.random() * 9000);

        const newOrder = {
          id: orderId,
          date: new Date().toISOString().split("T")[0],
          customer: {
            name: fullName,
            email: email,
            phone: phone,
            address: address,
          },
          items: [...cart],
          total: total,
          status: "new", // new, processing, shipped, completed, cancelled
        };

        // Add to orders in Firestore
        try {
          if (window.firestore && window.firebaseDb) {
            const { doc, setDoc } = window.firestore;
            await setDoc(doc(window.firebaseDb, "orders", orderId), newOrder);
          }
        } catch (err) {
          console.error("Failed to add order to Firestore", err);
        }

        // Keep local storage for backwards compatibility if needed, or replace
        const orders = JSON.parse(localStorage.getItem("orders") || "[]");
        orders.push(newOrder);
        localStorage.setItem("orders", JSON.stringify(orders));

        window.showAlert(
          "تم استلام طلبك بنجاح! سيتم التواصل معك قريباً. رقم الطلب: " +
            orderId,
        );

        // Subtract purchased quantities from Firestore and customProducts
        try {
          if (window.firebaseDb && cart.length > 0) {
            const { collection, getDocs, query, where, updateDoc } =
              window.firestore;
            for (let cartItem of cart) {
              const q = query(
                collection(window.firebaseDb, "products"),
                where("name", "==", cartItem.name),
              );
              const snapshot = await getDocs(q);
              if (!snapshot.empty) {
                const docRef = snapshot.docs[0].ref;
                const data = snapshot.docs[0].data();
                const newQty = Math.max(
                  0,
                  (parseInt(data.quantity) || 1) - cartItem.quantity,
                );
                await updateDoc(docRef, { quantity: newQty });
              }
            }
          }
        } catch (err) {
          console.error("Failed to update product stock in Firestore", err);
        }

        const customProducts = JSON.parse(
          localStorage.getItem("customProducts") || "[]",
        );
        if (customProducts.length > 0 && cart.length > 0) {
          cart.forEach((cartItem) => {
            const productIndex = customProducts.findIndex(
              (p) => p.name === cartItem.name,
            );
            if (productIndex !== -1) {
              customProducts[productIndex].quantity = Math.max(
                0,
                (parseInt(customProducts[productIndex].quantity) || 1) -
                  cartItem.quantity,
              );
            }
          });
          localStorage.setItem(
            "customProducts",
            JSON.stringify(customProducts),
          );
        }

        // Clear cart
        cart = [];
        localStorage.removeItem("cartItems");
        updateCartCounter();
        window.location.href = "index.html";
      });
    }
  }

  // Handle Contact Us Form
  const contactUsForm = document.getElementById("contactUsForm");
  if (contactUsForm) {
    // Custom Select Logic
    const customSelect = document.getElementById("subjectCustomSelect");
    if (customSelect) {
      const trigger = customSelect.querySelector(".select-trigger");
      const options = customSelect.querySelectorAll(".custom-option");
      const hiddenInput = document.getElementById("subject");
      const subjectText = document.getElementById("subjectText");

      trigger.addEventListener("click", function () {
        customSelect.classList.toggle("open");
      });

      options.forEach((option) => {
        option.addEventListener("click", function () {
          options.forEach((opt) => opt.classList.remove("selected"));
          this.classList.add("selected");
          const value = this.getAttribute("data-value");
          const text = this.textContent;
          hiddenInput.value = value;
          subjectText.textContent = text;
          customSelect.classList.remove("open");
        });
      });

      // Close on click outside
      window.addEventListener("click", function (e) {
        if (!customSelect.contains(e.target)) {
          customSelect.classList.remove("open");
        }
      });
    }

    contactUsForm.addEventListener("submit", async function (e) {
      e.preventDefault();

      const name = document.getElementById("name").value;
      const email = document.getElementById("email").value;
      const phone = document.getElementById("phone").value;
      const subject = document.getElementById("subject").value;

      if (!subject) {
        window.showAlert("الرجاء اختيار الموضوع.");
        return;
      }

      const message = document.getElementById("message").value;

      const newMessage = {
        name: name,
        email: email,
        phone: phone,
        subject: subject,
        message: message,
        createdAt: Date.now(),
        date: new Date().toLocaleDateString("ar-SA"),
      };

      try {
        const { collection, addDoc } = window.firestore;
        if (subject === "comment") {
          await addDoc(collection(window.firebaseDb, "customerFeedback"), newMessage);
          if (typeof showMessage === 'function') {
            showMessage("contactMessageBox", "تم إرسال تعليقك بنجاح. شكراً لك!", "success");
          } else {
            window.showAlert("تم إرسال تعليقك بنجاح. شكراً لك!");
          }
        } else if (subject === "help") {
          await addDoc(collection(window.firebaseDb, "customerSupport"), newMessage);
          if (typeof showMessage === 'function') {
            showMessage("contactMessageBox", "تم إرسال طلب المساعدة بنجاح. سيتواصل معك فريق الدعم قريباً.", "success");
          } else {
             window.showAlert("تم إرسال طلب المساعدة بنجاح. سيتواصل معك فريق الدعم قريباً.");
          }
        }

        contactUsForm.reset();
        if (customSelect) {
          document.getElementById("subjectText").textContent = "اختر الموضوع";
          document.getElementById("subject").value = "";
          customSelect
            .querySelectorAll(".custom-option")
            .forEach((opt) => opt.classList.remove("selected"));
        }
      } catch (error) {
        console.error("Error adding message: ", error);
        if (typeof showMessage === 'function') {
            showMessage("contactMessageBox", "حدث خطأ أثناء إرسال الرسالة. يرجى المحاولة مرة أخرى.", "error");
        } else {
             window.showAlert("حدث خطأ أثناء إرسال الرسالة. يرجى المحاولة مرة أخرى.");
        }
      }
    });
  }

  // Global Search Logic
  const searchBars = document.querySelectorAll(".search-bar");
  searchBars.forEach((bar) => {
    const input = bar.querySelector("input");
    const btn = bar.querySelector("button");
    if (!input) return;

    function performSearch() {
      const query = input.value.trim();
      if (!query) {
        // If empty search on shop, reset
        if (window.location.pathname.endsWith("shop.html")) {
          document.querySelectorAll(".product-card").forEach((c) => {
            const isDeleted =
              c.style.display === "none" && !c.classList.contains("filtered"); // rudimentary check
            // better to just click 'all'
            const allBtn = document.querySelector(
              '.filter-box[data-filter="all"]',
            );
            if (allBtn) allBtn.click();
          });
          const newUrl = new URL(window.location);
          newUrl.searchParams.delete("search");
          window.history.pushState({}, "", newUrl);
        }
        return;
      }

      // If we are on shop.html, filter immediately
      if (
        window.location.pathname.endsWith("shop.html") ||
        window.location.pathname === "/" ||
        window.location.pathname === ""
      ) {
        // shop.html
        const products = document.querySelectorAll(".product-card");
        let foundAny = false;
        products.forEach((card) => {
          const titleEl =
            card.querySelector("h3") || card.querySelector(".product-title");
          const title = titleEl ? titleEl.textContent : "";
          if (title.toLowerCase().includes(query.toLowerCase())) {
            card.style.display = "block";
            foundAny = true;
          } else {
            card.style.display = "none";
          }
        });

        // Update URL to reflect search without reloading
        const newUrl = new URL(window.location);
        newUrl.searchParams.set("search", query);
        window.history.pushState({}, "", newUrl);

        // Also reset category filters if we search
        document
          .querySelectorAll(".filter-box")
          .forEach((b) => b.classList.remove("active"));
      } else {
        // Redirect to shop.html with query
        window.location.href = `shop.html?search=${encodeURIComponent(query)}`;
      }
    }

    input.addEventListener("keypress", (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        performSearch();
      }
    });

    input.addEventListener("input", () => {
      if (
        window.location.pathname.endsWith("shop.html") ||
        window.location.pathname === "/" ||
        window.location.pathname === ""
      ) {
        performSearch();
      }
    });

    if (btn) {
      btn.addEventListener("click", performSearch);
    }
  });

  // Check if there is a search query in URL on load (for shop.html)
  if (
    window.location.pathname.endsWith("shop.html") ||
    window.location.pathname === "/" ||
    window.location.pathname === ""
  ) {
    const urlParams = new URLSearchParams(window.location.search);
    const searchQuery = urlParams.get("search");
    if (searchQuery) {
      // Need to wait slightly for custom products to load
      setTimeout(() => {
        const searchInput = document.querySelector(".search-bar input");
        if (searchInput) searchInput.value = searchQuery;

        const products = document.querySelectorAll(".product-card");
        products.forEach((card) => {
          const titleEl =
            card.querySelector("h3") || card.querySelector(".product-title");
          const title = titleEl ? titleEl.textContent : "";
          if (title.toLowerCase().includes(searchQuery.toLowerCase())) {
            card.style.display = "block";
          } else {
            card.style.display = "none";
          }
        });
      }, 300); // Give time for custom products to render
    }
  }

  // ==========================================
  // --- Ratings & Product Modal System ---
  // ==========================================

  // Create Modal HTML
  const modalHTML = `
    <div id="productModal" class="modal-overlay">
        <div class="product-modal">
            <span class="close-modal" id="closeProductModal">&times;</span>
            <img src="" alt="" class="modal-product-img" id="modalImg">
            <h2 class="modal-product-title" id="modalTitle"></h2>
            
            <div class="modal-rating-details">
                <div class="modal-average" id="modalAvg">4.5</div>
                <div class="modal-stars" id="modalStars">★★★★☆</div>
                <div class="modal-reviews-count" id="modalCount">(0 تقييم)</div>
            </div>
            
            <button class="rate-btn" id="openRateInputBtn">أضف تقييمك</button>
            
            <div class="rating-input-container" id="rateInputContainer">
                <div class="rating-input-stars" id="rateStarsInput">
                    <i class="fa-solid fa-star" data-value="5"></i>
                    <i class="fa-solid fa-star" data-value="4"></i>
                    <i class="fa-solid fa-star" data-value="3"></i>
                    <i class="fa-solid fa-star" data-value="2"></i>
                    <i class="fa-solid fa-star" data-value="1"></i>
                </div>
                <button class="submit-rate-btn" id="submitRateBtn">تأكيد التقييم</button>
            </div>
        </div>
    </div>`;
  document.body.insertAdjacentHTML("beforeend", modalHTML);

  const productModal = document.getElementById("productModal");
  const closeProductModal = document.getElementById("closeProductModal");
  const openRateInputBtn = document.getElementById("openRateInputBtn");
  const rateInputContainer = document.getElementById("rateInputContainer");
  const rateStarsInput = document.querySelectorAll("#rateStarsInput i");
  const submitRateBtn = document.getElementById("submitRateBtn");

  let currentRatingValue = 0;
  let currentModalProductName = "";

  // Load Ratings Object
  function getRatingsObj() {
    return JSON.parse(localStorage.getItem("productRatings") || "{}");
  }

  function saveRatingsObj(obj) {
    localStorage.setItem("productRatings", JSON.stringify(obj));
  }

  function getProductRating(name) {
    const ratings = getRatingsObj();
    if (ratings[name]) {
      return ratings[name];
    }
    // Generate random fake rating
    const fakeAvg = (Math.random() * (5 - 3.5) + 3.5).toFixed(1); // between 3.5 and 5.0
    const fakeCount = Math.floor(Math.random() * 100) + 10;
    const newRating = {
      average: parseFloat(fakeAvg),
      count: fakeCount,
      raters: [],
    };

    ratings[name] = newRating;
    saveRatingsObj(ratings);
    return newRating;
  }

  function generateStarsHTML(average) {
    const fullStars = Math.floor(average);
    const hasHalf = average - fullStars >= 0.5;
    let html = "";
    for (let i = 1; i <= 5; i++) {
      if (i <= fullStars) {
        html += "★";
      } else if (i === fullStars + 1 && hasHalf) {
        // we can just use a full star or half star char, simple star is fine for now
        html += "★";
      } else {
        html += "☆";
      }
    }
    return html;
  }

  function renderRatingsOnCards() {
    const cards = document.querySelectorAll(".product-card, .prodect-item");
    cards.forEach((card) => {
      const titleEl =
        card.querySelector("h3") || card.querySelector(".product-title");
      if (!titleEl) return;
      const name = titleEl.textContent.trim();
      const ratingData = getProductRating(name);

      // Remove old rating div if exists
      const oldRating = card.querySelector(".product-rating");
      if (oldRating) {
        oldRating.remove();
      }

      const ratingHtml = `
            <div class="product-rating">
                <span class="stars">${generateStarsHTML(ratingData.average)}</span>
                <span class="rating-text">(${ratingData.count} تقييم)</span>
            </div>`;

      // Insert under the title
      titleEl.insertAdjacentHTML("afterend", ratingHtml);
    });
  }

  // Call once to render fake/real ratings
  setTimeout(renderRatingsOnCards, 400); // give time for dynamic products

  // Modal behavior
  document.body.addEventListener("click", function (e) {
    // Open Modal
    const card =
      e.target.closest(".product-card") || e.target.closest(".prodect-item");
    // Do not open modal if we clicked on buy/wishlist buttons
    if (
      card &&
      !e.target.closest(".buy-btn") &&
      !e.target.closest(".wishlist-btn") &&
      !e.target.closest(".add-to-cart-btn")
    ) {
      e.preventDefault();

      const titleEl =
        card.querySelector("h3") || card.querySelector(".product-title");
      if (!titleEl) return;

      const name = titleEl.textContent.trim();
      const imgEl = card.querySelector("img");
      const imgSrc = imgEl ? imgEl.src : "";

      const ratingData = getProductRating(name);

      currentModalProductName = name;

      document.getElementById("modalImg").src = imgSrc;
      document.getElementById("modalTitle").textContent = name;
      document.getElementById("modalAvg").textContent =
        ratingData.average.toFixed(1) + " من 5";
      document.getElementById("modalStars").textContent = generateStarsHTML(
        ratingData.average,
      );
      document.getElementById("modalCount").textContent =
        `(${ratingData.count} تقييم)`;

      rateInputContainer.style.display = "none";
      currentRatingValue = 0;
      rateStarsInput.forEach((s) => s.classList.remove("active"));

      // Allow rating only if logged in and haven't rated
      const currentUserStr = localStorage.getItem("currentUser");
      let hasRated = false;
      if (currentUserStr) {
        const currentUser = JSON.parse(currentUserStr);
        const userEmail = currentUser.email || "";
        if (ratingData.raters && ratingData.raters.includes(userEmail)) {
          hasRated = true;
        }
      }
      if (hasRated) {
        document.getElementById("openRateInputBtn").style.display = "none";
      } else {
        document.getElementById("openRateInputBtn").style.display =
          "inline-block";
      }

      productModal.style.display = "flex";
      // slight delay for transition
      setTimeout(() => productModal.classList.add("show"), 10);
    }
  });

  closeProductModal.addEventListener("click", () => {
    productModal.classList.remove("show");
    setTimeout(() => {
      productModal.style.display = "none";
    }, 300);
  });

  openRateInputBtn.addEventListener("click", () => {
    const currentUserStr = localStorage.getItem("currentUser");
    if (!currentUserStr) {
      window.showAlertAndRedirect("يجب تسجيل الدخول أولاً لتقييم المنتج.", "login.html");
      return;
    }

    const currentUser = JSON.parse(currentUserStr);
    const userEmail = currentUser.email || "";

    const ratings = getRatingsObj();
    const currentData = ratings[currentModalProductName];

    if (
      currentData &&
      currentData.raters &&
      currentData.raters.includes(userEmail)
    ) {
      window.showAlert("لقد قمت بتقييم هذا المنتج مسبقاً.");
      return;
    }

    rateInputContainer.style.display = "flex";
    openRateInputBtn.style.display = "none";
  });

  rateStarsInput.forEach((star) => {
    star.addEventListener("click", function () {
      currentRatingValue = parseInt(this.getAttribute("data-value"));
      rateStarsInput.forEach((s) => {
        if (parseInt(s.getAttribute("data-value")) <= currentRatingValue) {
          s.classList.add("active");
        } else {
          s.classList.remove("active");
        }
      });
    });
  });

  submitRateBtn.addEventListener("click", () => {
    if (currentRatingValue === 0) {
      window.showAlert("يرجى اختيار عدد النجوم للتقييم.");
      return;
    }

    const currentUserStr = localStorage.getItem("currentUser");
    if (!currentUserStr) return;
    const currentUser = JSON.parse(currentUserStr);
    const userEmail = currentUser.email || "";

    const ratings = getRatingsObj();
    let currentData = ratings[currentModalProductName];

    if (currentData) {
      if (currentData.raters && currentData.raters.includes(userEmail)) {
        window.showAlert("لقد قمت بتقييم هذا المنتج مسبقاً.");
        return;
      }
      const totalScore =
        currentData.average * currentData.count + currentRatingValue;
      currentData.count += 1;
      currentData.average = parseFloat(
        (totalScore / currentData.count).toFixed(1),
      );
      if (!currentData.raters) currentData.raters = [];
      currentData.raters.push(userEmail);
    } else {
      currentData = {
        average: currentRatingValue,
        count: 1,
        raters: [userEmail],
      };
    }

    ratings[currentModalProductName] = currentData;
    saveRatingsObj(ratings);

    // Re-render
    renderRatingsOnCards();

    // Update modal info
    document.getElementById("modalAvg").textContent =
      currentData.average.toFixed(1) + " من 5";
    document.getElementById("modalStars").textContent = generateStarsHTML(
      currentData.average,
    );
    document.getElementById("modalCount").textContent =
      `(${currentData.count} تقييم)`;

    rateInputContainer.style.display = "none";

    window.showAlert("شكراً لك! تم إضافة تقييمك بنجاح.");
  });
});
