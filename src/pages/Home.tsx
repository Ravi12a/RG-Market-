import React, { useEffect, useState } from 'react';
import { collection, onSnapshot, query, orderBy, limit } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { formatCurrency } from '../lib/utils';
import { Product } from '../types';
import { Link } from 'react-router-dom';
import { ArrowRight, Download, CreditCard, LayoutTemplate } from 'lucide-react';

export default function Home() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const q = query(collection(db, 'products'), orderBy('createdAt', 'desc'), limit(8));
    
    const unsubscribe = onSnapshot(q, (querySnapshot) => {
      const productsList = querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Product[];
      
      setProducts(productsList);
      setLoading(false);
    }, (error) => {
      console.error("Error listening to products", error);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  return (
    <div className="flex flex-col w-full text-slate-900 bg-white">
      {/* Hero Section */}
      <section className="pt-24 pb-16 md:pt-32 md:pb-24 px-4 sm:px-6 border-b border-slate-100">
        <div className="max-w-4xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded bg-slate-100 text-xs font-bold text-slate-600 uppercase tracking-wider mb-6">
            RG Marketplace
          </div>
          <h1 className="text-4xl sm:text-5xl md:text-6xl font-sans font-bold text-slate-900 mb-6 tracking-tight leading-tight">
            Premium assets for creators and developers
          </h1>
          <p className="text-lg md:text-xl text-slate-500 mb-10 max-w-2xl mx-auto leading-relaxed">
            Discover high-quality templates, UI kits, and courses. Instant delivery after purchase. No subscriptions.
          </p>
          <div className="flex flex-col sm:flex-row justify-center gap-4 w-full sm:w-auto">
            <Link 
              to="/products" 
              className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-slate-900 text-white text-base font-bold rounded hover:bg-slate-800 transition-colors shadow-sm"
            >
              Browse Products
            </Link>
            <a 
              href="#how-it-works" 
              className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-white text-slate-900 border border-slate-200 text-base font-bold rounded hover:bg-slate-50 hover:border-slate-300 transition-colors"
            >
              How It Works
            </a>
          </div>
        </div>
      </section>

      {/* Featured Products */}
      <section className="py-16 md:py-24 px-4 sm:px-6 max-w-7xl mx-auto w-full">
        <div className="flex justify-between items-end mb-10">
          <div>
            <h2 className="text-2xl md:text-3xl font-sans font-bold text-slate-900 mb-2">
              Latest Additions
            </h2>
            <p className="text-slate-500">Fresh digital assets ready for download.</p>
          </div>
          <Link 
            to="/products"
            className="hidden md:inline-flex items-center gap-1.5 text-sm font-bold text-slate-600 hover:text-slate-900 transition-colors pb-0.5 border-b border-transparent hover:border-slate-900"
          >
            View All
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[1, 2, 3, 4].map(n => (
              <div key={n} className="bg-slate-50 border border-slate-100 rounded h-[320px] animate-pulse" />
            ))}
          </div>
        ) : products.length === 0 ? (
          <div className="text-center py-20 bg-slate-50 rounded border border-slate-100">
            <p className="text-slate-500">No products available at the moment.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {products.map(product => (
              <Link 
                key={product.id} 
                to={`/product/${product.id}`} 
                className="group flex flex-col bg-white rounded border border-slate-200 overflow-hidden hover:border-slate-400 transition-all shadow-sm hover:shadow-md"
              >
                <div className="aspect-[4/3] bg-slate-100 relative overflow-hidden border-b border-slate-100">
                  <img 
                    src={product.thumbnailUrl || 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?auto=format&fit=crop&q=80&w=800'} 
                    alt={product.title}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute top-3 left-3">
                    <span className="px-2.5 py-1 text-[10px] uppercase tracking-wider font-bold bg-white text-slate-900 rounded border border-slate-200 shadow-sm">
                      {product.category || 'Asset'}
                    </span>
                  </div>
                </div>
                
                <div className="p-4 sm:p-5 flex flex-col flex-1">
                  <h3 className="font-sans font-bold text-base text-slate-900 mb-1 line-clamp-1 group-hover:text-amber-600 transition-colors">
                    {product.title}
                  </h3>
                  <div className="font-bold text-lg text-slate-900 mb-3">
                    {formatCurrency(product.price)}
                  </div>
                  <div className="mt-auto pt-4 border-t border-slate-100 flex items-center justify-between text-xs font-bold text-slate-500 uppercase tracking-wider group-hover:text-slate-900 transition-colors">
                    <span>View Product</span>
                    <ArrowRight className="w-3.5 h-3.5 transform group-hover:translate-x-1 transition-transform" />
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}

        <div className="mt-10 text-center md:hidden">
          <Link 
            to="/products"
            className="inline-flex items-center gap-2 px-6 py-2.5 bg-slate-100 text-slate-900 font-bold rounded hover:bg-slate-200 transition-colors text-sm"
          >
            View All Products
          </Link>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="py-20 md:py-24 px-4 sm:px-6 bg-slate-50 border-t border-slate-100">
        <div className="max-w-5xl mx-auto">
          <div className="mb-16">
            <h2 className="text-2xl md:text-3xl font-sans font-bold text-slate-900 mb-4">
              Simple process
            </h2>
            <p className="text-slate-600 text-lg">
              No subscriptions, no hidden fees. Just high-quality downloads.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 md:gap-12">
            {[
              { icon: LayoutTemplate, title: 'Choose Asset', desc: 'Browse our collection and find the template or kit that fits your needs.' },
              { icon: CreditCard, title: 'Purchase Securely', desc: 'Pay once via quick checkout with manual payment verification.' },
              { icon: Download, title: 'Instant Download', desc: 'Get access to your product files immediately after verification.' }
            ].map((step, idx) => (
              <div key={idx} className="flex flex-col">
                <div className="w-12 h-12 rounded bg-white border border-slate-200 flex items-center justify-center mb-5 shadow-sm text-slate-900 font-bold text-xl">
                  {idx + 1}
                </div>
                <h3 className="text-lg font-bold text-slate-900 mb-2">{step.title}</h3>
                <p className="text-slate-600 leading-relaxed">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
