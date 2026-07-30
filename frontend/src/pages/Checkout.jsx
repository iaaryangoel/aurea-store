import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import client from '../api/client';
import toast from 'react-hot-toast';

export default function Checkout() {
  const { items, subtotal, clear } = useCart();
  const nav = useNavigate();
  const [addr, setAddr] = useState({ fullName: '', phone: '', line1: '', city: '', state: '', postalCode: '', country: 'USA' });
  const [payment, setPayment] = useState('cod');
  const [delivery, setDelivery] = useState('standard');
  const [coupon, setCoupon] = useState('');
  const [discount, setDiscount] = useState(0);
  const [busy, setBusy] = useState(false);

  const tax = +(subtotal * 0.08).toFixed(2);
  const shipping = delivery === 'express' ? 15 : subtotal > 75 ? 0 : 8;
  const total = Math.max(0, subtotal + tax + shipping - discount);

  const applyCoupon = async () => {
    try { const { data } = await client.post('/coupons/validate', { code: coupon, subtotal });
      setDiscount(data.discount); toast.success(`Coupon applied: -$${data.discount.toFixed(2)}`);
    } catch (e) { toast.error(e.response?.data?.message || 'Invalid'); setDiscount(0); }
  };

  const place = async (e) => {
    e.preventDefault(); setBusy(true);
    try {
      const { data } = await client.post('/orders', { shippingAddress: addr, paymentMethod: payment, deliveryMethod: delivery, couponCode: coupon || undefined });
      await clear(); toast.success('Order placed!'); nav(`/orders/${data._id}`);
    } catch (e) { toast.error(e.response?.data?.message || 'Failed'); } finally { setBusy(false); }
  };

  if (items.length === 0) return <div className="p-20 text-center">Cart is empty</div>;

  return (
    <form onSubmit={place} className="max-w-5xl mx-auto px-4 py-10 grid md:grid-cols-[1fr_320px] gap-8">
      <div className="space-y-6">
        <section className="p-6 bg-white rounded-xl border">
          <h2 className="font-display text-xl mb-4">Shipping</h2>
          <div className="grid grid-cols-2 gap-3">
            {[['fullName','Full name'],['phone','Phone'],['line1','Address'],['city','City'],['state','State'],['postalCode','ZIP'],['country','Country']].map(([k,l]) => (
              <input key={k} required placeholder={l} value={addr[k]} onChange={(e) => setAddr({ ...addr, [k]: e.target.value })} className="border rounded px-3 py-2" />
            ))}
          </div>
        </section>
        <section className="p-6 bg-white rounded-xl border">
          <h2 className="font-display text-xl mb-4">Delivery</h2>
          <label className="mr-4"><input type="radio" checked={delivery==='standard'} onChange={() => setDelivery('standard')} /> Standard (free over $75)</label>
          <label><input type="radio" checked={delivery==='express'} onChange={() => setDelivery('express')} /> Express ($15)</label>
        </section>
        <section className="p-6 bg-white rounded-xl border">
          <h2 className="font-display text-xl mb-4">Payment</h2>
          <label className="mr-4"><input type="radio" checked={payment==='cod'} onChange={() => setPayment('cod')} /> Cash on delivery</label>
          <label><input type="radio" checked={payment==='online'} onChange={() => setPayment('online')} /> Online (placeholder)</label>
        </section>
      </div>
      <aside className="p-6 bg-white rounded-xl border h-fit space-y-2 text-sm">
        <h2 className="font-display text-xl">Summary</h2>
        <div className="flex justify-between"><span>Subtotal</span><span>${subtotal.toFixed(2)}</span></div>
        <div className="flex justify-between"><span>Tax</span><span>${tax.toFixed(2)}</span></div>
        <div className="flex justify-between"><span>Shipping</span><span>{shipping ? `$${shipping}` : 'Free'}</span></div>
        {discount > 0 && <div className="flex justify-between text-green-600"><span>Discount</span><span>-${discount.toFixed(2)}</span></div>}
        <div className="flex gap-2">
          <input value={coupon} onChange={(e) => setCoupon(e.target.value)} placeholder="Coupon" className="flex-1 border rounded px-2 py-1" />
          <button type="button" onClick={applyCoupon} className="px-3 py-1 border rounded">Apply</button>
        </div>
        <div className="flex justify-between font-display text-lg pt-2 border-t"><span>Total</span><span>${total.toFixed(2)}</span></div>
        <button disabled={busy} className="w-full bg-brand text-white py-3 rounded-full mt-4">{busy ? 'Placing…' : 'Place order'}</button>
      </aside>
    </form>
  );
}
