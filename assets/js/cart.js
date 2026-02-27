const CART_KEY = 'cart.v1';
function readCart(){try{const raw=localStorage.getItem(CART_KEY);return raw?JSON.parse(raw):{items:[]}}catch(_){return {items:[]}}}
function writeCart(cart){localStorage.setItem(CART_KEY,JSON.stringify(cart))}
function findIndex(cart,id){return cart.items.findIndex(x=>x.id===id)}
export function getCart(){return readCart()}
export function getCount(){const c=readCart();return c.items.reduce((s,it)=>s+it.qty,0)}
export function getTotal(){const c=readCart();return c.items.reduce((s,it)=>s+it.price*it.qty,0)}
function normQty(item,qty){const step=item.qtyStep||1;const min=item.minQty||1;let q=parseFloat(qty)||min;q=Math.max(min,q);q=Math.round(q/step)*step;return Number(q.toFixed(2))}
export function addItem(product,qty=1){const c=readCart();const idx=findIndex(c,product.id);if(idx>=0){const it=c.items[idx];it.qty=normQty(it,it.qty+qty)}else{c.items.push({id:product.id,title:product.title,price:product.price,thumbnail:product.thumbnail,qty:normQty({minQty:product.minQty||1,qtyStep:product.qtyStep||1},qty),unitType:product.unitType||'unit',qtyStep:product.qtyStep||1,minQty:product.minQty||1,unitLabel:product.unitLabel||''})}writeCart(c);return c}
export function updateQty(id,qty){const c=readCart();const idx=findIndex(c,id);if(idx>=0){c.items[idx].qty=normQty(c.items[idx],qty)}writeCart(c);return c}
export function removeItem(id){const c=readCart();c.items=c.items.filter(x=>x.id!==id);writeCart(c);return c}
export function clear(){writeCart({items:[]})}
export function onCartChange(cb){window.addEventListener('storage',e=>{if(e.key===CART_KEY)cb(readCart())})}
export function renderCartBadge(el){if(!el)return;el.textContent=String(getCount())}
