import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Home } from 'lucide-react';

export const NotFoundPage: React.FC = () => {
  return (
    <div className="min-h-[65vh] flex flex-col items-center justify-center px-4 text-center space-y-5">
      <p className="font-mono text-7xl sm:text-8xl font-extrabold metallic-text">404</p>
      <h1 className="font-display text-2xl sm:text-3xl font-bold text-silver-100">
        Coordinates Not Found
      </h1>
      <p className="text-sm text-silver-400 max-w-md">
        The SCR page you requested does not exist or has been moved.
      </p>
      <div className="flex gap-3">
        <Link to="/" className="btn-primary text-sm">
          <Home className="w-4 h-4" /> Return Home
        </Link>
        <Link to="/shop" className="btn-secondary text-sm">
          <ArrowLeft className="w-4 h-4" /> Browse Catalog
        </Link>
      </div>
    </div>
  );
};
