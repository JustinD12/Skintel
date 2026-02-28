import React from 'react';

export const Layout = ({ children }: { children: React.ReactNode }) => {
  return (
    <div className="min-h-screen bg-white max-w-md mx-auto relative">
      {children}
    </div>
  );
};