import React, { useState } from 'react';
import { ChevronDown, Mail, MapPin, Phone, Send, ShieldCheck } from 'lucide-react';
import { SCRLogo } from '../components/brand/SCRLogo';
import { apiFetch } from '../utils/api';
import { useNotification } from '../context/NotificationContext';

export const AboutPage: React.FC = () => (
  <div className="max-w-4xl mx-auto px-4 sm:px-6 py-12 space-y-8">
    <div className="glass-panel rounded-3xl p-8 space-y-5">
      <SCRLogo size="lg" showTagline />
      <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-silver-100 pt-2">
        About SCR Commerce Studio
      </h1>
      <p className="text-silver-300 leading-relaxed">
        SCR is a next-generation full-stack 3D e-commerce and interactive gaming showcase built as a comprehensive college demonstration platform. Our mission is reflected in our tagline: <strong>SHOP. PLAY. EARN.</strong>
      </p>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
        <div className="rounded-2xl bg-obsidian-900/80 border border-silver-400/15 p-4">
          <h3 className="font-display font-bold text-electric-400">3D WebGL Cinema</h3>
          <p className="text-xs text-silver-400 mt-1">Three.js, React Three Fiber, and GSAP choreography for an unforgettable entry.</p>
        </div>
        <div className="rounded-2xl bg-obsidian-900/80 border border-silver-400/15 p-4">
          <h3 className="font-display font-bold text-gold-400">Play-to-Earn Arcade</h3>
          <p className="text-xs text-silver-400 mt-1">Four interactive mini-games generating demo promotional coupons directly usable in checkout.</p>
        </div>
        <div className="rounded-2xl bg-obsidian-900/80 border border-silver-400/15 p-4">
          <h3 className="font-display font-bold text-emerald-400">Full-Stack Architecture</h3>
          <p className="text-xs text-silver-400 mt-1">Express REST APIs, scrypt auth, RBAC admin suite, and persistent storage.</p>
        </div>
      </div>
    </div>
  </div>
);

export const SupportPage: React.FC = () => {
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' });
  const [ticketId, setTicketId] = useState<string | null>(null);
  const { notify } = useNotification();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await apiFetch<{ ticket: { id: string } }>('/api/support', {
        method: 'POST',
        body: JSON.stringify(form),
      });
      setTicketId(res.ticket.id);
      setForm({ name: '', email: '', subject: '', message: '' });
      notify('Ticket Created', `Reference ID: ${res.ticket.id}`, 'success');
    } catch (err) {
      notify('Error', (err as Error).message, 'error');
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-12 grid grid-cols-1 lg:grid-cols-12 gap-8">
      <div className="lg:col-span-5 glass-panel rounded-3xl p-6 space-y-5 h-fit">
        <h1 className="font-display text-3xl font-extrabold text-silver-100">Customer Support</h1>
        <p className="text-sm text-silver-400">
          Need assistance with a demo order, coupon code, or platform feedback? Reach out to our team.
        </p>
        <div className="space-y-3 text-sm text-silver-300">
          <p className="flex items-center gap-2.5"><Mail className="w-4 h-4 text-electric-400" /> support@scr-demo.shop</p>
          <p className="flex items-center gap-2.5"><Phone className="w-4 h-4 text-electric-400" /> +91 1800-SCR-DEMO</p>
          <p className="flex items-center gap-2.5"><MapPin className="w-4 h-4 text-electric-400" /> HITEC City, Hyderabad, Telangana</p>
        </div>
      </div>

      <div className="lg:col-span-7 glass-panel rounded-3xl p-6 sm:p-8 space-y-5">
        <h2 className="font-display text-xl font-bold text-silver-100">Send a Support Message</h2>
        {ticketId && (
          <div className="rounded-xl border border-emerald-400/35 bg-emerald-500/10 p-4 text-sm text-emerald-300">
            Support inquiry submitted! Ticket ID: <strong className="font-mono">{ticketId}</strong>
          </div>
        )}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Your Name" className="input-dark" />
            <input required type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="Email Address" className="input-dark" />
          </div>
          <input value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} placeholder="Subject (e.g. Demo Order Inquiry)" className="input-dark" />
          <textarea required rows={4} value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} placeholder="Describe your question..." className="input-dark" />
          <button type="submit" className="btn-primary text-sm">
            <Send className="w-4 h-4" /> Submit Ticket
          </button>
        </form>
      </div>
    </div>
  );
};

const FAQS = [
  { q: 'Does SCR charge any real money during checkout?', a: 'No. SCR is a college demonstration project. All payment methods (Demo UPI, Demo Card, COD Simulation, Demo Wallet) are simulated and no real financial transactions occur.' },
  { q: 'How do I apply coupons won in the SCR Gaming Zone?', a: 'Coupons won from Spin The Wheel, Catch The Coins, Memory Challenge, or Daily Rewards are saved to your Coupon Wallet and can be applied in one click on the Cart or Checkout page.' },
  { q: 'Why does the 3D cinematic intro play on every reload?', a: 'By design, SCR plays its studio-grade 3D intro on every fresh entry or reload. You can click "Skip Intro" at any moment, and reduced-motion preferences are automatically respected.' },
  { q: 'Can I explore the store without creating an account?', a: 'Yes! Evaluators can browse, add to cart, play games, and complete simulated demo checkouts as a guest, or use the 1-click Demo Customer button.' },
];

export const FAQPage: React.FC = () => {
  const [openIdx, setOpenIdx] = useState<number | null>(0);
  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12 space-y-6">
      <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-silver-100">Frequently Asked Questions</h1>
      <div className="space-y-3">
        {FAQS.map((item, idx) => (
          <div key={item.q} className="glass-panel rounded-2xl overflow-hidden">
            <button
              onClick={() => setOpenIdx(openIdx === idx ? null : idx)}
              className="w-full p-5 flex items-center justify-between text-left font-semibold text-silver-100"
            >
              <span>{item.q}</span>
              <ChevronDown className={`w-4 h-4 text-electric-400 transition-transform ${openIdx === idx ? 'rotate-180' : ''}`} />
            </button>
            {openIdx === idx && (
              <div className="px-5 pb-5 text-sm text-silver-300 leading-relaxed border-t border-silver-400/10 pt-3">
                {item.a}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export const PrivacyPage: React.FC = () => (
  <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12 glass-panel rounded-3xl p-8 my-8 space-y-4">
    <h1 className="font-display text-3xl font-extrabold text-silver-100 flex items-center gap-2">
      <ShieldCheck className="w-7 h-7 text-electric-400" /> Privacy Policy
    </h1>
    <p className="text-sm text-silver-300 leading-relaxed">
      SCR is an educational demonstration platform. Passwords created during demo registration are salted and hashed with Node.js scrypt. We never collect or store real payment card numbers, CVVs, banking credentials, or UPI PINs.
    </p>
    <p className="text-sm text-silver-400 leading-relaxed">
      Cart items, wishlists, and demo orders are persisted locally in the application database solely to demonstrate full-stack e-commerce functionality.
    </p>
  </div>
);

export const TermsPage: React.FC = () => (
  <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12 glass-panel rounded-3xl p-8 my-8 space-y-4">
    <h1 className="font-display text-3xl font-extrabold text-silver-100">Terms &amp; Conditions</h1>
    <p className="text-sm text-silver-300 leading-relaxed">
      1. All products, INR prices, stock quantities, and discounts on SCR are sample demonstration data.
    </p>
    <p className="text-sm text-silver-300 leading-relaxed">
      2. All promotional coupons and reward points earned in the SCR Gaming Zone are demo promotional incentives valid exclusively within SCR’s simulated checkout.
    </p>
    <p className="text-sm text-silver-300 leading-relaxed">
      3. No real goods are dispatched and no real currency is charged.
    </p>
  </div>
);
