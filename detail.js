// Feature 2: Product Details JS — Mahmoud Kalash (19005706)

// Current Product Data
const currentProduct = {
  id: "prod-101",
  name: "Sony WH-1000XM5 Wireless Noise-Cancelling Headphones",
  priceUSD: 279.99,
  image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600&q=80",
  inStock: true
};

// Initial Customer Reviews
const reviews = [
  {
    name: "Sarah M.",
    rating: 5,
    comment: "Amazing sound quality and blocks out all noise while studying."
  },
  {
    name: "Omar K.",
    rating: 4,
    comment: "Super comfortable ear pads and battery lasts all week."
  }
];

// DOM Elements
const mainProductImg = document.getElementById("mainProductImg");
const thumbButtons = document.querySelectorAll(".thumb-btn");
const stockBadge = document.getElementById("stockBadge");
const outOfStockToggle = document.getElementById("outOfStockToggle");
const unavailableBanner = document.getElementById("unavailableBanner");
const addToCartBtn = document.getElementById("addToCartBtn");
const saveWishlistBtn = document.getElementById("saveWishlistBtn");
const headerWishlistBtn = document.getElementById("headerWishlistBtn");
const feedbackMessage = document.getElementById("feedbackMessage");
const navCartCount = document.getElementById("navCartCount");
const reviewsList = document.getElementById("reviewsList");
const reviewCount = document.getElementById("reviewCount");
const ratingValue = document.getElementById("ratingValue");
const reviewForm = document.getElementById("reviewForm");
const currencySelect = document.getElementById("currencySelect");
const productPriceEl = document.getElementById("productPrice");
const apiStatusEl = document.getElementById("apiStatus");

// 1. Switch Product Image Thumbnails
thumbButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    thumbButtons.forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    mainProductImg.src = btn.dataset.img;
  });
});

// 2. Toggle Product Availability (Acceptance Criteria: Add to Cart only available when in stock)
function updateAvailabilityUI(isAvailable) {
  currentProduct.inStock = isAvailable;
  if (isAvailable) {
    stockBadge.textContent = "● In Stock";
    stockBadge.className = "badge badge-in-stock";
    unavailableBanner.classList.add("hidden");
    addToCartBtn.disabled = false;
    addToCartBtn.textContent = "🛒 Add to Cart";
  } else {
    stockBadge.textContent = "● Out of Stock";
    stockBadge.className = "badge badge-out-stock";
    unavailableBanner.classList.remove("hidden");
    addToCartBtn.disabled = true;
    addToCartBtn.textContent = "Add to Cart (Unavailable)";
  }
}

outOfStockToggle.addEventListener("change", (e) => {
  updateAvailabilityUI(!e.target.checked);
});

// 3. Helper to Show Feedback Message
function showFeedback(text, isWarning = false) {
  feedbackMessage.textContent = text;
  feedbackMessage.style.backgroundColor = isWarning ? "#FEF3C7" : "#DCFCE7";
  feedbackMessage.style.color = isWarning ? "#B45309" : "#15803D";
  feedbackMessage.classList.remove("hidden");
  setTimeout(() => {
    feedbackMessage.classList.add("hidden");
  }, 3000);
}

// 4. Add to Cart (Saved in localStorage so Feature 3 Cart page can read it)
function updateCartBadge() {
  const cart = JSON.parse(localStorage.getItem("amazon_cart")) || [];
  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
  navCartCount.textContent = totalItems;
}

addToCartBtn.addEventListener("click", () => {
  if (!currentProduct.inStock) return;

  const cart = JSON.parse(localStorage.getItem("amazon_cart")) || [];
  const existingItem = cart.find((item) => item.id === currentProduct.id);

  if (existingItem) {
    existingItem.quantity += 1;
  } else {
    cart.push({
      id: currentProduct.id,
      name: currentProduct.name,
      price: currentProduct.priceUSD,
      image: currentProduct.image,
      quantity: 1
    });
  }

  localStorage.setItem("amazon_cart", JSON.stringify(cart));
  updateCartBadge();
  showFeedback("Added to Cart!");
});

// 5. Save to Wishlist (Saved in localStorage for Feature 6 Wishlist page)
function handleSaveToWishlist() {
  const wishlist = JSON.parse(localStorage.getItem("amazon_wishlist")) || [];
  const exists = wishlist.some((item) => item.id === currentProduct.id);

  if (exists) {
    showFeedback("Already in your wishlist", true);
    return;
  }

  wishlist.push({
    id: currentProduct.id,
    name: currentProduct.name,
    price: currentProduct.priceUSD,
    image: currentProduct.image
  });

  localStorage.setItem("amazon_wishlist", JSON.stringify(wishlist));
  headerWishlistBtn.textContent = "♥";
  showFeedback("Saved to Wishlist!");
}

saveWishlistBtn.addEventListener("click", handleSaveToWishlist);
headerWishlistBtn.addEventListener("click", handleSaveToWishlist);

// 6. Render & Submit Customer Reviews
function renderReviews() {
  reviewsList.innerHTML = "";
  let totalStars = 0;

  reviews.forEach((rev) => {
    totalStars += rev.rating;
    const starsStr = "★".repeat(rev.rating) + "☆".repeat(5 - rev.rating);
    const item = document.createElement("div");
    item.className = "review-item";
    item.innerHTML = `
      <div class="review-header">
        <span>${rev.name}</span>
        <span class="stars">${starsStr}</span>
      </div>
      <p class="body-text">${rev.comment}</p>
    `;
    reviewsList.appendChild(item);
  });

  const avg = (totalStars / reviews.length).toFixed(1);
  ratingValue.textContent = avg;
  reviewCount.textContent = `(${reviews.length} reviews)`;
}

reviewForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const name = document.getElementById("reviewerName").value.trim();
  const rating = parseInt(document.getElementById("reviewerRating").value, 10);
  const comment = document.getElementById("reviewerComment").value.trim();

  if (!name || !comment) return;

  reviews.unshift({ name, rating, comment });
  renderReviews();
  reviewForm.reset();
  showFeedback("Review submitted!");
});

// 7. Live Public API: Exchange Rate API (USD to EGP / EUR)
let exchangeRates = { USD: 1, EGP: 50.0, EUR: 0.92 };

async function fetchLiveExchangeRates() {
  try {
    apiStatusEl.textContent = "Fetching live rates...";
    const response = await fetch("https://open.er-api.com/v6/latest/USD");
    const data = await response.json();
    if (data && data.rates) {
      exchangeRates = data.rates;
      apiStatusEl.textContent = "Live rate updated";
    }
  } catch (error) {
    apiStatusEl.textContent = "Using fallback rate";
  }
}

currencySelect.addEventListener("change", (e) => {
  const currency = e.target.value;
  const rate = exchangeRates[currency] || 1;
  const converted = (currentProduct.priceUSD * rate).toFixed(2);
  const symbols = { USD: "$", EGP: "EGP ", EUR: "€" };
  productPriceEl.textContent = `${symbols[currency]}${converted}`;
});

// Initialize Page
updateCartBadge();
renderReviews();
fetchLiveExchangeRates();