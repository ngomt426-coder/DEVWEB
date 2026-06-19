'use client';

import { useEffect, useState, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { Bus, Calendar, User, Mail, ShieldCheck, ChevronLeft, CreditCard, Gift, Sparkles, Percent } from 'lucide-react';
import axios from 'axios';
import { useAuthStore } from '../../../store/useAuthStore';

function BusCheckoutContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { user, initialize } = useAuthStore();
  
  const busId = searchParams.get('busId');
  const [bus, setBus] = useState<any | null>(null);
  const [trips, setTrips] = useState<any[]>([]);
  
  // Forms
  const [passengerName, setPassengerName] = useState(user?.name || '');
  const [passengerEmail, setPassengerEmail] = useState(user?.email || '');
  const [passengerPhone, setPassengerPhone] = useState('');
  
  const [selectedSeat, setSelectedSeat] = useState('A1-Lower');
  const [selectedTripId, setSelectedTripId] = useState('');
  const [selectedDayIdx, setSelectedDayIdx] = useState(0);
  
  const [promoCode, setPromoCode] = useState('');
  const [appliedPromo, setAppliedPromo] = useState<string | null>(null);
  const [discount, setDiscount] = useState(0);
  const [usePoints, setUsePoints] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<'bank' | 'momo' | 'card'>('bank');
  
  const [loading, setLoading] = useState(true);
  const [bookingLoading, setBookingLoading] = useState(false);

  // Sleeper Bus Seat Mapping: 3 columns (A, B, C), 6 rows per deck
  const occupiedSeats = ['A2-Lower', 'B4-Lower', 'C1-Lower', 'A3-Upper', 'B6-Upper', 'C2-Upper', 'C5-Upper'];
  const seatCols = ['A', 'B', 'C'];
  const seatRows = [1, 2, 3, 4, 5, 6];

  useEffect(() => {
    initialize();
    fetchBus();
    fetchTrips();
  }, []);

  useEffect(() => {
    if (user) {
      setPassengerName(user.name);
      setPassengerEmail(user.email);
    }
  }, [user]);

  const fetchBus = async () => {
    try {
      const res = await axios.get('/api/buses');
      const found = res.data.find((b: any) => b._id === busId);
      setBus(found);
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
      setDiscount(Math.floor((bus?.price || 0) * 0.3));
    } else if (code === 'BUS100') {
      setAppliedPromo('BUS100');
      setDiscount(100000); // 100k VND off
    } else {
      alert('Mã giảm giá không hợp lệ.');
    }
  };

  const pointsDiscount = usePoints && user?.points ? (user.points || 0) * 1000 : 0; // 1 point = 1,000 VND
  const initialPrice = bus?.price || 0;
  const finalPrice = Math.max(20000, initialPrice - discount - pointsDiscount);

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(price);
  };

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      alert('Vui lòng đăng nhập trước khi tiến hành đặt vé.');
      return;
    }
    if (!passengerName || !passengerEmail || !passengerPhone) {
      alert('Vui lòng nhập đầy đủ thông tin hành khách.');
      return;
    }

    const token = localStorage.getItem('tripla_token');
    setBookingLoading(true);

    try {
      // 1. Post Bus Booking
      await axios.post('/api/buses/bookings', {
        busId,
        passengerName,
        passengerEmail,
        passengerPhone,
        seatNumber: selectedSeat,
        totalPrice: finalPrice,
        pointsUsed: usePoints ? (user.points || 0) : 0
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });

      // 2. Add to Trip Itinerary if selected
      if (selectedTripId) {
        const tripRes = await axios.get(`/api/trips/${selectedTripId}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        const trip = tripRes.data;

        const updatedItinerary = trip.itinerary.map((day: any, idx: number) => {
          if (idx === Number(selectedDayIdx)) {
            const newItem = {
              _id: `temp-${Date.now()}`,
              busId,
              bookingType: 'bus',
              customTitle: `Xe khách ${bus?.operator} (${bus?.busNumber}) - Giường ${selectedSeat}`,
              period: 'morning',
              startTime: new Date(bus?.departureTime).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }),
              endTime: new Date(bus?.arrivalTime).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }),
              notes: 'Di chuyển bằng xe khách giường nằm'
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

      alert('Đặt vé xe khách thành công! Vé điện tử đã được phát hành.');
      router.push('/profile');
    } catch (err: any) {
      console.error(err);
      alert(err.response?.data?.message || 'Có lỗi xảy ra khi đặt vé.');
    } finally {
      setBookingLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-accentPurple" />
      </div>
    );
  }

  if (!bus) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50">
        <p className="text-sm text-mutedGray">Không tìm thấy nhà xe/chuyến xe để thanh toán.</p>
        <button onClick={() => router.push('/booking?tab=buses')} className="text-accentPurple font-bold text-xs mt-2">Quay lại trang tìm kiếm</button>
      </div>
    );
  }

  return (
    <div className="relative min-h-[calc(100vh-64px)] py-10 px-4 sm:px-6 lg:px-8 bg-slate-50 text-left text-xs text-textPrimary mt-16">
      <div className="max-w-5xl mx-auto space-y-8">
        
        {/* Breadcrumb Header */}
        <div className="flex items-center space-x-2">
          <button onClick={() => router.back()} className="p-2 bg-white rounded-xl border border-slate-200">
            <ChevronLeft className="h-4 w-4" />
          </button>
          <div>
            <h1 className="text-xl font-extrabold font-display">Thủ tục đặt vé xe khách</h1>
            <p className="text-[10px] text-mutedGray">Chọn vị trí giường nằm ưa thích, nhập thông tin liên lạc và tiến hành thanh toán trực tuyến bảo mật.</p>
          </div>
        </div>

        <form onSubmit={handleCheckout} className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Left / Main Section */}
          <div className="lg:col-span-2 space-y-6">
            
            {/* Passenger Info Form */}
            <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4">
              <h3 className="font-extrabold text-sm font-display flex items-center space-x-1.5">
                <User className="h-4 w-4 text-accentPurple" />
                <span>1. Thông tin liên hệ hành khách</span>
              </h3>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-mutedGray font-semibold uppercase text-[9px]">Họ & tên hành khách</label>
                  <input
                    type="text"
                    required
                    value={passengerName}
                    onChange={(e) => setPassengerName(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-sm focus:outline-none"
                    placeholder="Ví dụ: NGUYỄN VĂN A"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-mutedGray font-semibold uppercase text-[9px]">Email nhận vé điện tử</label>
                  <input
                    type="email"
                    required
                    value={passengerEmail}
                    onChange={(e) => setPassengerEmail(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-sm focus:outline-none"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-mutedGray font-semibold uppercase text-[9px]">Số điện thoại hành khách</label>
                  <input
                    type="tel"
                    required
                    value={passengerPhone}
                    onChange={(e) => setPassengerPhone(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-sm focus:outline-none"
                    placeholder="Ví dụ: 0912345678"
                  />
                </div>
              </div>
            </div>

            {/* SEAT MAP SELECTION MAP */}
            <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4">
              <h3 className="font-extrabold text-sm font-display flex items-center space-x-1.5 text-left">
                <Bus className="h-4 w-4 text-accentPurple" />
                <span>2. Sơ đồ xe giường nằm (2 tầng)</span>
              </h3>
              <p className="text-[10px] text-mutedGray">Chọn giường nằm của bạn. Giường được chọn: <strong className="text-accentPurple text-sm font-mono">{selectedSeat}</strong></p>

              {/* Seating Layout Double Deck UI */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-4">
                
                {/* Lower Deck */}
                <div className="border border-slate-200 rounded-2xl p-5 bg-slate-50/50 shadow-inner relative">
                  <div className="absolute -top-3 left-6 bg-accentPurple text-white text-[8px] px-2.5 py-0.5 rounded-full font-bold uppercase">
                    Tầng dưới (Lower Deck)
                  </div>
                  <div className="absolute top-4 right-4 bg-slate-200 text-slate-500 rounded p-1 text-[8px] font-bold">
                    VÔ LĂNG
                  </div>

                  <div className="grid grid-cols-3 gap-3 items-center text-[10px] pt-8 text-center">
                    {/* Headers */}
                    {seatCols.map((col) => (
                      <span key={col} className="font-bold text-slate-400">Dãy {col}</span>
                    ))}

                    {/* Seat Grid Rows */}
                    {seatRows.map((row) => (
                      seatCols.map((col) => {
                        const seatCode = `${col}${row}-Lower`;
                        const isOccupied = occupiedSeats.includes(seatCode);
                        const isSelected = selectedSeat === seatCode;

                        return (
                          <button
                            key={seatCode}
                            type="button"
                            disabled={isOccupied}
                            onClick={() => setSelectedSeat(seatCode)}
                            className={`h-10 rounded-lg border font-mono font-bold text-[9px] flex flex-col items-center justify-center transition-all ${
                              isOccupied
                                ? 'bg-slate-200 border-slate-300 text-slate-400 cursor-not-allowed'
                                : isSelected
                                ? 'bg-accentPurple border-accentPurple text-white shadow-md shadow-accentPurple/20 scale-105'
                                : 'bg-white border-slate-200 hover:border-accentPurple text-slate-600'
                            }`}
                          >
                            <span>{col}{row}</span>
                            <span className="text-[7px] font-normal opacity-85">Dưới</span>
                          </button>
                        );
                      })
                    ))}
                  </div>
                </div>

                {/* Upper Deck */}
                <div className="border border-slate-200 rounded-2xl p-5 bg-slate-50/50 shadow-inner relative">
                  <div className="absolute -top-3 left-6 bg-accentPurple text-white text-[8px] px-2.5 py-0.5 rounded-full font-bold uppercase">
                    Tầng trên (Upper Deck)
                  </div>

                  <div className="grid grid-cols-3 gap-3 items-center text-[10px] pt-8 text-center">
                    {/* Headers */}
                    {seatCols.map((col) => (
                      <span key={col} className="font-bold text-slate-400">Dãy {col}</span>
                    ))}

                    {/* Seat Grid Rows */}
                    {seatRows.map((row) => (
                      seatCols.map((col) => {
                        const seatCode = `${col}${row}-Upper`;
                        const isOccupied = occupiedSeats.includes(seatCode);
                        const isSelected = selectedSeat === seatCode;

                        return (
                          <button
                            key={seatCode}
                            type="button"
                            disabled={isOccupied}
                            onClick={() => setSelectedSeat(seatCode)}
                            className={`h-10 rounded-lg border font-mono font-bold text-[9px] flex flex-col items-center justify-center transition-all ${
                              isOccupied
                                ? 'bg-slate-200 border-slate-300 text-slate-400 cursor-not-allowed'
                                : isSelected
                                ? 'bg-accentPurple border-accentPurple text-white shadow-md shadow-accentPurple/20 scale-105'
                                : 'bg-white border-slate-200 hover:border-accentPurple text-slate-600'
                            }`}
                          >
                            <span>{col}{row}</span>
                            <span className="text-[7px] font-normal opacity-85">Trên</span>
                          </button>
                        );
                      })
                    ))}
                  </div>
                </div>

              </div>

              {/* Legends */}
              <div className="flex items-center justify-center space-x-6 pt-3 text-[10px] text-mutedGray border-t border-slate-100">
                <div className="flex items-center space-x-1.5">
                  <div className="w-3 h-3 bg-white border border-slate-300 rounded" />
                  <span>Trống</span>
                </div>
                <div className="flex items-center space-x-1.5">
                  <div className="w-3 h-3 bg-slate-200 border border-slate-300 rounded" />
                  <span>Đã đặt</span>
                </div>
                <div className="flex items-center space-x-1.5">
                  <div className="w-3 h-3 bg-accentPurple rounded" />
                  <span>Đang chọn</span>
                </div>
              </div>
            </div>

            {/* Travel planning linkage */}
            {trips.length > 0 && (
              <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4">
                <h3 className="font-extrabold text-sm font-display flex items-center space-x-1.5">
                  <Calendar className="h-4 w-4 text-accentPurple" />
                  <span>3. Liên kết lịch trình chuyến đi</span>
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-mutedGray font-semibold uppercase text-[9px]">Chuyến đi cần liên kết xe khách</label>
                    <select
                      value={selectedTripId}
                      onChange={(e) => setSelectedTripId(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-sm focus:outline-none"
                    >
                      <option value="">Không liên kết lịch trình</option>
                      {trips.map((t) => (
                        <option key={t._id} value={t._id}>{t.title}</option>
                      ))}
                    </select>
                  </div>

                  {selectedTripId && (
                    <div className="space-y-1">
                      <label className="text-mutedGray font-semibold uppercase text-[9px]">Chọn ngày di chuyển</label>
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

            {/* Discount systems */}
            <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4">
              <h3 className="font-extrabold text-sm font-display flex items-center space-x-1.5">
                <Percent className="h-4 w-4 text-accentPurple" />
                <span>4. Mã ưu đãi & Điểm thưởng</span>
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-mutedGray font-semibold uppercase text-[9px]">Mã giảm giá xe khách</label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={promoCode}
                      onChange={(e) => setPromoCode(e.target.value)}
                      className="flex-grow bg-slate-50 border border-slate-200 rounded-xl p-3 text-sm focus:outline-none"
                      placeholder="Ví dụ: BUS100, TRIPLAHE30"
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
                    <span className="text-[10px] text-[#16A34A] font-bold block pt-1">Đã giảm {formatPrice(discount)}!</span>
                  )}
                </div>

                {user && (user.points || 0) > 0 && (
                  <div className="border border-slate-100 p-4 rounded-2xl bg-slate-50/50 flex items-center justify-between">
                    <div className="space-y-0.5">
                      <span className="font-bold block">Sử dụng điểm Tripla Rewards</span>
                      <span className="text-mutedGray text-[10px]">Tài khoản có: {user.points || 0} pts (giảm {formatPrice((user.points || 0) * 1000)})</span>
                    </div>
                    <input
                      type="checkbox"
                      checked={usePoints}
                      onChange={(e) => setUsePoints(e.target.checked)}
                      className="w-4 h-4 text-accentPurple focus:ring-accentPurple border-slate-200 rounded"
                    />
                  </div>
                )}
              </div>
            </div>

            {/* Payment Details */}
            <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4">
              <h3 className="font-extrabold text-sm font-display flex items-center space-x-1.5">
                <CreditCard className="h-4 w-4 text-accentPurple" />
                <span>5. Thanh toán an toàn qua cổng đối tác</span>
              </h3>

              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => setPaymentMethod('bank')}
                  className={`p-3 border rounded-xl font-bold text-center flex flex-col items-center justify-center space-y-1.5 transition-all ${
                    paymentMethod === 'bank' ? 'border-accentPurple bg-accentPurple/5 text-accentPurple' : 'border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  <Gift className="h-5 w-5" />
                  <span>Chuyển khoản QR</span>
                </button>
                <button
                  type="button"
                  onClick={() => setPaymentMethod('momo')}
                  className={`p-3 border rounded-xl font-bold text-center flex flex-col items-center justify-center space-y-1.5 transition-all ${
                    paymentMethod === 'momo' ? 'border-accentPurple bg-accentPurple/5 text-accentPurple' : 'border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  <Sparkles className="h-5 w-5" />
                  <span>Ví điện tử MoMo</span>
                </button>
                <button
                  type="button"
                  onClick={() => setPaymentMethod('card')}
                  className={`p-3 border rounded-xl font-bold text-center flex flex-col items-center justify-center space-y-1.5 transition-all ${
                    paymentMethod === 'card' ? 'border-accentPurple bg-accentPurple/5 text-accentPurple' : 'border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  <CreditCard className="h-5 w-5" />
                  <span>Thẻ quốc tế</span>
                </button>
              </div>

              {paymentMethod === 'bank' && (
                <div className="p-4 bg-slate-50 border border-slate-200 rounded-2xl flex flex-col md:flex-row items-center gap-6">
                  <div className="space-y-2 text-mutedGray text-[11px] flex-grow">
                    <h5 className="font-bold text-textPrimary text-xs">Quét chuyển khoản tự động qua VietQR</h5>
                    <p>Ngân hàng: <strong>BIDV</strong></p>
                    <p>Số tài khoản: <strong>82910471209</strong></p>
                    <p>Tên người nhận: <strong>TRIPLA CHECKOUT INC</strong></p>
                    <p>Số tiền thanh toán: <strong className="text-[#16A34A]">{formatPrice(finalPrice)}</strong></p>
                    <p>Nội dung chuyển: <strong className="text-blue-600 font-mono">TRIPLA-BUS-{user?.id?.slice(-4).toUpperCase() || 'USER'}</strong></p>
                  </div>
                  <div className="bg-white border border-slate-200 p-2 rounded-xl shrink-0 text-center space-y-1">
                    <img
                      src={`https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=STK-BIDV-82910471209-bus-${finalPrice}`}
                      alt="Bus Payment QR"
                      className="h-28 w-28 object-contain"
                    />
                    <span className="text-[9px] font-bold text-slate-400 block">AUTOMATED VIETQR</span>
                  </div>
                </div>
              )}
            </div>

            <button
              type="submit"
              disabled={bookingLoading}
              className="w-full py-4 bg-accentPurple hover:bg-accentPink text-white font-extrabold text-sm rounded-2xl shadow-lg transition-all flex items-center justify-center space-x-2"
            >
              <span>{bookingLoading ? 'Đang gửi đặt chỗ...' : `Thanh toán vé ${formatPrice(finalPrice)}`}</span>
            </button>
          </div>

          {/* Right / Bus Ticket Summary Card */}
          <div className="space-y-6">
            <div className="bg-white border border-slate-200 p-6 rounded-3xl shadow-sm space-y-4">
              <div className="flex justify-between items-center text-mutedGray text-[10px] font-bold uppercase">
                <span>Tóm tắt đặt vé xe khách</span>
                <Bus className="h-4 w-4 text-accentPurple" />
              </div>

              <div className="space-y-4">
                <div className="space-y-1">
                  <h4 className="font-extrabold text-sm text-textPrimary">{bus.operator}</h4>
                  <span className="font-mono text-mutedGray text-[10px] font-bold uppercase">{bus.busNumber} • {bus.classType}</span>
                </div>

                <div className="border-t border-slate-100 pt-3 flex justify-between items-center text-center">
                  <div>
                    <span className="text-[10px] text-mutedGray uppercase block">Khởi hành</span>
                    <strong className="text-sm font-bold text-textPrimary">
                      {new Date(bus.departureTime).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })}
                    </strong>
                    <span className="text-[9px] text-mutedGray block font-bold">{bus.origin}</span>
                  </div>
                  <div className="flex flex-col items-center">
                    <span className="text-[8px] text-mutedGray">Trực tiếp</span>
                    <div className="w-10 border-t border-slate-300 border-dashed my-1" />
                    <span className="text-[8px] text-accentPurple font-bold">
                      {Math.floor((new Date(bus.arrivalTime).getTime() - new Date(bus.departureTime).getTime()) / (1000 * 60 * 60))}h
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] text-mutedGray uppercase block">Đến nơi</span>
                    <strong className="text-sm font-bold text-textPrimary">
                      {new Date(bus.arrivalTime).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })}
                    </strong>
                    <span className="text-[9px] text-mutedGray block font-bold">{bus.destination}</span>
                  </div>
                </div>

                <div className="border-t border-slate-100 pt-3 space-y-2 text-textPrimary text-[11px]">
                  <div className="flex justify-between">
                    <span className="text-mutedGray font-medium">Giường đã chọn:</span>
                    <span className="font-bold text-accentPurple font-mono">{selectedSeat}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-mutedGray font-medium">Giá vé gốc:</span>
                    <span className="font-semibold">{formatPrice(initialPrice)}</span>
                  </div>
                  {discount > 0 && (
                    <div className="flex justify-between text-accentPink font-semibold">
                      <span>Mã ưu đãi giảm:</span>
                      <span>-{formatPrice(discount)}</span>
                    </div>
                  )}
                  {pointsDiscount > 0 && (
                    <div className="flex justify-between text-green-600 font-semibold">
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

            <div className="p-5 bg-purple-50 border border-purple-100 rounded-3xl flex items-start space-x-3">
              <ShieldCheck className="h-5 w-5 text-accentPurple shrink-0 mt-0.5" />
              <div className="space-y-1">
                <span className="font-extrabold text-purple-900">Xác thực tức thời Tripla API</span>
                <p className="text-mutedGray text-[10px] leading-relaxed">Mã đặt chỗ sẽ được xuất và gửi tự động về email/số điện thoại của hành khách ngay sau khi giao dịch hoàn tất.</p>
              </div>
            </div>
          </div>

        </form>

      </div>
    </div>
  );
}

export default function BusCheckout() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-accentPurple" />
      </div>
    }>
      <BusCheckoutContent />
    </Suspense>
  );
}
