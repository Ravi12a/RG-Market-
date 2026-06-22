import React, { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { doc, onSnapshot } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { formatCurrency } from '../lib/utils';
import { Product } from '../types';
import { ShieldCheck, Zap, Server, ArrowLeft } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

export default function ProductDetail() {
  const { id } = useParams<{ id: string }>();
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const { currentUser } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!id) return;
    
    setLoading(true);
    const docRef = doc(db, 'products', id);
    const unsubscribe = onSnapshot(docRef, (docSnap) => {
      if (docSnap.exists()) {
        setProduct({ id: docSnap.id, ...docSnap.data() } as Product);
      } else {
        setProduct(null);
      }
      setLoading(false);
    }, (error) => {
      console.error("Error fetching product", error);
      setProduct(null);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [id]);

  if (loading) {
    return (
      <div className="flex justify-center items-center h-[70vh]">
        <div className="animate-pulse flex flex-col items-center gap-4">
          <div className="w-10 h-10 border-4 border-slate-200 border-t-slate-900 rounded-full animate-spin"></div>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] text-center">
        <h2 className="text-2xl sm:text-3xl font-sans font-bold text-slate-900 mb-4">Product not found</h2>
        <p className="text-slate-500 mb-8 max-w-sm">The digital asset you're looking for doesn't exist or has been removed.</p>
        <Link 
          to="/products"
          className="px-6 py-2.5 bg-white border border-slate-200 rounded font-bold text-slate-900 hover:bg-slate-50 transition-colors shadow-sm text-sm"
        >
          Return to Marketplace
        </Link>
      </div>
    );
  }

  const handleBuy = () => {
    if (!currentUser) {
      navigate('/login');
    } else {
      navigate(`/checkout/${product.id}`, { state: { product } });
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12 md:py-20 w-full bg-[#FDFCFB]">
      <Link 
        to="/products"
        className="inline-flex items-center gap-1.5 text-sm font-bold text-slate-500 hover:text-slate-900 transition-colors mb-8 sm:mb-12"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Products
      </Link>
      
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-start">
        {/* Left: Product Image */}
        <div className="lg:col-span-7">
           <div className="relative aspect-[4/3] w-full rounded bg-white border border-slate-200 shadow-sm overflow-hidden group">
             <img 
               src={product.thumbnailUrl || 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?auto=format&fit=crop&q=80&w=800'} 
               alt={product.title}
               onError={(e) => {
                 const target = e.target as HTMLImageElement;
                 target.src = 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?auto=format&fit=crop&q=80&w=800'; // Fallback
               }}
               className="w-full h-full object-cover transition-transform duration-700 hover:scale-[1.02]"
             />
           </div>
        </div>
        
        {/* Right: Product Info */}
        <div className="lg:col-span-5 flex flex-col">
          <div className="mb-6">
            <span className="inline-block px-2.5 py-1 mb-4 text-[10px] uppercase tracking-wide font-bold bg-slate-100 text-slate-600 rounded">
              {product.category || 'Digital Asset'}
            </span>
            <h1 className="text-3xl md:text-4xl font-sans font-bold text-slate-900 mb-4 leading-tight tracking-tight">
              {product.title}
            </h1>
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-bold text-slate-900">{formatCurrency(product.price)}</span>
            </div>
          </div>
          
          <div className="h-px w-full bg-slate-200 mb-6" />
          
          <div className="prose prose-slate prose-sm sm:prose-base leading-relaxed text-slate-600 mb-8">
            <p className="whitespace-pre-wrap">{product.description}</p>
          </div>
          
          <div className="bg-slate-50 border border-slate-200 rounded p-5 mb-8 shadow-sm">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
               <div className="flex items-start gap-3">
                 <ShieldCheck className="w-5 h-5 text-slate-700 shrink-0 mt-0.5" />
                 <div>
                   <div className="font-bold text-slate-900 text-sm">Secure Payment</div>
                   <div className="text-xs text-slate-500 mt-1">Verified via UTR</div>
                 </div>
               </div>
               <div className="flex items-start gap-3">
                 <Zap className="w-5 h-5 text-slate-700 shrink-0 mt-0.5" />
                 <div>
                   <div className="font-bold text-slate-900 text-sm">Instant Access</div>
                   <div className="text-xs text-slate-500 mt-1">Download immediately</div>
                 </div>
               </div>
               <div className="flex items-start gap-3 sm:col-span-2 mt-1 sm:pt-4 sm:border-t sm:border-slate-200">
                 <Server className="w-5 h-5 text-slate-700 shrink-0 mt-0.5" />
                 <div>
                   <div className="font-bold text-slate-900 text-sm">Lifetime Updates</div>
                   <div className="text-xs text-slate-500 mt-1">Access to all future versions</div>
                 </div>
               </div>
            </div>
          </div>
          
          <div className="flex flex-col gap-3">
            <button 
              onClick={handleBuy}
              className="w-full bg-slate-900 text-white font-bold py-3.5 rounded hover:bg-slate-800 transition-colors shadow-sm text-sm"
            >
              Get Instance Access
            </button>
            <p className="text-xs text-center text-slate-500 mt-2">
              Payment verification is required before download links are generated.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
