'use client';

import { useEffect, useState, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { ShieldCheck, Building, Calendar, Users, Percent, Gift, CreditCard, ChevronLeft, MapPin, Sparkles, Plus } from 'lucide-react';
import axios from 'axios';
import { useAuthStore } from '../../../store/useAuthStore';

function StayCheckoutContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { user, initialize } = useAuthStore();
  
  const hotelId = searchParams.get('hotelId');
  const roomType = searchParams.get('roomType') || 'Superior Room';
  const initialPrice = Number(searchParams.get('price')) || 120;
  const checkInDate = searchParams.get('checkIn') || new Date().toISOString().split('T')[0];

  // Forms
  const [hotel, setHotel] = useState<any | null>(null);
  const [trips, setTrips] = useState<any[]>([]);
  const [selectedTripId, setSelectedTripId] = useState('');
  const [selectedDayIdx, setSelectedDayIdx] = useState(0);
  
  const [guestName, setGuestName] = useState(user?.name || '');
  const [guestEmail, setGuestEmail] = useState(user?.email || '');
  const [guestPhone, setGuestPhone] = useState('');
  
  const [promoCode, setPromoCode] = useState('');
  const [appliedPromo, setAppliedPromo] = useState<string | null>(null);
  const [discount, setDiscount] = useState(0);
  
  const [usePoints, setUsePoints] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<'card' | 'momo' | 'bank'>('bank');
  
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');

  const [loading, setLoading] = useState(true);
  const [bookingLoading, setBookingLoading] = useState(false);

  useEffect(() => {
    initialize();
    fetchHotel();
    fetchTrips();
  }, []);

  useEffect(() => {
    if (user) {
      setGuestName(user.name);
      setGuestEmail(user.email);
    }
  }, [user]);

  const fetchHotel = async () => {
    if (!hotelId || hotelId === 'undefined') return;
    try {
      const res = await axios.get(`/api/hotels/${hotelId}`);
      setHotel(res.data);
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

  // Promo Code Handler
  const handleApplyPromo = () => {
    const code = promoCode.trim().toUpperCase();
    if (code === 'TRIPLAHE30') {
      setAppliedPromo('TRIPLAHE30');
      setDiscount(Math.floor(initialPrice * 0.3)); // 30% off
    } else if (code === 'DANANGHOT') {
      setAppliedPromo('DANANGHOT');
      setDiscount(20); // $20 off
    } else {
      alert('Mã giảm giá không hợp lệ.');
    }
  };

  // Points redemption calculation: 100 points = $1
  const pointsDiscount = usePoints && user && user.points ? Math.floor(user.points / 100) : 0;
  const finalPrice = Math.max(10, initialPrice - discount - pointsDiscount);

  // Submit checkout
  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      alert('Vui lòng đăng nhập trước khi thanh toán.');
      return;
    }
    if (!guestPhone) {
      alert('Vui lòng nhập số điện thoại liên hệ.');
      return;
    }

    const token = localStorage.getItem('tripla_token');
    setBookingLoading(true);

    try {
      // 1. Post Stay Booking
      const bookingRes = await axios.post('/api/bookings', {
        hotelId,
        checkInDate,
        checkOutDate: new Date(new Date(checkInDate).getTime() + 24 * 60 * 60 * 1000).toISOString().split('T')[0], // Next day
        roomType,
        totalPrice: finalPrice,
        guestsCount: 1,
        pointsUsed: usePoints && user && user.points ? user.points : 0
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });

      // 2. Add to trip if selected
      if (selectedTripId) {
        // Fetch trip info first
        const tripRes = await axios.get(`/api/trips/${selectedTripId}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        const trip = tripRes.data;
        
        // Build new itinerary array
        const updatedItinerary = trip.itinerary.map((day: any, idx: number) => {
          if (idx === Number(selectedDayIdx)) {
            const newItem = {
              _id: `temp-${Date.now()}`,
              hotelId,
              bookingType: 'hotel',
              customTitle: `${hotel?.name} (${roomType})`,
              period: 'evening',
              startTime: '16:00',
              endTime: '22:00',
              notes: 'Check-in khách sạn đã đặt'
            };
            return {
              ...day,
              items: [...day.items, newItem]
            };
          }
          return day;
        });

        // Save trip itinerary
        await axios.put(`/api/trips/${selectedTripId}/itinerary`, {
          itinerary: updatedItinerary
        }, {
          headers: { Authorization: `Bearer ${token}` }
        });
      }

      alert('Đặt phòng thành công! E-Voucher của bạn đã sẵn sàng.');
      router.push('/profile');
    } catch (err: any) {
      console.error(err);
      alert(err.response?.data?.message || 'Có lỗi xảy ra trong quá trình đặt phòng.');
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

  if (!hotel) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50">
        <p className="text-sm text-[#64748B]">Không tìm thấy khách sạn để thanh toán.</p>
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
            <h1 className="text-xl font-extrabold font-display">Thủ tục đặt phòng</h1>
            <p className="text-[10px] text-[#64748B]">Kiểm tra thông tin phòng nghỉ, áp dụng điểm thưởng và tiến hành thanh toán an toàn.</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Left: Forms */}
          <form onSubmit={handleCheckout} className="lg:col-span-2 space-y-6">
            
            {/* 1. Contact Details */}
            <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4">
              <h3 className="font-extrabold text-sm font-display flex items-center space-x-1.5">
                <Users className="h-4 w-4 text-[#22C55E]" />
                <span>1. Thông tin liên hệ nhận Voucher</span>
              </h3>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[#64748B] font-semibold uppercase text-[9px]">Tên khách hàng</label>
                  <input
                    type="text"
                    required
                    value={guestName}
                    onChange={(e) => setGuestName(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-sm focus:outline-none"
                    placeholder="Ví dụ: ALEX EXPLORER"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[#64748B] font-semibold uppercase text-[9px]">Email liên hệ</label>
                  <input
                    type="email"
                    required
                    value={guestEmail}
                    onChange={(e) => setGuestEmail(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-sm focus:outline-none"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[#64748B] font-semibold uppercase text-[9px]">Số điện thoại di động</label>
                  <input
                    type="tel"
                    required
                    value={guestPhone}
                    onChange={(e) => setGuestPhone(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-sm focus:outline-none"
                    placeholder="Nhập SĐT để nhận mã SMS"
                  />
                </div>
              </div>
            </div>

            {/* 2. Sync to Trip Itinerary */}
            {trips.length > 0 && (
              <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4">
                <h3 className="font-extrabold text-sm font-display flex items-center space-x-1.5">
                  <Calendar className="h-4 w-4 text-[#22C55E]" />
                  <span>2. Đồng bộ hóa lịch trình đi lại (Tự động)</span>
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[#64748B] font-semibold uppercase text-[9px]">Chọn Chuyến đi của bạn</label>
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
                <p className="text-[10px] text-[#64748B]">Sau khi đặt phòng, khách sạn sẽ được tự động xếp vào phần kế hoạch Itinerary của ngày được chọn.</p>
              </div>
            )}

            {/* 3. Promo Codes and points */}
            <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4">
              <h3 className="font-extrabold text-sm font-display flex items-center space-x-1.5">
                <Percent className="h-4 w-4 text-[#22C55E]" />
                <span>3. Mã ưu đãi & Điểm thưởng Tripla Rewards</span>
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[#64748B] font-semibold uppercase text-[9px]">Mã giảm giá</label>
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
                    <span className="text-[10px] text-[#16A34A] font-bold block pt-1">Đã áp dụng mã {appliedPromo} thành công!</span>
                  )}
                </div>

                {user && (user.points || 0) > 0 && (
                  <div className="border border-slate-100 p-4 rounded-2xl bg-slate-50/50 flex items-center justify-between">
                    <div className="space-y-0.5">
                      <span className="font-bold block">Đổi Điểm Thưởng tích luỹ</span>
                      <span className="text-[#64748B] text-[10px]">Tài khoản đang có <strong>{user.points || 0} points</strong> (giảm ${Math.floor((user.points || 0) / 100)})</span>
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

            {/* 4. Payment Options */}
            <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4">
              <h3 className="font-extrabold text-sm font-display flex items-center space-x-1.5">
                <CreditCard className="h-4 w-4 text-[#22C55E]" />
                <span>4. Phương thức thanh toán Agoda Security</span>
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

              {paymentMethod === 'card' && (
                <div className="p-4 bg-slate-50 border border-slate-100 rounded-2xl space-y-3">
                  <div className="space-y-1">
                    <label className="text-[#64748B] font-semibold text-[9px] uppercase">Số thẻ tín dụng</label>
                    <input
                      type="text"
                      value={cardNumber}
                      onChange={(e) => setCardNumber(e.target.value)}
                      className="w-full bg-white border border-slate-200 rounded-xl p-3 text-sm focus:outline-none"
                      placeholder="4111 2222 3333 4444"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-[#64748B] font-semibold text-[9px] uppercase">Hạn hết hạn</label>
                      <input
                        type="text"
                        value={cardExpiry}
                        onChange={(e) => setCardExpiry(e.target.value)}
                        className="w-full bg-white border border-slate-200 rounded-xl p-3 text-sm focus:outline-none"
                        placeholder="MM/YY"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[#64748B] font-semibold text-[9px] uppercase">Mã CVV</label>
                      <input
                        type="password"
                        value={cardCvv}
                        onChange={(e) => setCardCvv(e.target.value)}
                        className="w-full bg-white border border-slate-200 rounded-xl p-3 text-sm focus:outline-none"
                        placeholder="123"
                      />
                    </div>
                  </div>
                </div>
              )}

              {paymentMethod === 'bank' && (
                <div className="p-4 bg-slate-50 border border-slate-200 rounded-2xl flex flex-col md:flex-row items-center gap-6">
                  <div className="space-y-2 text-[#64748B] text-[11px] flex-grow">
                    <h5 className="font-bold text-[#0F172A] text-xs">Quét mã QR qua ứng dụng ngân hàng</h5>
                    <p>Ngân hàng nhận: <strong>BIDV Bank (Nội địa)</strong></p>
                    <p>Số tài khoản: <strong>82910471209</strong></p>
                    <p>Tên tài khoản: <strong>TRIPLA CHECKOUT INC</strong></p>
                    <p>Số tiền: <strong className="text-[#16A34A]">${finalPrice}</strong></p>
                    <p>Nội dung chuyển khoản: <strong className="text-blue-600 font-mono">TRIPLA-{hotelId?.slice(-4).toUpperCase()}-{user?.id?.slice(-4).toUpperCase()}</strong></p>
                  </div>
                  <div className="bg-white border border-slate-200 p-2.5 rounded-xl shrink-0 text-center space-y-1">
                    <img
                      src={`https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=STK-BIDV-82910471209-total-${finalPrice}`}
                      alt="VietQR Payment Code"
                      className="h-28 w-28 object-contain"
                    />
                    <span className="text-[9px] font-bold text-slate-400 block">VIETQR AUTOMATED</span>
                  </div>
                </div>
              )}

              {paymentMethod === 'momo' && (
                <div className="p-6 bg-slate-50 border border-slate-200 rounded-2xl text-center space-y-3 flex flex-col items-center">
                  <div className="space-y-1">
                    <h5 className="font-bold text-xs text-[#a21caf]">Thanh toán bằng Ví điện tử MoMo</h5>
                    <p className="text-[10px] text-[#64748B]">Mở ứng dụng MoMo và quét mã QR bên dưới để thanh toán tức thời.</p>
                  </div>
                  <div className="bg-white border border-slate-200 p-2.5 rounded-xl">
                    <img
                      src="https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=MOMO-checkout-tripla-payment"
                      alt="MoMo QR"
                      className="h-28 w-28 object-contain"
                    />
                  </div>
                </div>
              )}

            </div>

            <button
              type="submit"
              disabled={bookingLoading}
              className="w-full py-4 bg-[#22C55E] hover:bg-[#16A34A] text-white font-extrabold text-sm rounded-2xl shadow-lg shadow-[#22C55E]/15 transition-all flex items-center justify-center space-x-2"
            >
              <span>{bookingLoading ? 'Đang thực hiện thanh toán...' : `Xác nhận & Thanh toán $${finalPrice}`}</span>
            </button>
          </form>

          {/* Right: Stay Summary */}
          <div className="space-y-6">
            <div className="bg-white border border-slate-200 p-6 rounded-3xl shadow-sm space-y-4">
              <div className="flex justify-between items-center text-[#64748B] text-[10px] font-bold uppercase">
                <span>Tóm tắt phòng đặt</span>
                <Building className="h-4 w-4 text-[#22C55E]" />
              </div>

              <div className="space-y-3">
                <div className="h-[130px] rounded-xl overflow-hidden bg-slate-100 border border-slate-200">
                  <img
                    src={hotel.images[0] || 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=500&auto=format&fit=crop&q=80'}
                    alt={hotel.name}
                    className="w-full h-full object-cover"
                  />
                </div>

                <div className="space-y-1">
                  <h4 className="font-bold text-sm leading-snug">{hotel.name}</h4>
                  <div className="flex items-center text-[#64748B] space-x-1">
                    <MapPin className="h-3 w-3 text-[#22C55E]" />
                    <span className="line-clamp-1">{hotel.address}</span>
                  </div>
                </div>

                <div className="border-t border-slate-100 pt-3 space-y-2 text-[#0F172A] text-[11px]">
                  <div className="flex justify-between">
                    <span className="text-[#64748B] font-medium">Hạng phòng đặt:</span>
                    <span className="font-bold text-right">{roomType}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#64748B] font-medium">Nhận phòng:</span>
                    <span className="font-semibold">{new Date(checkInDate).toLocaleDateString()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#64748B] font-medium">Số lượng khách:</span>
                    <span className="font-semibold">1 Khách</span>
                  </div>
                </div>

                <div className="border-t border-slate-100 pt-3 space-y-1.5 text-xs">
                  <div className="flex justify-between text-[#64748B]">
                    <span>Tiền phòng gốc:</span>
                    <span>${initialPrice}</span>
                  </div>
                  
                  {discount > 0 && (
                    <div className="flex justify-between text-[#a21caf] font-semibold">
                      <span>Mã ưu đãi áp dụng:</span>
                      <span>-${discount}</span>
                    </div>
                  )}

                  {pointsDiscount > 0 && (
                    <div className="flex justify-between text-[#16A34A] font-semibold">
                      <span>Điểm thưởng áp dụng:</span>
                      <span>-${pointsDiscount}</span>
                    </div>
                  )}

                  <div className="flex justify-between font-black text-sm text-[#16A34A] border-t border-slate-100 pt-2.5">
                    <span>Tổng tiền (USD):</span>
                    <span>${finalPrice}</span>
                  </div>
                </div>

              </div>
            </div>

            <div className="p-5 bg-emerald-50 border border-emerald-100 rounded-3xl flex items-start space-x-3">
              <ShieldCheck className="h-5 w-5 text-[#22C55E] shrink-0 mt-0.5" />
              <div className="space-y-1">
                <span className="font-extrabold text-emerald-800">Thanh toán bảo mật 256-bit</span>
                <p className="text-[#64748B] text-[10px] leading-relaxed">Agoda checkout sử dụng giao thức HTTPS bảo mật 3D Secure, cam kết thông tin thẻ tín dụng của khách hàng không bị lưu trữ bất hợp pháp.</p>
              </div>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
}

export default function StayCheckout() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#22C55E]" />
      </div>
    }>
      <StayCheckoutContent />
    </Suspense>
  );
}
