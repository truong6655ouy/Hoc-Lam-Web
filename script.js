// Dữ liệu sản phẩm


const PRODUCTS = [
  { id: 'xuc-xich', name: 'Xúc xích', img: 'images/XX.jpg' },
  { id: 'ca-vien',  name: 'Cá viên', img: 'images/ca.jpg' },
  { id: 'bo-vien',  name: 'Bò viên', img: 'images/bo.jpg' },
  { id: 'tom-vien', name: 'Tôm viên', img: 'images/tom.jpg' },
  { id: 'ho-lo',    name: 'Hồ lô', img: 'images/holo.jpg' },
  { id: 'ha-cao',   name: 'Há cảo', img: 'images/hacao.jpg' },
  { id: 'lap-xuong',name: 'Lạp xưởng', img: 'images/lapxuong.jpg' },
  { id: 'banh-bao', name: 'Bánh bao', img: 'images/bb.jpg' }
];

const UNIT_PRICE = 70000; // 70.000 VND per kg

// Utilities
const currency = (n) => n.toLocaleString('vi-VN') + '₫';

// Elements
const productsEl = document.getElementById('products');
const cartCountEl = document.getElementById('cartCount');
const cartModal = document.getElementById('cartModal');
const openCartBtn = document.getElementById('openCartBtn');
const closeCartBtn = document.getElementById('closeCartBtn');
const cartItemsEl = document.getElementById('cartItems');
const cartTotalEl = document.getElementById('cartTotal');
const clearCartBtn = document.getElementById('clearCartBtn');
const checkoutBtn = document.getElementById('checkoutBtn');

let cart = JSON.parse(localStorage.getItem('maiCucCart') || '[]');

// Render products
function renderProducts(){
  productsEl.innerHTML = '';
  PRODUCTS.forEach(p => {
    const div = document.createElement('div');
    div.className = 'card';
    div.innerHTML = `
      <img src="${p.img}" alt="${p.name}">
      <h3>${p.name}</h3>
      <p class="price">${currency(UNIT_PRICE)}/kg</p>
      <div class="actions">
        <input class="qty" type="number" min="0.1" step="0.1" value="1" id="qty-${p.id}" aria-label="Số kg ${p.name}">
        <button class="btn" data-id="${p.id}">Thêm vào giỏ</button>
      </div>
    `;
    productsEl.appendChild(div);
  });

  // add event listeners for add buttons
  document.querySelectorAll('.card .btn').forEach(btn=>{
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-id');
      const qtyInput = document.getElementById(`qty-${id}`);
      let qty = parseFloat(qtyInput.value);
      if (!qty || qty <= 0) { alert('Vui lòng nhập số kg hợp lệ.'); return; }
      addToCart(id, qty);
    });
  });
}

// Cart functions
function saveCart(){
  localStorage.setItem('maiCucCart', JSON.stringify(cart));
  updateCartUI();
}

function addToCart(productId, quantity){
  const product = PRODUCTS.find(p=>p.id===productId);
  if(!product) return;
  const existing = cart.find(i=>i.id===productId);
  if(existing){
    existing.qty = Number((existing.qty + quantity).toFixed(2));
  } else {
    cart.push({ id: productId, name: product.name, img: product.img, qty: Number(quantity.toFixed(2)), price: UNIT_PRICE});
  }
  saveCart();
  alert(`✅ Đã thêm ${product.name} (${quantity} kg) vào giỏ.`);
}

function removeFromCart(productId){
  cart = cart.filter(i=>i.id !== productId);
  saveCart();
}

function clearCart(){
  if(!confirm('Xóa toàn bộ giỏ hàng?')) return;
  cart = [];
  saveCart();
}

function updateCartUI(){
  cartCountEl.textContent = cart.reduce((s,i)=>s+i.qty,0).toFixed(2);
  // render items
  cartItemsEl.innerHTML = '';
  if(cart.length === 0){
    cartItemsEl.innerHTML = '<p>Giỏ hàng trống.</p>';
    cartTotalEl.textContent = currency(0);
    return;
  }
  let total = 0;
  cart.forEach(item => {
    const subtotal = item.qty * item.price;
    total += subtotal;
    const row = document.createElement('div');
    row.className = 'cart-row';
    row.innerHTML = `
      <img src="${item.img}" alt="${item.name}">
      <div class="meta">
        <strong>${item.name}</strong>
        <small>${item.qty} kg × ${currency(item.price)}/kg</small>
      </div>
      <div style="text-align:right">
        <div style="margin-bottom:6px"><strong>${currency(subtotal)}</strong></div>
        <button class="remove" data-id="${item.id}">Xóa</button>
      </div>
    `;
    cartItemsEl.appendChild(row);
  });

  // attach remove handlers
  document.querySelectorAll('.cart-row .remove').forEach(btn=>{
    btn.addEventListener('click', ()=>{
      const id = btn.getAttribute('data-id');
      removeFromCart(id);
    });
  });

  cartTotalEl.textContent = currency(total);
}

// Modal handlers
openCartBtn.addEventListener('click', ()=>{ cartModal.classList.add('show'); cartModal.setAttribute('aria-hidden','false'); });
closeCartBtn.addEventListener('click', ()=>{ cartModal.classList.remove('show'); cartModal.setAttribute('aria-hidden','true'); });
clearCartBtn.addEventListener('click', clearCart);

checkoutBtn.addEventListener('click', ()=>{
  if(cart.length === 0){ alert('Giỏ hàng trống.'); return; }
  // demo checkout
  alert('Cảm ơn! Đơn hàng đã được ghi nhận (demo). Tổng: ' + cartTotalEl.textContent);
  cart = [];
  saveCart();
  cartModal.classList.remove('show');
  cartModal.setAttribute('aria-hidden','true');
});

// close modal when clicking outside content
cartModal.addEventListener('click', (e)=>{
  if(e.target === cartModal){ cartModal.classList.remove('show'); cartModal.setAttribute('aria-hidden','true'); }
});

// init
document.getElementById('year').textContent = new Date().getFullYear();
renderProducts();
updateCartUI();
