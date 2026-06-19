'use client';

import { useEffect, useState, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { ShieldCheck, Ticket, Calendar, Users, Percent, Gift, CreditCard, ChevronLeft, MapPin, Sparkles } from 'lucide-react';
import axios from 'axios';
import { useAuthStore } from '../../../store/useAuthStore';

function AttractionCheckoutContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { user, initialize } = useAuthStore();
  
  const locationId = searchParams.get('locationId');
  const ticketType = searchParams.get('ticketType') || 'Vé vào cổng tiêu chuẩn';
  const ticketDate = searchParams.get('date') || new Date().toISOString().split('T')[0];
  const ticketCount = Number(searchParams.get('count')) || 1;
  const initialSinglePrice = Number(searchParams.get('price')) || 450000;
  const initialPrice = initialSinglePrice * ticketCount;

  // Forms
  const [location, setLocation] = useState<any | null>(null);
  const [trips, setTrips] = useState<any[]>([]);
  const [selectedTripId, setSelectedTripId] = useState('');
  const [selectedDayIdx, setSelectedDayIdx] = useState(0);
  
  const [visitorName, setVisitorName] = useState(user?.name || '');
  const [visitorEmail, setVisitorEmail] = useState(user?.email || '');
  const [visitorPhone, setVisitorPhone] = useState('');
  
  const [promoCode, setPromoCode] = useState('');
  const [appliedPromo, setAppliedPromo] = useState<string | null>(null);
  const [discount, setDiscount] = useState(0);
  
  const [usePoints, setUsePoints] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<'bank' | 'momo' | 'card'>('bank');
  
  const [loading, setLoading] = useState(true);
  const [bookingLoading, setBookingLoading] = useState(false);

  useEffect(() => {
    initialize();
    fetchLocation();
    fetchTrips();
  }, []);

  useEffect(() => {
    if (user) {
      setVisitorName(user.name);
      setVisitorEmail(user.email);
    }
  }, [user]);

  const fetchLocation = async () => {
    if (!locationId || locationId === 'undefined') return;
    try {
      const res = await axios.get(`/api/locations/${locationId}`);
      setLocation(res.data.location);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchTrips = async () => {
    const token = localStorage.getItem('tripla_token');
    if (!token) return;
    try {
      const res = await axios.get('/api/trips', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setTrips(res.data);
      if (res.data.length > 0) {
        setSelectedTripId(res.data[0]._id);
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Promo code
  const handleApplyPromo = () => {
    const code = promoCode.trim().toUpperCase();
    if (code === 'TRIPLAHE30') {
      setAppliedPromo('TRIPLAHE30');
      setDiscount(Math.floor(initialPrice * 0.3));
    } else if (code === 'DANANGHOT') {
      setDiscount(50000); // 50k off
      setAppliedPromo('DANANGHOT');
    } else {
      alert('Mã giảm giá không hợp lệ.');
    }
  };

  const pointsDiscount = usePoints && user && user.points ? user.points * 1000 : 0; // 1 point = 1,000 VND
  const finalPrice = Math.max(20000, initialPrice - discount - pointsDiscount);

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(price);
  };

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      alert('Vui lòng đăng nhập trước khi mua vé.');
      return;
    }
    if (!visitorPhone) {
      alert('Vui lòng nhập số điện thoại liên hệ.');
      return;
    }

    const token = localStorage.getItem('tripla_token');
    setBookingLoading(true);

    try {
      // 1. Post Attraction Booking
      const bookingRes = await axios.post('/api/attraction-bookings', {
        locationId,
        bookingDate: ticketDate,
        ticketType,
        ticketCount,
        totalPrice: finalPrice,
        pointsUsed: usePoints && user && user.points ? user.points : 0
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });

      // 2. Add to Trip if selected
      if (selectedTripId) {
        const tripRes = await axios.get(`/api/trips/${selectedTripId}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        const trip = tripRes.data;

        const updatedItinerary = trip.itinerary.map((day: any, idx: number) => {
          if (idx === Number(selectedDayIdx)) {
            const newItem = {
              _id: `temp-${Date.now()}`,
              attractionBookingId: bookingRes.data._id,
              bookingType: 'attraction',
              customTitle: `Vé ${location?.title} - ${ticketType} (${ticketCount} vé)`,
              period: 'afternoon',
              startTime: '14:00',
              endTime: '17:00',
              notes: 'Đi chơi theo vé Xperience đã mua'
            };
            return {
              ...day,
              items: [...day.items, newItem]
            };
          }
          return day;
        });

        await axios.put(`/api/trips/${selectedTripId}/itinerary`, {
          itinerary: updatedItinerary
        }, {
          headers: { Authorization: `Bearer ${token}` }
        });
      }

      alert('Thanh toán vé tham quan thành công! E-Voucher đã được chuyển vào Tài khoản của bạn.');
      router.push('/profile');
    } catch (err: any) {
      console.error(err);
      alert(err.response?.data?.message || 'Có lỗi xảy ra khi thanh toán vé.');
    } finally {
      setBookingLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#22C55E]" />
      </div>
    );
  }

  if (!location) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50">
        <p className="text-sm text-[#64748B]">Không tìm thấy thông tin địa điểm.</p>
        <button onClick={() => router.push('/explore')} className="text-[#22C55E] font-bold text-xs mt-2">Quay lại Explore</button>
      </div>
    );
  }

  return (
    <div className="relative min-h-[calc(100vh-64px)] py-10 px-4 sm:px-6 lg:px-8 bg-slate-50 text-left text-xs text-[#0F172A]">
      <div className="max-w-5xl mx-auto space-y-8">
        
        {/* Header */}
        <div className="flex items-center space-x-2">
          <button onClick={() => router.back()} className="p-2 bg-white rounded-xl border border-slate-200">
            <ChevronLeft className="h-4 w-4" />
          </button>
          <div>
            <h1 className="text-xl font-extrabold font-display">Thanh toán vé Xperience</h1>
            <p className="text-[10px] text-[#64748B]">Nhận vé điện tử tức thời qua Email & SMS. Xác nhận tức thì bởi Tripla.</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Left / Forms */}
          <form onSubmit={handleCheckout} className="lg:col-span-2 space-y-6">
            
            {/* 1. Contact details */}
            <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4">
              <h3 className="font-extrabold text-sm font-display flex items-center space-x-1.5">
                <Users className="h-4 w-4 text-[#22C55E]" />
                <span>1. Thông tin khách du lịch</span>
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[#64748B] font-semibold uppercase text-[9px]">Tên người nhận vé</label>
                  <input
                    type="text"
                    required
                    value={visitorName}
                    onChange={(e) => setVisitorName(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-sm focus:outline-none"
                    placeholder="Ví dụ: ALEX EXPLORER"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[#64748B] font-semibold uppercase text-[9px]">Email nhận vé</label>
                  <input
                    type="email"
                    required
                    value={visitorEmail}
                    onChange={(e) => setVisitorEmail(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-sm focus:outline-none"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[#64748B] font-semibold uppercase text-[9px]">Số điện thoại liên lạc</label>
                  <input
                    type="tel"
                    required
                    value={visitorPhone}
                    onChange={(e) => setVisitorPhone(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-sm focus:outline-none"
                    placeholder="Ví dụ: 0900000000"
                  />
                </div>
              </div>
            </div>

            {/* 2. Link to Trip */}
            {trips.length > 0 && (
              <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4">
                <h3 className="font-extrabold text-sm font-display flex items-center space-x-1.5">
                  <Calendar className="h-4 w-4 text-[#22C55E]" />
                  <span>2. Liên kết vào lịch trình du lịch</span>
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[#64748B] font-semibold uppercase text-[9px]">Chọn chuyến đi cần liên kết</label>
                    <select
                      value={selectedTripId}
                      onChange={(e) => setSelectedTripId(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-sm focus:outline-none"
                    >
                      <option value="">Không liên kết chuyến đi</option>
                      {trips.map((t) => (
                        <option key={t._id} value={t._id}>{t.title}</option>
                      ))}
                    </select>
                  </div>

                  {selectedTripId && (
                    <div className="space-y-1">
                      <label className="text-[#64748B] font-semibold uppercase text-[9px]">Chọn ngày hoạt động</label>
                      <select
                        value={selectedDayIdx}
                        onChange={(e) => setSelectedDayIdx(Number(e.target.value))}
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-sm focus:outline-none"
                      >
                        {trips.find(t => t._id === selectedTripId)?.itinerary.map((day: any, idx: number) => (
                          <option key={idx} value={idx}>
                            Ngày {idx + 1} ({new Date(day.date).toLocaleDateString()})
                          </option>
                        ))}
                      </select>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* 3. Promo and Points */}
            <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4">
              <h3 className="font-extrabold text-sm font-display flex items-center space-x-1.5">
                <Percent className="h-4 w-4 text-[#22C55E]" />
                <span>3. Ưu đãi & Tích điểm</span>
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[#64748B] font-semibold uppercase text-[9px]">Nhập mã ưu đãi</label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={promoCode}
                      onChange={(e) => setPromoCode(e.target.value)}
                      className="flex-grow bg-slate-50 border border-slate-200 rounded-xl p-3 text-sm focus:outline-none"
                      placeholder="Ví dụ: TRIPLAHE30"
                    />
                    <button
                      type="button"
                      onClick={handleApplyPromo}
                      className="px-4 py-2 bg-slate-900 text-white rounded-xl font-bold hover:bg-slate-800 transition-colors"
                    >
                      Áp dụng
                    </button>
                  </div>
                  {appliedPromo && (
                    <span className="text-[10px] text-[#16A34A] font-bold block pt-1">Đã áp dụng mã {appliedPromo}! Giảm {formatPrice(discount)}</span>
                  )}
                </div>

                {user && (user.points || 0) > 0 && (
                  <div className="border border-slate-100 p-4 rounded-2xl bg-slate-50/50 flex items-center justify-between">
                    <div className="space-y-0.5">
                      <span className="font-bold block">Sử dụng điểm Tripla Rewards</span>
                      <span className="text-[#64748B] text-[10px]">Tài khoản đang có {user.points || 0} pts (giảm {formatPrice((user.points || 0) * 1000)})</span>
                    </div>
                    <input
                      type="checkbox"
                      checked={usePoints}
                      onChange={(e) => setUsePoints(e.target.checked)}
                      className="w-4 h-4 text-[#22C55E] focus:ring-[#22C55E] border-slate-200 rounded"
                    />
                  </div>
                )}
              </div>
            </div>

            {/* 4. Payment */}
            <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4">
              <h3 className="font-extrabold text-sm font-display flex items-center space-x-1.5">
                <CreditCard className="h-4 w-4 text-[#22C55E]" />
                <span>4. Phương thức thanh toán</span>
              </h3>

              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => setPaymentMethod('bank')}
                  className={`p-3 border rounded-xl font-bold text-center flex flex-col items-center justify-center space-y-1.5 transition-all ${
                    paymentMethod === 'bank' ? 'border-[#22C55E] bg-[#22C55E]/5 text-[#16A34A]' : 'border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  <Gift className="h-5 w-5" />
                  <span>Chuyển khoản QR</span>
                </button>
                <button
                  type="button"
                  onClick={() => setPaymentMethod('momo')}
                  className={`p-3 border rounded-xl font-bold text-center flex flex-col items-center justify-center space-y-1.5 transition-all ${
                    paymentMethod === 'momo' ? 'border-[#22C55E] bg-[#22C55E]/5 text-[#16A34A]' : 'border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  <Sparkles className="h-5 w-5" />
                  <span>Ví MoMo</span>
                </button>
                <button
                  type="button"
                  onClick={() => setPaymentMethod('card')}
                  className={`p-3 border rounded-xl font-bold text-center flex flex-col items-center justify-center space-y-1.5 transition-all ${
                    paymentMethod === 'card' ? 'border-[#22C55E] bg-[#22C55E]/5 text-[#16A34A]' : 'border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  <CreditCard className="h-5 w-5" />
                  <span>Thẻ tín dụng</span>
                </button>
              </div>

              {paymentMethod === 'bank' && (
                <div className="p-4 bg-slate-50 border border-slate-200 rounded-2xl flex flex-col md:flex-row items-center gap-6">
                  <div className="space-y-2 text-[#64748B] text-[11px] flex-grow">
                    <h5 className="font-bold text-[#0F172A] text-xs">Quét chuyển khoản tự động qua VietQR</h5>
                    <p>Ngân hàng nhận: <strong>BIDV Bank (Nội địa)</strong></p>
                    <p>Số tài khoản: <strong>82910471209</strong></p>
                    <p>Tên tài khoản: <strong>TRIPLA CHECKOUT INC</strong></p>
                    <p>Số tiền thanh toán: <strong className="text-[#16A34A]">{formatPrice(finalPrice)}</strong></p>
                    <p>Nội dung chuyển: <strong className="text-blue-600 font-mono">TRIPLA-XP-{locationId?.slice(-4).toUpperCase()}</strong></p>
                  </div>
                  <div className="bg-white border border-slate-200 p-2 rounded-xl shrink-0 text-center space-y-1">
                    <img
                      src={`https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=STK-BIDV-82910471209-xp-${finalPrice}`}
                      alt="VietQR code"
                      className="h-28 w-28 object-contain"
                    />
                    <span className="text-[9px] font-bold text-slate-400 block">VIETQR AUTOMATED</span>
                  </div>
                </div>
              )}
            </div>

            <button
              type="submit"
              disabled={bookingLoading}
              className="w-full py-4 bg-[#22C55E] hover:bg-[#16A34A] text-white font-extrabold text-sm rounded-2xl shadow-lg transition-all"
            >
              <span>{bookingLoading ? 'Đang xuất vé điện tử...' : `Xác nhận & Mua vé ${formatPrice(finalPrice)}`}</span>
            </button>
          </form>

          {/* Right / Attraction details summary */}
          <div className="space-y-6">
            <div className="bg-white border border-slate-200 p-6 rounded-3xl shadow-sm space-y-4">
              <div className="flex justify-between items-center text-[#64748B] text-[10px] font-bold uppercase">
                <span>Tóm tắt vé Xperience</span>
                <Ticket className="h-4 w-4 text-[#22C55E]" />
              </div>

              <div className="space-y-4">
                <div className="h-[130px] rounded-xl overflow-hidden bg-slate-100 border border-slate-200">
                  <img
                    src={location.images[0] || 'https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=500&auto=format&fit=crop&q=80'}
                    alt={location.title}
                    className="w-full h-full object-cover"
                  />
                </div>

                <div className="space-y-1">
                  <h4 className="font-bold text-sm leading-snug">{location.title}</h4>
                  <div className="flex items-center text-[#64748B] space-x-1">
                    <MapPin className="h-3 w-3 text-[#22C55E]" />
                    <span className="line-clamp-1">{location.city}, {location.country}</span>
                  </div>
                </div>

                <div className="border-t border-slate-100 pt-3 space-y-2 text-[#0F172A] text-[11px]">
                  <div className="flex justify-between">
                    <span className="text-[#64748B] font-medium">Hạng vé:</span>
                    <span className="font-bold text-right">{ticketType}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#64748B] font-medium">Ngày đi:</span>
                    <span className="font-semibold">{new Date(ticketDate).toLocaleDateString()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#64748B] font-medium">Số lượng vé:</span>
                    <span className="font-bold">{ticketCount} vé</span>
                  </div>
                </div>

                <div className="border-t border-slate-100 pt-3 space-y-2 text-[#0F172A] text-[11px] border-dashed">
                  <div className="flex justify-between text-[#64748B]">
                    <span>Đơn giá vé:</span>
                    <span>{formatPrice(initialSinglePrice)}</span>
                  </div>
                  <div className="flex justify-between text-[#64748B]">
                    <span>Tổng tiền vé:</span>
                    <span>{formatPrice(initialPrice)}</span>
                  </div>
                  {discount > 0 && (
                    <div className="flex justify-between text-[#a21caf] font-semibold">
                      <span>Mã giảm giá:</span>
                      <span>-{formatPrice(discount)}</span>
                    </div>
                  )}
                  {pointsDiscount > 0 && (
                    <div className="flex justify-between text-[#16A34A] font-semibold">
                      <span>Điểm thưởng giảm:</span>
                      <span>-{formatPrice(pointsDiscount)}</span>
                    </div>
                  )}
                  <div className="flex justify-between font-black text-sm text-[#16A34A] border-t border-slate-100 pt-2.5">
                    <span>Tổng cộng:</span>
                    <span>{formatPrice(finalPrice)}</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="p-5 bg-emerald-50 border border-emerald-100 rounded-3xl flex items-start space-x-3">
              <ShieldCheck className="h-5 w-5 text-[#22C55E] shrink-0 mt-0.5" />
              <div className="space-y-1">
                <span className="font-extrabold text-emerald-800">Hoàn huỷ linh hoạt 24 giờ</span>
                <p className="text-[#64748B] text-[10px] leading-relaxed">Xperience tickets hỗ trợ hoàn tiền hoặc đổi lịch trước 24 giờ kể từ thời điểm đăng ký tham quan tại điểm đến.</p>
              </div>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
}

export default function AttractionCheckout() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#22C55E]" />
      </div>
    }>
      <AttractionCheckoutContent />
    </Suspense>
  );
}
