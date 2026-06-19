'use client';

import { useEffect, useState } from 'react';
import { useAuthStore } from '../../store/useAuthStore';
import { useTripStore } from '../../store/useTripStore';
import { User, Mail, Calendar, Heart, Shield, Film, Award, MapPin, Building, Ticket, Sparkles, CheckCircle, RefreshCw, PlusCircle, AlertCircle, Compass, HelpCircle, Bus, Plane } from 'lucide-react';
import axios from 'axios';
import Link from 'next/link';

export default function Profile() {
  const { user, initialize } = useAuthStore();
  const { savedPlaces, fetchSavedPlaces } = useTripStore();
  
  const [trips, setTrips] = useState<any[]>([]);
  const [bookings, setBookings] = useState<any[]>([]);
  const [busBookings, setBusBookings] = useState<any[]>([]);
  const [attractionBookings, setAttractionBookings] = useState<any[]>([]);
  const [reelsCount, setReelsCount] = useState(0);
  const [loading, setLoading] = useState(true);

  // Points redemption states
  const [pointsLoading, setPointsLoading] = useState(false);

  // Add to Trip Modal states
  const [selectedBooking, setSelectedBooking] = useState<any | null>(null);
  const [selectedBookingType, setSelectedBookingType] = useState<'hotel' | 'bus' | 'attraction'>('hotel');
  const [targetTripId, setTargetTripId] = useState('');
  const [targetDayIdx, setTargetDayIdx] = useState(0);
  const [targetPeriod, setTargetPeriod] = useState<'morning' | 'afternoon' | 'evening'>('morning');

  useEffect(() => {
    fetchSavedPlaces();
    fetchUserTrips();
    fetchUserReelsCount();
    fetchUserBookings();
    fetchUserBusBookings();
    fetchUserAttractionBookings();
  }, []);

  const fetchUserTrips = async () => {
    const token = localStorage.getItem('tripla_token');
    if (!token) return;
    try {
      const res = await axios.get('/api/trips', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setTrips(res.data);
      if (res.data.length > 0) {
        setTargetTripId(res.data[0]._id);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const fetchUserBookings = async () => {
    const token = localStorage.getItem('tripla_token');
    if (!token) return;
    try {
      const res = await axios.get('/api/bookings', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setBookings(res.data);
    } catch (err) {
      console.error('Failed to fetch hotel bookings', err);
    }
  };

  const fetchUserBusBookings = async () => {
    const token = localStorage.getItem('tripla_token');
    if (!token) return;
    try {
      const res = await axios.get('/api/buses/bookings', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setBusBookings(res.data);
    } catch (err) {
      console.error('Failed to fetch bus bookings', err);
    }
  };

  const fetchUserAttractionBookings = async () => {
    const token = localStorage.getItem('tripla_token');
    if (!token) return;
    try {
      const res = await axios.get('/api/attraction-bookings', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setAttractionBookings(res.data);
    } catch (err) {
      console.error('Failed to fetch attraction bookings', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchUserReelsCount = async () => {
    try {
      const res = await axios.get('/api/reels');
      if (user) {
        const userReels = res.data.filter((r: any) => r.creatorId._id === user.id);
        setReelsCount(userReels.length);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleCancelBooking = async (bookingId: string) => {
    const confirmCancel = confirm('Bạn có chắc chắn muốn hủy đặt phòng khách sạn này?');
    if (!confirmCancel) return;

    const token = localStorage.getItem('tripla_token');
    try {
      await axios.post(`/api/bookings/${bookingId}/cancel`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      fetchUserBookings();
      alert('Đã hủy đặt phòng thành công.');
    } catch (err) {
      console.error(err);
    }
  };

  const handleCancelBusBooking = async (bookingId: string) => {
    const confirmCancel = confirm('Bạn có chắc chắn muốn hủy vé xe khách này?');
    if (!confirmCancel) return;
  
    const token = localStorage.getItem('tripla_token');
    try {
      await axios.post(`/api/buses/bookings/${bookingId}/cancel`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      fetchUserBusBookings();
      alert('Đã hủy vé xe khách thành công.');
    } catch (err) {
      console.error(err);
    }
  };

  const handleCancelAttractionBooking = async (bookingId: string) => {
    const confirmCancel = confirm('Bạn có chắc chắn muốn hủy vé tham quan này?');
    if (!confirmCancel) return;

    const token = localStorage.getItem('tripla_token');
    try {
      await axios.post(`/api/attraction-bookings/${bookingId}/cancel`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      fetchUserAttractionBookings();
      alert('Đã hủy vé tham quan thành công.');
    } catch (err) {
      console.error(err);
    }
  };

  // Points redemption
  const handleRedeemPoints = async (pointsToRedeem: number, code: string) => {
    const token = localStorage.getItem('tripla_token');
    setPointsLoading(true);
    try {
      const res = await axios.post('/api/users/redeem-points', {
        pointsToRedeem,
        voucherCode: code
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      // Update auth store user details locally
      const currentAuth = useAuthStore.getState();
      if (currentAuth.user) {
        useAuthStore.setState({
          user: {
            ...currentAuth.user,
            points: res.data.points,
            redeemedVouchers: res.data.redeemedVouchers
          }
        });
      }
      
      alert(`Đổi thành công mã giảm giá ${code}! Mã đã được thêm vào kho ưu đãi của bạn.`);
    } catch (err: any) {
      console.error(err);
      alert(err.response?.data?.message || 'Có lỗi xảy ra khi quy đổi.');
    } finally {
      setPointsLoading(false);
    }
  };

  // Sync confirmed voucher to trip planner itinerary Day
  const handleAddToTrip = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedBooking || !targetTripId) return;

    const token = localStorage.getItem('tripla_token');
    try {
      const tripRes = await axios.get(`/api/trips/${targetTripId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const trip = tripRes.data;

      let newItem: any = {
        _id: `temp-${Date.now()}`,
        bookingType: selectedBookingType,
        period: targetPeriod,
        notes: 'Thêm tự động từ E-Voucher cá nhân'
      };

      if (selectedBookingType === 'hotel') {
        newItem.hotelId = selectedBooking.hotelId?._id || selectedBooking.hotelId;
        newItem.customTitle = `Đã đặt phòng: ${selectedBooking.hotelId?.name || 'Khách sạn'} (${selectedBooking.roomType})`;
        newItem.startTime = '16:00';
        newItem.endTime = '22:00';
      } else if (selectedBookingType === 'bus') {
        newItem.busId = selectedBooking.busId?._id || selectedBooking.busId;
        newItem.customTitle = `Xe khách ${selectedBooking.busId?.operator || 'Xe khách'} (${selectedBooking.busId?.busNumber || 'Bus'}) - Giường ${selectedBooking.seatNumber}`;
        newItem.startTime = new Date(selectedBooking.busId?.departureTime).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' });
        newItem.endTime = new Date(selectedBooking.busId?.arrivalTime).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' });
      } else if (selectedBookingType === 'attraction') {
        newItem.attractionBookingId = selectedBooking._id;
        newItem.customTitle = `Vé tham quan: ${selectedBooking.locationId?.title || 'Địa điểm'} - ${selectedBooking.ticketType}`;
        newItem.startTime = '14:00';
        newItem.endTime = '17:00';
      }

      // Merge into trip itinerary Day
      const updatedItinerary = trip.itinerary.map((day: any, idx: number) => {
        if (idx === Number(targetDayIdx)) {
          return {
            ...day,
            items: [...day.items, newItem]
          };
        }
        return day;
      });

      // Save
      await axios.put(`/api/trips/${targetTripId}/itinerary`, {
        itinerary: updatedItinerary
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });

      alert('Đồng bộ vào kế hoạch Itinerary thành công!');
      setSelectedBooking(null);
    } catch (err) {
      console.error(err);
      alert('Lỗi đồng bộ lịch trình.');
    }
  };

  if (!user) {
    return (
      <div className="text-center py-20 bg-slate-50 text-xs">
        <p className="text-[#64748B]">Vui lòng đăng nhập để xem thông tin cá nhân.</p>
        <Link href="/login" className="text-[#22C55E] font-bold hover:underline mt-4 inline-block">
          Đăng nhập ngay
        </Link>
      </div>
    );
  }

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(price);
  };

  return (
    <div className="relative min-h-[calc(100vh-64px)] py-10 px-4 sm:px-6 lg:px-8 bg-slate-50 text-left text-xs text-[#0F172A]">
      <div className="max-w-4xl mx-auto space-y-8">
        
        {/* User Stats Card */}
        <div className="bg-white p-8 rounded-3xl border border-slate-200 flex flex-col md:flex-row items-center md:items-start gap-8 shadow-sm">
          <img
            src={user.avatar}
            alt={user.name}
            className="h-20 w-20 rounded-full border-2 border-[#22C55E] bg-slate-100 shrink-0"
          />

          <div className="space-y-4 flex-grow text-center md:text-left">
            <div>
              <div className="flex flex-col md:flex-row md:items-center gap-2.5 justify-center md:justify-start">
                <h1 className="text-2xl font-extrabold font-display text-slate-900">{user.name}</h1>
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-green-50 border border-green-200 text-[10px] font-bold text-green-700 capitalize self-center w-fit mx-auto md:mx-0">
                  <Shield className="h-3 w-3 mr-1" />
                  <span>Hội viên {user.role}</span>
                </span>
              </div>
              <div className="flex items-center justify-center md:justify-start text-xs text-slate-500 mt-1.5 space-x-1">
                <Mail className="h-3.5 w-3.5" />
                <span>{user.email}</span>
              </div>
            </div>

            {/* Profile Metrics Grid */}
            <div className="grid grid-cols-3 gap-4 border-t border-slate-100 pt-4 max-w-sm mx-auto md:mx-0 text-slate-500">
              <div className="text-center md:text-left">
                <div className="font-extrabold text-slate-900 text-base font-display">{trips.length}</div>
                <div>Lịch trình</div>
              </div>
              <div className="text-center md:text-left border-x border-slate-100 px-2">
                <div className="font-extrabold text-slate-900 text-base font-display">{savedPlaces.length}</div>
                <div>Đã lưu</div>
              </div>
              <div className="text-center md:text-left">
                <div className="font-extrabold text-slate-900 text-base font-display">{reelsCount}</div>
                <div>Video Reels</div>
              </div>
            </div>
          </div>
        </div>

        {/* TRIPLA POINTS REWARDS DASHBOARD */}
        <div className="bg-gradient-to-r from-emerald-800 to-teal-900 text-white p-6 rounded-3xl shadow-sm border border-emerald-950 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="space-y-2 text-center md:text-left">
            <div className="flex items-center justify-center md:justify-start space-x-2 text-[#86EFAC] font-bold">
              <Award className="h-5 w-5" />
              <span className="text-xs uppercase tracking-wider font-display">Tripla Rewards Club</span>
            </div>
            <h3 className="text-xl font-bold font-display">Tích luỹ điểm thưởng đổi mã voucher</h3>
            <p className="text-[11px] text-slate-300">
              Bạn hiện có: <strong className="text-white text-sm font-display">{user.points || 0} Points</strong> (~ {formatPrice((user.points || 0) * 1000)} giảm giá).
            </p>
            
            {/* Active Vouchers list */}
            {user.redeemedVouchers && user.redeemedVouchers.length > 0 && (
              <div className="pt-2 flex flex-wrap gap-1.5 justify-center md:justify-start items-center">
                <span className="text-[10px] text-slate-400 font-semibold uppercase">Mã ưu đãi của bạn:</span>
                {user.redeemedVouchers.map((v: string, idx: number) => (
                  <span key={idx} className="bg-white/15 border border-white/15 px-2 py-0.5 rounded text-[10px] font-mono tracking-wider font-bold">
                    {v}
                  </span>
                ))}
              </div>
            )}
          </div>

          <div className="bg-white/5 border border-white/10 p-4 rounded-2xl w-full md:w-[240px] space-y-3 shrink-0">
            <h4 className="font-bold text-[10px] text-center uppercase tracking-wider text-slate-200">Đổi mã giảm giá</h4>
            
            <div className="space-y-2">
              <button
                type="button"
                disabled={pointsLoading || (user.points || 0) < 100}
                onClick={() => handleRedeemPoints(100, 'TRIPLA100K')}
                className="w-full py-2 bg-[#22C55E] hover:bg-[#16A34A] text-white font-bold rounded-xl text-[10px] transition-all disabled:opacity-35 disabled:hover:bg-[#22C55E]"
              >
                100 Pts ➔ Code 100k
              </button>
              
              <button
                type="button"
                disabled={pointsLoading || (user.points || 0) < 200}
                onClick={() => handleRedeemPoints(200, 'TRIPLAHE30')}
                className="w-full py-2 bg-yellow-600 hover:bg-yellow-700 text-white font-bold rounded-xl text-[10px] transition-all disabled:opacity-35 disabled:hover:bg-yellow-600"
              >
                200 Pts ➔ Code Giảm 30%
              </button>
            </div>
          </div>
        </div>

        {/* 1. TRAVELOKA BUS BOOKINGS - HIGH FIDELITY BOARDING PASS */}
        <div className="space-y-4">
          <h2 className="text-lg font-bold font-display text-slate-900 border-l-4 border-blue-600 pl-3">
            Vé xe khách của tôi (E-Ticket)
          </h2>
 
          {busBookings.length === 0 ? (
            <div className="text-center py-10 bg-white border border-slate-200 rounded-2xl">
              <p className="text-xs text-[#64748B]">Chưa có vé xe khách nào được đặt.</p>
              <Link href="/booking?tab=buses" className="text-blue-600 font-bold text-xs hover:underline mt-2 inline-block">
                Tìm vé xe khách ngay
              </Link>
            </div>
          ) : (
            <div className="space-y-6">
              {busBookings.map((bb) => {
                const bus = bb.busId;
                if (!bus) return null;
                const bookingCode = bb.bookingCode || `TVL-BUS-${bb._id.slice(-6).toUpperCase()}`;
                const diff = new Date(bus.arrivalTime).getTime() - new Date(bus.departureTime).getTime();
                const hours = Math.floor(diff / (1000 * 60 * 60));
                const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
                const durationString = `${hours}h${minutes > 0 ? ' ' + minutes + 'm' : ''}`;
 
                return (
                  <div 
                    key={bb._id} 
                    className={`bg-white border rounded-3xl overflow-hidden shadow-sm flex flex-col md:flex-row relative ${
                      bb.status === 'cancelled' ? 'opacity-60 border-slate-200' : 'border-blue-200'
                    }`}
                  >
                    
                    {/* Boarding Pass Left Panel */}
                    <div className="p-6 flex-grow space-y-4 text-xs text-[#0F172A]">
                      <div className="flex justify-between items-center border-b border-slate-100 pb-2.5">
                        <div className="flex items-center space-x-2">
                          <span className="font-bold text-blue-600 text-sm">{bus.operator}</span>
                          <span className="text-[9px] bg-blue-50 text-blue-700 px-1.5 py-0.5 rounded font-mono font-bold">
                            {bus.busNumber}
                          </span>
                        </div>
                        <span className={`px-2 py-0.5 rounded font-semibold text-[10px] ${
                          bb.status === 'confirmed' ? 'bg-green-100 text-green-700' : 'bg-slate-100 text-slate-500'
                        }`}>
                          {bb.status.toUpperCase()}
                        </span>
                      </div>
 
                      {/* Routes */}
                      <div className="flex justify-between items-center py-2">
                        <div>
                          <p className="text-xl font-black text-slate-900 font-display">{bus.origin}</p>
                          <span className="text-[10px] text-[#64748B] font-semibold">Điểm đi</span>
                        </div>
 
                        <div className="flex flex-col items-center flex-grow px-4">
                          <span className="text-[8px] font-mono text-[#64748B]">BUS TICKET</span>
                          <div className="w-full border-t-2 border-slate-200 border-dashed relative my-1.5">
                            <span className="absolute left-1/2 -translate-x-1/2 -top-1 bg-white px-1 text-[9px] font-bold text-blue-500">🚌</span>
                          </div>
                        </div>
 
                        <div className="text-right">
                          <p className="text-xl font-black text-slate-900 font-display">{bus.destination}</p>
                          <span className="text-[10px] text-[#64748B] font-semibold">Điểm đến</span>
                        </div>
                      </div>
 
                      {/* Bus Details table */}
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 border-t border-slate-150 pt-3 text-[10px]">
                        <div>
                          <span className="text-[#64748B] font-semibold block uppercase">Hành khách</span>
                          <p className="font-bold text-slate-900">{bb.passengerName}</p>
                        </div>
                        <div>
                          <span className="text-[#64748B] font-semibold block uppercase">Hạng xe</span>
                          <p className="font-bold text-slate-900 line-clamp-1">{bus.classType}</p>
                        </div>
                        <div>
                          <span className="text-[#64748B] font-semibold block uppercase">Giường nằm</span>
                          <p className="font-bold text-blue-600 font-mono">{bb.seatNumber}</p>
                        </div>
                        <div>
                          <span className="text-[#64748B] font-semibold block uppercase">Mã đặt chỗ</span>
                          <p className="font-bold text-blue-600 font-mono">{bookingCode}</p>
                        </div>
                      </div>
 
                      <div className="pt-2 border-t border-slate-100 flex justify-between items-center text-[10px]">
                        <span className="text-[#64748B]">
                          Khởi hành: {new Date(bus.departureTime).toLocaleString('vi-VN')} ({durationString})
                        </span>
                        
                        <div className="flex items-center space-x-3">
                          {bb.status === 'confirmed' && (
                            <>
                              <button
                                type="button"
                                onClick={() => {
                                  setSelectedBooking(bb);
                                  setSelectedBookingType('bus');
                                }}
                                className="text-[#22C55E] hover:text-[#16A34A] font-bold flex items-center space-x-1 hover:underline"
                              >
                                <PlusCircle className="w-3.5 h-3.5" />
                                <span>Thêm vào lịch trình</span>
                              </button>
                              
                              <button
                                onClick={() => handleCancelBusBooking(bb._id)}
                                className="text-red-500 hover:text-red-700 font-bold hover:underline"
                              >
                                Huỷ vé xe
                              </button>
                            </>
                          )}
                        </div>
                      </div>
                    </div>
 
                    {/* Boarding Pass Right QR Panel */}
                    <div className="bg-slate-50 border-t md:border-t-0 md:border-l border-slate-200 p-6 flex flex-col items-center justify-center shrink-0 w-full md:w-[180px] text-center space-y-2">
                      <span className="text-[9px] text-[#64748B] font-bold uppercase block">QR BOARDING</span>
                      <div className="bg-white border border-slate-200 p-2 rounded-xl">
                        <img
                          src={`https://api.qrserver.com/v1/create-qr-code/?size=100x100&data=BUS-BOARDING-${bb._id}`}
                          alt="Boarding Ticket QR"
                          className="h-24 w-24 object-contain"
                        />
                      </div>
                      <span className="text-[9px] text-[#64748B]">Trình mã này khi lên xe khách</span>
                    </div>
 
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* 2. MOCK AGODA HOTEL BOOKINGS - HIGH FIDELITY VOUCHER */}
        <div className="space-y-4 pt-4">
          <h2 className="text-lg font-bold font-display text-slate-900 border-l-4 border-green-600 pl-3">
            Đặt phòng khách sạn (E-Voucher)
          </h2>

          {bookings.length === 0 ? (
            <div className="text-center py-10 bg-white border border-slate-200 rounded-2xl">
              <p className="text-xs text-[#64748B]">Chưa có khách sạn nào được đặt.</p>
              <Link href="/explore" className="text-green-600 font-bold text-xs hover:underline mt-2 inline-block">
                Tìm phòng khách sạn ngay
              </Link>
            </div>
          ) : (
            <div className="space-y-6">
              {bookings.map((booking) => {
                const hotel = booking.hotelId;
                if (!hotel) return null;
                const bookingCode = `TRIPLA-HST-${booking._id.slice(-6).toUpperCase()}`;

                return (
                  <div 
                    key={booking._id} 
                    className={`bg-white border rounded-3xl overflow-hidden shadow-sm flex flex-col md:flex-row relative ${
                      booking.status === 'cancelled' ? 'opacity-60 border-slate-200' : 'border-green-200'
                    }`}
                  >
                    
                    {/* Details side */}
                    <div className="p-6 flex-grow space-y-4 text-xs text-[#0F172A]">
                      <div className="flex justify-between items-center border-b border-slate-100 pb-2.5">
                        <div className="flex items-center space-x-2">
                          <span className="font-bold text-slate-900 text-sm font-display">{hotel.name}</span>
                        </div>
                        <span className={`px-2 py-0.5 rounded font-semibold text-[10px] ${
                          booking.status === 'confirmed' ? 'bg-green-100 text-green-700' : 'bg-slate-100 text-slate-500'
                        }`}>
                          {booking.status.toUpperCase()}
                        </span>
                      </div>

                      <div className="grid grid-cols-2 gap-4 text-[10px]">
                        <div>
                          <span className="text-[#64748B] font-semibold block uppercase">Loại phòng</span>
                          <p className="font-bold text-slate-900">{booking.roomType}</p>
                        </div>
                        <div>
                          <span className="text-[#64748B] font-semibold block uppercase">Khách (Guests)</span>
                          <p className="font-bold text-slate-900">{booking.guestsCount} khách</p>
                        </div>
                        <div>
                          <span className="text-[#64748B] font-semibold block uppercase">Nhận phòng (Check-in)</span>
                          <p className="font-bold text-slate-900">{new Date(booking.checkInDate).toLocaleDateString()}</p>
                        </div>
                        <div>
                          <span className="text-[#64748B] font-semibold block uppercase">Trả phòng (Check-out)</span>
                          <p className="font-bold text-slate-900">{new Date(booking.checkOutDate).toLocaleDateString()}</p>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-4 border-t border-slate-100 pt-3 text-[10px]">
                        <div>
                          <span className="text-[#64748B] font-semibold block uppercase">Tổng tiền thanh toán</span>
                          <p className="font-extrabold text-green-600 text-sm">${booking.totalPrice}</p>
                        </div>
                        <div>
                          <span className="text-[#64748B] font-semibold block uppercase">Mã đặt phòng</span>
                          <p className="font-bold text-green-700 font-mono">{bookingCode}</p>
                        </div>
                      </div>

                      <div className="pt-2 border-t border-slate-100 flex justify-between items-center text-[10px]">
                        <span className="text-[#64748B] flex items-center">
                          <MapPin className="h-3.5 w-3.5 text-green-600 mr-1" />
                          {hotel.address}
                        </span>
                        
                        <div className="flex items-center space-x-3">
                          {booking.status === 'confirmed' && (
                            <>
                              <button
                                type="button"
                                onClick={() => {
                                  setSelectedBooking(booking);
                                  setSelectedBookingType('hotel');
                                }}
                                className="text-[#22C55E] hover:text-[#16A34A] font-bold flex items-center space-x-1 hover:underline"
                              >
                                <PlusCircle className="w-3.5 h-3.5" />
                                <span>Thêm vào lịch trình</span>
                              </button>
                              
                              <button
                                onClick={() => handleCancelBooking(booking._id)}
                                className="text-red-500 hover:text-red-700 font-bold hover:underline"
                              >
                                Huỷ phòng
                              </button>
                            </>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* QR Code voucher side */}
                    <div className="bg-slate-50 border-t md:border-t-0 md:border-l border-slate-200 p-6 flex flex-col items-center justify-center shrink-0 w-full md:w-[180px] text-center space-y-2">
                      <span className="text-[9px] text-[#64748B] font-bold uppercase block">QR CHECK-IN</span>
                      <div className="bg-white border border-slate-200 p-2 rounded-xl">
                        <img
                          src={`https://api.qrserver.com/v1/create-qr-code/?size=100x100&data=CHECKIN-${booking._id}`}
                          alt="Hotel Check-in QR"
                          className="h-24 w-24 object-contain"
                        />
                      </div>
                      <span className="text-[9px] text-[#64748B]">Trình mã này khi nhận phòng</span>
                    </div>

                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* 3. MOCK TRAVELOKA XPERIENCE (ATTRACTIONS) VOUCHERS */}
        <div className="space-y-4 pt-4">
          <h2 className="text-lg font-bold font-display text-slate-900 border-l-4 border-yellow-500 pl-3">
            Vé vui chơi giải trí Xperience (E-Ticket)
          </h2>

          {attractionBookings.length === 0 ? (
            <div className="text-center py-10 bg-white border border-slate-200 rounded-2xl">
              <p className="text-xs text-[#64748B]">Chưa có vé vui chơi nào được mua.</p>
              <Link href="/explore?category=attraction" className="text-yellow-600 font-bold text-xs hover:underline mt-2 inline-block">
                Tìm vé tham quan ngay
              </Link>
            </div>
          ) : (
            <div className="space-y-6">
              {attractionBookings.map((ab) => {
                const loc = ab.locationId;
                if (!loc) return null;

                return (
                  <div 
                    key={ab._id} 
                    className={`bg-white border rounded-3xl overflow-hidden shadow-sm flex flex-col md:flex-row relative ${
                      ab.status === 'cancelled' ? 'opacity-60 border-slate-200' : 'border-yellow-200'
                    }`}
                  >
                    
                    {/* Details side */}
                    <div className="p-6 flex-grow space-y-4 text-xs text-[#0F172A]">
                      <div className="flex justify-between items-center border-b border-slate-100 pb-2.5">
                        <div className="flex items-center space-x-2">
                          <span className="font-bold text-slate-900 text-sm font-display">{loc.title}</span>
                          <span className="text-[9px] bg-yellow-50 text-yellow-700 px-1.5 py-0.5 rounded font-mono font-bold">
                            Xperience
                          </span>
                        </div>
                        <span className={`px-2 py-0.5 rounded font-semibold text-[10px] ${
                          ab.status === 'confirmed' ? 'bg-green-100 text-green-700' : 'bg-slate-100 text-slate-500'
                        }`}>
                          {ab.status.toUpperCase()}
                        </span>
                      </div>

                      <div className="grid grid-cols-2 gap-4 text-[10px]">
                        <div>
                          <span className="text-[#64748B] font-semibold block uppercase">Loại vé</span>
                          <p className="font-bold text-slate-900">{ab.ticketType}</p>
                        </div>
                        <div>
                          <span className="text-[#64748B] font-semibold block uppercase">Số lượng vé</span>
                          <p className="font-bold text-slate-900">{ab.ticketCount} vé</p>
                        </div>
                        <div>
                          <span className="text-[#64748B] font-semibold block uppercase">Ngày tham quan</span>
                          <p className="font-bold text-slate-900">{new Date(ab.bookingDate).toLocaleDateString()}</p>
                        </div>
                        <div>
                          <span className="text-[#64748B] font-semibold block uppercase">Mã vé điện tử</span>
                          <p className="font-bold text-yellow-700 font-mono">{ab.bookingCode}</p>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-4 border-t border-slate-100 pt-3 text-[10px]">
                        <div>
                          <span className="text-[#64748B] font-semibold block uppercase">Tổng tiền đã trả</span>
                          <p className="font-extrabold text-[#16A34A] text-sm">{formatPrice(ab.totalPrice)}</p>
                        </div>
                        <div>
                          <span className="text-[#64748B] font-semibold block uppercase">Địa chỉ</span>
                          <p className="font-semibold text-slate-900 truncate">{loc.city}, {loc.country}</p>
                        </div>
                      </div>

                      <div className="pt-2 border-t border-slate-100 flex justify-between items-center text-[10px]">
                        <span className="text-[#64748B]">Xperience Voucher</span>
                        
                        <div className="flex items-center space-x-3">
                          {ab.status === 'confirmed' && (
                            <>
                              <button
                                type="button"
                                onClick={() => {
                                  setSelectedBooking(ab);
                                  setSelectedBookingType('attraction');
                                }}
                                className="text-[#22C55E] hover:text-[#16A34A] font-bold flex items-center space-x-1 hover:underline"
                              >
                                <PlusCircle className="w-3.5 h-3.5" />
                                <span>Thêm vào lịch trình</span>
                              </button>
                              
                              <button
                                onClick={() => handleCancelAttractionBooking(ab._id)}
                                className="text-red-500 hover:text-red-700 font-bold hover:underline"
                              >
                                Huỷ vé
                              </button>
                            </>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Barcode side */}
                    <div className="bg-slate-50 border-t md:border-t-0 md:border-l border-slate-200 p-6 flex flex-col items-center justify-center shrink-0 w-full md:w-[180px] text-center space-y-2">
                      <span className="text-[9px] text-[#64748B] font-bold uppercase block">Mã vạch vào cổng</span>
                      <div className="bg-white border border-slate-200 p-2 rounded-xl">
                        {/* Mock Barcode */}
                        <img
                          src={`https://api.qrserver.com/v1/create-qr-code/?size=100x100&data=XP-BARCODE-${ab.bookingCode}`}
                          alt="Ticket QR Code"
                          className="h-24 w-24 object-contain animate-pulse-slow"
                        />
                      </div>
                      <span className="text-[8px] text-[#64748B]">Quét trực tiếp tại cổng soát vé</span>
                    </div>

                  </div>
                );
              })}
            </div>
          )}
        </div>

      </div>

      {/* SYNC TO TRIP PLANNER MODAL OVERLAY */}
      {selectedBooking && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-[3000] p-4 animate-fade-in">
          <div className="bg-white border border-slate-200 max-w-sm w-full p-6 rounded-3xl animate-slide-up shadow-2xl text-left text-xs text-[#0F172A] space-y-4">
            <div className="flex justify-between items-center border-b border-slate-150 pb-3">
              <h3 className="font-extrabold text-sm font-display text-slate-900 flex items-center space-x-1.5">
                <Calendar className="h-4 w-4 text-[#22C55E]" />
                <span>Liên kết vào lịch trình đi chơi</span>
              </h3>
              <button 
                onClick={() => setSelectedBooking(null)} 
                className="text-slate-400 hover:text-slate-700 font-bold text-sm"
              >
                ✕
              </button>
            </div>

            {trips.length === 0 ? (
              <div className="text-center py-6">
                <p className="text-[#64748B] mb-3">Bạn chưa tạo Chuyến đi nào trong hệ thống.</p>
                <Link 
                  href="/trips" 
                  onClick={() => setSelectedBooking(null)} 
                  className="px-4 py-2 bg-[#22C55E] text-white font-bold rounded-xl hover:bg-[#16A34A]"
                >
                  Tạo chuyến đi mới
                </Link>
              </div>
            ) : (
              <form onSubmit={handleAddToTrip} className="space-y-4">
                <div className="space-y-1">
                  <label className="text-[#64748B] font-semibold uppercase text-[9px]">Chọn Chuyến đi</label>
                  <select
                    required
                    value={targetTripId}
                    onChange={(e) => setTargetTripId(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-sm focus:outline-none"
                  >
                    {trips.map((t) => (
                      <option key={t._id} value={t._id}>{t.title}</option>
                    ))}
                  </select>
                </div>

                {targetTripId && (
                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label className="text-[#64748B] font-semibold uppercase text-[9px]">Chọn ngày hoạt động</label>
                      <select
                        value={targetDayIdx}
                        onChange={(e) => setTargetDayIdx(Number(e.target.value))}
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-sm focus:outline-none"
                      >
                        {trips.find(t => t._id === targetTripId)?.itinerary.map((day: any, idx: number) => (
                          <option key={idx} value={idx}>
                            Ngày {idx + 1}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="space-y-1">
                      <label className="text-[#64748B] font-semibold uppercase text-[9px]">Khung giờ trong ngày</label>
                      <select
                        value={targetPeriod}
                        onChange={(e) => setTargetPeriod(e.target.value as any)}
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-sm focus:outline-none"
                      >
                        <option value="morning">Sáng (Morning)</option>
                        <option value="afternoon">Chiều (Afternoon)</option>
                        <option value="evening">Tối (Evening)</option>
                      </select>
                    </div>
                  </div>
                )}

                <button
                  type="submit"
                  className="w-full py-3 bg-[#22C55E] hover:bg-[#16A34A] text-white font-extrabold rounded-xl transition-all shadow-md shadow-[#22C55E]/15 text-center block text-xs"
                >
                  Xác nhận thêm
                </button>
              </form>
            )}
          </div>
        </div>
      )}

    </div>
  );
}
