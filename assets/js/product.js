import { addItem, renderCartBadge } from './cart.js';

function qs(k){const u=new URLSearchParams(location.search);return u.get(k)}
function money(n){return '₹'+n.toLocaleString('en-IN')}
function computeDiscount(p){return Math.max(0, Math.round((1 - p.price/ p.mrp) * 100))}

async function load(){const res=await fetch('./assets/data/products.json');return res.json()}

function renderGallery(p){
  const big=document.querySelector('#big'); const thumbs=document.querySelector('#thumbs');
  big.src=p.images[0]||p.thumbnail; big.alt=p.title;
  thumbs.innerHTML='';
  (p.images.length?p.images:[p.thumbnail]).forEach((src,i)=>{
    const im=document.createElement('img'); im.src=src; if(i===0) im.classList.add('active');
    im.onclick=()=>{big.src=src;[...thumbs.children].forEach(c=>c.classList.remove('active'));im.classList.add('active')}
    thumbs.appendChild(im);
  });
}

function renderSpecs(specs){
  const wrap=document.querySelector('#specs'); wrap.innerHTML='';
  Object.entries(specs||{}).forEach(([k,v])=>{
    const row=document.createElement('div'); row.className='spec';
    row.innerHTML=`<span class="muted">${k}</span><strong>${v}</strong>`;
    wrap.appendChild(row);
  });
}

async function main(){
  const id=qs('id'); const products=await load(); const p=products.find(x=>x.id===id)||products[0];
  document.querySelector('#title').textContent=p.title;
  document.querySelector('#brand').textContent=p.brand+' • '+p.category;
  document.querySelector('#rating').textContent=p.rating.toFixed(1)+' ★';
  document.querySelector('#price').textContent=money(p.price)+(p.unitType==='meter'?'/m':'');
  document.querySelector('#mrp').textContent=money(p.mrp);
  document.querySelector('#off').textContent=computeDiscount(p)+'% off';
  document.querySelector('#desc').textContent=p.description;
  renderGallery(p);
  renderSpecs(p.specs);
  const qtyInput=document.querySelector('#qty');
  qtyInput.step=String(p.qtyStep||1);
  qtyInput.min=String(p.minQty||1);
  const qtyLabel=document.querySelector('.qty label'); if(qtyLabel){qtyLabel.textContent=p.unitType==='meter'?'Meters':'Qty'}
  document.querySelector('#add').onclick=()=>{const qty=parseFloat(qtyInput.value||'1');addItem(p,qty);renderCartBadge(document.querySelector('#cart-count'))}
}

document.addEventListener('DOMContentLoaded', ()=>{
  renderCartBadge(document.querySelector('#cart-count'));
  main();
});
