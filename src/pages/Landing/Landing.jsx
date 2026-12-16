import { useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import "./Landing.css";

const benefits = [
  { number: "01", title: "Sell with confidence", text: "A fast, focused till for cash and M-Pesa sales, customer details, and receipts.", accent: "teal" },
  { number: "02", title: "Keep stock honest", text: "See what is moving, what is running low, and where every adjustment came from.", accent: "gold" },
  { number: "03", title: "Know your day", text: "Bring sales, cash sessions, expenses, and team activity into one calm overview.", accent: "blue" },
];

function Landing() {
  const { user } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const appDestination = user?.role === "cashier" ? "/sales" : "/dashboard";
  const closeMenu = () => setMenuOpen(false);

  return (
    <div className="lp-page">
      <nav className="lp-nav" aria-label="Main navigation">
        <Link to="/" className="lp-brand" aria-label="RIS home">
          <span className="lp-brand-mark"><img src="/pwa-192x192.png" alt="" /></span>
          <span><strong className="lp-brand-name">RIS</strong><span className="lp-brand-caption">Retail Information System</span></span>
        </Link>
        <div className={`lp-nav-links${menuOpen ? " is-open" : ""}`} id="lp-nav-links">
          <a href="#benefits" onClick={closeMenu}>Why RIS</a>
          <a href="#workflow" onClick={closeMenu}>How it works</a>
          <a href="#ordering" onClick={closeMenu}>Online ordering</a>
        </div>
        <button
          type="button"
          className={`lp-menu-toggle${menuOpen ? " is-open" : ""}`}
          aria-label={menuOpen ? "Close navigation" : "Open navigation"}
          aria-expanded={menuOpen}
          aria-controls="lp-nav-links"
          onClick={() => setMenuOpen((open) => !open)}
        >
          <span />
          <span />
          <span />
        </button>
        <div className="lp-nav-actions">
          {user ? <Link to={appDestination} className="lp-btn lp-btn-small">Open workspace <span aria-hidden="true">→</span></Link> : <><Link to="/login" className="lp-login-link">Log in</Link><Link to="/signup" className="lp-btn lp-btn-small">Start free <span aria-hidden="true">→</span></Link></>}
        </div>
      </nav>

      <div className="lp-preview-note" role="status"><span className="lp-preview-dot" aria-hidden="true" /> Development preview <span aria-hidden="true">·</span> Sample data only</div>

      <main>
        <section className="lp-hero" aria-labelledby="lp-hero-title">
          <div className="lp-hero-copy">
            <p className="lp-hero-kicker"><span className="lp-kicker-line" /> The calmer way to run retail</p>
            <h1 id="lp-hero-title">The work behind your shop, <span>made clear.</span></h1>
            <p className="lp-hero-lead">RIS connects sales, stock, cash, customers, and your team in one practical workspace—so every day starts with context and ends with confidence.</p>
            {!user && <div className="lp-ctas"><Link to="/signup" className="lp-btn lp-btn-primary">Create your shop <span aria-hidden="true">→</span></Link><a href="#workflow" className="lp-btn lp-btn-ghost">See the workflow</a></div>}
            <div className="lp-trust-line"><span aria-hidden="true">✓</span> Made for Kenyan small businesses <span aria-hidden="true">·</span> Works on phone, tablet, and desktop</div>
          </div>

          <div className="lp-hero-visual" role="img" aria-label="Preview of the RIS retail workspace">
            <div className="lp-visual-grid" aria-hidden="true" />
            <div className="lp-visual-label"><span /> YOUR WORKSPACE, AT A GLANCE</div>
            <div className="lp-dashboard-card">
              <div className="lp-dashboard-top"><div><span className="lp-mini-brand">RIS / OVERVIEW</span><strong>Today at a glance</strong></div><span className="lp-live-pill"><i /> Live</span></div>
              <div className="lp-metric-grid"><div><small>Today's sales</small><strong>KES 24,850</strong><em>↑ 12.4% from yesterday</em></div><div><small>Items sold</small><strong>148</strong><em>42 products moving</em></div></div>
              <div className="lp-chart" aria-hidden="true"><span /><span /><span /><span /><span /><span /><span /></div>
              <div className="lp-dashboard-footer"><span>Sales overview</span><span>Stock healthy <b>✓</b></span></div>
            </div>
            <div className="lp-stock-tag"><span className="lp-stock-icon">↗</span><span><strong>Stock movement logged</strong><small>Sugar · ¼ kg sold</small></span><span className="lp-stock-check">✓</span></div>
            <div className="lp-visual-note"><span className="lp-note-dot" /> One clearer view of your day</div>
          </div>
        </section>

        <section className="lp-proof-strip" aria-label="RIS capabilities"><div><strong>One workspace</strong><span>for the whole shop</span></div><div><strong>Offline-ready</strong><span>for supported cash sales</span></div><div><strong>Built around</strong><span>your daily rhythm</span></div></section>

        <section className="lp-benefits" id="benefits" aria-labelledby="lp-benefits-title">
          <div className="lp-section-intro"><p className="lp-eyebrow">Everything your day needs</p><h2 id="lp-benefits-title">Less chasing.<br /><span>More running your shop.</span></h2><p>From the counter to closing time, the important details stay connected and easy to find.</p></div>
          <div className="lp-benefit-grid">{benefits.map((benefit) => <article className={`lp-benefit-card lp-benefit-card-${benefit.accent}`} key={benefit.number}><span className="lp-benefit-number">{benefit.number}</span><span className="lp-benefit-icon" aria-hidden="true">{benefit.accent === "teal" ? "↗" : benefit.accent === "gold" ? "◒" : "◌"}</span><h3>{benefit.title}</h3><p>{benefit.text}</p></article>)}</div>
        </section>

        <section className="lp-workflow" id="workflow" aria-labelledby="lp-workflow-title">
          <div className="lp-workflow-copy"><p className="lp-eyebrow">A clearer operating rhythm</p><h2 id="lp-workflow-title">From first sale to final count.</h2><p>RIS gives each part of the day a natural place: sell quickly, keep inventory current, then close with the numbers you can trust.</p><Link to={user ? appDestination : "/signup"} className="lp-text-link">{user ? "Open your workspace" : "Start with RIS"} <span aria-hidden="true">→</span></Link></div>
          <div className="lp-workflow-steps"><div><span>01</span><strong>Open</strong><small>Start a cash session</small></div><i aria-hidden="true" /><div><span>02</span><strong>Run</strong><small>Sell and update stock</small></div><i aria-hidden="true" /><div><span>03</span><strong>Review</strong><small>Close with clarity</small></div></div>
        </section>

        <section className="lp-ordering" id="ordering" aria-labelledby="lp-ordering-title"><div className="lp-ordering-icon" aria-hidden="true">↗</div><div><p className="lp-eyebrow lp-eyebrow-light">Growing with your shop</p><h2 id="lp-ordering-title">A storefront is coming next.</h2><p>Online ordering will let customers browse your catalogue, place orders, and check status—all connected to the same shop workspace.</p></div><span className="lp-coming-soon">Coming soon</span></section>

        {!user && <section className="lp-final" aria-labelledby="lp-final-title"><div><p className="lp-eyebrow">Start with a clearer day</p><h2 id="lp-final-title">Your shop deserves a simpler system.</h2></div><div className="lp-final-actions"><Link to="/signup" className="lp-btn lp-btn-primary">Create your shop <span aria-hidden="true">→</span></Link><span>Already using RIS? <Link to="/login">Log in</Link></span></div></section>}
      </main>

      <footer className="lp-footer"><Link to="/" className="lp-footer-brand">RIS<span>.</span></Link><p>Built for Kenyan small businesses and everyday retail.</p><span className="lp-footer-note">One clear view of your business.</span></footer>
    </div>
  );
}

export default Landing;
