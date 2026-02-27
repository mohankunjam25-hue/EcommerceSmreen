import { addItem, renderCartBadge, getCount } from './cart.js';

const state = { products: [], filtered: [], categories: new Set(), query: '', cat: 'All', sort: 'pop', unit: 'all', priceMin: null, priceMax: null, brands: new Set() };

async function loadProducts(){
  const res = await fetch('./assets/data/products.json');
  state.products = await res.json();
  state.categories = new Set(['All', ...state.products.map(p=>p.category)]);
  state.filtered = [...state.products];
}

function computeDiscount(p){return Math.max(0, Math.round((1 - p.price/ p.mrp) * 100))}

function renderCategories(){
  const wrap = document.querySelector('#cat-chips'); if(!wrap) return;
  wrap.innerHTML = '';
  [...state.categories].forEach(c=>{
    const b=document.createElement('button');
    b.className='chip'; b.textContent=c;
    if(c===state.cat) b.classList.add('active');
    b.onclick=()=>{state.cat=c;state.brands.clear();renderBrands();applyFilters();renderCategories()};
    wrap.appendChild(b);
  });
}

function renderBrands(){
  const wrap=document.querySelector('#brand-list'); if(!wrap) return;
  wrap.innerHTML='';
  const pool = state.cat==='All' ? state.products : state.products.filter(p=>p.category===state.cat);
  const brands = [...new Set(pool.map(p=>p.brand))].sort();
  brands.forEach(br=>{
    const id = 'br-'+br.replace(/\W+/g,'-').toLowerCase();
    const lab=document.createElement('label');
    lab.innerHTML=`<input type="checkbox" id="${id}" data-brand="${br}"> ${br}`;
    const cb=lab.querySelector('input');
    if(state.brands.has(br)) cb.checked=true;
    cb.addEventListener('change',e=>{
      const b=e.target.getAttribute('data-brand');
      if(e.target.checked) state.brands.add(b); else state.brands.delete(b);
      applyFilters();
    });
    wrap.appendChild(lab);
  });
}

function applyFilters(){
  const q=state.query.trim().toLowerCase();
  let arr=[...state.products];
  if(state.cat!=='All'){arr=arr.filter(p=>p.category===state.cat)}
  if(q){arr=arr.filter(p=>p.title.toLowerCase().includes(q)||p.brand.toLowerCase().includes(q))}
  if(state.unit==='meter'){arr=arr.filter(p=>p.unitType==='meter')}
  else if(state.unit==='unit'){arr=arr.filter(p=>p.unitType!=='meter')}
  if(state.priceMin!=null){arr=arr.filter(p=>p.price>=state.priceMin)}
  if(state.priceMax!=null){arr=arr.filter(p=>p.price<=state.priceMax)}
  if(state.brands.size){arr=arr.filter(p=>state.brands.has(p.brand))}
  switch(state.sort){
    case 'price-asc': arr.sort((a,b)=>a.price-b.price); break;
    case 'price-desc': arr.sort((a,b)=>b.price-a.price); break;
    case 'rating': arr.sort((a,b)=>b.rating-a.rating); break;
    default: arr.sort((a,b)=>b.popularity-a.popularity);
  }
  state.filtered=arr;
  renderGrid();
}

function money(n){return '₹'+n.toLocaleString('en-IN')}

function renderGrid(){
  const grid=document.querySelector('#grid'); if(!grid) return;
  grid.innerHTML='';
  state.filtered.forEach(p=>{
    const card=document.createElement('div'); card.className='card';
    const link=`product.html?id=${encodeURIComponent(p.id)}`;
    const unitSuffix = p.unitType==='meter' ? '/m' : '';
    card.innerHTML = `
      <div class="card-media">
        <img src="${p.thumbnail}" alt="${p.title}" loading="lazy">
      </div>
      <div class="card-body">
        <div class="title">${p.title}</div>
        <div class="muted">${p.brand} • ${p.category}</div>
        <div class="price">
          <div class="price-now">${money(p.price)}${unitSuffix}</div>
          <div class="price-old">${money(p.mrp)}</div>
          <div class="rating">${p.rating.toFixed(1)} ★</div>
          <div class="muted">${computeDiscount(p)}% off</div>
        </div>
        <div class="card-actions">
          <a class="btn mini" href="${link}">View</a>
          <button class="btn-outline mini" data-id="${p.id}">Add to Cart</button>
        </div>
      </div>
    `;
    grid.appendChild(card);
    card.querySelector('button').onclick=()=>{addItem(p,1);renderCartBadge(document.querySelector('#cart-count'))}
    card.querySelector('img').onclick=()=>{location.href=link}
  });
  document.querySelector('#result-count').textContent = String(state.filtered.length);
}

function setupHeader(){
  const badge = document.querySelector('#cart-count'); renderCartBadge(badge);
  const q = document.querySelector('#search'); q.addEventListener('input',e=>{state.query=e.target.value;applyFilters()});
  document.querySelector('#sort').addEventListener('change',e=>{state.sort=e.target.value;applyFilters()});
}

function setupSidebar(){
  const radios=document.querySelectorAll('input[name="unit"]');
  radios.forEach(r=>r.addEventListener('change',e=>{state.unit=e.target.value;applyFilters()}));
  const apply=document.querySelector('#price-apply');
  const clear=document.querySelector('#price-clear');
  apply.addEventListener('click',()=>{
    const minVal=document.querySelector('#price-min').value;
    const maxVal=document.querySelector('#price-max').value;
    state.priceMin = minVal? Number(minVal): null;
    state.priceMax = maxVal? Number(maxVal): null;
    applyFilters();
  });
  clear.addEventListener('click',()=>{
    state.priceMin=null; state.priceMax=null;
    document.querySelector('#price-min').value='';
    document.querySelector('#price-max').value='';
    applyFilters();
  });
  const toggle=document.querySelector('#sidebar-toggle');
  const sidebar=document.querySelector('#sidebar');
  if(toggle && sidebar){toggle.addEventListener('click',()=>{sidebar.classList.toggle('open')})}
}

async function main(){
  setupHeader();
  await loadProducts();
  renderCategories();
  renderBrands();
  setupSidebar();
  applyFilters();
}
document.addEventListener('DOMContentLoaded', main);
