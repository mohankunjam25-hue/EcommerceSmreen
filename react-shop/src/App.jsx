import { BrowserRouter, Routes, Route, Link, useNavigate, useParams, useLocation, useSearchParams } from 'react-router-dom'
import { useEffect, useMemo, useState } from 'react'

const AUTH_KEY='auth.v1'
const CART_KEY='cart.v1'
const money=n=>'₹'+n.toLocaleString('en-IN')

function useAuth(){
  const [user,setUser]=useState(()=>{try{const r=localStorage.getItem(AUTH_KEY);return r?JSON.parse(r):null}catch{return null}})
  const login=(email,password,name)=>{const n=(name||'').trim()||email.split('@')[0]||'User';const u={email,name:n,ts:Date.now()};localStorage.setItem(AUTH_KEY,JSON.stringify(u));setUser(u)}
  const logout=()=>{localStorage.removeItem(AUTH_KEY);setUser(null)}
  return {user,login,logout}
}

function useCart(){
  const [items,setItems]=useState(()=>{try{const r=localStorage.getItem(CART_KEY);return r?JSON.parse(r).items:[]}catch{return []}})
  useEffect(()=>{localStorage.setItem(CART_KEY,JSON.stringify({items}))},[items])
  const norm=(it,qty)=>{const s=it.qtyStep||1;const m=it.minQty||1;let q=parseFloat(qty)||m;q=Math.max(m,q);q=Math.round(q/s)*s;return Number(q.toFixed(2))}
  const add=(p,qty=1)=>setItems(prev=>{const i=prev.findIndex(x=>x.id===p.id);if(i>=0){const cp=[...prev];cp[i]={...cp[i],qty:norm(cp[i],cp[i].qty+qty)};return cp}else{return [...prev,{id:p.id,title:p.title,price:p.price,thumbnail:p.thumbnail,qty:norm(p,qty),unitType:p.unitType||'unit',qtyStep:p.qtyStep||1,minQty:p.minQty||1}]}})
  const update=(id,qty)=>setItems(prev=>prev.map(x=>x.id===id?{...x,qty:norm(x,qty)}:x))
  const remove=(id)=>setItems(prev=>prev.filter(x=>x.id!==id))
  const clear=()=>setItems([])
  const count=useMemo(()=>items.reduce((s,it)=>s+it.qty,0),[items])
  const total=useMemo(()=>items.reduce((s,it)=>s+it.price*it.qty,0),[items])
  return {items,add,update,remove,clear,count,total}
}

function Header({count,auth}){
  const location = useLocation()
  const q = new URLSearchParams(location.search)
  const activeCat = q.get('cat') || 'All'
  const cats = ['All','Clothing','Mobiles','Laptops','Appliances','Fashion','Audio','Kitchen','Wearables']
  return (
    <header className="header">
      <div className="container header-bar">
        <Link className="logo" to="/"><span className="logo-badge">ShopHub</span><span className="muted">React</span></Link>
        <div className="flex-spacer" />
        <Link className="cart-pill" to="/cart"><span>Cart</span><span className="cart-count">{count}</span></Link>
        {!auth.user?(
          <Link id="login-link" className="btn btn-outline" to="/login">Login</Link>
        ):(
          <div id="user-box" className="cart-pill">
            <span id="user-name">Hi, {auth.user.name}</span>
            <button id="logout-link" className="btn-outline mini" onClick={auth.logout}>Logout</button>
          </div>
        )}
      </div>
      <div className="container top-nav">
        {cats.map(c=>{
          const to = c==='All' ? '/' : `/?cat=${encodeURIComponent(c)}`
          const cls = 'nav-link'+((activeCat===c) ? ' active':'')
          return <Link key={c} className={cls} to={to}>{c}</Link>
        })}
      </div>
    </header>
  )
}

function Home({cart}){
  const [products,setProducts]=useState([])
  const [query,setQuery]=useState('')
  const [cat,setCat]=useState('All')
  const [sort,setSort]=useState('pop')
  const [unit,setUnit]=useState('all')
  const [priceMin,setPriceMin]=useState('')
  const [priceMax,setPriceMax]=useState('')
  const [brands,setBrands]=useState(new Set())
  const location = useLocation()
  const navigate = useNavigate()

  useEffect(()=>{fetch('/products.json').then(r=>r.json()).then(setProducts)},[])
  useEffect(()=>{
    const p=new URLSearchParams(location.search)
    const c=p.get('cat')||'All'
    setCat(c)
  },[location.search])
  const setCatAndUrl=(c)=>{
    const p=new URLSearchParams(location.search)
    if(c==='All') p.delete('cat'); else p.set('cat',c)
    navigate({pathname:'/',search:p.toString()})
  }
  const categories=useMemo(()=>new Set(['All',...products.map(p=>p.category)]),[products])
  const brandPool=useMemo(()=>{const pool=cat==='All'?products:products.filter(p=>p.category===cat);return [...new Set(pool.map(p=>p.brand))].sort()},[products,cat])
  const filtered=useMemo(()=>{
    let arr=[...products]
    if(cat!=='All') arr=arr.filter(p=>p.category===cat)
    const q=query.trim().toLowerCase()
    if(q) arr=arr.filter(p=>p.title.toLowerCase().includes(q)||p.brand.toLowerCase().includes(q))
    if(unit==='meter') arr=arr.filter(p=>p.unitType==='meter')
    if(unit==='unit') arr=arr.filter(p=>p.unitType!=='meter')
    const min=priceMin?Number(priceMin):null; const max=priceMax?Number(priceMax):null
    if(min!=null) arr=arr.filter(p=>p.price>=min)
    if(max!=null) arr=arr.filter(p=>p.price<=max)
    if(brands.size) arr=arr.filter(p=>brands.has(p.brand))
    switch(sort){
      case 'price-asc': arr.sort((a,b)=>a.price-b.price); break
      case 'price-desc': arr.sort((a,b)=>b.price-a.price); break
      case 'rating': arr.sort((a,b)=>b.rating-a.rating); break
      default: arr.sort((a,b)=>b.popularity-a.popularity)
    }
    return arr
  },[products,cat,query,unit,priceMin,priceMax,brands,sort])
  const unitSuffix=p=>p.unitType==='meter'?'/m':''
  return (
    <main className="container">
      <div className="section-title">
        <h2>Top Products</h2>
        <div className="muted"><span>{filtered.length}</span> items</div>
      </div>
      <div className="layout">
        <aside className="sidebar" id="sidebar">
          <div className="side-section">
            <div className="side-title">Categories</div>
            <div className="side-list">
              {[...categories].map(c=><button key={c} className={'chip'+(c===cat?' active':'')} onClick={()=>{setBrands(new Set()); setCatAndUrl(c)}}>{c}</button>)}
            </div>
          </div>
          <div className="side-section">
            <div className="side-title">Unit</div>
            <label><input type="radio" name="unit" value="all" checked={unit==='all'} onChange={e=>setUnit(e.target.value)} /> All</label>
            <label><input type="radio" name="unit" value="meter" checked={unit==='meter'} onChange={e=>setUnit(e.target.value)} /> Per Meter</label>
            <label><input type="radio" name="unit" value="unit" checked={unit==='unit'} onChange={e=>setUnit(e.target.value)} /> Ready Items</label>
          </div>
          <div className="side-section">
            <div className="side-title">Price</div>
            <div className="form-row">
              <input value={priceMin} onChange={e=>setPriceMin(e.target.value)} type="number" placeholder="Min" className="input input-narrow" />
              <span className="muted">—</span>
              <input value={priceMax} onChange={e=>setPriceMax(e.target.value)} type="number" placeholder="Max" className="input input-narrow" />
              <button className="btn mini" onClick={()=>{}}>Apply</button>
              <button className="btn-outline mini" onClick={()=>{setPriceMin('');setPriceMax('')}}>Clear</button>
            </div>
          </div>
          <div className="side-section">
            <div className="side-title">Brands</div>
            <div className="brand-list">
              {brandPool.map(br=>{
                const checked=brands.has(br)
                return <label key={br}><input type="checkbox" checked={checked} onChange={e=>{const ns=new Set(brands); if(e.target.checked) ns.add(br); else ns.delete(br); setBrands(ns)}}/> {br}</label>
              })}
            </div>
          </div>
        </aside>
        <div>
          <div className="filters">
            <input placeholder="Search..." value={query} onChange={e=>setQuery(e.target.value)} className="chip search-input" />
            <select value={sort} onChange={e=>setSort(e.target.value)} className="chip sort" aria-label="Sort">
              <option value="pop">Popularity</option>
              <option value="rating">Rating</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
            </select>
          </div>
          <section className="grid" aria-live="polite">
            {filtered.map(p=>(
              <div key={p.id} className="card">
                <div className="card-media">
                  <img src={p.thumbnail} alt={p.title} />
                </div>
                <div className="card-body">
                  <div className="title">{p.title}</div>
                  <div className="muted">{p.brand} • {p.category}</div>
                  <div className="price">
                    <div className="price-now">{money(p.price)}{unitSuffix(p)}</div>
                    <div className="price-old">{money(p.mrp)}</div>
                    <div className="rating">{p.rating.toFixed(1)} ★</div>
                  </div>
                  <div className="card-actions">
                    <Link className="btn mini" to={`/product/${encodeURIComponent(p.id)}`}>View</Link>
                    <button className="btn-outline mini" onClick={()=>cart.add(p,1)}>Add to Cart</button>
                  </div>
                </div>
              </div>
            ))}
          </section>
        </div>
      </div>
    </main>
  )
}

function Product({cart}){
  const {id}=useParams()
  const [p,setP]=useState(null)
  const [qty,setQty]=useState(1)
  useEffect(()=>{fetch('/products.json').then(r=>r.json()).then(list=>setP(list.find(x=>x.id===id)||list[0]))},[id])
  if(!p) return null
  const unitSuffix=p.unitType==='meter'?'/m':''
  const step=p.qtyStep||1
  const min=p.minQty||1
  return (
    <main className="container">
      <div className="detail">
        <div className="gallery">
          <img className="img-bordered" src={(p.images&&p.images[0])||p.thumbnail} alt={p.title} />
        </div>
        <div>
          <h1 className="title">{p.title}</h1>
          <div className="muted">{p.brand} • {p.category}</div>
          <div className="price my-10">
            <div className="price-now">{money(p.price)}{unitSuffix}</div>
            <div className="price-old">{money(p.mrp)}</div>
          </div>
          <p>{p.description}</p>
          <div className="qty">
            <label className="muted">{p.unitType==='meter'?'Meters':'Qty'}</label>
            <input type="number" min={min} step={step} value={qty} onChange={e=>setQty(parseFloat(e.target.value||'1'))} />
            <button className="btn" onClick={()=>cart.add(p,qty)}>Add to Cart</button>
          </div>
          <div className="mt-16">
            <h3>Specifications</h3>
            <div className="specs">
              {Object.entries(p.specs||{}).map(([k,v])=><div key={k} className="spec"><span className="muted">{k}</span><strong>{v}</strong></div>)}
            </div>
          </div>
        </div>
      </div>
    </main>
  )
}

function Cart({cart}){
  const nav=useNavigate()
  const t=useMemo(()=>{
    const subtotal=cart.total
    const shipping=subtotal>999?0:(cart.items.length?69:0)
    const discount=0
    const total=subtotal+shipping-discount
    return {subtotal,shipping,discount,total}
  },[cart.total,cart.items.length])
  return (
    <main className="container">
      <h2>Your Cart</h2>
      <div className="cart-layout">
        <div>
          <table className="cart-table">
            <thead><tr><th>Item</th><th>Title</th><th>Price</th><th>Qty</th><th>Total</th><th></th></tr></thead>
            <tbody>
              {cart.items.map(it=>(
                <tr key={it.id}>
                  <td><img className="thumb-72" src={it.thumbnail} alt={it.title} /></td>
                  <td>{it.title}</td>
                  <td>{money(it.price)}{it.unitType==='meter'?'/m':''}</td>
                  <td><input className="input-qty" type="number" min={it.minQty||1} step={it.qtyStep||1} value={it.qty} onChange={e=>cart.update(it.id,parseFloat(e.target.value||'1'))} /></td>
                  <td>{money(it.price*it.qty)}</td>
                  <td><button className="btn-outline mini" onClick={()=>cart.remove(it.id)}>Remove</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="totals">
          <div className="total-line"><span className="muted">Subtotal</span><strong>{money(t.subtotal)}</strong></div>
          <div className="total-line"><span className="muted">Shipping</span><strong>{t.shipping?money(t.shipping):'Free'}</strong></div>
          <div className="total-line"><span className="muted">Discount</span><strong>—</strong></div>
          <div className="total-line total-pay"><span>Payable</span><span>{money(t.total)}</span></div>
          <button className="btn" onClick={()=>{if(!cart.items.length){alert('Cart is empty');return} nav('/checkout')}}>Proceed to Checkout</button>
        </div>
      </div>
    </main>
  )
}

function Checkout({cart}){
  const [method,setMethod]=useState('card')
  const [addr,setAddr]=useState({name:'',phone:'',pincode:'',address:'',city:'',state:''})
  const [card,setCard]=useState({number:'',name:'',expiry:'',cvv:''})
  const [upi,setUpi]=useState('')
  const [err,setErr]=useState('')
  const [success,setSuccess]=useState(null)
  const nav=useNavigate()
  const t=useMemo(()=>{
    const subtotal=cart.total
    const shipping=subtotal>999?0:(cart.items.length?69:0)
    const discount=0
    const total=subtotal+shipping-discount
    return {subtotal,shipping,discount,total}
  },[cart.total,cart.items.length])
  const luhn=s=>{const d=s.replace(/\D/g,'');let sum=0;let alt=false;for(let i=d.length-1;i>=0;i--){let n=parseInt(d[i],10);if(alt){n*=2;if(n>9)n-=9}sum+=n;alt=!alt}return d.length>=13&&sum%10===0}
  const validExpiry=e=>/^(0[1-9]|1[0-2])\/\d{2}$/.test(e)
  const pay=()=>{
    setErr('')
    if(!addr.name||!addr.phone||!addr.pincode||!addr.address||!addr.city||!addr.state){setErr('Please fill address details');return}
    if(method==='card'){
      if(!luhn(card.number)){setErr('Invalid card number');return}
      if(!validExpiry(card.expiry)){setErr('Invalid expiry MM/YY');return}
      if(!/^\d{3,4}$/.test(card.cvv)){setErr('Invalid CVV');return}
    }else{
      if(!/^[\w.\-]+@[\w\-]+$/.test(upi)){setErr('Invalid UPI ID');return}
    }
    const id='ODR'+Math.random().toString(36).slice(2,8).toUpperCase()
    setSuccess({id,total:t.total,method})
    cart.clear()
  }
  if(!cart.items.length && !success){return (
    <main className="container center-main">
      <div className="panel panel-narrow">
        <h3 className="no-margin">Cart is empty</h3>
        <button className="btn" onClick={()=>nav('/')}>Continue Shopping</button>
      </div>
    </main>
  )}
  return (
    <main className="container">
      <h2>Checkout</h2>
      {success?(
        <div className="panel panel-narrow">
          <h3 className="no-margin">Payment Successful</h3>
          <div className="muted">Order ID: {success.id}</div>
          <div className="muted">Paid: {money(success.total)} via {success.method==='card'?'Card':'UPI'}</div>
          <button className="btn" onClick={()=>nav('/')}>Go to Home</button>
        </div>
      ):(
        <div className="cart-layout">
          <div>
            <div className="panel">
              <h3 className="no-margin">Delivery Address</h3>
              <div className="form-row">
                <input className="input" placeholder="Full Name" value={addr.name} onChange={e=>setAddr({...addr,name:e.target.value})}/>
                <input className="input" placeholder="Phone" value={addr.phone} onChange={e=>setAddr({...addr,phone:e.target.value.replace(/[^0-9]/g,'')})}/>
              </div>
              <div className="form-row">
                <input className="input" placeholder="Pincode" value={addr.pincode} onChange={e=>setAddr({...addr,pincode:e.target.value.replace(/[^0-9]/g,'')})}/>
                <input className="input" placeholder="City" value={addr.city} onChange={e=>setAddr({...addr,city:e.target.value})}/>
                <input className="input" placeholder="State" value={addr.state} onChange={e=>setAddr({...addr,state:e.target.value})}/>
              </div>
              <input className="input" placeholder="Address (House, Street)" value={addr.address} onChange={e=>setAddr({...addr,address:e.target.value})}/>
            </div>
            <div className="panel">
              <h3 className="no-margin">Payment</h3>
              <div className="form-row">
                <button type="button" className={'chip'+(method==='card'?' active':'')} onClick={()=>setMethod('card')}>Card</button>
                <button type="button" className={'chip'+(method==='upi'?' active':'')} onClick={()=>setMethod('upi')}>UPI</button>
              </div>
              {method==='card'?(
                <>
                  <input className="input" placeholder="Card Number" value={card.number} onChange={e=>setCard({...card,number:e.target.value.replace(/[^0-9]/g,'')})}/>
                  <div className="form-row">
                    <input className="input" placeholder="Name on Card" value={card.name} onChange={e=>setCard({...card,name:e.target.value})}/>
                    <input className="input" placeholder="MM/YY" value={card.expiry} onChange={e=>setCard({...card,expiry:e.target.value})}/>
                    <input className="input" placeholder="CVV" value={card.cvv} onChange={e=>setCard({...card,cvv:e.target.value.replace(/[^0-9]/g,'')})}/>
                  </div>
                </>
              ):(
                <input className="input" placeholder="yourid@upi" value={upi} onChange={e=>setUpi(e.target.value)}/>
              )}
              <div className="form-error">{err}</div>
              <button className="btn" onClick={pay}>Pay Now</button>
            </div>
          </div>
          <div className="totals">
            <div className="total-line"><span className="muted">Subtotal</span><strong>{money(t.subtotal)}</strong></div>
            <div className="total-line"><span className="muted">Shipping</span><strong>{t.shipping?money(t.shipping):'Free'}</strong></div>
            <div className="total-line"><span className="muted">Discount</span><strong>—</strong></div>
            <div className="total-line total-pay"><span>Payable</span><span>{money(t.total)}</span></div>
          </div>
        </div>
      )}
    </main>
  )
}
function Login({auth}){
  const nav=useNavigate()
  const [email,setEmail]=useState('')
  const [pass,setPass]=useState('')
  const [name,setName]=useState('')
  const [err,setErr]=useState('')
  return (
    <main className="container center-main">
      <form onSubmit={e=>{e.preventDefault(); setErr(''); try{if(!email||!pass) throw new Error('Missing credentials'); auth.login(email,pass,name); nav('/')}catch(ex){setErr(ex.message||'Login failed')}}} className="panel panel-narrow">
        <h2 className="no-margin">Login</h2>
        <div className="muted">Demo login stores basic info locally</div>
        <label>Email</label>
        <input value={email} onChange={e=>setEmail(e.target.value)} type="email" placeholder="you@example.com" required className="input"/>
        <label>Password</label>
        <input value={pass} onChange={e=>setPass(e.target.value)} type="password" placeholder="••••••••" required minLength={4} className="input"/>
        <label>Name</label>
        <input value={name} onChange={e=>setName(e.target.value)} type="text" placeholder="Your name" className="input"/>
        <div className="muted form-error">{err}</div>
        <button className="btn" type="submit">Login</button>
      </form>
    </main>
  )
}

export default function App(){
  const auth=useAuth()
  const cart=useCart()
  return (
    <BrowserRouter>
      <Header count={cart.count} auth={auth}/>
      <Routes>
        <Route path="/" element={<Home cart={cart}/>} />
        <Route path="/product/:id" element={<Product cart={cart}/>} />
        <Route path="/cart" element={<Cart cart={cart}/>} />
        <Route path="/login" element={<Login auth={auth}/>} />
        <Route path="/checkout" element={<Checkout cart={cart}/>} />
      </Routes>
      <footer className="container footer"><div>Made for demo • No payments/PII collected • © ShopHub</div></footer>
    </BrowserRouter>
  )
}
