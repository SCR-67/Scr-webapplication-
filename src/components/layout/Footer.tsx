import React from 'react';
import { Link } from 'react-router-dom';
import { Mail, MapPin, Phone, ShieldAlert } from 'lucide-react';
import { SCRLogo } from '../brand/SCRLogo';

export const Footer: React.FC = () => {
  return (
    <footer className="border-t border-silver-400/15 bg-obsidian-950 pt-14 pb-8 mt-20">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 pb-12 border-b border-silver-400/10">
          {/* Brand Column */}
          <div className="space-y-4">
            <SCRLogo size="md" showTagline />
            <p className="text-sm text-silver-400 leading-relaxed">
              Next-generation 3D commerce &amp; interactive gaming platform engineered for futuristic discovery, seamless INR shopping, and gamified promotional rewards.
            </p>
            <div className="inline-flex items-center gap-2 rounded-xl border border-gold-400/25 bg-gold-500/10 px-3 py-1.5 text-[11px] font-mono text-gold-300">
              <ShieldAlert className="w-3.5 h-3.5 shrink-0" />
              <span>College / Demo Project — Simulated Checkout Only</span>
            </div>
          </div>

          {/* Departments */}
          <div>
            <h3 className="font-display text-sm font-bold uppercase tracking-wider text-silver-100 mb-4">
              Departments
            </h3>
            <ul className="space-y-2.5 text-sm text-silver-400">
              <li><Link to="/category/electronics" className="hover:text-electric-400 transition-colors">Electronics &amp; Smart Tech</Link></li>
              <li><Link to="/category/fashion" className="hover:text-electric-400 transition-colors">Fashion (Men, Women, Kids)</Link></li>
              <li><Link to="/category/groceries" className="hover:text-electric-400 transition-colors">Groceries &amp; Daily Staples</Link></li>
              <li><Link to="/category/home-living" className="hover:text-electric-400 transition-colors">Home &amp; Living</Link></li>
              <li><Link to="/category/beauty" className="hover:text-electric-400 transition-colors">Beauty &amp; Personal Care</Link></li>
              <li><Link to="/category/sports" className="hover:text-electric-400 transition-colors">Sports &amp; Fitness</Link></li>
            </ul>
          </div>

          {/* Experience & Support */}
          <div>
            <h3 className="font-display text-sm font-bold uppercase tracking-wider text-silver-100 mb-4">
              Platform &amp; Support
            </h3>
            <ul className="space-y-2.5 text-sm text-silver-400">
              <li><Link to="/gaming" className="hover:text-gold-400 transition-colors">SCR Gaming Zone</Link></li>
              <li><Link to="/offers" className="hover:text-electric-400 transition-colors">Flash Sales &amp; Daily Deals</Link></li>
              <li><Link to="/track-order" className="hover:text-electric-400 transition-colors">Track Demo Order</Link></li>
              <li><Link to="/about" className="hover:text-electric-400 transition-colors">About SCR</Link></li>
              <li><Link to="/support" className="hover:text-electric-400 transition-colors">Customer Support</Link></li>
              <li><Link to="/faq" className="hover:text-electric-400 transition-colors">FAQ</Link></li>
            </ul>
          </div>

          {/* Contact & Legal */}
          <div className="space-y-3">
            <h3 className="font-display text-sm font-bold uppercase tracking-wider text-silver-100 mb-4">
              Contact &amp; Legal
            </h3>
            <div className="space-y-2.5 text-sm text-silver-400">
              <p className="flex items-center gap-2"><Mail className="w-4 h-4 text-electric-400" /> support@scr-demo.shop</p>
              <p className="flex items-center gap-2"><Phone className="w-4 h-4 text-electric-400" /> +91 1800-SCR-DEMO</p>
              <p className="flex items-center gap-2"><MapPin className="w-4 h-4 text-electric-400" /> HITEC City, Hyderabad, India</p>
            </div>
            <div className="pt-3 flex flex-wrap gap-3 text-xs text-silver-400">
              <Link to="/terms" className="hover:text-silver-100 underline">Terms &amp; Conditions</Link>
              <Link to="/privacy" className="hover:text-silver-100 underline">Privacy Policy</Link>
            </div>
            <div className="pt-2 flex items-center gap-2.5">
              {['X / Twitter', 'Instagram', 'YouTube', 'LinkedIn'].map((social) => (
                <a
                  key={social}
                  href={`#${social.toLowerCase().replace(/[^a-z]/g, '')}`}
                  onClick={(e) => e.preventDefault()}
                  className="rounded-lg border border-silver-400/15 bg-obsidian-900 px-2.5 py-1 text-[11px] text-silver-400 hover:border-electric-400/40 hover:text-electric-400 transition-colors"
                >
                  {social}
                </a>
              ))}
            </div>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-silver-500">
          <p>© {new Date().getFullYear()} SCR Commerce Studio. Educational Demo Project — Sample Catalog &amp; Demo Payments Only.</p>
          <p className="font-mono tracking-wider text-silver-400">SHOP. PLAY. EARN.</p>
        </div>
      </div>
    </footer>
  );
};
