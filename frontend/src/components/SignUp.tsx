/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { motion } from 'motion/react';
import { ArrowRight, Eye, Globe } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';

export default function SignUp() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen flex flex-col md:flex-row overflow-x-hidden bg-surface relative">
      {/* Heritage Overlay Pattern */}
      <div className="absolute inset-0 pointer-events-none opacity-5" 
           style={{ backgroundImage: 'radial-gradient(circle at 2px 2px, #ffb4a5 1px, transparent 0)', backgroundSize: '24px 24px' }} />

      {/* Hero/Visual Side Panel */}
      <div className="relative w-full md:w-5/12 lg:w-1/2 min-h-[300px] md:h-screen overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-surface via-surface/60 to-transparent z-10" />
        <motion.img 
          initial={{ scale: 1.1, opacity: 0 }}
          animate={{ scale: 1, opacity: 0.6 }}
          transition={{ duration: 1.5 }}
          alt="Heritage Calligraphy" 
          className="absolute inset-0 w-full h-full object-cover" 
          src="https://lh3.googleusercontent.com/aida-public/AB6AXuCqCfhhWdBGsjLFW-oUU9znp6ztMBp7puiSabqm8-W1UGcqRWpwKQjVK7VEjyJzfBaE5lTFfwr8mV1Dyg2eaMCDdj_1EceR_PJAFobdCMlPu7_AgAaJfOl13FVjsvzhnzMWzGjPT-sMDHWQtdK9-nHmZ6CA1SRhoO3M2m7xYWhhlx5ZgvmQh8GfvRxNrE7s9XME1iYqtDqlv2ZJnQZH9fgvJ-u0Je2SQuTBZ1sojqSTRcQODUMt0pxSK8gS1EF8jBCYwcINzqd9e41x" 
        />
        
        {/* Decorative Latticework Layer */}
        <div className="absolute inset-0 z-20 opacity-10 pointer-events-none" 
             style={{ maskImage: 'url("data:image/svg+xml,%3Csvg width=\'40\' height=\'40\' viewBox=\'0 0 40 40\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Cpath d=\'M20 20L0 0h40L20 20zm0 0l20 20H0l20-20z\' fill=\'%23000\' fill-rule=\'evenodd\'/%3E%3C/svg%3E")', WebkitMaskImage: 'url("data:image/svg+xml,%3Csvg width=\'40\' height=\'40\' viewBox=\'0 0 40 40\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Cpath d=\'M20 20L0 0h40L20 20zm0 0l20 20H0l20-20z\' fill=\'%23000\' fill-rule=\'evenodd\'/%3E%3C/svg%3E")', background: '#ffb4a5' }} />

        {/* Branding Overlay */}
        <div className="relative z-30 flex flex-col justify-end h-full p-10 md:p-12 space-y-4">
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.5 }}
            className="flex items-center gap-4"
          >
            <span className="font-headline text-3xl text-primary tracking-tight">LangHub</span>
            <div className="h-px w-12 bg-primary/30" />
          </motion.div>
          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.7 }}
            className="font-headline text-4xl md:text-5xl text-on-surface leading-tight max-w-md"
          >
            Preserving the <span className="text-primary italic">Soul</span> of Language.
          </motion.h1>
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.9 }}
            className="text-lg text-on-surface-variant max-w-sm font-body"
          >
            Join a community of linguists and AI specialists dedicated to the digital revival of ancestral dialects.
          </motion.p>
        </div>
      </div>

      {/* Registration Form Section */}
      <main className="w-full md:w-7/12 lg:w-1/2 flex items-center justify-center p-6 md:p-12 lg:p-24 bg-surface z-10">
        <motion.div 
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="w-full max-w-md space-y-8"
        >
          {/* Header */}
          <header className="space-y-2">
            <h2 className="font-headline text-3xl text-on-surface">Begin your journey</h2>
            <p className="text-on-surface-variant font-body">Create your account and start exploring the world's linguistic heritage.</p>
          </header>

          {/* Form */}
          <form className="space-y-6" onSubmit={(e) => e.preventDefault()}>
            {/* Name Field */}
            <div className="group">
              <label className="text-[10px] font-bold uppercase tracking-widest text-on-surface-variant group-focus-within:text-secondary transition-colors" htmlFor="full_name">Full Name</label>
              <div className="relative mt-1">
                <input 
                  className="w-full bg-transparent border-b-2 border-outline-variant focus:border-secondary focus:ring-0 text-on-surface px-0 py-3 transition-all duration-300 placeholder:text-on-surface-variant/30 font-body" 
                  id="full_name" 
                  name="full_name" 
                  placeholder="Enter your full name" 
                  required 
                  type="text"
                />
              </div>
            </div>

            {/* Email Field */}
            <div className="group">
              <label className="text-[10px] font-bold uppercase tracking-widest text-on-surface-variant group-focus-within:text-secondary transition-colors" htmlFor="email">Email Address</label>
              <div className="relative mt-1">
                <input 
                  className="w-full bg-transparent border-b-2 border-outline-variant focus:border-secondary focus:ring-0 text-on-surface px-0 py-3 transition-all duration-300 placeholder:text-on-surface-variant/30 font-body" 
                  id="email" 
                  name="email" 
                  placeholder="you@heritage.org" 
                  required 
                  type="email"
                />
              </div>
            </div>

            {/* Password Field */}
            <div className="group">
              <label className="text-[10px] font-bold uppercase tracking-widest text-on-surface-variant group-focus-within:text-secondary transition-colors" htmlFor="password">Password</label>
              <div className="relative mt-1">
                <input 
                  className="w-full bg-transparent border-b-2 border-outline-variant focus:border-secondary focus:ring-0 text-on-surface px-0 py-3 transition-all duration-300 placeholder:text-on-surface-variant/30 font-body" 
                  id="password" 
                  name="password" 
                  placeholder="Minimum 8 characters" 
                  required 
                  type="password"
                />
                <button className="absolute right-0 top-1/2 -translate-y-1/2 text-on-surface-variant hover:text-primary transition-colors" type="button">
                  <Eye size={20} />
                </button>
              </div>
            </div>

            {/* Terms & Conditions */}
            <div className="flex items-start gap-3">
              <div className="flex items-center h-5">
                <input 
                  className="h-4 w-4 rounded border-outline-variant bg-surface-container-highest text-primary focus:ring-primary focus:ring-offset-surface cursor-pointer" 
                  id="terms" 
                  name="terms" 
                  required 
                  type="checkbox"
                />
              </div>
              <div className="text-xs">
                <label className="text-on-surface-variant font-body" htmlFor="terms">
                  I agree to the <a className="text-primary hover:underline underline-offset-4" href="#">Terms of Service</a> and <a className="text-primary hover:underline underline-offset-4" href="#">Privacy Policy</a>.
                </label>
              </div>
            </div>

            {/* CTA Button */}
            <button 
              onClick={() => navigate('/onboarding')}
              className="w-full bg-primary-container text-on-primary-container font-bold py-4 rounded-lg flex items-center justify-center gap-2 hover:brightness-110 active:scale-[0.98] transition-all duration-200 shadow-lg shadow-primary-container/20 group" 
              type="button"
            >
              Join LangHub
              <ArrowRight className="group-hover:translate-x-1 transition-transform" />
            </button>
          </form>

          {/* Social/Alt Login */}
          <div className="space-y-6 pt-4">
            <div className="relative">
              <div aria-hidden="true" className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-outline-variant"></div>
              </div>
              <div className="relative flex justify-center text-[10px] font-bold uppercase tracking-widest">
                <span className="px-4 bg-surface text-on-surface-variant">OR CONTINUE WITH</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <button className="glass-panel py-3 rounded-lg flex items-center justify-center gap-2 hover:bg-surface-bright transition-colors text-on-surface font-semibold text-sm">
                <Globe size={18} />
                Google
              </button>
              <button className="glass-panel py-3 rounded-lg flex items-center justify-center gap-2 hover:bg-surface-bright transition-colors text-on-surface font-semibold text-sm">
                <span className="font-headline text-lg italic">L</span>
                Heritage ID
              </button>
            </div>
          </div>

          {/* Footer Link */}
          <footer className="text-center pt-8">
            <p className="text-sm text-on-surface-variant font-body">
              Already have an account? 
              <Link to="/login" className="text-primary font-bold hover:underline underline-offset-4 ml-1">Log in</Link>
            </p>
          </footer>
        </motion.div>
      </main>

      {/* Contextual "Heritage" Detail (Floating corner motif) */}
      <div className="fixed bottom-8 right-8 hidden lg:block opacity-10 select-none pointer-events-none">
        <svg className="text-primary fill-current" height="120" viewBox="0 0 100 100" width="120">
          <path d="M0,0 L100,0 L100,2 L2,2 L2,100 L0,100 Z M10,10 L90,10 L90,12 L12,12 L12,90 L10,90 Z" />
        </svg>
      </div>
    </div>
  );
}
