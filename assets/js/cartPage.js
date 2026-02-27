import { getCart, updateQty, removeItem, clear, renderCartBadge } from './cart.js';

function money(n){return '₹'+n.toLocaleString('en-IN')}

function computeTotals(cart){
  const subtotal = cart.items.reduce((s,it)=>s+it.price*it.qty,0);
  const shipping = subtotal>999 ? 0 : (cart.items.length?69:0);
  const discount = 0;
  const total = subtotal + shipping - discount;
  return { subtotal, shipping, discount, total };
}

function render(){
  const cart=getCart();
  renderCartBadge(document.querySelector('#cart-count'));
  const tbody=document.querySelector('#tbody'); tbody.innerHTML='';
  cart.items.forEach(it=>{
    const tr=document.createElement('tr');
    tr.innerHTML=`
      <td><img class="thumb-72" src="${it.thumbnail}" alt="${it.title}"></td>
      <td>${it.title}</td>
      <td>${money(it.price)}${it.unitType==='meter'?'/m':''}</td>
      <td>
        <input class="input-qty" type="number" min="${it.minQty||1}" step="${it.qtyStep||1}" value="${it.qty}" data-id="${it.id}">
      </td>
      <td>${money(it.price*it.qty)}</td>
      <td><button class="btn-outline mini" data-remove="${it.id}">Remove</button></td>
    `;
    tbody.appendChild(tr);
  });
  tbody.querySelectorAll('input[type="number"]').forEach(inp=>{
    inp.addEventListener('change',e=>{
      const id=e.target.getAttribute('data-id');
      const qty=parseFloat(e.target.value||'1');
      updateQty(id,qty); render();
    });
  });
  tbody.querySelectorAll('button[data-remove]').forEach(btn=>{
    btn.onclick=()=>{removeItem(btn.getAttribute('data-remove')); render()};
  });
  const t=computeTotals(cart);
  document.querySelector('#sub').textContent=money(t.subtotal);
  document.querySelector('#ship').textContent=t.shipping?money(t.shipping):'Free';
  document.querySelector('#disc').textContent='—';
  document.querySelector('#total').textContent=money(t.total);
}

document.addEventListener('DOMContentLoaded', ()=>{
  render();
  document.querySelector('#checkout').onclick=()=>{
    const c=getCart(); if(!c.items.length){alert('Cart is empty'); return;}
    clear(); render(); alert('Order placed! Thank you.');
  }
});
