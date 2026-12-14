import React, { useEffect, useMemo, useState } from 'react';
import { ShoppingBag, Plus, Minus, X, ArrowRight, CheckCircle2, ChefHat, Instagram, Heart } from 'lucide-react';
import { appConfig } from './config';

const money = cents => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(cents / 100);

export default function App() {
  const [products, setProducts] = useState([]);
  const [cart, setCart] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [cartOpen, setCartOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [order, setOrder] = useState(null);
  const [customer, setCustomer] = useState({ customerName: '', email: '', phone: '', address: '' });

  // Load catalogue from API on first render.
  useEffect(() => {
    fetch(`${appConfig.apiBaseUrl}/api/products`)
      .then(response => { if (!response.ok) throw new Error('Could not load the menu.'); return response.json(); })
      .then(setProducts).catch(err => setError(err.message)).finally(() => setLoading(false));
  }, []);

  const cartItems = useMemo(() => Object.entries(cart).map(([id, quantity]) => {
    const product = products.find(item => item.id === Number(id));
    return product ? { ...product, quantity } : null;
  }).filter(Boolean), [cart, products]);
  const count = cartItems.reduce((sum, item) => sum + item.quantity, 0);
  const total = cartItems.reduce((sum, item) => sum + item.price_cents * item.quantity, 0);

  function changeQty(id, delta) {
    setCart(current => {
      const next = { ...current };
      const quantity = (next[id] || 0) + delta;
      if (quantity <= 0) delete next[id]; else next[id] = Math.min(quantity, 20);
      return next;
    });
  }

  async function placeOrder(event) {
    event.preventDefault();
    setError('');
    try {
      const response = await fetch(`${appConfig.apiBaseUrl}/api/orders`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...customer, items: cartItems.map(item => ({ productId: item.id, quantity: item.quantity })) })
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || 'Checkout failed.');
      setOrder(result); setCart({}); setCheckoutOpen(false); setCartOpen(false);
    } catch (err) { setError(err.message); }
  }

  return <div className="app-shell">
    <div className="announcement">{appConfig.announcement} <span className="env-tag">{appConfig.environment}</span></div>
    <header className="topbar">
      <a className="brand" href="#"><span className="brand-mark"><ChefHat size={22}/></span><span>sweet crumb<small>ARTISAN BAKERY</small></span></a>
      <nav><a href="#menu">Our menu</a><a href="#story">Our story</a><a href="#visit">Visit us</a></nav>
      <button className="cart-button" onClick={() => setCartOpen(true)} aria-label="Open shopping cart"><ShoppingBag size={19}/> <span>Bag</span><b>{count}</b></button>
    </header>

    <main>
      <section className="hero">
        <div className="hero-copy"><div className="eyebrow"><span/> SMALL BATCH. BIG HEART.</div>
          <h1>A little joy,<br/><em>fresh from</em> the oven.</h1>
          <p>Thoughtful ingredients, time-honoured recipes, and the kind of treats that make an ordinary day feel special.</p>
          <a className="primary-link" href="#menu">Explore the menu <ArrowRight size={17}/></a>
          <div className="hero-note"><span className="note-line"/> Made fresh every morning, just for you.</div>
        </div>
        <div className="hero-photo"><img src="https://images.unsplash.com/photo-1509440159596-0249088772ff?w=1400" alt="Fresh artisan bread on a bakery table"/><div className="photo-stamp">GOOD<br/>THINGS<br/><b>BAKE</b><br/>HERE</div></div>
      </section>

      <section className="promise"><div><span>01</span><b>Real ingredients</b><small>Nothing artificial, ever.</small></div><div><span>02</span><b>Made with patience</b><small>Slow rises, better flavour.</small></div><div><span>03</span><b>Local love</b><small>Baked here, shared nearby.</small></div></section>

      <section className="menu-section" id="menu">
        <div className="section-heading"><div><div className="eyebrow">THE GOOD STUFF</div><h2>Fresh from our kitchen</h2></div><p>A few of our everyday favourites.<br/>Your next happy moment is right here.</p></div>
        {error && <div className="notice">{error}</div>}
        {loading ? <p className="loading">Warming up the ovens…</p> : <div className="product-grid">
          {products.map((product, index) => <article className="product-card" key={product.id}>
            <div className="product-image"><img src={product.image_url} alt={product.name} loading="lazy"/><span className="product-number">0{index + 1}</span><button className="add-button" onClick={() => changeQty(product.id, 1)} aria-label={`Add ${product.name} to bag`}><Plus size={20}/></button></div>
            <div className="product-meta"><span>{product.category}</span><b>{money(product.price_cents)}</b></div>
            <h3>{product.name}</h3><p>{product.description}</p>
            {cart[product.id] > 0 && <div className="inline-quantity"><button onClick={() => changeQty(product.id, -1)}><Minus size={14}/></button><span>{cart[product.id]} in your bag</span><button onClick={() => changeQty(product.id, 1)}><Plus size={14}/></button></div>}
          </article>)}
        </div>}
      </section>

      <section className="story" id="story"><div className="story-image"><img src="https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=1100" alt="Baker preparing fresh pastries"/></div><div className="story-copy"><div className="eyebrow">A NOTE FROM THE BAKERS</div><h2>Good baking takes<br/><em>the scenic route.</em></h2><p>We believe the best things can't be rushed. That's why we start early, source thoughtfully, and make every batch by hand. From the first fold of pastry to the last sprinkle of sugar, there's care in every detail.</p><div className="signature">With flour on our hands, <Heart size={15} fill="currentColor"/></div></div></section>

      <section className="visit" id="visit"><div><div className="eyebrow">COME SAY HELLO</div><h2>Your neighbourhood<br/>happy place.</h2><p>Fresh bakes, good coffee, and a warm welcome are waiting.</p></div><a href="#menu" className="visit-link">Find your favourite <ArrowRight size={17}/></a></section>
    </main>

    <footer><a className="brand footer-brand" href="#"><span className="brand-mark"><ChefHat size={20}/></span><span>sweet crumb<small>ARTISAN BAKERY</small></span></a><span>Made with care, and a little extra butter.</span><a href="#menu" aria-label="Back to menu"><Instagram size={18}/></a></footer>

    {cartOpen && <div className="overlay" onMouseDown={event => { if (event.target === event.currentTarget) setCartOpen(false); }}><aside className="drawer">
      <div className="drawer-head"><div><div className="eyebrow">YOUR LITTLE COLLECTION</div><h2>Your bag <span>({count})</span></h2></div><button className="icon-button" onClick={() => setCartOpen(false)} aria-label="Close cart"><X/></button></div>
      {cartItems.length === 0 ? <div className="empty-cart"><ShoppingBag size={34}/><h3>Your bag is taking a nap.</h3><p>Add something lovely from our menu.</p><button className="dark-button" onClick={() => setCartOpen(false)}>Explore the menu</button></div> :
        <><div className="drawer-items">{cartItems.map(item => <div className="drawer-item" key={item.id}><img src={item.image_url} alt=""/><div className="drawer-item-info"><b>{item.name}</b><small>{money(item.price_cents)}</small><div className="qty-control"><button onClick={() => changeQty(item.id, -1)}><Minus size={13}/></button><span>{item.quantity}</span><button onClick={() => changeQty(item.id, 1)}><Plus size={13}/></button></div></div><strong>{money(item.price_cents * item.quantity)}</strong></div>)}</div>
        <div className="drawer-bottom"><div className="subtotal"><span>Subtotal</span><b>{money(total)}</b></div><small>Delivery and taxes, if applicable, are confirmed separately.</small><button className="dark-button full" onClick={() => { setCartOpen(false); setCheckoutOpen(true); }}>Continue to checkout <ArrowRight size={17}/></button></div></>}
    </aside></div>}

    {checkoutOpen && <div className="overlay"><section className="checkout-modal"><div className="drawer-head"><div><div className="eyebrow">ALMOST SOMETHING DELICIOUS</div><h2>Delivery details</h2></div><button className="icon-button" onClick={() => setCheckoutOpen(false)} aria-label="Close checkout"><X/></button></div>
      <form onSubmit={placeOrder}><label>Your name<input required maxLength="120" value={customer.customerName} onChange={e => setCustomer({...customer, customerName:e.target.value})}/></label><label>Email address<input required type="email" maxLength="190" value={customer.email} onChange={e => setCustomer({...customer, email:e.target.value})}/></label><label>Phone number<input required maxLength="40" value={customer.phone} onChange={e => setCustomer({...customer, phone:e.target.value})}/></label><label>Delivery address<textarea required maxLength="500" rows="3" value={customer.address} onChange={e => setCustomer({...customer, address:e.target.value})}/></label>
      {error && <div className="notice">{error}</div>}<div className="subtotal checkout-total"><span>Order total</span><b>{money(total)}</b></div><button className="dark-button full" type="submit">Place order <ArrowRight size={17}/></button><small className="payment-note">Practice checkout only — payment is recorded as pending. No card details are collected.</small></form>
    </section></div>}

    {order && <div className="overlay"><section className="success-modal"><CheckCircle2 size={48}/><div className="eyebrow">ORDER RECEIVED</div><h2>Thank you for choosing us.</h2><p>Your order <b>#{order.orderId}</b> is in our kitchen queue.</p><div className="receipt-total"><span>Total</span><b>{money(order.totalCents)}</b></div><p className="payment-note">Payment status: {order.paymentStatus}. This demo does not process payments.</p><button className="dark-button full" onClick={() => setOrder(null)}>Back to the bakery</button></section></div>}
  </div>;
}
