import React, { ReactNode, useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { LayoutDashboard, LogOut, Menu, X } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { AIAssistant } from './AIAssistant';

export default function Layout({ children }: { children: ReactNode }) {
  const { currentUser, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 10);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location.pathname]);

  const handleLogout = async () => {
    try {
      await logout();
      navigate('/');
    } catch (error) {
      console.error("Failed to log out", error);
    }
  };

  const navLinks = [
    { name: 'Products', path: '/products' },
  ];

  return (
    <div className="min-h-screen bg-[#FDFCFB] text-slate-900 flex flex-col font-sans selection:bg-amber-100">
      <header 
        className={`sticky top-0 inset-x-0 z-50 transition-all duration-200 border-b ${
          isScrolled 
            ? 'bg-white/90 backdrop-blur-md border-slate-200 shadow-sm' 
            : 'bg-[#FDFCFB] border-transparent'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 sm:h-20 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-3 relative z-10">
            <div className="w-8 h-8 sm:w-10 sm:h-10 rounded bg-slate-900 flex items-center justify-center text-white font-sans font-bold text-base sm:text-lg shrink-0">
              RG
            </div>
            <span className="font-sans font-bold text-lg sm:text-xl tracking-tight text-slate-900">
              RG Market
            </span>
          </Link>
          
          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center gap-8">
            <div className="flex items-center gap-6">
              {navLinks.map((link) => (
                <Link 
                  key={link.name} 
                  to={link.path}
                  className="text-sm font-medium text-slate-600 hover:text-slate-900 transition-colors"
                >
                  {link.name}
                </Link>
              ))}
            </div>
            
            <div className="flex items-center gap-4">
              {currentUser ? (
                <>
                  <Link to="/dashboard" className="text-sm font-medium text-slate-600 hover:text-slate-900 transition-colors flex items-center gap-2">
                    <LayoutDashboard className="w-4 h-4" />
                    Dashboard
                  </Link>
                  <button 
                    onClick={handleLogout}
                    className="text-sm font-medium text-slate-600 hover:text-red-600 transition-colors flex items-center gap-2 ml-4"
                  >
                    Logout
                  </button>
                </>
              ) : (
                <Link 
                  to="/login" 
                  className="inline-flex items-center gap-2 px-5 py-2 sm:px-6 sm:py-2.5 bg-slate-900 text-white text-sm font-bold rounded hover:bg-slate-800 transition-colors shadow-sm"
                >
                  Sign In
                </Link>
              )}
            </div>
          </nav>

          {/* Mobile Menu Toggle */}
          <button 
            className="md:hidden relative z-10 p-2 text-slate-600 hover:text-slate-900 transition-colors"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label="Toggle menu"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden absolute top-full left-0 right-0 bg-white border-b border-slate-100 shadow-xl max-h-[calc(100vh-4rem)] overflow-y-auto">
            <div className="flex flex-col px-4 py-4 sm:px-6 gap-2">
              {navLinks.map((link) => (
                <Link 
                  key={link.name} 
                  to={link.path}
                  className="text-base sm:text-lg font-medium text-slate-600 hover:text-slate-900 py-3 px-2 rounded-lg hover:bg-slate-50 transition-colors"
                >
                  {link.name}
                </Link>
              ))}
              <hr className="border-slate-100 my-2" />
              {currentUser ? (
                <>
                  <Link to="/dashboard" className="text-base sm:text-lg font-medium text-slate-600 hover:text-slate-900 py-3 px-2 rounded-lg hover:bg-slate-50 flex items-center gap-3">
                    <LayoutDashboard className="w-5 h-5" />
                    Dashboard
                  </Link>
                  <button 
                    onClick={handleLogout}
                    className="text-base sm:text-lg font-medium text-red-600 hover:text-red-700 py-3 px-2 rounded-lg hover:bg-red-50 flex items-center gap-3 text-left w-full"
                  >
                    <LogOut className="w-5 h-5" />
                    Logout
                  </button>
                </>
              ) : (
                <Link 
                  to="/login" 
                  className="mt-2 flex items-center justify-center gap-2 px-6 py-3 bg-slate-900 text-white text-base font-bold rounded-lg shadow-sm"
                >
                  Sign In
                </Link>
              )}
            </div>
          </div>
        )}
      </header>

      <main className="flex-1 w-full mx-auto flex flex-col">
        {children}
      </main>

      <footer className="bg-white border-t border-slate-200 mt-20 shrink-0">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-8 mb-12">
            <Link text-sm to="/" className="flex items-center gap-3">
              <div className="w-8 h-8 rounded bg-slate-900 flex items-center justify-center text-white font-sans font-bold text-sm">
                RG
              </div>
              <span className="font-sans font-bold text-xl tracking-tight text-slate-900">
                RG Market
              </span>
            </Link>
            
            <div className="flex flex-wrap gap-6 sm:gap-8">
              <Link to="/products" className="text-sm font-medium text-slate-500 hover:text-slate-900 transition-colors">Products</Link>
              <span className="text-sm font-medium text-slate-500 hover:text-slate-900 transition-colors cursor-pointer">Terms</span>
              <span className="text-sm font-medium text-slate-500 hover:text-slate-900 transition-colors cursor-pointer">Privacy</span>
            </div>
          </div>
          
          <div className="border-t border-slate-100 pt-8 flex flex-col md:flex-row justify-between items-center gap-4 text-sm text-slate-500">
            <p>&copy; {new Date().getFullYear()} RG Market. All rights reserved.</p>
          </div>
        </div>
      </footer>
      <AIAssistant />
    </div>
  );
}
