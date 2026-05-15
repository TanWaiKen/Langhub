/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { motion } from 'motion/react';
import { Globe, Settings2, UserCircle } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Navbar() {
  return (
    <header className="flex justify-between items-center w-full px-8 md:px-10 h-16 sticky top-0 z-50 bg-surface/80 backdrop-blur-md border-b border-white/5">
      <div className="flex items-center gap-8">
        <Link to="/">
          <motion.span 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="font-headline text-3xl text-primary tracking-tight"
          >
            LangHub
          </motion.span>
        </Link>
      </div>
      <div className="flex items-center gap-4">
        <button className="cursor-pointer active:scale-95 transition-transform text-on-surface-variant hover:text-primary p-2">
          <Globe size={20} />
        </button>
        <button className="cursor-pointer active:scale-95 transition-transform text-on-surface-variant hover:text-primary p-2">
          <Settings2 size={20} />
        </button>
        <Link to="/signup" className="cursor-pointer active:scale-95 transition-transform text-on-surface-variant hover:text-primary p-2">
          <UserCircle size={24} />
        </Link>
      </div>
    </header>
  );
}
