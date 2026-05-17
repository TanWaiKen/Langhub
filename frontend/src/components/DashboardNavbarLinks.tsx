/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Link, useLocation } from 'react-router-dom';

export default function DashboardNavbarLinks() {
  const location = useLocation();

  const links = [
    { name: 'Dashboard', path: '/dashboard' },
    { name: 'Heritage', path: '/heritage' },
    { name: 'Culture Hub', path: '/culture' },
    { name: 'Tutors', path: '/tutors' },
    { name: 'Games', path: '/games' },
  ];

  return (
    <nav className="hidden lg:flex items-center gap-8 mr-auto ml-10">
      {links.map((link) => {
        const isActive = location.pathname === link.path || location.pathname.startsWith(link.path + '/');
        return (
          <Link
            key={link.path}
            to={link.path}
            className={`text-[10px] font-bold uppercase tracking-[0.2em] transition-all duration-300 hover:text-primary ${
              isActive ? 'text-primary' : 'text-on-surface-variant/60'
            }`}
          >
            {link.name}
          </Link>
        );
      })}
    </nav>
  );
}
