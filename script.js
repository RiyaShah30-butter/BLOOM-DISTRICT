// script.js
document.addEventListener('DOMContentLoaded', () => {
    // 1. Initialize Cart
    let cart = JSON.parse(localStorage.getItem('bloomCart')) || [];
    updateCartIcon();

    // 2. Add to Cart Functionality (Shop & Home)
    const addToCartButtons = document.querySelectorAll('.add-to-cart-btn');
    
    addToCartButtons.forEach(button => {
        button.addEventListener('click', (e) => {
            const card = e.target.closest('.product-card');
            if(card) {
                const id = card.dataset.id;
                const name = card.querySelector('.product-title').innerText;
                const priceText = card.querySelector('.product-price').innerText;
                const price = parseFloat(priceText.replace('₹', '').replace(',', ''));
                const image = card.querySelector('.product-img').src;

                // Check if already in cart
                const existingItem = cart.find(item => item.id === id);
                if (existingItem) {
                    existingItem.quantity += 1;
                } else {
                    cart.push({ id, name, price, image, quantity: 1 });
                }

                saveCart();
                updateCartIcon();
                
                // Visual feedback
                const originalText = e.target.innerText;
                e.target.innerHTML = '<i class="bi bi-check-lg"></i> Added';
                e.target.classList.remove('btn-outline-custom');
                e.target.classList.add('btn-primary-custom');
                setTimeout(() => {
                    e.target.innerText = originalText;
                    e.target.classList.add('btn-outline-custom');
                    e.target.classList.remove('btn-primary-custom');
                }, 1500);
            }
        });
    });

    // 3. Render Cart Page
    const cartItemsContainer = document.getElementById('cart-items-container');
    const cartEmptyMessage = document.getElementById('cart-empty-message');
    const cartContent = document.getElementById('cart-content');
    
    if (cartItemsContainer) {
        renderCartPage();
    }

    function renderCartPage() {
        if (cart.length === 0) {
            if(cartContent) cartContent.style.display = 'none';
            if(cartEmptyMessage) cartEmptyMessage.style.display = 'block';
            return;
        }

        if(cartContent) cartContent.style.display = 'flex'; // bootstrap row
        if(cartEmptyMessage) cartEmptyMessage.style.display = 'none';
        
        cartItemsContainer.innerHTML = '';
        let subtotal = 0;

        cart.forEach((item, index) => {
            const itemTotal = item.price * item.quantity;
            subtotal += itemTotal;

            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td>
                    <div class="d-flex align-items-center">
                        <img src="${item.image}" alt="${item.name}" class="cart-item-img me-3">
                        <h6 class="mb-0 product-title" style="font-size: 1rem;">${item.name}</h6>
                    </div>
                </td>
                <td>₹${item.price.toFixed(2)}</td>
                <td>
                    <input type="number" class="form-control qty-input update-qty mx-auto" data-index="${index}" value="${item.quantity}" min="1">
                </td>
                <td class="fw-bold text-end">₹${itemTotal.toFixed(2)}</td>
                <td class="text-center">
                    <button class="btn btn-sm btn-outline-danger remove-item" data-index="${index}" title="Remove Item">
                        <i class="bi bi-trash"></i>
                    </button>
                </td>
            `;
            cartItemsContainer.appendChild(tr);
        });

        // Update Summary
        updateCartSummary(subtotal);

        // Attach event listeners for updates & removal
        document.querySelectorAll('.update-qty').forEach(input => {
            input.addEventListener('change', (e) => {
                const index = e.target.dataset.index;
                const newQty = parseInt(e.target.value);
                if(newQty > 0) {
                    cart[index].quantity = newQty;
                    saveCart();
                    renderCartPage();
                    updateCartIcon();
                }
            });
        });

        document.querySelectorAll('.remove-item').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const index = e.currentTarget.dataset.index;
                cart.splice(index, 1);
                saveCart();
                renderCartPage();
                updateCartIcon();
            });
        });
    }

    function updateCartSummary(subtotal) {
        const tax = subtotal * 0.05; // 5% fake tax
        const total = subtotal + tax;
        
        const subtotalEl = document.getElementById('cart-subtotal');
        const taxEl = document.getElementById('cart-tax');
        const totalEl = document.getElementById('cart-total');

        if(subtotalEl) subtotalEl.innerText = '₹' + subtotal.toFixed(2);
        if(taxEl) taxEl.innerText = '₹' + tax.toFixed(2);
        if(totalEl) totalEl.innerText = '₹' + total.toFixed(2);
    }

    // Helpers
    function saveCart() {
        localStorage.setItem('bloomCart', JSON.stringify(cart));
    }

    function updateCartIcon() {
        const badge = document.querySelector('.cart-badge');
        if (badge) {
            const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
            badge.innerText = totalItems;
            badge.style.display = totalItems > 0 ? 'block' : 'none';
        }
    }

    // 4. Fake Checkout
    const checkoutBtn = document.getElementById('checkout-btn');
    if (checkoutBtn) {
        checkoutBtn.addEventListener('click', () => {
            alert('Thank you for your order! This is a static demo site.');
            cart = [];
            saveCart();
            renderCartPage();
            updateCartIcon();
        });
    }

    // 5. Sticky Navbar
    const navbar = document.querySelector('.navbar');
    if (navbar) {
        window.addEventListener('scroll', () => {
            if (window.scrollY > 50) {
                navbar.classList.add('shadow-sm');
                navbar.style.padding = '0.5rem 0';
            } else {
                navbar.classList.remove('shadow-sm');
                navbar.style.padding = '1rem 0';
            }
        });
    }
});
