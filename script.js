function toEnglishDigits(value) {
    if (!value) return '';
    const faDigits = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];
    const enDigits = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9'];
    for (let i = 0; i < faDigits.length; i++) {
        value = value.toString().replace(new RegExp(faDigits[i], 'g'), enDigits[i]);
    }
    return value;
}

function parsePrice(value) {
    let cleanValue = toEnglishDigits(value).replace(/,/g, '').replace('تومان', '').trim();
    return parseFloat(cleanValue) || 0;
}

function getCart() {
    return JSON.parse(localStorage.getItem('cart')) || [];
}

function saveCart(cart) {
    localStorage.setItem('cart', JSON.stringify(cart));
    updateCartCount();
}

function updateCartCount() {
    const cart = getCart();
    const cartCountElement = document.getElementById('cartCount');
    if (cartCountElement) {
        cartCountElement.textContent = cart.length;
    }
}

function addToCartButtons() {
    const buttons = document.querySelectorAll('.add-to-cart');
    buttons.forEach(button => {
        button.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();

            const card = button.closest('.product-card');
            if (!card) return;

            const id = card.getAttribute('data-id');
            const title = card.getAttribute('data-title');
            const priceStr = card.querySelector('.price')?.textContent || card.querySelector('.product-price')?.textContent;
            const image = card.querySelector('img')?.getAttribute('src');
            const price = parsePrice(priceStr);

            if (!id || !title || !priceStr || !image || !price) {
                return;
            }

            let cart = getCart();
            const existingItemIndex = cart.findIndex(item => item.id === id);

            if (existingItemIndex > -1) {
                cart[existingItemIndex].quantity += 1;
            } else {
                cart.push({ id, title, price, image, quantity: 1 });
            }
            saveCart(cart);
            showSuccessMessage(`${title} به سبد خرید اضافه شد!`);
        });
    });
}


function initDetailAddToCart() {
    const detailAddBtn = document.querySelector('.add-to-cart-big');
    if (!detailAddBtn) return;

    detailAddBtn.addEventListener('click', (e) => {
        e.preventDefault();
        const container = document.querySelector('.product-page');
        if (!container) return;

        const id = container.getAttribute('data-id');
        const title = container.getAttribute('data-title');
        const price = parseFloat(container.getAttribute('data-price'));
        const image = container.getAttribute('data-image');

        if (!id || !title || !price || !image) {
            return;
        }

        let cart = getCart();
        const existingItemIndex = cart.findIndex(item => item.id === id);

        if (existingItemIndex > -1) {
            cart[existingItemIndex].quantity += 1;
        } else {
            cart.push({ id, title, price, image, quantity: 1 });
        }
        saveCart(cart);
        showSuccessMessage(`${title} به سبد خرید اضافه شد!`);
    });
}

function renderCart() {
    const cartItemsContainer = document.getElementById('cart-items');
    if (!cartItemsContainer) return;

    const cart = getCart();
    cartItemsContainer.innerHTML = '';

    if (cart.length === 0) {
        cartItemsContainer.innerHTML = '<p>سبد خرید شما خالی است.</p>';
        updateCartTotal();
        return;
    }

    cart.forEach((item, index) => {
        const itemElement = document.createElement('div');
        itemElement.classList.add('cart-item');
        itemElement.innerHTML = `
            <img src="${item.image}" alt="${item.title}" width="50">
            <div>
                <h4>${item.title}</h4>
                <p>${(item.price * item.quantity).toLocaleString()} تومان</p>
            </div>
            <div class="quantity-control">
                <button class="change-quantity" data-index="${index}" data-change="-1">-</button>
                <span>${item.quantity}</span>
                <button class="change-quantity" data-index="${index}" data-change="1">+</button>
            </div>
            <button class="remove-item" data-index="${index}">✖</button>
        `;
        cartItemsContainer.appendChild(itemElement);
    });

    document.querySelectorAll('.remove-item').forEach(button => {
        button.addEventListener('click', (e) => {
            const index = parseInt(e.target.getAttribute('data-index'));
            removeItem(index);
        });
    });

    document.querySelectorAll('.change-quantity').forEach(button => {
        button.addEventListener('click', (e) => {
            const index = parseInt(e.target.getAttribute('data-index'));
            const change = parseInt(e.target.getAttribute('data-change'));
            changeQuantity(index, change);
        });
    });
    updateCartTotal();
}

function removeItem(index) {
    let cart = getCart();
    cart.splice(index, 1);
    saveCart(cart);
    renderCart();
}

function changeQuantity(index, change) {
    let cart = getCart();
    if (cart[index]) {
        cart[index].quantity += change;
        if (cart[index].quantity <= 0) {
            removeItem(index);
        } else {
            saveCart(cart);
            renderCart();
        }
    }
}

let modal = document.getElementById('authModal');
let openBtn = document.getElementById('openAuthModal');
let closeBtn = modal?.querySelector('#closeAuthModal');
let regSec = document.getElementById('registerSection');
let logSec = document.getElementById('loginSection');
let closeSymbol = modal?.querySelector('.close-auth-modal');

let initialRegisterHTML = regSec ? regSec.innerHTML : '';
let initialLoginHTML = logSec ? logSec.innerHTML : '';

function clearAllForms() {
    const regMobileInput = document.querySelector('#regMobile');
    if (regMobileInput) regMobileInput.value = '';
    const regContinueBtn = document.querySelector('#regContinueBtn');
    if (regContinueBtn) {
        regContinueBtn.disabled = true;
        regContinueBtn.textContent = 'تایید';
    }
    const mobileError = document.getElementById('mobileError');
    if (mobileError) mobileError.style.display = 'none';

    const loginUsernameInput = document.querySelector('#loginUsername');
    if (loginUsernameInput) loginUsernameInput.value = '';
    const loginPasswordInput = document.querySelector('#loginPassword');
    if (loginPasswordInput) loginPasswordInput.value = '';
    const usernameFeedback = document.getElementById('usernameFeedback');
    if (usernameFeedback) usernameFeedback.textContent = '';
    const strengthContainer = document.getElementById('strengthContainer');
    if (strengthContainer) strengthContainer.style.display = 'none';
    const strengthBar = document.getElementById('strengthBar');
    if (strengthBar) strengthBar.style.width = '0%';
    const strengthText = document.getElementById('strengthText');
    if (strengthText) strengthText.textContent = '';
    const passwordHints = document.getElementById('passwordHints');
    if (passwordHints) passwordHints.textContent = '';

    const authSuccessBox = modal?.querySelector('.auth-success-box');
    if (authSuccessBox) authSuccessBox.remove();
}

function openModal() {
    const successPanel = document.getElementById('successPanel');
    const registerSection = document.getElementById('registerSection');
    const loginSection = document.getElementById('loginSection');
    const closeAuthModal = document.getElementById('closeAuthModal');

    if (successPanel) successPanel.style.display = 'none';
    if (registerSection) registerSection.style.display = 'block';
    if (loginSection) loginSection.style.display = 'none';
    if (closeAuthModal) closeAuthModal.style.display = 'block';
    if (modal) modal.style.display = 'flex';
    document.body.classList.add('modal-open');
    clearAllForms();
}

function closeModal() {
    if (modal) modal.style.display = 'none';
    document.body.classList.remove('modal-open');
}

function attachAuthEvents() {
    if (openBtn) {
        openBtn.addEventListener('click', openModal);
    }

    if (closeBtn) {
        closeBtn.addEventListener('click', closeModal);
    }
    if (closeSymbol) {
        closeSymbol.addEventListener('click', closeModal);
    }

    if (modal) {
        const switchToLoginLink = modal.querySelector('#switchToLogin');
        const switchToRegisterLink = modal.querySelector('#switchToRegister');

        if (switchToLoginLink) {
            switchToLoginLink.addEventListener('click', (e) => {
                e.preventDefault();
                if (regSec && logSec) {
                    regSec.style.display = 'none';
                    logSec.style.display = 'block';
                    clearAllForms();
                }
            });
        }
        if (switchToRegisterLink) {
            switchToRegisterLink.addEventListener('click', (e) => {
                e.preventDefault();
                if (regSec && logSec) {
                    logSec.style.display = 'none';
                    regSec.style.display = 'block';
                    clearAllForms();
                }
            });
        }

        const regMobileInput = document.querySelector('#regMobile');
        const regContinueBtn = document.querySelector('#regContinueBtn');
        const mobileError = document.getElementById('mobileError');
        const mobileRegex = /^09\d{9}$/;

        if (regMobileInput && regContinueBtn && mobileError) {
            regMobileInput.addEventListener('input', () => {
                const value = regMobileInput.value.trim();
                if (mobileRegex.test(value)) {
                    regContinueBtn.disabled = false;
                    regContinueBtn.textContent = 'ادامه';
                    mobileError.style.display = 'none';
                } else {
                    regContinueBtn.disabled = true;
                    regContinueBtn.textContent = 'تایید';
                    mobileError.style.display = 'block';
                }
            });

            regContinueBtn.addEventListener('click', () => {
                showSuccessPanel('تایید شماره', 'ثبت‌نام شما با موفقیت انجام شد!');
            });
        }

        const loginUsernameInput = document.querySelector('#loginUsername');
        const usernameFeedback = document.getElementById('usernameFeedback');
        const englishAlphabetRegex = /[a-zA-Z]/;
        const numericRegex = /^[0-9_]+$/;

        if (loginUsernameInput && usernameFeedback) {
            loginUsernameInput.addEventListener('input', () => {
                const val = loginUsernameInput.value;
                let cleanedVal = val.replace(/[^a-zA-Z0-9_]/g, '');
                if (val !== cleanedVal) {
                    loginUsernameInput.value = cleanedVal;
                    usernameFeedback.textContent = '❌ کاراکترهای غیرمجاز حذف شد.';
                    usernameFeedback.style.color = 'orange';
                } else {
                    usernameFeedback.textContent = '';
                    usernameFeedback.style.color = 'red';
                }

                if (cleanedVal.length === 0) {
                    usernameFeedback.textContent = '❌ نام کاربری را وارد کنید';
                } else if (numericRegex.test(cleanedVal)) {
                    usernameFeedback.textContent = '❌ نام کاربری نباید فقط شامل عدد باشد';
                } else if (!englishAlphabetRegex.test(cleanedVal)) {
                    usernameFeedback.textContent = '❌ نام کاربری باید شامل حداقل یک حرف انگلیسی باشد';
                } else {
                    usernameFeedback.textContent = '✅ نام کاربری معتبر است';
                    usernameFeedback.style.color = 'green';
                }
            });
        }

        const loginPasswordInput = document.querySelector('#loginPassword');
        const strengthBar = document.getElementById('strengthBar');
        const strengthText = document.getElementById('strengthText');
        const strengthContainer = document.getElementById('strengthContainer');
        const passwordHints = document.getElementById('passwordHints');

        if (loginPasswordInput && strengthBar && strengthText && strengthContainer && passwordHints) {
            loginPasswordInput.addEventListener('input', () => {
                const password = loginPasswordInput.value;
                let strength = 0;
                let hints = [];

                if (password.length >= 8) {
                    strength++;
                } else {
                    hints.push('حداقل ۸ کاراکتر');
                }
                if (/[A-Z]/.test(password)) {
                    strength++;
                } else {
                    hints.push('حداقل یک حرف بزرگ');
                }
                if (/[a-z]/.test(password)) {
                    strength++;
                } else {
                    hints.push('حداقل یک حرف کوچک');
                }
                if (/[0-9]/.test(password)) {
                    strength++;
                } else {
                    hints.push('حداقل یک عدد');
                }

                let barWidth = (strength / 4) * 100;
                strengthBar.style.width = `${barWidth}%`;
                strengthContainer.style.display = 'block';

                switch (strength) {
                    case 0:
                    case 1:
                        strengthText.textContent = 'ضعیف';
                        strengthBar.style.backgroundColor = '#e74c3c';
                        break;
                    case 2:
                        strengthText.textContent = 'متوسط';
                        strengthBar.style.backgroundColor = '#f39c12';
                        break;
                    case 3:
                        strengthText.textContent = 'قوی';
                        strengthBar.style.backgroundColor = '#f1c40f';
                        break;
                    case 4:
                        strengthText.textContent = 'بسیار قوی';
                        strengthBar.style.backgroundColor = '#2ecc71';
                        break;
                }
                passwordHints.textContent = hints.join(', ');
            });
        }

        const loginBtn = document.getElementById('loginBtn');
        if (loginBtn) {
            loginBtn.addEventListener('click', () => {
                const usernameInput = document.getElementById('loginUsername');
                const passwordInput = document.getElementById('loginPassword');
                const usernameFeedbackElem = document.getElementById('usernameFeedback');

                const username = usernameInput ? usernameInput.value.trim() : '';
                const password = passwordInput ? passwordInput.value : '';

                if (username.length === 0) {
                    if (usernameFeedbackElem) {
                        usernameFeedbackElem.textContent = '❌ نام کاربری را وارد کنید';
                        usernameFeedbackElem.style.color = 'red';
                    }
                    return;
                }
                if (/^[0-9_]+$/.test(username)) {
                    if (usernameFeedbackElem) {
                        usernameFeedbackElem.textContent = '❌ نام کاربری نباید فقط شامل عدد باشد';
                        usernameFeedbackElem.style.color = 'red';
                    }
                    return;
                }
                if (!/[a-zA-Z]/.test(username)) {
                    if (usernameFeedbackElem) {
                        usernameFeedbackElem.textContent = '❌ نام کاربری باید شامل حداقل یک حرف انگلیسی باشد';
                        usernameFeedbackElem.style.color = 'red';
                    }
                    return;
                }

                if (password.length === 0) {
                    alert('رمز عبور را وارد کنید!');
                    return;
                }

                showSuccessPanel('ورود شما با موقیت انجام شد', `کاربر گرامی ${username}،خوش آمدید`);
            });
        }
    }
}

function initializeHeroSlider() {
    const slides = document.querySelectorAll('#hero-slider .slide');
    if (!slides || slides.length === 0) return;

    let currentSlideIndex = 0;
    const slideInterval = 5000;

    slides[currentSlideIndex].classList.add('active');

    setInterval(() => {
        slides[currentSlideIndex].classList.remove('active');
        currentSlideIndex = (currentSlideIndex + 1) % slides.length;
        slides[currentSlideIndex].classList.add('active');
    }, slideInterval);
}

function initAuthModal() {
    modal = document.getElementById('authModal');
    openBtn = document.getElementById('openAuthModal');
    if (modal) {
        closeBtn = modal.querySelector('#closeAuthModal');
        regSec = document.getElementById('registerSection');
        logSec = document.getElementById('loginSection');
        closeSymbol = modal.querySelector('.close-auth-modal');
    }

    initialRegisterHTML = regSec ? regSec.innerHTML : '';
    initialLoginHTML = logSec ? logSec.innerHTML : '';

    attachAuthEvents();

    const closeSuccessBtn = document.getElementById('closeSuccessBtn');
    if (closeSuccessBtn) {
        closeSuccessBtn.addEventListener('click', function() {
            closeModal();

            const successPanel = document.getElementById('successPanel');
            const registerSection = document.getElementById('registerSection');
            const loginSection = document.getElementById('loginSection');
            const closeAuthModal = document.getElementById('closeAuthModal');

            if (successPanel) successPanel.style.display = 'none';
            if (registerSection) registerSection.style.display = 'block';
            if (loginSection) loginSection.style.display = 'none';
            if (closeAuthModal) closeAuthModal.style.display = 'block';
        });
    }
}

function updateCartTotal() {
    const totalElement = document.getElementById('cart-total');
    if (!totalElement) return;

    const cart = getCart();
    const total = cart.reduce((sum, item) => {
        return sum + (item.price * item.quantity);
    }, 0);
    totalElement.textContent = total.toLocaleString();
}


function setActiveCartIcon() {
    const cartBtn = document.getElementById("cartBtn");
    if (!cartBtn) return;

    if (window.location.pathname.includes("cart.html")) {
        cartBtn.classList.add("active");
    } else {
        cartBtn.classList.remove("active");
    }
}

function showSuccessMessage(message) {
    const existingMsg = document.getElementById("successMessage");
    if (existingMsg) {
        existingMsg.remove();
    }

    const msg = document.createElement("div");
    msg.id = "successMessage";
    msg.textContent = message;

    Object.assign(msg.style, {
        position: "fixed",
        bottom: "20px",
        right: "20px",
        backgroundColor: "#2ecc71",
        color: "#ffffff",
        padding: "12px 24px",
        borderRadius: "8px",
        boxShadow: "0 4px 15px rgba(0, 0, 0, 0.15)",
        zIndex: "99999",
        fontFamily: "inherit",
        direction: "rtl",
        fontSize: "14px",
        opacity: "0",
        transform: "translateY(20px)",
        transition: "all 0.4s ease"
    });

    document.body.appendChild(msg);

    setTimeout(() => {
        msg.style.opacity = "1";
        msg.style.transform = "translateY(0)";
    }, 10);

    setTimeout(() => {
        msg.style.opacity = "0";
        msg.style.transform = "translateY(20px)";
        setTimeout(() => {
            msg.remove();
        }, 400);
    }, 3000);
}

function showSuccessPanel(title, description) {
    const regSec = document.getElementById('registerSection');
    const logSec = document.getElementById('loginSection');
    const successPanel = document.getElementById('successPanel');
    const successTitle = document.getElementById('successTitle');
    const successDesc = document.getElementById('successDesc');
    const closeAuthModal = document.getElementById('closeAuthModal');

    if (regSec) regSec.style.display = 'none';
    if (logSec) logSec.style.display = 'none';

    if (successTitle) successTitle.textContent = title;
    if (successDesc) successDesc.textContent = description;

    if (closeAuthModal) closeAuthModal.style.display = 'none';
    if (successPanel) successPanel.style.display = 'block';
}

document.addEventListener('DOMContentLoaded', () => {
    updateCartCount();
    addToCartButtons();
    initDetailAddToCart(); 
    initAuthModal();
    renderCart();
    initializeHeroSlider();
    setActiveCartIcon();
});

function changeImage(element) {
    const mainImg = document.getElementById('current-img');
    const thumbs = document.querySelectorAll('.thumb-img');
    mainImg.src = element.src;
    thumbs.forEach(t => t.classList.remove('active'));
    element.classList.add('active');
}
