/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Globe, Mail, Podcast } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="bg-surface-container-lowest py-16 px-6 md:px-10 border-t border-white/5">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between gap-12">
        <div className="max-w-xs">
          <span className="font-headline text-3xl text-primary tracking-tight block mb-4">LangHub</span>
          <p className="text-sm text-on-surface-variant font-body leading-relaxed">
            Preserving heritage through high-fidelity AI and human connection. Modern Heritage AI for a global diaspora.
          </p>
        </div>
        
        <div className="grid grid-cols-2 md:grid-cols-3 gap-12">
          <div>
            <h4 className="text-[10px] font-bold text-on-surface uppercase tracking-widest mb-6">Explore</h4>
            <ul className="space-y-4 text-xs font-semibold text-on-surface-variant uppercase tracking-widest">
              <li><Link className="hover:text-primary transition-colors" to="/">Dialects</Link></li>
              <li><Link className="hover:text-primary transition-colors" to="/culture">Multimedia</Link></li>
              <li><Link className="hover:text-primary transition-colors" to="/">Mentors</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="text-[10px] font-bold text-on-surface uppercase tracking-widest mb-6">Company</h4>
            <ul className="space-y-4 text-xs font-semibold text-on-surface-variant uppercase tracking-widest">
              <li><a className="hover:text-primary transition-colors" href="#">About Us</a></li>
              <li><a className="hover:text-primary transition-colors" href="#">Ethics</a></li>
              <li><a className="hover:text-primary transition-colors" href="#">Support</a></li>
            </ul>
          </div>
          <div className="hidden md:block">
            <h4 className="text-[10px] font-bold text-on-surface uppercase tracking-widest mb-6">Legal</h4>
            <ul className="space-y-4 text-xs font-semibold text-on-surface-variant uppercase tracking-widest">
              <li><a className="hover:text-primary transition-colors" href="#">Privacy</a></li>
              <li><a className="hover:text-primary transition-colors" href="#">Terms</a></li>
            </ul>
          </div>
        </div>
      </div>
      
      <div className="max-w-7xl mx-auto mt-16 pt-8 border-t border-white/5 flex flex-col md:flex-row justify-between items-center gap-4">
        <p className="text-[10px] font-bold text-on-surface-variant uppercase tracking-widest">© 2024 LangHub. All rights reserved.</p>
        <div className="flex gap-6 text-on-surface-variant">
          <Globe size={18} className="cursor-pointer hover:text-primary transition-colors" />
          <Mail size={18} className="cursor-pointer hover:text-primary transition-colors" />
          <Podcast size={18} className="cursor-pointer hover:text-primary transition-colors" />
        </div>
      </div>
    </footer>
  );
}
