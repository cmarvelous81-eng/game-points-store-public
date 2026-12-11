const games = [
  {
    id: "codm",
    name: "Call of Duty: Mobile",
    short: "CODM",
    description: "CP bundles for your next loadout.",
    category: "SHOOTER",
    accent: "linear-gradient(135deg, #d6e5bb, #7d995e)",
    ink: "#1d2619",
    glow: "#719d45",
    bundles: [
      { name: "80 CP", price: 0.99 },
      { name: "420 CP", price: 4.99 },
      { name: "880 CP", price: 9.99 },
    ],
  },
  {
    id: "free-fire",
    name: "Free Fire",
    short: "FF",
    description: "Diamonds to bring your best gear.",
    category: "BATTLE ROYALE",
    accent: "linear-gradient(135deg, #f8cf78, #db7740)",
    ink: "#342016",
    glow: "#cd763b",
    bundles: [
      { name: "100 Diamonds", price: 0.99 },
      { name: "310 Diamonds", price: 2.99 },
      { name: "520 Diamonds", price: 4.99 },
    ],
  },
  {
    id: "grand-mobile",
    name: "Grand Mobile",
    short: "GM",
    description: "In-game currency for the city life.",
    category: "ROLEPLAY",
    accent: "linear-gradient(135deg, #c8d8e6, #738da5)",
    ink: "#1b2935",
    glow: "#64839d",
    bundles: [
      { name: "Starter Pack", price: 1.99 },
      { name: "City Pack", price: 5.99 },
      { name: "VIP Pack", price: 12.99 },
    ],
  },
  {
    id: "one-state",
    name: "One State",
    short: "OS",
    description: "Build your story with a fresh top-up.",
    category: "ROLEPLAY",
    accent: "linear-gradient(135deg, #e1b5b4, #a46e75)",
    ink: "#311c20",
    glow: "#aa666c",
    bundles: [
      { name: "Starter Pack", price: 1.99 },
      { name: "City Pack", price: 5.99 },
      { name: "Pro Pack", price: 11.99 },
    ],
  },
  {
    id: "live-russia",
    name: "Live Russia",
    short: "LR",
    description: "Keep your in-game plans moving.",
    category: "ROLEPLAY",
    accent: "linear-gradient(135deg, #c1d5ca, #698d78)",
    ink: "#1c2a22",
    glow: "#57866c",
    bundles: [
      { name: "Starter Pack", price: 1.99 },
      { name: "Travel Pack", price: 5.99 },
      { name: "Premium Pack", price: 11.99 },
    ],
  },
  {
    id: "one-lion",
    name: "One Lion",
    short: "OL",
    description: "Pick up a bundle and get back to it.",
    category: "ADVENTURE",
    accent: "linear-gradient(135deg, #e9c27e, #aa7943)",
    ink: "#332515",
    glow: "#ad783e",
    bundles: [
      { name: "Starter Pack", price: 1.99 },
      { name: "Explorer Pack", price: 5.99 },
      { name: "Legend Pack", price: 11.99 },
    ],
  },
];

const gameGrid = document.querySelector("#game-grid");
const searchInput = document.querySelector("#game-search");
const emptyState = document.querySelector("#empty-state");
const cartDrawer = document.querySelector("#cart-drawer");
const backdrop = document.querySelector("#drawer-backdrop");
const cartItemsElement = document.querySelector("#cart-items");
const cartEmpty = document.querySelector("#cart-empty");
const cartFooter = document.querySelector("#cart-footer");
const cartCount = document.querySelector("#cart-count");
const drawerCount = document.querySelector("#drawer-count");
const cartTotal = document.querySelector("#cart-total");
const noticeDialog = document.querySelector("#notice-dialog");
const cart = [];

const money = (amount) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(amount);

function renderGames(query = "") {
  const normalizedQuery = query.trim().toLowerCase();
  const visibleGames = games.filter((game) =>
    `${game.name} ${game.category} ${game.description}`.toLowerCase().includes(normalizedQuery),
  );

  gameGrid.innerHTML = visibleGames
    .map((game) => {
      const startingPrice = Math.min(...game.bundles.map((bundle) => bundle.price));
      return `
        <article class="game-card" style="--game-accent:${game.accent};--game-ink:${game.ink};--game-glow:${game.glow}">
          <div class="game-top">
            <span class="game-icon" aria-hidden="true">${game.short}</span>
            <span class="game-tag">${game.category}</span>
          </div>
          <h3>${game.name}</h3>
          <p class="game-description">${game.description}</p>
          <div class="game-footer">
            <span class="price-hint">From <strong>${money(startingPrice)}</strong></span>
            <button class="bundle-select" data-action="choose" data-game="${game.id}" type="button">View packs <span aria-hidden="true">↗</span></button>
          </div>
        </article>`;
    })
    .join("");

  emptyState.hidden = visibleGames.length > 0;
  gameGrid.hidden = visibleGames.length === 0;
}

function openCart() {
  cartDrawer.classList.add("open");
  cartDrawer.setAttribute("aria-hidden", "false");
  backdrop.hidden = false;
  document.body.classList.add("drawer-open");
  document.querySelector("#cart-close").focus();
}

function closeCart() {
  cartDrawer.classList.remove("open");
  cartDrawer.setAttribute("aria-hidden", "true");
  backdrop.hidden = true;
  document.body.classList.remove("drawer-open");
  document.querySelector("#cart-toggle").focus();
}

function renderCart() {
  const itemCount = cart.reduce((total, item) => total + item.quantity, 0);
  const subtotal = cart.reduce((total, item) => total + item.price * item.quantity, 0);
  cartCount.textContent = itemCount;
  drawerCount.textContent = `(${itemCount})`;
  cartTotal.textContent = money(subtotal);
  cartEmpty.hidden = cart.length > 0;
  cartFooter.hidden = cart.length === 0;

  cartItemsElement.innerHTML = cart
    .map((item, index) => {
      const game = games.find((entry) => entry.id === item.gameId);
      return `
        <article class="cart-item">
          <span class="game-icon" style="--game-accent:${game.accent};--game-ink:${game.ink}" aria-hidden="true">${game.short}</span>
          <div><h3>${game.name}</h3><p>${item.bundle} · Qty ${item.quantity}</p></div>
          <div class="cart-item-price"><strong>${money(item.price * item.quantity)}</strong><button class="remove-item" data-index="${index}" type="button">Remove</button></div>
        </article>`;
    })
    .join("");
}

function addToCart(gameId, bundle) {
  const existingItem = cart.find((item) => item.gameId === gameId && item.bundle === bundle.name);
  if (existingItem) {
    existingItem.quantity += 1;
  } else {
    cart.push({ gameId, bundle: bundle.name, price: bundle.price, quantity: 1 });
  }
  renderCart();
}

gameGrid.addEventListener("click", (event) => {
  const action = event.target.closest("[data-action]");
  if (!action) return;

  const game = games.find((entry) => entry.id === action.dataset.game);
  const footer = action.closest(".game-footer");

  if (action.dataset.action === "choose") {
    footer.innerHTML = `
      <select class="bundle-picker" aria-label="Choose a ${game.name} bundle">
        ${game.bundles
          .map(
            (bundle, index) =>
              `<option value="${index}">${bundle.name} — ${money(bundle.price)}</option>`,
          )
          .join("")}
      </select>
      <button class="bundle-select" data-action="add" data-game="${game.id}" type="button">Add <span aria-hidden="true">+</span></button>`;
    return;
  }

  const selection = footer.querySelector(".bundle-picker");
  addToCart(game.id, game.bundles[Number(selection.value)]);
  renderGames(searchInput.value);
  openCart();
});

cartItemsElement.addEventListener("click", (event) => {
  const button = event.target.closest("[data-index]");
  if (!button) return;
  cart.splice(Number(button.dataset.index), 1);
  renderCart();
});

searchInput.addEventListener("input", () => renderGames(searchInput.value));
document.querySelector("#cart-toggle").addEventListener("click", openCart);
document.querySelector("#cart-close").addEventListener("click", closeCart);
backdrop.addEventListener("click", closeCart);
document.querySelector("#empty-shop").addEventListener("click", closeCart);
document.querySelector("#checkout-button").addEventListener("click", () => noticeDialog.showModal());
document.querySelector("#dialog-close").addEventListener("click", () => noticeDialog.close());
document.querySelector("#dialog-ok").addEventListener("click", () => noticeDialog.close());
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && cartDrawer.classList.contains("open")) closeCart();
  if (event.key === "/" && !["INPUT", "TEXTAREA"].includes(document.activeElement.tagName)) {
    event.preventDefault();
    searchInput.focus();
  }
});

renderGames();
renderCart();
