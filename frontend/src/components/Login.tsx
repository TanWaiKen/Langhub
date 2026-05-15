/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { motion } from 'motion/react';
import { Apple } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';

export default function Login() {
  const navigate = useNavigate();
  return (
    <div className="min-h-screen bg-surface text-on-surface font-body overflow-x-hidden flex flex-col relative">
      {/* Heritage Overlay Pattern */}
      <div className="absolute inset-0 pointer-events-none opacity-5" 
           style={{ backgroundImage: 'radial-gradient(circle at 2px 2px, #ffb4a5 1px, transparent 0)', backgroundSize: '24px 24px' }} />

      {/* Top Bar Branding */}
      <header className="w-full h-20 flex items-center px-6 md:px-10 z-50">
        <Link to="/" className="flex items-center gap-2 group">
          <span className="font-headline text-3xl text-primary tracking-tight group-hover:brightness-110 transition-all">LangHub</span>
        </Link>
      </header>

      <main className="flex-grow flex items-center justify-center px-6 py-12 relative z-10">
        {/* Background Decorative Element */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-primary/5 rounded-full blur-[120px] -z-10" />

        {/* Login Container */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-[440px] glass-panel rounded-2xl border border-white/10 shadow-2xl shadow-black/40 overflow-hidden relative"
        >
          {/* Lattice Overlay detail */}
          <div className="absolute top-0 right-0 w-32 h-32 opacity-10 pointer-events-none" 
               style={{ backgroundImage: 'linear-gradient(45deg, #ffb4a5 25%, transparent 25%, transparent 50%, #ffb4a5 50%, #ffb4a5 75%, transparent 75%, transparent)', backgroundSize: '10px 10px' }} />

          <div className="p-8 md:p-10 flex flex-col gap-8">
            <div className="space-y-2">
              <h1 className="font-headline text-4xl text-on-surface">Welcome back</h1>
              <p className="text-on-surface-variant font-body">Continue your journey into linguistic heritage.</p>
            </div>

            {/* Social Logins */}
            <div className="grid grid-cols-2 gap-4">
              <button className="flex items-center justify-center gap-3 py-3 px-4 bg-surface-container-high hover:bg-surface-bright border border-white/5 rounded-lg transition-all duration-300 group">
                <svg className="w-5 h-5" viewBox="0 0 24 24">
                  <path d="M12.48 10.92v3.28h7.84c-.24 1.84-.9 3.32-2.04 4.44-1.16 1.16-2.92 2.04-5.8 2.04-4.68 0-8.52-3.8-8.52-8.48s3.84-8.48 8.52-8.48c2.56 0 4.44.96 5.8 2.24l2.32-2.32C18.48 1.48 15.84 0 12.48 0 5.84 0 0 5.48 0 12s5.84 12 12.48 12c3.6 0 6.32-1.16 8.44-3.32 2.2-2.2 2.88-5.28 2.88-7.76 0-.56-.04-1.12-.12-1.64h-11.2z" fill="#EA4335"></path>
                </svg>
                <span className="text-[10px] font-bold uppercase tracking-widest text-on-surface">Google</span>
              </button>
              <button className="flex items-center justify-center gap-3 py-3 px-4 bg-surface-container-high hover:bg-surface-bright border border-white/5 rounded-lg transition-all duration-300 group">
                <Apple size={20} className="text-on-surface" />
                <span className="text-[10px] font-bold uppercase tracking-widest text-on-surface">Apple</span>
              </button>
            </div>

            <div className="relative flex items-center">
              <div className="flex-grow border-t border-white/5"></div>
              <span className="flex-shrink mx-4 text-[10px] font-bold uppercase tracking-widest text-on-surface-variant">OR EMAIL</span>
              <div className="flex-grow border-t border-white/5"></div>
            </div>

            {/* Form */}
            <form className="flex flex-col gap-6" onSubmit={(e) => e.preventDefault()}>
              <div className="group">
                <label className="block text-[10px] font-bold uppercase tracking-widest text-on-surface-variant mb-2 transition-colors group-focus-within:text-secondary" htmlFor="email">Email Address</label>
                <input 
                  className="w-full bg-transparent border-0 border-b-2 border-outline-variant focus:border-secondary focus:ring-0 text-on-surface font-body py-3 transition-all duration-300 placeholder:text-on-surface-variant/30" 
                  id="email" 
                  placeholder="e.g. linguist@langhub.ai" 
                  type="email"
                />
              </div>
              <div className="group">
                <div className="flex justify-between items-center mb-2">
                  <label className="block text-[10px] font-bold uppercase tracking-widest text-on-surface-variant transition-colors group-focus-within:text-secondary" htmlFor="password">Password</label>
                  <a className="text-[10px] font-bold uppercase tracking-widest text-primary hover:text-primary/80 transition-colors" href="#">Forgot Password?</a>
                </div>
                <input 
                  className="w-full bg-transparent border-0 border-b-2 border-outline-variant focus:border-secondary focus:ring-0 text-on-surface font-body py-3 transition-all duration-300 placeholder:text-on-surface-variant/30" 
                  id="password" 
                  placeholder="••••••••" 
                  type="password"
                />
              </div>
              <div className="flex items-center gap-3 py-2">
                <input 
                  className="w-4 h-4 rounded border-outline-variant bg-surface-container-low text-primary focus:ring-primary focus:ring-offset-surface cursor-pointer" 
                  id="remember" 
                  type="checkbox"
                />
                <label className="text-xs text-on-surface-variant font-body cursor-pointer" htmlFor="remember">Stay logged in for 30 days</label>
              </div>
              <button 
                onClick={() => navigate('/dashboard')}
                className="w-full bg-primary-container hover:bg-primary text-on-primary-container hover:text-on-primary font-bold py-4 rounded-lg shadow-lg shadow-primary-container/20 transition-all duration-300 active:scale-[0.98]"
                type="button"
              >
                Log In
              </button>
            </form>

            <div className="text-center pt-2">
              <p className="text-sm text-on-surface-variant font-body">
                New to LangHub? 
                <Link to="/signup" className="text-secondary font-bold hover:underline underline-offset-4 ml-1">Create an account</Link>
              </p>
            </div>
          </div>
        </motion.div>
      </main>

      <footer className="w-full py-8 px-6 md:px-10 mt-auto z-10">
        <div className="flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="flex gap-8">
            <a className="text-[10px] font-bold uppercase tracking-widest text-on-surface-variant hover:text-on-surface transition-colors" href="#">Privacy Policy</a>
            <a className="text-[10px] font-bold uppercase tracking-widest text-on-surface-variant hover:text-on-surface transition-colors" href="#">Terms of Service</a>
            <a className="text-[10px] font-bold uppercase tracking-widest text-on-surface-variant hover:text-on-surface transition-colors" href="#">Language Ethics</a>
          </div>
          <p className="text-[10px] font-bold uppercase tracking-widest text-on-surface-variant/50">© 2024 LangHub. Preserving the world's heritage through AI.</p>
        </div>
      </footer>

      {/* Traditional Geometric Motif Decorative element */}
      <div className="fixed bottom-0 right-0 w-64 h-64 opacity-5 pointer-events-none overflow-hidden select-none">
        <svg className="w-full h-full fill-primary" viewBox="0 0 100 100">
          <path d="M50 0 L100 50 L50 100 L0 50 Z M50 20 L80 50 L50 80 L20 50 Z M50 40 L60 50 L50 60 L40 50 Z"></path>
        </svg>
      </div>
    </div>
  );
}
