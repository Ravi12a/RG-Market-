import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate, useParams, Link } from 'react-router-dom';
import { auth, db } from '../lib/firebase';
import { collection, addDoc, serverTimestamp, doc, onSnapshot } from 'firebase/firestore';
import { Product } from '../types';
import { formatCurrency } from '../lib/utils';
import { ArrowLeft, CheckCircle } from 'lucide-react';

export default function Checkout() {
  const location = useLocation();
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const product = location.state?.product as Product;
  
  const [utrNumber, setUtrNumber] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  
  const [paymentSettings, setPaymentSettings] = useState<{qrCodeUrl?: string, upiId?: string, paymentName?: string} | null>(null);
  const [loadingPayment, setLoadingPayment] = useState(true);
  const [paymentError, setPaymentError] = useState('');

  // Fetch payment settings
  useEffect(() => {
    const unsub = onSnapshot(
      doc(db, 'settings', 'payment'),
      (docSnap) => {
        if (docSnap.exists()) {
          setPaymentSettings(docSnap.data());
          setPaymentError('');
        } else {
          setPaymentError('Payment settings not configured. Please contact support.');
        }
        setLoadingPayment(false);
      },
      (err) => {
        console.error("Error fetching payment settings:", err);
        setPaymentError('Failed to load payment information.');
        setLoadingPayment(false);
      }
    );
    return () => unsub();
  }, []);

  // Fallback if accessed directly without state
  useEffect(() => {
    if (!product) {
      navigate(`/product/${id}`);
    }
  }, [product, navigate, id]);

  if (!product) return null;

  const handleSubmitPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!utrNumber || utrNumber.length < 5) {
      setError('Please enter a valid UTR / Transaction Reference Number.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const user = auth.currentUser;
      if (!user) {
        throw new Error("You must be logged in to checkout.");
      }

      await addDoc(collection(db, 'orders'), {
        userId: user.uid,
        productId: product.id,
        productTitle: product.title,
        amount: product.price,
        utrNumber: utrNumber,
        paymentStatus: 'pending',
        accessGranted: false,
        createdAt: serverTimestamp()
      });

      navigate('/dashboard', { state: { message: "Payment submitted. Waiting for verification." } });
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'An error occurred during checkout. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 sm:py-12 bg-white w-full">
      <Link 
        to={`/product/${product.id}`}
        className="inline-flex items-center gap-1.5 text-sm font-bold text-slate-500 hover:text-slate-900 transition-colors mb-8"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Product
      </Link>
      
      <div className="grid grid-cols-1 md:grid-cols-12 gap-8 lg:gap-12 items-start">
        {/* Checkout form */}
        <div className="md:col-span-7 flex flex-col gap-6">
          {loadingPayment ? (
            <div className="bg-white rounded border border-slate-200 p-6 flex flex-col items-center justify-center min-h-[400px]">
              <div className="w-8 h-8 border-4 border-slate-200 border-t-slate-900 rounded-full animate-spin mb-4"></div>
              <p className="text-sm text-slate-500 font-medium">Loading payment information...</p>
            </div>
          ) : paymentError ? (
            <div className="bg-white rounded border border-slate-200 p-6 sm:p-8 flex flex-col items-center shadow-sm">
              <div className="bg-red-50 text-red-700 p-4 rounded border border-red-200 w-full text-center">
                <p className="font-medium text-sm">{paymentError}</p>
              </div>
            </div>
          ) : (
            <div className="bg-white rounded border border-slate-200 p-6 sm:p-8 flex flex-col items-center shadow-sm">
              <h3 className="text-xl sm:text-2xl font-sans font-bold text-center mb-2 text-slate-900">Payment Verification</h3>
              <p className="text-slate-500 mb-6 text-sm text-center">Scan the QR code to pay, then enter the UTR below.</p>
              
              {error && <div className="bg-red-50 text-red-700 p-3.5 rounded border border-red-200 mb-6 text-sm w-full">{error}</div>}

              <div className="w-48 h-48 bg-white p-2 border border-slate-200 rounded-lg mb-6 flex items-center justify-center shadow-sm">
                <img 
                  src={paymentSettings?.qrCodeUrl || `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(`upi://pay?pa=${paymentSettings?.upiId || ''}&pn=${paymentSettings?.paymentName || ''}&am=${product.price}&cu=INR`)}`} 
                  alt="Payment QR Code" 
                  className="w-full h-full object-contain"
                />
              </div>
              
              <div className="text-center mb-6">
                <p className="font-bold text-slate-900 text-sm mb-1">{paymentSettings?.paymentName || 'RG Market'}</p>
                {paymentSettings?.upiId && (
                  <p className="text-slate-500 text-xs font-mono bg-slate-50 px-2 py-1 rounded inline-block border border-slate-100">{paymentSettings.upiId}</p>
                )}
              </div>

              <form onSubmit={handleSubmitPayment} className="w-full space-y-4">
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1.5">
                    UTR / Transaction Number
                  </label>
                  <input 
                    type="text" 
                    required 
                    value={utrNumber}
                    onChange={(e) => setUtrNumber(e.target.value)}
                    className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-slate-400 focus:ring-1 focus:ring-slate-400 transition-colors"
                    placeholder="e.g. 123456789012"
                  />
                </div>

                <button 
                  type="submit" 
                  disabled={loading}
                  className="w-full bg-slate-900 text-white font-bold py-3 rounded hover:bg-slate-800 transition-colors disabled:opacity-50 mt-4 shadow-sm text-sm"
                >
                  {loading ? 'Submitting...' : 'Submit Verification'}
                </button>
              </form>
            </div>
          )}
        </div>

        {/* Order Summary */}
        <div className="md:col-span-5 flex flex-col sticky top-24">
          <div className="bg-slate-50 p-6 sm:p-8 rounded border border-slate-200 flex flex-col shadow-sm">
            <h3 className="font-bold text-base text-slate-900 mb-6 pb-4 border-b border-slate-200">Order Summary</h3>
            
            <div className="flex gap-4 mb-6">
              <div className="w-20 h-20 shrink-0 border border-slate-200 rounded overflow-hidden bg-white">
                <img src={product.thumbnailUrl || 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&q=80&w=800'} alt={product.title} onError={(e) => { const target = e.target as HTMLImageElement; target.src = 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&q=80&w=800'; }} className="w-full h-full object-cover" />
              </div>
              <div className="flex flex-col justify-center">
                <h4 className="font-bold text-sm text-slate-900 line-clamp-2 leading-snug">{product.title}</h4>
                <span className="text-slate-500 text-[10px] mt-1.5 uppercase tracking-wider font-bold">Digital Asset</span>
              </div>
            </div>

            <div className="space-y-3 text-sm pb-4 border-b border-slate-200 mt-auto">
              <div className="flex justify-between text-slate-600">
                <span className="font-medium">Subtotal</span>
                <span className="font-bold text-slate-900">{formatCurrency(product.price)}</span>
              </div>
            </div>
            
            <div className="flex justify-between font-bold text-lg text-slate-900 pt-4">
              <span>Total</span>
              <span>{formatCurrency(product.price)}</span>
            </div>
          </div>
          
          <div className="mt-6 flex flex-col gap-3">
             <div className="flex items-start gap-2 text-xs text-slate-500">
               <CheckCircle className="w-4 h-4 text-emerald-500 shrink-0" />
               <p>Files become available instantly after payment is verified.</p>
             </div>
          </div>
        </div>
      </div>
    </div>
  );
}
