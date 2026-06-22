import React, { useEffect, useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { db } from '../lib/firebase';
import { collection, query, where, getDocs, onSnapshot, doc, getDoc } from 'firebase/firestore';
import { Order, Notification } from '../types';
import { useLocation, Link, useNavigate } from 'react-router-dom';
import { Clock, CheckCircle, XCircle, Download, Bell, Package, FileText, Activity } from 'lucide-react';

export default function Dashboard() {
  const { currentUser } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [orders, setOrders] = useState<Order[]>([]);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!currentUser) return;

    // Fetch Orders
    const fetchOrders = async () => {
      try {
        const q = query(
          collection(db, 'orders'), 
          where('userId', '==', currentUser.uid)
        );
        const querySnapshot = await getDocs(q);
        const ordersData = querySnapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        } as Order));
        
        // Sort manually by createdAt locally
        ordersData.sort((a, b) => {
          const timeA = a.createdAt?.toMillis() || 0;
          const timeB = b.createdAt?.toMillis() || 0;
          return timeB - timeA;
        });
        
        setOrders(ordersData);
      } catch (err) {
        console.error("Error fetching orders", err);
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();

    // Listen to Notifications
    const notificationsQuery = query(
      collection(db, 'notifications'),
      where('userId', '==', currentUser.uid)
    );
    
    const unsubscribeNotifications = onSnapshot(notificationsQuery, (snapshot) => {
      const notifsData = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      } as Notification));
      
      notifsData.sort((a, b) => {
        const timeA = a.createdAt?.toMillis() || 0;
        const timeB = b.createdAt?.toMillis() || 0;
        return timeB - timeA;
      });
      
      setNotifications(notifsData);
    }, (error) => {
      console.error("Error listening to notifications", error);
    });

    return () => {
      unsubscribeNotifications();
    };
  }, [currentUser]);

  const StatusIcon = ({ status }: { status: string }) => {
    switch(status) {
      case 'confirmed': return <CheckCircle className="w-5 h-5 text-emerald-500" />;
      case 'rejected': return <XCircle className="w-5 h-5 text-red-500" />;
      default: return <Clock className="w-5 h-5 text-amber-500" />;
    }
  };

  const getStatusBadge = (status: string) => {
    const baseClasses = "px-2.5 py-1 text-[10px] uppercase tracking-wider font-bold rounded shadow-sm inline-flex items-center gap-1.5";
    switch(status) {
      case 'confirmed': return `${baseClasses} bg-emerald-50 border border-emerald-200 text-emerald-700`;
      case 'rejected': return `${baseClasses} bg-red-50 border border-red-200 text-red-700`;
      default: return `${baseClasses} bg-amber-50 border border-amber-200 text-amber-700`;
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-12 w-full text-slate-900 bg-[#FDFCFB]">
      
      <div className="mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-sans font-bold text-slate-900 mb-2">Dashboard</h1>
          <p className="text-slate-500 text-sm">Manage your purchases and track order status.</p>
        </div>
      </div>

      {location.state?.message && (
        <div className="mb-8 bg-emerald-50 border border-emerald-200 text-emerald-800 p-4 rounded shadow-sm flex items-center gap-3 text-sm">
          <CheckCircle className="w-5 h-5" />
          {location.state.message}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column: Orders */}
        <div className="lg:col-span-2 space-y-6">
          <div className="flex items-center gap-2 mb-4">
            <Package className="w-5 h-5 text-slate-400" />
            <h2 className="text-base font-bold text-slate-900">Your Orders</h2>
          </div>

          {loading ? (
            <div className="space-y-4">
              {[1, 2, 3].map(n => (
                <div key={n} className="bg-white border border-slate-200 rounded p-4 sm:p-6 h-32 animate-pulse" />
              ))}
            </div>
          ) : orders.length === 0 ? (
            <div className="bg-white p-8 sm:p-12 text-center rounded border border-slate-200 shadow-sm flex flex-col items-center">
              <div className="bg-slate-100 w-16 h-16 rounded-full flex items-center justify-center mb-4">
                <FileText className="w-8 h-8 text-slate-400" />
              </div>
              <h3 className="text-slate-900 font-bold mb-2">No orders yet</h3>
              <p className="text-slate-500 text-sm mb-6 max-w-sm">You haven't purchased any products yet. Discover premium assets in the marketplace.</p>
              <Link to="/products" className="bg-slate-900 hover:bg-slate-800 text-white px-6 py-2.5 rounded font-bold transition-colors shadow-sm text-sm">
                Browse Marketplace
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {orders.map(order => (
                <div key={order.id} className="bg-white border border-slate-200 rounded p-4 sm:p-6 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-5 transition-shadow hover:shadow-md">
                  <div className="flex flex-col gap-3">
                    <div>
                      <h3 className="font-bold text-slate-900 text-base sm:text-lg mb-1">{order.productTitle}</h3>
                      <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-slate-500">
                        <span className="flex items-center gap-1.5"><Clock className="w-3.5 h-3.5" /> {order.createdAt?.toDate()?.toLocaleDateString()}</span>
                        <span className="font-mono bg-slate-100 px-1.5 py-0.5 rounded text-xs border border-slate-200 text-slate-600">UTR: {order.utrNumber}</span>
                      </div>
                    </div>
                    
                    <div>
                      <span className={getStatusBadge(order.paymentStatus)}>
                        {order.paymentStatus}
                      </span>
                    </div>
                  </div>

                  <div className="pt-4 sm:pt-0 border-t border-slate-100 sm:border-0 sm:pl-4 flex items-center shrink-0">
                    {order.accessGranted ? (
                      <button 
                        type="button"
                        onClick={async (e) => {
                          e.preventDefault();
                          e.stopPropagation();

                          if (!currentUser) return;

                          try {
                            let fileUrl = order.fileUrl;
                            
                            if (!fileUrl && order.productId) {
                              const productDocRef = doc(db, 'products', order.productId);
                              const productDoc = await getDoc(productDocRef);
                              if (productDoc.exists()) {
                                fileUrl = productDoc.data()?.fileUrl;
                              }
                            }

                            if (fileUrl) {
                              window.open(fileUrl, '_blank');
                            } else {
                              alert("Product file URL missing in Firestore");
                            }
                          } catch (error) {
                            console.error("Error fetching product data:", error);
                            alert("Error initiating download");
                          }
                        }}
                        className="w-full sm:w-auto flex items-center justify-center gap-2 bg-slate-900 border border-slate-900 text-white hover:bg-slate-800 px-5 py-2.5 rounded font-bold transition-all shadow-sm text-sm cursor-pointer"
                      >
                        <Download className="w-4 h-4" />
                        Download
                      </button>
                    ) : (
                      <div className="w-full sm:w-auto bg-slate-50 border border-slate-200 text-slate-500 px-5 py-2.5 rounded font-medium text-sm text-center flex items-center justify-center gap-2">
                        <div className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-pulse" />
                        Pending Verification
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Right Column: Notifications */}
        <div className="lg:col-span-1">
          <div className="flex items-center gap-2 mb-4">
            <Activity className="w-5 h-5 text-slate-400" />
            <h2 className="text-base font-bold text-slate-900">Activity</h2>
          </div>

          <div className="bg-white rounded border border-slate-200 shadow-sm overflow-hidden flex flex-col">
            <div className="p-4 border-b border-slate-100 bg-slate-50 flex items-center justify-between">
              <h3 className="font-bold text-sm text-slate-900">Live Updates</h3>
              {notifications.filter(n => !n.read).length > 0 && (
                <span className="bg-slate-900 text-white text-[10px] font-bold px-2 py-0.5 rounded">
                  {notifications.filter(n => !n.read).length} New
                </span>
              )}
            </div>
            
            <div className="p-0 overflow-y-auto max-h-[500px]">
              {notifications.length === 0 ? (
                <div className="p-8 text-center text-slate-500 text-sm">
                  No notifications yet.
                </div>
              ) : (
                <div className="divide-y divide-slate-100">
                  {notifications.map(notif => (
                    <div key={notif.id} className={`p-4 flex gap-3 transition-colors ${!notif.read ? 'bg-amber-50/50' : 'hover:bg-slate-50'}`}>
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 border ${!notif.read ? 'bg-amber-100 border-amber-200 text-amber-600' : 'bg-slate-100 border-slate-200 text-slate-500'}`}>
                        <Bell className="w-3.5 h-3.5" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className={`text-sm leading-snug mb-1 ${!notif.read ? 'font-bold text-slate-900' : 'font-medium text-slate-700'}`}>
                          {notif.message}
                        </p>
                        <p className="text-[10px] text-slate-500 font-medium uppercase tracking-wider">
                          {notif.createdAt?.toDate()?.toLocaleDateString()} &middot; {notif.createdAt?.toDate()?.toLocaleTimeString()}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
