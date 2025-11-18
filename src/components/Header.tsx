import React from 'react';
import Logo from './Logo';

const Header: React.FC = () => (
  <header className="bg-slate-900/80 backdrop-blur-sm sticky top-0 z-10 p-4 border-b border-slate-700">
    <div className="container mx-auto flex justify-between items-center">
      <h1 className="text-2xl font-bold text-sky-400 flex items-center">
        <Logo className="h-8 w-8 inline-block mr-2" />
        CasePrints.com
      </h1>
    </div>
  </header>
);

export default Header;
