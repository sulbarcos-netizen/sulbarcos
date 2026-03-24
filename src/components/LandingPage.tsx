import React, { useEffect, useRef, useState } from 'react';
import Header from './Header';
import { saveLead } from '../lib/supabase';

// ─── Design System ───
const C = {
  primary:      '#001B3D',
  primaryLight: '#002B5C',
  bg:           '#F8F9FA',
  bgAlt:        '#EEF2F7',
  white:        '#FFFFFF',
  text:         '#1A2B3C',
  textMuted:    '#8E9AAF',
  border:       '#DDE3ED',
  accent:       '#00B4D8',   // Ciano — CTAs WhatsApp
  accentHover:  '#0090AE',
  orange:       '#FF6B35',   // Destaque secundário
  gold:         '#B8860B',   // Compatível com header
};

// ─── Contact links ───
const LINKS = {
  loja:       'tel:+554836220201',
  financeiro: 'https://wa.me/5548996612222',
  oficina:    'https://wa.me/5548996165111',
  instagram:  'https://www.instagram.com/sulbarcosemotoresdepopa/',
  facebook:   'https://www.facebook.com/share/14TySeFQrRF/',
  email:      'mailto:sulbarcos@gmail.com',
  maps:       'https://maps.app.goo.gl/ZWvjNqqMkhdrpw9v5',
  avaliacoes: 'https://www.google.com/search?kgmid=/g/1tctmzlm&hl=pt-BR&q=AMANTES+DA+N%C3%81UTICA#lrd=0x9521440ce84e903f:0x7b0d0fae82a4d807,3,,,,',
  catalogo:   'https://photos.app.goo.gl/9x4yzCB5a4jB9bVS8',
  produtos:   'https://drive.google.com/file/d/15A6pOEOk1iFD6uFq7Yyx7tRybl_ctLiU/view',
  servicos:   'https://drive.google.com/file/d/1nMwDIbYszqoiPvqXD9zFJEcPGWI9edum/view',
  horario:    'https://drive.google.com/file/d/1H3yQKXJLm3Ibzq0XTBL7c6TJQ7T2FnFh/view',
  videos:     'https://photos.app.goo.gl/ErV3kqZQ1Xn8dQoB6',
};

// Webhook n8n — recebe dados do formulário de orçamento
const WEBHOOK_URL = 'https://n8n.eltonrosa.site/webhook/sulbarcos-contato';

function wa(num: string, msg: string) {
  return `https://wa.me/${num}?text=${encodeURIComponent(msg)}`;
}

// ─── Scroll reveal ───
function useScrollReveal() {
  const refs = useRef<(HTMLElement | null)[]>([]);
  useEffect(() => {
    const obs = new IntersectionObserver(
      (entries) => entries.forEach((e) => {
        if (e.isIntersecting) { e.target.classList.add('revealed'); obs.unobserve(e.target); }
      }),
      { threshold: 0.07, rootMargin: '0px 0px -30px 0px' }
    );
    refs.current.forEach((r) => { if (r) obs.observe(r); });
    return () => obs.disconnect();
  }, []);
  return (el: HTMLElement | null) => { if (el && !refs.current.includes(el)) refs.current.push(el); };
}

// ─── WhatsApp Icon ───
function WaIcon({ size = 18 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor">
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347zM12 0C5.373 0 0 5.373 0 12c0 2.125.549 4.122 1.514 5.855L0 24l6.305-1.485A11.944 11.944 0 0012 24c6.627 0 12-5.373 12-12S18.627 0 12 0zm0 21.818a9.794 9.794 0 01-5.007-1.375l-.36-.213-3.735.879.939-3.638-.234-.374A9.786 9.786 0 012.182 12C2.182 6.57 6.57 2.182 12 2.182S21.818 6.57 21.818 12 17.43 21.818 12 21.818z"/>
    </svg>
  );
}

// ─── Contact Form ───
function ContactForm() {
  const [form, setForm] = useState({ nome: '', telefone: '', cidade: '', interesse: '', mensagem: '' });
  const [status, setStatus] = useState<'idle' | 'sending' | 'ok' | 'error'>('idle');

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus('sending');
    try {
      // Salva no Supabase e dispara webhook n8n em paralelo
      await Promise.all([
        saveLead({ ...form, source: 'site_contato' }),
        fetch(WEBHOOK_URL, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ ...form, webhook_source: 'site_contato', timestamp: new Date().toISOString() }),
        }),
      ]);
      setStatus('ok');
      setForm({ nome: '', telefone: '', cidade: '', interesse: '', mensagem: '' });
    } catch {
      setStatus('error');
    }
  };

  const inputCls = `w-full border border-[${C.border}] bg-white px-4 py-3 text-sm text-[${C.text}] font-['Open_Sans'] focus:outline-none focus:border-[${C.accent}] transition-colors rounded-none`;

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider mb-1.5" style={{ color: C.textMuted }}>Nome *</label>
          <input name="nome" value={form.nome} onChange={handleChange} required placeholder="Seu nome completo"
            className="w-full border bg-white px-4 py-3 text-sm focus:outline-none transition-colors"
            style={{ borderColor: C.border, color: C.text, fontFamily: "'Open Sans', sans-serif" }}
            onFocus={e => e.target.style.borderColor = C.accent}
            onBlur={e => e.target.style.borderColor = C.border}
          />
        </div>
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider mb-1.5" style={{ color: C.textMuted }}>Telefone *</label>
          <input name="telefone" value={form.telefone} onChange={handleChange} required placeholder="(48) 9 9999-9999"
            className="w-full border bg-white px-4 py-3 text-sm focus:outline-none transition-colors"
            style={{ borderColor: C.border, color: C.text, fontFamily: "'Open Sans', sans-serif" }}
            onFocus={e => e.target.style.borderColor = C.accent}
            onBlur={e => e.target.style.borderColor = C.border}
          />
        </div>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider mb-1.5" style={{ color: C.textMuted }}>Cidade</label>
          <input name="cidade" value={form.cidade} onChange={handleChange} placeholder="Sua cidade"
            className="w-full border bg-white px-4 py-3 text-sm focus:outline-none transition-colors"
            style={{ borderColor: C.border, color: C.text, fontFamily: "'Open Sans', sans-serif" }}
            onFocus={e => e.target.style.borderColor = C.accent}
            onBlur={e => e.target.style.borderColor = C.border}
          />
        </div>
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider mb-1.5" style={{ color: C.textMuted }}>Interesse *</label>
          <select name="interesse" value={form.interesse} onChange={handleChange} required
            className="w-full border bg-white px-4 py-3 text-sm focus:outline-none transition-colors appearance-none"
            style={{ borderColor: C.border, color: form.interesse ? C.text : C.textMuted, fontFamily: "'Open Sans', sans-serif" }}
          >
            <option value="">Selecione...</option>
            <option value="motor_novo">Compra de Motor Novo</option>
            <option value="barco_novo">Compra de Barco / Lancha</option>
            <option value="manutencao">Manutenção / Oficina</option>
            <option value="pecas">Peças e Acessórios</option>
            <option value="documentacao">Documentação Náutica</option>
            <option value="orcamento_geral">Orçamento Geral</option>
          </select>
        </div>
      </div>
      <div>
        <label className="block text-xs font-semibold uppercase tracking-wider mb-1.5" style={{ color: C.textMuted }}>Mensagem</label>
        <textarea name="mensagem" value={form.mensagem} onChange={handleChange} rows={4}
          placeholder="Descreva o que você precisa. Ex: tipo de embarcação, modelo de motor, problema a reparar..."
          className="w-full border bg-white px-4 py-3 text-sm focus:outline-none transition-colors resize-none"
          style={{ borderColor: C.border, color: C.text, fontFamily: "'Open Sans', sans-serif" }}
          onFocus={e => e.target.style.borderColor = C.accent}
          onBlur={e => e.target.style.borderColor = C.border}
        />
      </div>

      {status === 'ok' && (
        <div className="p-4 text-sm font-medium" style={{ background: '#E8F9F2', color: '#1A7A4A', border: '1px solid #A3D9B8' }}>
          ✓ Mensagem enviada com sucesso! Entraremos em contato em breve.
        </div>
      )}
      {status === 'error' && (
        <div className="p-4 text-sm font-medium" style={{ background: '#FEF2F2', color: '#991B1B', border: '1px solid #FCA5A5' }}>
          Erro ao enviar. Tente pelo WhatsApp ou telefone.
        </div>
      )}

      <button type="submit" disabled={status === 'sending'}
        className="flex items-center justify-center gap-3 py-4 px-8 text-sm font-bold uppercase tracking-widest text-white transition-all disabled:opacity-60"
        style={{ background: C.accent, fontFamily: "'Montserrat', sans-serif", letterSpacing: '0.12em' }}
        onMouseEnter={e => (e.currentTarget.style.background = C.accentHover)}
        onMouseLeave={e => (e.currentTarget.style.background = C.accent)}
      >
        {status === 'sending' ? 'Enviando...' : (
          <>
            <WaIcon size={16} />
            Solicitar Orçamento
          </>
        )}
      </button>
      <p className="text-xs text-center" style={{ color: C.textMuted }}>
        Seus dados são usados apenas para responder seu orçamento.
      </p>
    </form>
  );
}

// ─── Main Component ───
export default function SulBarcosLandingPage() {
  const r = useScrollReveal();

  return (
    <div style={{ background: C.bg, color: C.text, fontFamily: "'Open Sans', sans-serif" }} className="overflow-x-hidden">
      <style>{`
        .reveal { opacity: 0; transform: translateY(24px); transition: opacity .7s ease, transform .7s ease; }
        .reveal.revealed { opacity: 1; transform: none; }
        .d1 { transition-delay: 80ms }  .d2 { transition-delay: 160ms }
        .d3 { transition-delay: 240ms } .d4 { transition-delay: 320ms }
        .svc-card:hover { transform: translateY(-4px); border-color: ${C.accent}; box-shadow: 0 12px 40px rgba(0,27,61,.10); }
        .svc-card { transition: all .35s ease; }
        .blog-card:hover { transform: translateY(-4px); box-shadow: 0 12px 40px rgba(0,27,61,.10); }
        .blog-card { transition: all .35s ease; }
        .gimg { width:100%; height:100%; object-fit:cover; transition: transform .5s ease; }
        .gitem { overflow: hidden; }
        .gitem:hover .gimg { transform: scale(1.05); }
        .wa-btn:hover { filter: brightness(0.92); transform: translateY(-1px); }
        .wa-btn { transition: all .25s ease; }
        img { max-width: 100%; }
      `}</style>

      <Header />

      {/* ─────────────── HERO ─────────────── */}
      <section id="inicio" className="pt-44 pb-20 px-5 md:px-10 relative overflow-hidden" style={{ background: C.bg }}>
        {/* Decorative bg shape */}
        <div className="absolute top-0 right-0 w-1/2 h-full pointer-events-none" style={{
          background: `linear-gradient(135deg, ${C.bgAlt} 0%, transparent 60%)`,
          clipPath: 'polygon(20% 0, 100% 0, 100% 100%, 0% 100%)'
        }}></div>

        <div className="container mx-auto max-w-7xl grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-center relative z-10">
          {/* Left */}
          <div>
            <div ref={r} className="reveal inline-flex items-center gap-2 mb-6 px-3 py-1.5 text-xs font-semibold uppercase tracking-widest rounded-full"
              style={{ background: `${C.accent}15`, color: C.accent, border: `1px solid ${C.accent}30` }}>
              Assistência Técnica Autorizada
            </div>

            <h1 ref={r} className="reveal d1 text-4xl md:text-5xl lg:text-[52px] font-['Montserrat'] font-bold leading-[1.1] mb-6" style={{ color: C.primary }}>
              Potência e Conforto para quem vive o{' '}
              <span style={{ color: C.accent }}>Extraordinário.</span>
            </h1>

            <p ref={r} className="reveal d2 text-lg leading-[1.85] mb-8 max-w-xl" style={{ color: C.textMuted }}>
              Especialistas em motores de popa e barcos. Assistência técnica autorizada Suzuki, Yamaha e Mercury — com o suporte de quem entende cada detalhe da sua navegação.
            </p>

            <div ref={r} className="reveal d3 flex flex-col sm:flex-row gap-3 mb-10">
              <a href={wa('5548996165111', 'Olá! Gostaria de uma consultoria sobre motores e embarcações.')}
                target="_blank" rel="noreferrer"
                className="wa-btn inline-flex items-center justify-center gap-2.5 px-8 py-4 text-sm font-bold uppercase tracking-wider text-white"
                style={{ background: C.accent, fontFamily: "'Montserrat', sans-serif" }}>
                <WaIcon size={18} />
                Consultoria via WhatsApp
              </a>
              <a href={LINKS.loja}
                className="inline-flex items-center justify-center gap-2 px-7 py-4 text-sm font-bold uppercase tracking-wider transition-all"
                style={{ border: `2px solid ${C.primary}`, color: C.primary, fontFamily: "'Montserrat', sans-serif" }}
                onMouseEnter={e => { e.currentTarget.style.background = C.primary; e.currentTarget.style.color = C.white; }}
                onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = C.primary; }}>
                (48) 3622-0201
              </a>
            </div>

            {/* Brand authority badges */}
            <div ref={r} className="reveal d4 pt-8 flex flex-wrap items-center gap-6" style={{ borderTop: `1px solid ${C.border}` }}>
              <span className="text-xs font-semibold uppercase tracking-widest" style={{ color: C.textMuted }}>Autorizado por:</span>
              {['SUZUKI MARINE', 'YAMAHA NÁUTICA', 'MERCURY'].map((brand) => (
                <span key={brand} className="text-xs font-bold uppercase tracking-wider px-3 py-1.5 rounded"
                  style={{ background: C.primary, color: C.white, letterSpacing: '.1em' }}>
                  {brand}
                </span>
              ))}
            </div>
          </div>

          {/* Right — image */}
          <div ref={r} className="reveal d2 relative h-[50vh] lg:h-[72vh] w-full">
            <div className="absolute inset-0 rounded-sm overflow-hidden" style={{ border: `3px solid ${C.accent}25` }}>
              <img src="/images/sul-barcos-hero.png" alt="Embarcação Sul Barcos"
                className="w-full h-full object-cover"
                onError={(e) => {
                  e.currentTarget.style.display = 'none';
                  (e.currentTarget.parentElement as HTMLElement).style.background = `linear-gradient(160deg, ${C.bgAlt}, ${C.primary}22)`;
                }}
              />
              <div className="absolute inset-0" style={{ background: `linear-gradient(to top, ${C.primary}20 0%, transparent 50%)` }}></div>
            </div>
            {/* Accent corner lines */}
            {(['top-0 left-0', 'top-0 right-0', 'bottom-0 left-0', 'bottom-0 right-0'] as const).map((pos, i) => (
              <div key={i} className={`absolute w-6 h-6 ${pos}`} style={{
                borderTop: pos.includes('top') ? `3px solid ${C.accent}` : 'none',
                borderBottom: pos.includes('bottom') ? `3px solid ${C.accent}` : 'none',
                borderLeft: pos.includes('left') ? `3px solid ${C.accent}` : 'none',
                borderRight: pos.includes('right') ? `3px solid ${C.accent}` : 'none',
                margin: '-3px',
              }}></div>
            ))}
          </div>
        </div>
      </section>

      {/* ─────────────── SOBRE ─────────────── */}
      <section id="sobre" className="py-24 px-5 md:px-10" style={{ background: C.white }}>
        <div className="container mx-auto max-w-7xl">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-14 items-center">
            <div>
              <div ref={r} className="reveal text-xs font-bold uppercase tracking-widest mb-4" style={{ color: C.accent }}>
                Quem somos
              </div>
              <h2 ref={r} className="reveal d1 text-3xl md:text-4xl font-['Montserrat'] font-bold leading-[1.2] mb-6" style={{ color: C.primary }}>
                Sua embarcação em mãos especialistas.
              </h2>
              <p ref={r} className="reveal d2 text-base leading-[1.9] mb-6" style={{ color: C.textMuted }}>
                Localizada em Capivari de Baixo/SC, a Sul Barcos combina a venda de embarcações de alto padrão com uma oficina técnica de ponta. Somos assistência autorizada das maiores marcas mundiais — garantindo peças originais e manutenção certificada para cada tipo de embarcação.
              </p>
              <p ref={r} className="reveal d3 text-base leading-[1.9] mb-8" style={{ color: C.textMuted }}>
                Atendemos clientes de toda a região — Laguna, Florianópolis, Tubarão e litoral sul catarinense — com excelência técnica e comprometimento com a segurança na navegação.
              </p>
              <a ref={r} href={wa('5548996165111', 'Olá! Gostaria de saber mais sobre a Sul Barcos.')}
                target="_blank" rel="noreferrer"
                className="reveal d4 inline-flex items-center gap-2 text-sm font-bold uppercase tracking-wider transition-colors"
                style={{ color: C.accent }}
                onMouseEnter={e => e.currentTarget.style.color = C.primary}
                onMouseLeave={e => e.currentTarget.style.color = C.accent}>
                Fale com nossa equipe
                <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M14 5l7 7-7 7M21 12H3"/></svg>
              </a>
            </div>

            {/* Stats + brands */}
            <div className="flex flex-col gap-6">
              {/* Stats */}
              <div ref={r} className="reveal d1 grid grid-cols-3 gap-4">
                {[['+200', 'Embarcações intermediadas'], ['+12', 'Anos no mercado'], ['3', 'Marcas autorizadas']].map(([n, l]) => (
                  <div key={n} className="text-center py-8 px-3 rounded-sm" style={{ background: C.bgAlt, border: `1px solid ${C.border}` }}>
                    <div className="text-3xl font-['Montserrat'] font-bold mb-1" style={{ color: C.primary }}>{n}</div>
                    <div className="text-xs leading-snug" style={{ color: C.textMuted }}>{l}</div>
                  </div>
                ))}
              </div>

              {/* Authority */}
              <div ref={r} className="reveal d2 p-8 rounded-sm" style={{ background: C.primary }}>
                <p className="text-xs font-bold uppercase tracking-widest mb-6" style={{ color: C.accent }}>
                  Assistência Técnica Autorizada
                </p>
                <div className="flex flex-wrap gap-3 mb-6">
                  {[
                    { name: 'SUZUKI', sub: 'MARINE' },
                    { name: 'YAMAHA', sub: 'NÁUTICA' },
                    { name: 'MERCURY', sub: 'MARINE' },
                  ].map(({ name, sub }) => (
                    <div key={name} className="flex flex-col items-center justify-center px-5 py-3 rounded-sm flex-1 min-w-[80px]"
                      style={{ background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.15)' }}>
                      <span className="text-white font-['Montserrat'] font-bold text-sm tracking-wider">{name}</span>
                      <span className="text-xs tracking-widest mt-0.5" style={{ color: C.accent }}>{sub}</span>
                    </div>
                  ))}
                </div>
                <p className="text-xs" style={{ color: 'rgba(255,255,255,0.55)' }}>
                  Peças originais · Manutenção certificada · Técnicos especializados
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ─────────────── SERVIÇOS ─────────────── */}
      <section id="servicos" className="py-24 px-5 md:px-10" style={{ background: C.bgAlt }}>
        <div className="container mx-auto max-w-7xl">
          <div className="text-center mb-16">
            <div ref={r} className="reveal text-xs font-bold uppercase tracking-widest mb-3" style={{ color: C.accent }}>
              O que fazemos
            </div>
            <h2 ref={r} className="reveal d1 text-3xl md:text-4xl font-['Montserrat'] font-bold" style={{ color: C.primary }}>
              Áreas de Atuação
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            {[
              {
                icon: (
                  <svg width="44" height="44" viewBox="0 0 60 60" fill="none" stroke={C.accent} strokeWidth="1.5">
                    <path d="M5 42C16 48 26 47 37 42C46 37 52 38 56 42" strokeLinecap="round"/>
                    <path d="M10 40L14 22H46L50 40" strokeLinejoin="miter"/>
                    <path d="M26 22V12H34V22"/>
                    <path d="M30 12V7" strokeLinecap="square"/>
                    <path d="M18 32H42" strokeLinecap="square" strokeDasharray="3 3"/>
                  </svg>
                ),
                title: 'Venda de Motores e Barcos',
                desc: 'Consultoria especializada para aquisição de motores de popa e embarcações novas e seminovas com procedência garantida.',
                cta: 'Consultar', link: wa('5548996165111', 'Olá! Gostaria de informações sobre venda de motores e barcos.'),
              },
              {
                icon: (
                  <svg width="44" height="44" viewBox="0 0 60 60" fill="none" stroke={C.accent} strokeWidth="1.5">
                    <circle cx="30" cy="30" r="16"/>
                    <circle cx="30" cy="30" r="5"/>
                    <path d="M30 5V14M30 46V55M5 30H14M46 30H55M12 12L19 19M41 41L48 48M12 48L19 41M41 19L48 12" strokeLinecap="square"/>
                  </svg>
                ),
                title: 'Assistência Técnica Oficina',
                desc: 'Manutenção especializada e reparos com diagnóstico de precisão. Agendamento direto pelo WhatsApp da oficina.',
                cta: 'Agendar', link: LINKS.oficina,
              },
              {
                icon: (
                  <svg width="44" height="44" viewBox="0 0 60 60" fill="none" stroke={C.accent} strokeWidth="1.5">
                    <rect x="10" y="15" width="40" height="30" rx="1"/>
                    <path d="M20 15V10H40V15"/>
                    <path d="M20 35H40M20 28H40M20 41H32" strokeLinecap="square"/>
                    <circle cx="46" cy="46" r="10" fill={C.bgAlt}/>
                    <path d="M42 46L45 49L50 43" strokeLinecap="square" strokeLinejoin="miter"/>
                  </svg>
                ),
                title: 'Boutique de Peças & Acessórios',
                desc: 'Lubrificantes Quicksilver, hélices, coletes, guinchos e componentes elétricos. Estoque próprio para entrega imediata.',
                cta: 'Ver Produtos', link: LINKS.produtos,
              },
              {
                icon: (
                  <svg width="44" height="44" viewBox="0 0 60 60" fill="none" stroke={C.accent} strokeWidth="1.5">
                    <path d="M10 50L50 10"/>
                    <path d="M10 20H20V10"/>
                    <path d="M40 50H50V40"/>
                    <path d="M18 42L30 30L42 18" strokeLinecap="square"/>
                    <circle cx="30" cy="30" r="5"/>
                  </svg>
                ),
                title: 'Gestão e Documentação',
                desc: 'Suporte completo em transferências, registros e despachante náutico para sua tranquilidade documental.',
                cta: 'Saiba mais', link: LINKS.financeiro,
              },
            ].map(({ icon, title, desc, cta, link }, i) => (
              <div key={i} ref={r} className={`reveal d${i + 1} svc-card bg-white p-8 flex flex-col`}
                style={{ border: `1px solid ${C.border}` }}>
                <div className="mb-6">{icon}</div>
                <h3 className="text-lg font-['Montserrat'] font-bold mb-3" style={{ color: C.primary }}>{title}</h3>
                <p className="text-sm leading-[1.8] flex-1 mb-6" style={{ color: C.textMuted }}>{desc}</p>
                <a href={link} target="_blank" rel="noreferrer"
                  className="inline-flex items-center gap-2 text-sm font-bold uppercase tracking-wider transition-colors self-start"
                  style={{ color: C.accent }}
                  onMouseEnter={e => e.currentTarget.style.color = C.primary}
                  onMouseLeave={e => e.currentTarget.style.color = C.accent}>
                  {cta}
                  <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M14 5l7 7-7 7M21 12H3"/></svg>
                </a>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─────────────── SHOWROOM ─────────────── */}
      <section id="showroom" className="py-24 px-5 md:px-10" style={{ background: C.primary }}>
        <div className="container mx-auto max-w-7xl">
          <div className="text-center mb-14">
            <div ref={r} className="reveal text-xs font-bold uppercase tracking-widest mb-3" style={{ color: C.accent }}>
              Galeria
            </div>
            <h2 ref={r} className="reveal d1 text-3xl md:text-4xl font-['Montserrat'] font-bold text-white">
              Showroom Sul Barcos
            </h2>
          </div>

          <div ref={r} className="reveal d2 grid grid-cols-2 md:grid-cols-3 gap-3" style={{ height: '62vh', minHeight: 420 }}>
            <div className="gitem" style={{ gridRow: 'span 2' }}>
              <img src="/images/gallery-5.png" alt="Lancha" className="gimg h-full" />
            </div>
            <div className="gitem"><img src="/images/gallery-1.png" alt="Motor" className="gimg h-full" /></div>
            <div className="gitem hidden md:block"><img src="/images/gallery-2.png" alt="Embarcação" className="gimg h-full" /></div>
            <div className="gitem"><img src="/images/gallery-3.png" alt="Acessórios" className="gimg h-full" /></div>
            <div className="gitem hidden md:block"><img src="/images/gallery-4.png" alt="Oficina" className="gimg h-full" /></div>
          </div>

          <div ref={r} className="reveal d3 flex flex-wrap justify-center gap-4 mt-10">
            <a href={LINKS.catalogo} target="_blank" rel="noreferrer"
              className="inline-flex items-center gap-2 px-8 py-3.5 text-sm font-bold uppercase tracking-wider text-white transition-all"
              style={{ border: `2px solid ${C.accent}`, color: C.accent }}
              onMouseEnter={e => { e.currentTarget.style.background = C.accent; e.currentTarget.style.color = C.white; }}
              onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = C.accent; }}>
              Ver Catálogo Completo
              <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M14 5l7 7-7 7M21 12H3"/></svg>
            </a>
            <a href={LINKS.videos} target="_blank" rel="noreferrer"
              className="inline-flex items-center gap-2 px-8 py-3.5 text-sm font-bold uppercase tracking-wider transition-all"
              style={{ border: '2px solid rgba(255,255,255,0.3)', color: 'rgba(255,255,255,0.8)' }}
              onMouseEnter={e => { e.currentTarget.style.borderColor = 'white'; e.currentTarget.style.color = 'white'; }}
              onMouseLeave={e => { e.currentTarget.style.borderColor = 'rgba(255,255,255,0.3)'; e.currentTarget.style.color = 'rgba(255,255,255,0.8)'; }}>
              Ver Vídeos
              <svg width="14" height="14" fill="currentColor" viewBox="0 0 24 24"><polygon points="5 3 19 12 5 21 5 3"/></svg>
            </a>
          </div>
        </div>
      </section>

      {/* ─────────────── MÉTODO ─────────────── */}
      <section className="py-24 px-5 md:px-10" style={{ background: C.white }}>
        <div className="container mx-auto max-w-7xl">
          <div className="text-center mb-16">
            <div ref={r} className="reveal text-xs font-bold uppercase tracking-widest mb-3" style={{ color: C.accent }}>
              Confiança Técnica
            </div>
            <h2 ref={r} className="reveal d1 text-3xl md:text-4xl font-['Montserrat'] font-bold" style={{ color: C.primary }}>
              O Método Sul Barcos
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              { n: '01', t: 'Diagnóstico de Precisão', b: 'Avaliação técnica rigorosa antes de qualquer serviço ou venda. Identificamos o problema na raiz para garantir a solução correta e duradoura.' },
              { n: '02', t: 'Peças Originais Certificadas', b: 'Estoque próprio das linhas Yamaha e Mercury para entrega imediata. Somente peças originais — sem substituições que comprometam a segurança.' },
              { n: '03', t: 'Pós-Venda Ativo', b: 'Suporte contínuo após entrega com indicação das melhores marinas e serviços da região. Nosso comprometimento não termina na venda.' },
            ].map(({ n, t, b }, i) => (
              <div key={n} ref={r} className={`reveal d${i + 1} relative p-8 rounded-sm`} style={{ background: C.bgAlt, border: `1px solid ${C.border}` }}>
                <div className="absolute top-4 right-6 font-['Montserrat'] font-black select-none"
                  style={{ fontSize: '5rem', lineHeight: 1, color: C.accent, opacity: 0.08 }}>{n}</div>
                <div className="relative z-10">
                  <div className="w-10 h-1 mb-5 rounded" style={{ background: C.accent }}></div>
                  <h3 className="text-xl font-['Montserrat'] font-bold mb-4" style={{ color: C.primary }}>{t}</h3>
                  <p className="text-sm leading-[1.9]" style={{ color: C.textMuted }}>{b}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─────────────── BLOG / DICAS ─────────────── */}
      <section id="dicas" className="py-24 px-5 md:px-10" style={{ background: C.bgAlt }}>
        <div className="container mx-auto max-w-7xl">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-14 gap-4">
            <div>
              <div ref={r} className="reveal text-xs font-bold uppercase tracking-widest mb-3" style={{ color: C.accent }}>
                Dicas e Informações
              </div>
              <h2 ref={r} className="reveal d1 text-3xl md:text-4xl font-['Montserrat'] font-bold" style={{ color: C.primary }}>
                Conteúdo Náutico
              </h2>
            </div>
            <p ref={r} className="reveal text-sm max-w-sm" style={{ color: C.textMuted }}>
              Orientações técnicas para cuidar melhor da sua embarcação e navegar com segurança.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                tag: 'Manutenção',
                title: '5 cuidados essenciais com motores de popa no verão',
                desc: 'O calor intenso e o uso frequente exigem atenção redobrada. Veja o checklist completo para manter seu motor sempre em dia durante a temporada.',
                date: 'Mar 2026',
              },
              {
                tag: 'Compra',
                title: 'Como escolher a lancha ideal para navegar em Laguna',
                desc: 'Calado, potência, tipo de casco — cada região tem suas exigências. Confira os critérios que nossos especialistas avaliam antes de indicar uma embarcação.',
                date: 'Fev 2026',
              },
              {
                tag: 'Peças',
                title: 'Peças originais vs. paralelas: qual a diferença real?',
                desc: 'Entenda por que usar peças certificadas Yamaha e Mercury faz diferença na durabilidade, segurança e validade da garantia do seu motor.',
                date: 'Jan 2026',
              },
            ].map(({ tag, title, desc, date }, i) => (
              <div key={i} ref={r} className={`reveal d${i + 1} blog-card bg-white flex flex-col`}
                style={{ border: `1px solid ${C.border}` }}>
                <div className="h-44 overflow-hidden" style={{ background: `linear-gradient(135deg, ${C.primary}, ${C.primaryLight})` }}>
                  <div className="w-full h-full flex items-center justify-center opacity-10">
                    <svg width="80" height="80" viewBox="0 0 60 60" fill="none" stroke="white" strokeWidth="1">
                      <path d="M5 42C16 48 26 47 37 42C46 37 52 38 56 42" strokeLinecap="round"/>
                      <path d="M10 40L14 22H46L50 40"/>
                      <path d="M26 22V12H34V22"/>
                    </svg>
                  </div>
                </div>
                <div className="p-6 flex flex-col flex-1">
                  <div className="flex items-center gap-3 mb-3">
                    <span className="text-xs font-bold uppercase tracking-wider px-2.5 py-1 rounded"
                      style={{ background: `${C.accent}15`, color: C.accent }}>{tag}</span>
                    <span className="text-xs" style={{ color: C.textMuted }}>{date}</span>
                  </div>
                  <h3 className="text-base font-['Montserrat'] font-bold leading-[1.4] mb-3 flex-1" style={{ color: C.primary }}>{title}</h3>
                  <p className="text-sm leading-[1.75] mb-5" style={{ color: C.textMuted }}>{desc}</p>
                  <button className="inline-flex items-center gap-2 text-sm font-bold uppercase tracking-wider transition-colors self-start"
                    style={{ color: C.accent }}
                    onMouseEnter={e => e.currentTarget.style.color = C.primary}
                    onMouseLeave={e => e.currentTarget.style.color = C.accent}>
                    Ler mais
                    <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M14 5l7 7-7 7M21 12H3"/></svg>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─────────────── CONTATO ─────────────── */}
      <section id="contato" className="py-24 px-5 md:px-10" style={{ background: C.white }}>
        <div className="container mx-auto max-w-7xl">
          <div className="text-center mb-16">
            <div ref={r} className="reveal text-xs font-bold uppercase tracking-widest mb-3" style={{ color: C.accent }}>
              Fale conosco
            </div>
            <h2 ref={r} className="reveal d1 text-3xl md:text-4xl font-['Montserrat'] font-bold" style={{ color: C.primary }}>
              Solicite um Orçamento
            </h2>
            <p ref={r} className="reveal d2 text-base mt-3 max-w-xl mx-auto" style={{ color: C.textMuted }}>
              Preencha o formulário ou escolha o canal direto de atendimento.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
            {/* Form */}
            <div ref={r} className="reveal p-8 rounded-sm" style={{ background: C.bgAlt, border: `1px solid ${C.border}` }}>
              <h3 className="text-lg font-['Montserrat'] font-bold mb-6" style={{ color: C.primary }}>Formulário de Orçamento</h3>
              <ContactForm />
            </div>

            {/* Channels */}
            <div className="flex flex-col gap-5">
              <h3 ref={r} className="reveal text-lg font-['Montserrat'] font-bold" style={{ color: C.primary }}>Atendimento Direto</h3>

              {[
                {
                  label: 'Vendas / Loja',
                  info: '(48) 3622-0201',
                  sub: 'Seg–Sex: 08:00 às 18:00',
                  link: LINKS.loja,
                  cta: 'Ligar agora',
                  bg: C.primary,
                },
                {
                  label: 'WhatsApp — Oficina',
                  info: '(48) 99616-5111',
                  sub: 'Agendamento de manutenção e reparos',
                  link: wa('5548996165111', 'Olá! Gostaria de agendar um serviço na oficina.'),
                  cta: 'Abrir WhatsApp',
                  bg: '#25D366',
                },
                {
                  label: 'WhatsApp — Financeiro',
                  info: '(48) 99661-2222',
                  sub: 'Condições de pagamento e financiamento',
                  link: wa('5548996612222', 'Olá! Gostaria de informações sobre condições de pagamento.'),
                  cta: 'Abrir WhatsApp',
                  bg: '#25D366',
                },
              ].map(({ label, info, sub, link, cta, bg }, i) => (
                <a key={i} ref={r} href={link} target={link.startsWith('tel') ? '_self' : '_blank'} rel="noreferrer"
                  className={`reveal d${i + 1} wa-btn flex items-center justify-between p-5 text-white no-underline rounded-sm`}
                  style={{ background: bg }}>
                  <div>
                    <div className="text-xs font-bold uppercase tracking-wider opacity-75 mb-1">{label}</div>
                    <div className="text-xl font-['Montserrat'] font-bold">{info}</div>
                    <div className="text-xs mt-1 opacity-70">{sub}</div>
                  </div>
                  <div className="flex flex-col items-end gap-2">
                    {bg === '#25D366' && <WaIcon size={28} />}
                    <span className="text-xs font-bold uppercase tracking-wider">{cta} →</span>
                  </div>
                </a>
              ))}

              {/* Email + Instagram */}
              <div ref={r} className="reveal d4 grid grid-cols-2 gap-4">
                <a href={LINKS.email}
                  className="flex flex-col items-center justify-center gap-2 py-5 text-center transition-all rounded-sm"
                  style={{ border: `2px solid ${C.border}`, color: C.primary }}
                  onMouseEnter={e => { e.currentTarget.style.borderColor = C.accent; e.currentTarget.style.color = C.accent; }}
                  onMouseLeave={e => { e.currentTarget.style.borderColor = C.border; e.currentTarget.style.color = C.primary; }}>
                  <svg width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
                    <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/>
                    <polyline points="22,6 12,13 2,6"/>
                  </svg>
                  <span className="text-xs font-bold uppercase tracking-wider">E-mail</span>
                  <span className="text-xs" style={{ color: C.textMuted }}>sulbarcos@gmail.com</span>
                </a>
                <a href={LINKS.instagram} target="_blank" rel="noreferrer"
                  className="flex flex-col items-center justify-center gap-2 py-5 text-center transition-all rounded-sm"
                  style={{ border: `2px solid ${C.border}`, color: C.primary }}
                  onMouseEnter={e => { e.currentTarget.style.borderColor = '#E1306C'; e.currentTarget.style.color = '#E1306C'; }}
                  onMouseLeave={e => { e.currentTarget.style.borderColor = C.border; e.currentTarget.style.color = C.primary; }}>
                  <svg width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
                    <rect x="2" y="2" width="20" height="20" rx="5" ry="5"/>
                    <path d="M16 11.37A4 4 0 1112.63 8 4 4 0 0116 11.37z"/>
                    <line x1="17.5" y1="6.5" x2="17.51" y2="6.5"/>
                  </svg>
                  <span className="text-xs font-bold uppercase tracking-wider">Instagram</span>
                  <span className="text-xs" style={{ color: C.textMuted }}>@sulbarcosemotoresdepopa</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ─────────────── CTA FINAL ─────────────── */}
      <section className="py-28 px-5 md:px-10 relative overflow-hidden" style={{ background: C.primary }}>
        <div className="absolute inset-0 pointer-events-none opacity-[0.04]">
          <svg width="100%" height="100%" viewBox="0 0 800 300" preserveAspectRatio="xMidYMid slice">
            <path d="M0 150Q200 50 400 150Q600 250 800 150" fill="none" stroke="white" strokeWidth="1"/>
            <path d="M0 200Q200 100 400 200Q600 300 800 200" fill="none" stroke="white" strokeWidth=".5"/>
          </svg>
        </div>
        <div className="container mx-auto max-w-4xl text-center relative z-10">
          <div ref={r} className="reveal text-xs font-bold uppercase tracking-widest mb-5" style={{ color: C.accent }}>
            Pronto para navegar?
          </div>
          <h2 ref={r} className="reveal d1 text-3xl md:text-5xl font-['Montserrat'] font-bold leading-[1.15] text-white mb-6">
            Sua próxima jornada merece o mais alto padrão de navegação.
          </h2>
          <p ref={r} className="reveal d2 text-lg mb-10 mx-auto max-w-2xl" style={{ color: 'rgba(255,255,255,0.65)' }}>
            Venha nos visitar em Capivari de Baixo/SC ou fale agora com nossa equipe de especialistas.
          </p>
          <div ref={r} className="reveal d3 flex flex-col sm:flex-row gap-4 justify-center">
            <a href={wa('5548996165111', 'Olá! Gostaria de falar com um especialista da Sul Barcos.')}
              target="_blank" rel="noreferrer"
              className="wa-btn inline-flex items-center justify-center gap-3 px-10 py-5 text-sm font-bold uppercase tracking-wider text-white"
              style={{ background: C.accent, fontFamily: "'Montserrat', sans-serif" }}>
              <WaIcon size={20} />
              Falar com Especialista
            </a>
            <a href={LINKS.maps} target="_blank" rel="noreferrer"
              className="inline-flex items-center justify-center gap-2 px-10 py-5 text-sm font-bold uppercase tracking-wider transition-all"
              style={{ border: '2px solid rgba(255,255,255,0.4)', color: 'rgba(255,255,255,0.85)', fontFamily: "'Montserrat', sans-serif" }}
              onMouseEnter={e => { e.currentTarget.style.borderColor = 'white'; e.currentTarget.style.color = 'white'; }}
              onMouseLeave={e => { e.currentTarget.style.borderColor = 'rgba(255,255,255,0.4)'; e.currentTarget.style.color = 'rgba(255,255,255,0.85)'; }}>
              <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z"/>
                <circle cx="12" cy="10" r="3"/>
              </svg>
              Como Chegar
            </a>
          </div>
        </div>
      </section>

      {/* ─────────────── FOOTER ─────────────── */}
      <footer style={{ background: '#001228', borderTop: `3px solid ${C.accent}` }}>
        {/* Footer top grid */}
        <div className="px-5 md:px-10 pt-16 pb-10">
          <div className="container mx-auto max-w-7xl grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">

            {/* Brand */}
            <div>
              <img src="/images/sul-barcos-logo-nobg.png" alt="Sul Barcos" className="h-14 w-auto mb-5"
                onError={(e) => { e.currentTarget.style.display = 'none'; }}
              />
              <p className="text-sm leading-relaxed mb-5" style={{ color: 'rgba(255,255,255,0.55)' }}>
                Amantes da Náutica — Motores de Popa e Barcos.<br />
                Assistência Técnica Autorizada em Capivari de Baixo/SC.
              </p>
              <div className="flex gap-3">
                {[
                  { href: LINKS.instagram, icon: <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24"><rect x="2" y="2" width="20" height="20" rx="5"/><path d="M16 11.37A4 4 0 1112.63 8 4 4 0 0116 11.37z"/><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"/></svg> },
                  { href: LINKS.facebook, icon: <svg width="18" height="18" fill="currentColor" viewBox="0 0 24 24"><path d="M18 2h-3a5 5 0 00-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 011-1h3z"/></svg> },
                  { href: LINKS.email, icon: <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg> },
                ].map(({ href, icon }, i) => (
                  <a key={i} href={href} target="_blank" rel="noreferrer"
                    className="w-9 h-9 flex items-center justify-center transition-all rounded-sm"
                    style={{ border: '1px solid rgba(255,255,255,0.15)', color: 'rgba(255,255,255,0.55)' }}
                    onMouseEnter={e => { e.currentTarget.style.color = C.accent; e.currentTarget.style.borderColor = C.accent; }}
                    onMouseLeave={e => { e.currentTarget.style.color = 'rgba(255,255,255,0.55)'; e.currentTarget.style.borderColor = 'rgba(255,255,255,0.15)'; }}>
                    {icon}
                  </a>
                ))}
              </div>
            </div>

            {/* Quick links */}
            <div>
              <h4 className="text-xs font-bold uppercase tracking-widest mb-5 text-white">Links Rápidos</h4>
              <ul className="flex flex-col gap-2.5">
                {[
                  ['Início', '#inicio'],
                  ['Quem Somos', '#sobre'],
                  ['Serviços', '#servicos'],
                  ['Showroom', '#showroom'],
                  ['Dicas Náuticas', '#dicas'],
                  ['Contato', '#contato'],
                  ['Catálogo', LINKS.catalogo],
                  ['Horário de Funcionamento', LINKS.horario],
                ].map(([label, href]) => (
                  <li key={label}>
                    <a href={href} target={href.startsWith('http') ? '_blank' : '_self'} rel="noreferrer"
                      className="text-sm transition-colors"
                      style={{ color: 'rgba(255,255,255,0.55)' }}
                      onMouseEnter={e => e.currentTarget.style.color = C.accent}
                      onMouseLeave={e => e.currentTarget.style.color = 'rgba(255,255,255,0.55)'}>
                      {label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            {/* Horário + Contatos */}
            <div>
              <h4 className="text-xs font-bold uppercase tracking-widest mb-5 text-white">Atendimento</h4>
              <div className="flex flex-col gap-4">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider mb-2" style={{ color: C.accent }}>Horário da Loja</p>
                  <p className="text-sm" style={{ color: 'rgba(255,255,255,0.55)' }}>Segunda a Sexta</p>
                  <p className="text-sm font-semibold text-white">08:00 – 12:00 / 13:30 – 18:00</p>
                  <p className="text-sm mt-1" style={{ color: 'rgba(255,255,255,0.55)' }}>Sábado: 08:00 – 12:00</p>
                </div>
                <div style={{ height: 1, background: 'rgba(255,255,255,0.08)' }}></div>
                {[
                  { label: 'Loja', val: '(48) 3622-0201', href: LINKS.loja },
                  { label: 'Oficina WA', val: '(48) 99616-5111', href: LINKS.oficina },
                  { label: 'Financeiro WA', val: '(48) 99661-2222', href: LINKS.financeiro },
                  { label: 'E-mail', val: 'sulbarcos@gmail.com', href: LINKS.email },
                ].map(({ label, val, href }) => (
                  <div key={label}>
                    <p className="text-xs uppercase tracking-wider mb-0.5" style={{ color: 'rgba(255,255,255,0.35)' }}>{label}</p>
                    <a href={href} target={href.startsWith('tel') || href.startsWith('mailto') ? '_self' : '_blank'} rel="noreferrer"
                      className="text-sm transition-colors text-white"
                      onMouseEnter={e => e.currentTarget.style.color = C.accent}
                      onMouseLeave={e => e.currentTarget.style.color = 'white'}>
                      {val}
                    </a>
                  </div>
                ))}
              </div>
            </div>

            {/* Maps */}
            <div>
              <h4 className="text-xs font-bold uppercase tracking-widest mb-5 text-white">Localização</h4>
              <p className="text-sm mb-4" style={{ color: 'rgba(255,255,255,0.55)' }}>
                Rua José Anastácio Teixeira, 1336<br />
                Capivari de Baixo — SC
              </p>
              <div className="overflow-hidden mb-4 rounded-sm" style={{ height: 180, border: '1px solid rgba(255,255,255,0.12)' }}>
                <iframe
                  title="Sul Barcos no Google Maps"
                  src="https://maps.google.com/maps?q=Sul+Barcos+Amantes+da+Nautica+Capivari+de+Baixo+SC&output=embed"
                  width="100%" height="100%" loading="lazy"
                  style={{ border: 0, filter: 'grayscale(20%) invert(5%)' }}
                ></iframe>
              </div>
              <a href={LINKS.maps} target="_blank" rel="noreferrer"
                className="inline-flex items-center gap-2 text-sm font-bold uppercase tracking-wider transition-colors"
                style={{ color: C.accent }}
                onMouseEnter={e => e.currentTarget.style.color = 'white'}
                onMouseLeave={e => e.currentTarget.style.color = C.accent}>
                Ver no Google Maps
                <svg width="12" height="12" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M14 5l7 7-7 7M21 12H3"/></svg>
              </a>

              {/* Authority seals */}
              <div className="mt-6 pt-5" style={{ borderTop: '1px solid rgba(255,255,255,0.08)' }}>
                <p className="text-xs uppercase tracking-wider mb-3" style={{ color: 'rgba(255,255,255,0.35)' }}>Assistência Autorizada</p>
                <div className="flex flex-wrap gap-2">
                  {['SUZUKI', 'YAMAHA', 'MERCURY'].map((b) => (
                    <span key={b} className="text-xs font-bold px-2.5 py-1 tracking-wider"
                      style={{ border: `1px solid ${C.accent}40`, color: C.accent }}>
                      {b}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Footer bottom */}
        <div className="px-5 md:px-10 py-5" style={{ borderTop: '1px solid rgba(255,255,255,0.07)' }}>
          <div className="container mx-auto max-w-7xl flex flex-col md:flex-row justify-between items-center gap-3 text-xs"
            style={{ color: 'rgba(255,255,255,0.35)' }}>
            <span>© {new Date().getFullYear()} Sul Barcos — Amantes da Náutica. Todos os direitos reservados.</span>
            <div className="flex gap-6">
              <a href={LINKS.avaliacoes} target="_blank" rel="noreferrer"
                className="transition-colors hover:text-white">
                ★ Avaliações Google
              </a>
              <a href={LINKS.maps} target="_blank" rel="noreferrer"
                className="transition-colors hover:text-white">
                Capivari de Baixo/SC
              </a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
