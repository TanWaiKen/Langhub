/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Link, useLocation } from 'react-router-dom';
import { 
  LayoutDashboard, 
  BookMarked,
  Library,
  GraduationCap,
  Gamepad2
} from 'lucide-react';

export default function Sidebar() {
  const location = useLocation();

  const navItems = [
    { icon: <LayoutDashboard size={20} />, label: "Dashboard", to: "/dashboard" },
    { icon: <BookMarked size={20} />, label: "Heritage", to: "/heritage" },
    { icon: <Library size={20} />, label: "Culture Hub", to: "/culture" },
    { icon: <GraduationCap size={20} />, label: "Tutors", to: "/tutors" },
    { icon: <Gamepad2 size={20} />, label: "Games", to: "/games" },
  ];

  return (
    <aside className="h-screen w-64 fixed left-0 top-0 border-r border-outline-variant/20 bg-surface/80 backdrop-blur-xl flex flex-col z-50 shadow-2xl">
      <div className="px-6 py-8 flex items-center gap-3">
        <Link to="/" className="flex items-center gap-3">
          <div className="w-10 h-10 bg-primary-container rounded-lg flex items-center justify-center">
            <BookMarked className="text-on-primary-container" size={24} />
          </div>
          <div>
            <h1 className="font-headline text-2xl text-primary tracking-tight leading-none">LangHub</h1>
            <p className="text-[9px] font-bold uppercase tracking-widest opacity-60">Heritage AI</p>
          </div>
        </Link>
      </div>
      
      <nav className="mt-8 flex-grow">
        <ul className="space-y-1 px-3 font-body">
          {navItems.map((item) => {
            const isActive = location.pathname === item.to || location.pathname.startsWith(item.to + '/');
            return (
              <li key={item.to}>
                <Link 
                  to={item.to} 
                  className={`flex items-center gap-4 px-4 py-3 rounded-xl transition-all duration-300 ease-in-out group ${
                    isActive 
                      ? 'text-primary font-bold bg-primary/10 border border-primary/20 shadow-inner shadow-primary/5' 
                      : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high/50'
                  }`}
                >
                  <span className={`${isActive ? 'text-primary' : 'group-hover:text-primary transition-colors'}`}>{item.icon}</span>
                  <span className="text-[10px] font-bold uppercase tracking-widest">{item.label}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="p-6">
        <div className="glass-panel p-4 rounded-2xl border border-outline-variant/30">
          <p className="text-[10px] font-bold text-primary mb-2 uppercase tracking-widest">PRO UPGRADE</p>
          <p className="text-xs opacity-70 mb-4 leading-relaxed font-body">Unlock unlimited dialect regions and historical archives.</p>
          <button className="w-full bg-primary-container text-on-primary-container font-bold text-[10px] uppercase tracking-widest py-2.5 rounded-xl hover:opacity-90 transition-opacity">Upgrade Now</button>
        </div>
      </div>
    </aside>
  );
}
