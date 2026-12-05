import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { CreditCard, Truck, Banknote, CheckCircle2, ShieldCheck, Lock } from 'lucide-react';
import { StoreLayout } from '../components/StoreLayout';
import { SmartImage } from '../components/SmartImage';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import { formatPrice, FREE_DELIVERY_THRESHOLD } from '../lib/format';
import { sanitizeText } from '../lib/security';
import { toast } from 'sonner';

type PaymentMethod = 'Paystack' | 'Flutterwave' | 'Pay on Delivery' | 'Bank Transfer';

interface FormValues {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  state: string;
}

export function Checkout() {
  const navigate = useNavigate();
  const { items, totalPrice, clearCart } = useCart();
  const { user } = useAuth();
  const { addOrder } = useData();

  const [firstPart = '', ...restParts] = (user?.name || '').split(' ');
  const [form, setForm] = useState<FormValues>({
    firstName: firstPart,
    lastName: restParts.join(' '),
    email: user?.email || '',
    phone: '',
    address: '',
    city: '',
    state: '',
  });
  const [errors, setErrors] = useState<Partial<Record<keyof FormValues, string>>>({});
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('Paystack');
  const [isProcessing, setIsProcessing] = useState(false);
  const [confirmedOrderId, setConfirmedOrderId] = useState<string | null>(null);

  const qualifiesFreeDelivery = totalPrice >= FREE_DELIVERY_THRESHOLD;
  const shippingFee = qualifiesFreeDelivery ? 0 : 5000;
  const finalTotal = totalPrice + shippingFee;

  const updateField = (field: keyof FormValues, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  const validate = (): boolean => {
    const next: Partial<Record<keyof FormValues, string>> = {};
    if (!form.firstName.trim()) next.firstName = 'First name is required';
    if (!form.lastName.trim()) next.lastName = 'Last name is required';
    if (!form.email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      next.email = 'Valid email address is required';
    }
    if (!form.phone.trim() || form.phone.trim().length < 7) {
      next.phone = 'Valid phone number is required';
    }
    if (!form.address.trim()) next.address = 'Delivery address is required';
    if (!form.city.trim()) next.city = 'City is required';
    if (!form.state.trim()) next.state = 'State is required';

    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handlePlaceOrder = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) {
      toast.error('Please fill in all required delivery fields');
      return;
    }

    setIsProcessing(true);
    setTimeout(() => {
      const created = addOrder({
        customer: sanitizeText(`${form.firstName} ${form.lastName}`, 80),
        email: sanitizeText(form.email, 120).toLowerCase(),
        amount: finalTotal,
        payment: paymentMethod,
        status: 'Processing',
        items: [...items],
      });
      setIsProcessing(false);
      setConfirmedOrderId(created.id);
      clearCart();
      toast.success(`Order ${created.id} confirmed!`);
    }, 900);
  };

  if (confirmedOrderId) {
    return (
      <StoreLayout>
        <main className="max-w-7xl mx-auto px-4 sm:px-6 py-16 flex items-center justify-center">
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            className="text-center bg-white rounded-3xl border border-slate-200/80 shadow-soft p-8 sm:p-10 max-w-md w-full"
          >
            <div className="w-16 h-16 rounded-2xl bg-green-50 text-green-600 flex items-center justify-center mx-auto mb-5">
              <CheckCircle2 className="w-9 h-9" />
            </div>
            <span className="inline-block text-xs font-bold uppercase tracking-wider text-blue-600 bg-blue-50 px-3 py-1 rounded-full mb-3">
              Order {confirmedOrderId}
            </span>
            <h1 className="text-2xl font-extrabold text-slate-900 mb-2">Order Confirmed!</h1>
            <p className="text-sm text-slate-500 mb-6 leading-relaxed">
              Thank you, <strong className="text-slate-700">{form.firstName}</strong>. We've received your order and sent a confirmation to{' '}
              <span className="text-slate-700 font-medium">{form.email}</span>.
            </p>
            <div className="flex flex-col gap-2.5">
              <button
                type="button"
                onClick={() => navigate('/products')}
                className="w-full bg-blue-600 text-white px-6 py-3 rounded-xl text-sm font-semibold hover:bg-blue-700 transition-colors"
              >
                Continue Shopping
              </button>
              <Link
                to="/"
                className="w-full py-2.5 text-sm font-medium text-slate-500 hover:text-blue-600 transition-colors"
              >
                Back to Home
              </Link>
            </div>
          </motion.div>
        </main>
      </StoreLayout>
    );
  }

  if (items.length === 0) {
    return (
      <StoreLayout>
        <main className="max-w-7xl mx-auto px-4 sm:px-6 py-20 text-center">
          <div className="bg-white rounded-3xl border border-slate-200/80 shadow-soft p-10 max-w-md mx-auto">
            <h1 className="text-xl font-bold text-slate-900 mb-2">Your cart is empty</h1>
            <p className="text-sm text-slate-500 mb-6">Add items to your cart before checking out.</p>
            <button
              type="button"
              onClick={() => navigate('/products')}
              className="bg-blue-600 text-white px-6 py-3 rounded-xl text-sm font-semibold hover:bg-blue-700 transition-colors"
            >
              Browse Products
            </button>
          </div>
        </main>
      </StoreLayout>
    );
  }

  const inputClass = (field: keyof FormValues) =>
    `w-full border rounded-xl px-4 py-3 text-sm bg-slate-50/70 focus:bg-white focus:outline-none focus:ring-4 transition-all ${
      errors[field]
        ? 'border-red-400 focus:border-red-500 focus:ring-red-500/10'
        : 'border-slate-200 focus:border-blue-500 focus:ring-blue-500/10'
    }`;

  return (
    <StoreLayout>
      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
        {/* Header & Progress Steps */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-blue-600 mb-1">
              Secure Checkout
            </p>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">Complete Your Order</h1>
          </div>
          <div className="flex items-center gap-2 text-xs font-semibold">
            <span className="px-3 py-1.5 rounded-full bg-blue-600 text-white">1. Delivery</span>
            <span className="text-slate-300">→</span>
            <span className="px-3 py-1.5 rounded-full bg-blue-50 text-blue-700">2. Payment</span>
            <span className="text-slate-300">→</span>
            <span className="px-3 py-1.5 rounded-full bg-slate-100 text-slate-500">3. Confirm</span>
          </div>
        </div>

        <form onSubmit={handlePlaceOrder} noValidate className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Form */}
          <div className="lg:col-span-8 space-y-6">
            {/* Delivery Info */}
            <div className="bg-white rounded-3xl border border-slate-200/75 shadow-soft p-6">
              <div className="flex items-center gap-2.5 mb-5">
                <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
                  <Truck className="w-4 h-4" />
                </div>
                <h2 className="text-lg font-bold text-slate-900">Delivery Details</h2>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1.5">First Name *</label>
                  <input
                    value={form.firstName}
                    onChange={(e) => updateField('firstName', e.target.value)}
                    placeholder="e.g. Chinedu"
                    className={inputClass('firstName')}
                  />
                  {errors.firstName && <p className="text-xs text-red-500 mt-1">{errors.firstName}</p>}
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1.5">Last Name *</label>
                  <input
                    value={form.lastName}
                    onChange={(e) => updateField('lastName', e.target.value)}
                    placeholder="e.g. Okafor"
                    className={inputClass('lastName')}
                  />
                  {errors.lastName && <p className="text-xs text-red-500 mt-1">{errors.lastName}</p>}
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1.5">Email Address *</label>
                  <input
                    type="email"
                    value={form.email}
                    onChange={(e) => updateField('email', e.target.value)}
                    placeholder="you@example.com"
                    className={inputClass('email')}
                  />
                  {errors.email && <p className="text-xs text-red-500 mt-1">{errors.email}</p>}
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1.5">Phone Number *</label>
                  <input
                    type="tel"
                    value={form.phone}
                    onChange={(e) => updateField('phone', e.target.value)}
                    placeholder="+234 800 000 0000"
                    className={inputClass('phone')}
                  />
                  {errors.phone && <p className="text-xs text-red-500 mt-1">{errors.phone}</p>}
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-slate-600 mb-1.5">Street Address *</label>
                  <input
                    value={form.address}
                    onChange={(e) => updateField('address', e.target.value)}
                    placeholder="House number, street name, landmark"
                    className={inputClass('address')}
                  />
                  {errors.address && <p className="text-xs text-red-500 mt-1">{errors.address}</p>}
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1.5">City *</label>
                  <input
                    value={form.city}
                    onChange={(e) => updateField('city', e.target.value)}
                    placeholder="e.g. Ikeja"
                    className={inputClass('city')}
                  />
                  {errors.city && <p className="text-xs text-red-500 mt-1">{errors.city}</p>}
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1.5">State *</label>
                  <input
                    value={form.state}
                    onChange={(e) => updateField('state', e.target.value)}
                    placeholder="e.g. Lagos"
                    className={inputClass('state')}
                  />
                  {errors.state && <p className="text-xs text-red-500 mt-1">{errors.state}</p>}
                </div>
              </div>
            </div>

            {/* Payment Method */}
            <div className="bg-white rounded-3xl border border-slate-200/75 shadow-soft p-6">
              <div className="flex items-center gap-2.5 mb-5">
                <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
                  <CreditCard className="w-4 h-4" />
                </div>
                <h2 className="text-lg font-bold text-slate-900">Payment Method</h2>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {[
                  { id: 'Paystack' as PaymentMethod, label: 'Paystack', sub: 'Card, Transfer, USSD', icon: CreditCard },
                  { id: 'Flutterwave' as PaymentMethod, label: 'Flutterwave', sub: 'Instant Card / Bank', icon: CreditCard },
                  { id: 'Pay on Delivery' as PaymentMethod, label: 'Pay on Delivery', sub: 'Cash or POS on arrival', icon: Banknote },
                  { id: 'Bank Transfer' as PaymentMethod, label: 'Bank Transfer', sub: 'Direct instant transfer', icon: Banknote },
                ].map((method) => {
                  const active = paymentMethod === method.id;
                  return (
                    <button
                      key={method.id}
                      type="button"
                      onClick={() => setPaymentMethod(method.id)}
                      className={`flex items-center gap-3.5 p-4 rounded-2xl border-2 transition-all text-left ${
                        active
                          ? 'border-blue-600 bg-blue-50/70 shadow-xs'
                          : 'border-slate-100 hover:border-slate-200 bg-white'
                      }`}
                    >
                      <div
                        className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                          active ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-500'
                        }`}
                      >
                        <method.icon className="w-5 h-5" />
                      </div>
                      <div>
                        <p className={`text-sm font-bold ${active ? 'text-blue-700' : 'text-slate-800'}`}>
                          {method.label}
                        </p>
                        <p className="text-xs text-slate-500">{method.sub}</p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right Order Summary */}
          <div className="lg:col-span-4">
            <div className="bg-white rounded-3xl border border-slate-200/75 shadow-soft p-6 sticky top-28">
              <h2 className="text-lg font-bold text-slate-900 mb-4">Order Summary</h2>

              <div className="space-y-3 mb-5 max-h-60 overflow-y-auto pr-1">
                {items.map((item) => (
                  <div key={item.product.id} className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-xl bg-slate-50 border border-slate-100 p-1 shrink-0">
                      <SmartImage
                        src={item.product.image}
                        alt={item.product.name}
                        width={48}
                        height={48}
                        sizes="80px"
                        className="w-full h-full object-contain"
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-semibold text-slate-800 truncate">{item.product.name}</p>
                      <p className="text-xs text-slate-400">Qty: {item.quantity}</p>
                    </div>
                    <p className="tabular-price text-sm font-bold text-slate-900">
                      {formatPrice(item.product.price * item.quantity)}
                    </p>
                  </div>
                ))}
              </div>

              <div className="border-t border-slate-100 pt-4 space-y-2.5 text-sm">
                <div className="flex justify-between text-slate-500">
                  <span>Subtotal</span>
                  <span className="tabular-price font-semibold text-slate-800">
                    {formatPrice(totalPrice)}
                  </span>
                </div>
                <div className="flex justify-between text-slate-500">
                  <span>Shipping</span>
                  <span className={`font-semibold ${qualifiesFreeDelivery ? 'text-green-600' : 'text-slate-800'}`}>
                    {qualifiesFreeDelivery ? 'Free' : formatPrice(shippingFee)}
                  </span>
                </div>
                <div className="border-t border-slate-100 pt-3 flex justify-between text-base font-extrabold text-slate-900">
                  <span>Total</span>
                  <span className="tabular-price">{formatPrice(finalTotal)}</span>
                </div>
              </div>

              <button
                type="submit"
                disabled={isProcessing}
                className="w-full bg-blue-600 text-white py-3.5 rounded-xl font-semibold hover:bg-blue-700 transition-colors mt-6 disabled:opacity-60 flex items-center justify-center gap-2 shadow-sm"
              >
                <Lock className="w-4 h-4" />
                {isProcessing ? 'Processing Order...' : `Place Order · ${formatPrice(finalTotal)}`}
              </button>

              <p className="flex items-center justify-center gap-1.5 text-xs text-slate-400 mt-3">
                <ShieldCheck className="w-3.5 h-3.5 text-blue-600" />
                Encrypted & 100% original warranty guaranteed
              </p>
            </div>
          </div>
        </form>
      </main>
    </StoreLayout>
  );
}
