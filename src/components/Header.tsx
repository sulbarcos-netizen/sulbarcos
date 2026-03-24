import React, { useState } from 'react';

const NAVY  = '#001B3D';
const GOLD  = '#A07F5D';
const WHITE = '#FFFFFF';
const OFFWHITE = '#FAF8F5';

const NAV_LINKS = [
  { label: 'QUEM SOMOS', href: '#sobre' },
  { label: 'SHOWROOM',   href: '#showroom' },
  { label: 'SERVIÇOS',   href: '#servicos' },
  { label: 'CONTATO',    href: '#contato' },
];

// ─── Inline SVG icons ───────────────────────────────────────────────────────

function IconPin() {
  return (
    <svg width="14" height="16" viewBox="0 0 14 18" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M7 0C3.134 0 0 3.134 0 7c0 4.97 7 11 7 11s7-6.03 7-11c0-3.866-3.134-7-7-7z"
        fill={NAVY} opacity=".9"/>
      <circle cx="7" cy="7" r="2.5" fill={WHITE}/>
    </svg>
  );
}

function IconPhone() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke={NAVY} strokeWidth="1.8"
      strokeLinecap="round" strokeLinejoin="round">
      <path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07A19.5 19.5 0 015.13 12.9 19.79 19.79 0 012.07 4.28 2 2 0 014.07 2h3a2 2 0 012 1.72c.127.96.36 1.9.7 2.81a2 2 0 01-.45 2.11L8.09 9.91a16 16 0 006 6l1.27-1.27a2 2 0 012.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0122 16.92z"/>
    </svg>
  );
}

function IconChat() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke={WHITE}
      strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z"/>
    </svg>
  );
}

function IconMenu() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke={NAVY}
      strokeWidth="2" strokeLinecap="round">
      <line x1="3" y1="6"  x2="21" y2="6"/>
      <line x1="3" y1="12" x2="21" y2="12"/>
      <line x1="3" y1="18" x2="21" y2="18"/>
    </svg>
  );
}

function IconClose() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke={NAVY}
      strokeWidth="2" strokeLinecap="round">
      <line x1="18" y1="6"  x2="6"  y2="18"/>
      <line x1="6"  y1="6"  x2="18" y2="18"/>
    </svg>
  );
}

// ─── Logo SVG (compass + yacht) ──────────────────────────────────────────────

function LogoMark() {
  return (
    <svg width="64" height="64" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
      {/* Compass rose — outer ring */}
      <circle cx="32" cy="32" r="28" stroke={NAVY} strokeWidth="1.2" opacity=".25"/>
      <circle cx="32" cy="32" r="22" stroke={NAVY} strokeWidth=".8" opacity=".18"/>

      {/* Compass cardinal points */}
      <path d="M32 4 L35 18 L32 14 L29 18 Z" fill={NAVY} opacity=".7"/>
      <path d="M32 60 L35 46 L32 50 L29 46 Z" fill={NAVY} opacity=".35"/>
      <path d="M4 32 L18 35 L14 32 L18 29 Z" fill={NAVY} opacity=".35"/>
      <path d="M60 32 L46 35 L50 32 L46 29 Z" fill={NAVY} opacity=".35"/>

      {/* Compass ordinal ticks */}
      {[45, 135, 225, 315].map((deg) => {
        const rad = (deg * Math.PI) / 180;
        const x1 = 32 + 22 * Math.cos(rad);
        const y1 = 32 + 22 * Math.sin(rad);
        const x2 = 32 + 26 * Math.cos(rad);
        const y2 = 32 + 26 * Math.sin(rad);
        return <line key={deg} x1={x1} y1={y1} x2={x2} y2={y2} stroke={NAVY} strokeWidth="1" opacity=".4"/>;
      })}

      {/* Yacht silhouette — hull */}
      <path d="M16 40 Q32 43 48 40 L44 46 Q32 49 20 46 Z" fill={NAVY}/>

      {/* Mast */}
      <line x1="32" y1="42" x2="32" y2="16" stroke={NAVY} strokeWidth="1.6"/>

      {/* Main sail */}
      <path d="M32 18 L32 40 L18 38 Z" fill={NAVY} opacity=".85"/>

      {/* Foresail */}
      <path d="M32 22 L32 40 L44 36 Z" fill={NAVY} opacity=".5"/>

      {/* Center compass dot */}
      <circle cx="32" cy="32" r="2.5" fill={NAVY}/>
      <circle cx="32" cy="32" r="1.2" fill={WHITE}/>
    </svg>
  );
}

// ─── Component ───────────────────────────────────────────────────────────────

export default function Header() {
  const [menuOpen, setMenuOpen] = useState(false);

  const topBarStyle: React.CSSProperties = {
    backgroundColor: OFFWHITE,
    borderTop: `3px solid ${GOLD}`,
    backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='4' height='4'%3E%3Crect width='4' height='4' fill='%23FAF8F5'/%3E%3Crect width='1' height='1' x='0' y='0' fill='%23E8E2D9' opacity='0.45'/%3E%3Crect width='1' height='1' x='2' y='2' fill='%23E8E2D9' opacity='0.45'/%3E%3C/svg%3E")`,
  };

  return (
    <header
      style={{ fontFamily: "'Open Sans', sans-serif", position: 'fixed', top: 0, left: 0, width: '100%', zIndex: 50, boxShadow: '0 2px 16px rgba(0,27,61,0.08)' }}
    >
      {/* ── TOP INFORMATION BAR ─────────────────────────────────── */}
      <div style={topBarStyle}>
        <div style={{ maxWidth: 1280, margin: '0 auto', padding: '0 32px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: 38 }}>

          {/* Left — address */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
            <IconPin />
            <span style={{ fontSize: 11.5, color: NAVY, letterSpacing: '.02em', fontWeight: 400, whiteSpace: 'nowrap' }}>
              Rua José Anastácio Teixeira, 1336 — Capivari de Baixo/SC
            </span>
          </div>

          {/* Right — phones */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
            <IconPhone />
            {[
              { label: 'LOJA',       number: '(48) 3622-0201',  href: 'tel:+554836220201' },
              { label: 'OFICINA',    number: '(48) 99616-5111', href: 'https://wa.me/5548996165111' },
              { label: 'FINANCEIRO', number: '(48) 99661-2222', href: 'https://wa.me/5548996612222' },
            ].map(({ label, number, href }, i) => (
              <React.Fragment key={label}>
                {i > 0 && (
                  <span style={{ width: 1, height: 14, background: GOLD, opacity: 0.4, display: 'inline-block' }}/>
                )}
                <a href={href} target={href.startsWith('https') ? '_blank' : '_self'} rel="noreferrer"
                  style={{ display: 'flex', alignItems: 'center', gap: 5, textDecoration: 'none', color: NAVY, fontSize: 11.5 }}
                  onMouseEnter={e => (e.currentTarget.style.color = GOLD)}
                  onMouseLeave={e => (e.currentTarget.style.color = NAVY)}>
                  <span style={{ fontWeight: 700, letterSpacing: '.08em', fontSize: 10, color: 'inherit', opacity: .7 }}>
                    {label}:
                  </span>
                  <span style={{ fontWeight: 500 }}>{number}</span>
                </a>
              </React.Fragment>
            ))}
          </div>
        </div>
      </div>

      {/* ── MAIN NAVIGATION BAR ─────────────────────────────────── */}
      <div style={{ backgroundColor: WHITE, borderBottom: `1px solid rgba(0,27,61,0.08)` }}>
        <div style={{ maxWidth: 1280, margin: '0 auto', padding: '0 32px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: 88 }}>

          {/* LEFT — Logo */}
          <a href="#inicio" style={{ textDecoration: 'none', display: 'flex', alignItems: 'center', gap: 14, flexShrink: 0 }}>
            <LogoMark />
            <div style={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
              <span style={{
                fontFamily: "'Montserrat', serif",
                fontWeight: 800,
                fontSize: 26,
                letterSpacing: '.06em',
                color: NAVY,
                lineHeight: 1,
              }}>
                SUL BARCOS
              </span>
              <span style={{
                fontFamily: "'Open Sans', sans-serif",
                fontWeight: 400,
                fontSize: 9.5,
                letterSpacing: '.18em',
                color: GOLD,
                textTransform: 'uppercase',
                lineHeight: 1,
              }}>
                SERVIÇOS NÁUTICOS&nbsp;•&nbsp;VENDA&nbsp;•&nbsp;MANUTENÇÃO
              </span>
            </div>
          </a>

          {/* CENTER — Nav links */}
          <nav style={{ display: 'flex', alignItems: 'center', gap: 36 }} className="hidden-mobile">
            {NAV_LINKS.map(({ label, href }) => (
              <a key={label} href={href}
                style={{
                  textDecoration: 'none',
                  color: NAVY,
                  fontSize: 11.5,
                  fontWeight: 700,
                  letterSpacing: '.14em',
                  paddingBottom: 4,
                  borderBottom: '2px solid transparent',
                  transition: 'border-color .2s, color .2s',
                }}
                onMouseEnter={e => {
                  e.currentTarget.style.borderBottomColor = GOLD;
                  e.currentTarget.style.color = GOLD;
                }}
                onMouseLeave={e => {
                  e.currentTarget.style.borderBottomColor = 'transparent';
                  e.currentTarget.style.color = NAVY;
                }}>
                {label}
              </a>
            ))}
          </nav>

          {/* RIGHT — CTA + mobile toggle */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <a href="https://wa.me/5548996165111?text=Ol%C3%A1!%20Gostaria%20de%20agendar%20um%20servi%C3%A7o%20na%20oficina."
              target="_blank" rel="noreferrer"
              style={{
                display: 'flex', alignItems: 'center', gap: 8,
                backgroundColor: NAVY, color: WHITE,
                padding: '10px 20px',
                borderRadius: 4,
                textDecoration: 'none',
                fontSize: 11.5,
                fontWeight: 700,
                letterSpacing: '.12em',
                whiteSpace: 'nowrap',
                transition: 'background-color .2s',
              }}
              onMouseEnter={e => (e.currentTarget.style.backgroundColor = GOLD)}
              onMouseLeave={e => (e.currentTarget.style.backgroundColor = NAVY)}>
              <IconChat />
              AGENDAR OFICINA
            </a>

            {/* Mobile hamburger */}
            <button
              onClick={() => setMenuOpen(!menuOpen)}
              style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 4, display: 'none' }}
              className="mobile-menu-btn"
              aria-label="Menu">
              {menuOpen ? <IconClose /> : <IconMenu />}
            </button>
          </div>
        </div>

        {/* ── MOBILE MENU ─────────────────────────────────────────── */}
        {menuOpen && (
          <div style={{ backgroundColor: WHITE, borderTop: `1px solid rgba(0,27,61,0.08)`, padding: '12px 32px 20px' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              {NAV_LINKS.map(({ label, href }) => (
                <a key={label} href={href}
                  onClick={() => setMenuOpen(false)}
                  style={{
                    textDecoration: 'none', color: NAVY,
                    fontSize: 12, fontWeight: 700, letterSpacing: '.12em',
                    padding: '11px 0',
                    borderBottom: `1px solid rgba(0,27,61,0.06)`,
                    display: 'block',
                  }}>
                  {label}
                </a>
              ))}
              <a href="https://wa.me/5548996165111"
                target="_blank" rel="noreferrer"
                onClick={() => setMenuOpen(false)}
                style={{
                  marginTop: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
                  backgroundColor: NAVY, color: WHITE, padding: '12px 20px', borderRadius: 4,
                  textDecoration: 'none', fontSize: 12, fontWeight: 700, letterSpacing: '.12em',
                }}>
                <IconChat />
                AGENDAR OFICINA
              </a>
            </div>
          </div>
        )}
      </div>

      {/* Responsive styles injected once */}
      <style>{`
        @media (max-width: 1023px) {
          .hidden-mobile { display: none !important; }
          .mobile-menu-btn { display: flex !important; }
        }
      `}</style>
    </header>
  );
}
