// 1. Sample product data (no server or API is required).
const products = [
    { id: 1, name: 'Cotton T-shirt', category: 'Clothes', price: 499, icon: '👕', deal: true },
    { id: 2, name: 'Denim Jeans', category: 'Clothes', price: 1299, icon: '👖' },
    { id: 3, name: 'Face Wash', category: 'Health & Personal Care', price: 249, icon: '🧴' },
    { id: 4, name: 'Electric Toothbrush', category: 'Health & Personal Care', price: 899, icon: '🪥', deal: true },
    { id: 5, name: 'Office Chair', category: 'Furniture', price: 3499, icon: '🪑', deal: true },
    { id: 6, name: 'Study Table', category: 'Furniture', price: 4999, icon: '🪑' },
    { id: 7, name: 'Wireless Headphones', category: 'Electronics', price: 1499, icon: '🎧', deal: true },
    { id: 8, name: 'Smartphone', category: 'Electronics', price: 12999, icon: '📱' },
    { id: 9, name: 'Lipstick', category: 'Makeup', price: 399, icon: '💄' },
    { id: 10, name: 'Makeup Kit', category: 'Makeup', price: 999, icon: '💄', deal: true },
    { id: 11, name: 'Dog Food', category: 'Pet Care', price: 599, icon: '🐶' },
    { id: 12, name: 'Pet Toy', category: 'Pet Care', price: 199, icon: '🎾' },
    { id: 13, name: 'Travel Backpack', category: 'New Arrivals', price: 1199, icon: '🎒' },
    { id: 14, name: 'Water Bottle', category: 'New Arrivals', price: 349, icon: '💧' },
    { id: 15, name: 'Sneakers', category: 'Fashion Trends', price: 1999, icon: '👟', deal: true },
    { id: 16, name: 'Sunglasses', category: 'Fashion Trends', price: 699, icon: '🕶️' }
];

// 2. Select HTML elements and load saved data from the browser.
const searchInput = document.querySelector('.search-input');
const categorySelect = document.querySelector('.search-select');
const sections = document.querySelectorAll('.shop-section');
const results = document.querySelector('#results');
const productList = document.querySelector('#product-list');
const popup = document.querySelector('#popup');
const popupContent = document.querySelector('#popup-content');
const notice = document.querySelector('#notice');
let cart = JSON.parse(localStorage.getItem('cloneCart') || '[]');
let orders = JSON.parse(localStorage.getItem('cloneOrders') || '[]');
let customer = localStorage.getItem('cloneName') || '';
let noticeTimer;

function money(price) {
    return '₹' + price.toLocaleString('en-IN');
}

function showNotice(message) {
    notice.textContent = message;
    notice.hidden = false;
    clearTimeout(noticeTimer);
    noticeTimer = setTimeout(function () { notice.hidden = true; }, 2500);
}

function openPopup(title) {
    document.querySelector('#popup-title').textContent = title;
    popupContent.innerHTML = '';
    if (!popup.open) popup.showModal();
}

document.querySelector('#close-popup').addEventListener('click', function () { popup.close(); });

// 3. Categories and search.
const categories = [];
document.querySelectorAll('.box').forEach(function (box) {
    const category = box.querySelector('h2').textContent;
    categories.push(category);
    const option = document.createElement('option');
    option.textContent = category;
    categorySelect.appendChild(option);
    function browse() { searchInput.value = ''; categorySelect.value = category; searchProducts(); }
    box.querySelector('.see-more').addEventListener('click', browse);
    box.querySelector('.box-img').addEventListener('click', browse);
});

function showProducts(items, title) {
    sections.forEach(function (section) { section.hidden = true; });
    results.hidden = false;
    document.querySelector('#results-title').textContent = title;
    document.querySelector('#no-results').hidden = items.length !== 0;
    productList.innerHTML = '';
    items.forEach(function (product) {
        const card = document.createElement('article');
        card.className = 'product';
        // The values below come only from our own product array.
        card.innerHTML = `<div class="product-icon">${product.icon}</div>
            <h3>${product.name}</h3><p>${product.category}</p>
            <strong>${money(product.price)}</strong>
            ${product.deal ? '<p>Today’s deal</p>' : ''}
            <button>Add to cart</button>`;
        card.querySelector('button').addEventListener('click', function () { addToCart(product.id); });
        productList.appendChild(card);
    });
    results.scrollIntoView({ behavior: 'smooth' });
}

function searchProducts() {
    const keyword = searchInput.value.trim().toLowerCase();
    const category = categorySelect.value;
    const matches = products.filter(function (product) {
        const matchesText = (product.name + ' ' + product.category).toLowerCase().includes(keyword);
        const matchesCategory = category === 'All' || product.category === category;
        return matchesText && matchesCategory;
    });
    showProducts(matches, keyword ? 'Search results for: ' + searchInput.value : category === 'All' ? 'All products' : category);
}

document.querySelector('.nav-search').addEventListener('submit', function (event) {
    event.preventDefault();
    searchProducts();
});
categorySelect.addEventListener('change', searchProducts);

function showHome() {
    results.hidden = true;
    sections.forEach(function (section) { section.hidden = false; });
    searchInput.value = '';
    categorySelect.value = 'All';
    window.scrollTo({ top: 0, behavior: 'smooth' });
}
document.querySelector('#show-home').addEventListener('click', showHome);

// 4. Shopping cart: add, remove, change quantity and save.
function saveCart() {
    localStorage.setItem('cloneCart', JSON.stringify(cart));
    let count = 0;
    cart.forEach(function (item) { count += item.quantity; });
    document.querySelector('#cart-count').textContent = count;
}

function addToCart(id) {
    const item = cart.find(function (item) { return item.id === id; });
    if (item) item.quantity++;
    else cart.push({ id: id, quantity: 1 });
    saveCart();
    showNotice('Added to cart!');
}

function changeQuantity(id, change) {
    const item = cart.find(function (item) { return item.id === id; });
    item.quantity += change;
    if (item.quantity <= 0) cart = cart.filter(function (item) { return item.id !== id; });
    saveCart();
    showCart();
}

function showCart() {
    openPopup('Shopping cart');
    if (cart.length === 0) { popupContent.textContent = 'Your cart is empty.'; return; }
    let total = 0;
    cart.forEach(function (item) {
        const product = products.find(function (product) { return product.id === item.id; });
        total += product.price * item.quantity;
        const row = document.createElement('div');
        row.className = 'cart-row';
        row.innerHTML = `<strong>${product.name}</strong><button aria-label="Decrease quantity">−</button>
            <span>${item.quantity}</span><button aria-label="Increase quantity">+</button>
            <span>${money(product.price * item.quantity)}</span><button>Remove</button>`;
        const buttons = row.querySelectorAll('button');
        buttons[0].onclick = function () { changeQuantity(item.id, -1); };
        buttons[1].onclick = function () { changeQuantity(item.id, 1); };
        buttons[2].onclick = function () { changeQuantity(item.id, -item.quantity); };
        popupContent.appendChild(row);
    });
    const summary = document.createElement('h3');
    summary.textContent = 'Total: ' + money(total);
    popupContent.appendChild(summary);
    const checkout = document.createElement('button');
    checkout.textContent = 'Place demo order';
    checkout.onclick = function () {
        orders.push({ date: new Date().toLocaleString(), items: cart.slice(), total: total });
        localStorage.setItem('cloneOrders', JSON.stringify(orders));
        cart = [];
        saveCart();
        popup.close();
        showNotice('Demo order placed. No payment taken.');
    };
    popupContent.appendChild(checkout);
}
saveCart();

// 5. Demo account, delivery location and order history.
function updateName() {
    document.querySelector('.nav-signin span').textContent = customer ? 'Hello, ' + customer : 'Hello, Sign in';
}
updateName();
function showAccount() {
    openPopup('Demo account');
    popupContent.innerHTML = '<p>This is a local demo, not real authentication.</p><form><label>Your name<input required maxlength="30" placeholder="Enter your name"></label><button>Save name</button></form><button id="sign-out">Sign out</button>';
    const form = popupContent.querySelector('form');
    form.querySelector('input').value = customer;
    form.onsubmit = function (event) {
        event.preventDefault();
        customer = form.querySelector('input').value.trim();
        if (!customer) return;
        localStorage.setItem('cloneName', customer);
        updateName(); popup.close(); showNotice('Name saved.');
    };
    popupContent.querySelector('#sign-out').onclick = function () {
        customer = ''; localStorage.removeItem('cloneName'); updateName(); popup.close();
    };
}
const locationText = document.querySelector('.add-second');
locationText.textContent = localStorage.getItem('cloneLocation') || 'India';
function showLocation() {
    openPopup('Choose delivery location');
    popupContent.innerHTML = '<form><label>City or PIN code<input required maxlength="40" placeholder="City or PIN code"></label><button>Apply</button></form>';
    const form = popupContent.querySelector('form');
    form.querySelector('input').value = locationText.textContent;
    form.onsubmit = function (event) {
        event.preventDefault();
        const value = form.querySelector('input').value.trim();
        if (!value) return;
        locationText.textContent = value;
        localStorage.setItem('cloneLocation', value);
        popup.close();
    };
}
function showOrders() {
    openPopup('Your demo orders');
    if (!orders.length) { popupContent.textContent = 'No orders yet.'; return; }
    orders.slice().reverse().forEach(function (order) {
        const row = document.createElement('p');
        const names = order.items.map(function (item) {
            return products.find(function (product) { return product.id === item.id; }).name + ' × ' + item.quantity;
        });
        row.textContent = order.date + ' — ' + names.join(', ') + ' — ' + money(order.total);
        popupContent.appendChild(row);
    });
}

// 6. Navigation. Make the original clickable divs keyboard-friendly too.
function makeClickable(element, action) {
    element.setAttribute('role', 'button');
    element.tabIndex = 0;
    element.addEventListener('click', action);
    element.addEventListener('keydown', function (event) {
        if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); action(); }
    });
}
makeClickable(document.querySelector('.nav-logo'), showHome);
makeClickable(document.querySelector('.nav-cart'), showCart);
makeClickable(document.querySelector('.nav-signin'), showAccount);
makeClickable(document.querySelector('.nav-address'), showLocation);
makeClickable(document.querySelector('.nav-return'), showOrders);
makeClickable(document.querySelector('.panel-all'), function () {
    openPopup('Shop by category');
    categories.forEach(function (category) {
        const button = document.createElement('button');
        button.textContent = category;
        button.onclick = function () { popup.close(); searchInput.value = ''; categorySelect.value = category; searchProducts(); };
        popupContent.appendChild(button);
    });
});
makeClickable(document.querySelector('.panel-deals'), function () {
    searchInput.value = ''; categorySelect.value = 'Electronics';
    showProducts(products.filter(function (product) { return product.category === 'Electronics' && product.deal; }), 'Electronics deals');
});
document.querySelectorAll('.panel-ops p, footer a').forEach(function (element) {
    makeClickable(element, function () {
        const title = element.textContent.trim();
        if (title === "Today's Deals") {
            searchInput.value = ''; categorySelect.value = 'All';
            showProducts(products.filter(function (product) { return product.deal; }), title);
        } else if (title.toLowerCase() === 'your orders') showOrders();
        else {
            openPopup(title);
            popupContent.textContent = 'This section is not connected to Amazon. It is a front-end demonstration only.';
        }
    });
});
document.querySelector('#back-top').addEventListener('click', function () {
    window.scrollTo({ top: 0, behavior: 'smooth' });
});
