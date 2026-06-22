import React, { useEffect, useState } from 'react';
import { db } from '../lib/firebase';
import { collection, getDocs, updateDoc, doc, getDoc, addDoc, serverTimestamp } from 'firebase/firestore';
import { formatCurrency } from '../lib/utils';
import { Order } from '../types';

export default function Admin() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      const querySnapshot = await getDocs(collection(db, 'orders'));
      const ordersData = querySnapshot.docs.map(d => ({ id: d.id, ...d.data() } as Order));
      
      ordersData.sort((a, b) => {
        const timeA = a.createdAt?.toMillis() || 0;
        const timeB = b.createdAt?.toMillis() || 0;
        return timeB - timeA;
      });
      
      setOrders(ordersData);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (order: Order) => {
    try {
      // Fetch product to get fileUrl
      let fileUrl = '';
      try {
        const productDoc = await getDoc(doc(db, 'products', order.productId));
        if (productDoc.exists()) {
          fileUrl = productDoc.data().fileUrl || '';
        }
      } catch (err) {
        console.error("Error fetching product details", err);
      }

      // Update order
      const orderRef = doc(db, 'orders', order.id);
      await updateDoc(orderRef, {
        paymentStatus: 'confirmed',
        accessGranted: true,
        fileUrl: fileUrl
      });

      // Create notification
      await addDoc(collection(db, 'notifications'), {
        userId: order.userId,
        message: 'Your payment has been approved. Product access granted.',
        read: false,
        createdAt: serverTimestamp()
      });

      // Refresh
      fetchOrders();
    } catch (error) {
      console.error("Error approving order:", error);
      alert("Failed to approve order (Check rules)");
    }
  };

  if (loading) return <div className="p-8 text-center text-slate-500 font-medium">Loading Admin...</div>;

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-12 w-full bg-[#FDFCFB] min-h-screen">
      <h1 className="text-2xl sm:text-3xl font-sans font-bold text-slate-900 mb-8">Admin Dashboard: Orders</h1>
      
      <div className="bg-white rounded border border-slate-200 shadow-sm overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 border-b border-slate-200">
            <tr>
              <th className="p-4 font-bold text-slate-900 uppercase tracking-wider text-[11px]">Order ID</th>
              <th className="p-4 font-bold text-slate-900 uppercase tracking-wider text-[11px]">Product</th>
              <th className="p-4 font-bold text-slate-900 uppercase tracking-wider text-[11px]">Amount</th>
              <th className="p-4 font-bold text-slate-900 uppercase tracking-wider text-[11px]">UTR / Ref</th>
              <th className="p-4 font-bold text-slate-900 uppercase tracking-wider text-[11px]">Status</th>
              <th className="p-4 font-bold text-slate-900 uppercase tracking-wider text-[11px]">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {orders.map(order => (
              <tr key={order.id} className="hover:bg-slate-50 transition-colors">
                <td className="p-4 font-mono text-xs text-slate-500">{order.id}</td>
                <td className="p-4 font-bold text-slate-900">{order.productTitle}</td>
                <td className="p-4 font-medium text-slate-600">{formatCurrency(order.amount)}</td>
                <td className="p-4 font-mono text-xs text-slate-600">{order.utrNumber}</td>
                <td className="p-4">
                  <span className={`px-2.5 py-1 rounded text-[10px] tracking-wider uppercase font-bold border shadow-sm ${order.paymentStatus === 'confirmed' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-amber-50 text-amber-700 border-amber-200'}`}>
                    {order.paymentStatus}
                  </span>
                </td>
                <td className="p-4">
                  {order.paymentStatus === 'pending' && (
                    <button 
                      onClick={() => handleApprove(order)}
                      className="bg-slate-900 text-white px-4 py-2 rounded text-xs font-bold hover:bg-slate-800 shadow-sm transition-colors"
                    >
                      Approve & Grant Access
                    </button>
                  )}
                </td>
              </tr>
            ))}
            {orders.length === 0 && (
              <tr>
                <td colSpan={6} className="p-8 text-center text-slate-500 text-sm">No orders found.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
