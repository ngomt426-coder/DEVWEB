'use client';

import { useEffect, useState, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { Compass, Search, MapPin, Star, Heart, Calendar, Building, Bus, Plane, Info, Plus, ChevronRight, Check } from 'lucide-react';
import axios from 'axios';
import Link from 'next/link';
import { useAuthStore } from '../../store/useAuthStore';
import { useTripStore } from '../../store/useTripStore';

function BookingHubContent() {
  const { user } = useAuthStore();
  const { savedPlaces, fetchSavedPlaces } = useTripStore();
  const searchParams = useSearchParams();
  const router = useRouter();

  // Tab Selection
  const [activeTab, setActiveTab] = useState<'stays' | 'buses' | 'attractions'>('stays');

  // Search parameters
  const [stayCity, setStayCity] = useState(searchParams.get('city') || 'Đà Nẵng');
  const [origin, setOrigin] = useState(searchParams.get('origin') || 'Sài Gòn');
  const [destination, setDestination] = useState(searchParams.get('destination') || 'Đà Lạt');
  const [classType, setClassType] = useState('All');
  
  // Data lists
  const [locations, setLocations] = useState<any[]>([]);
  const [hotels, setHotels] = useState<any[]>([]);
  const [buses, setBuses] = useState<any[]>([]);
  
  // Filtering and loading
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [loading, setLoading] = useState(true);

  const categories = [
    { key: 'all', label: 'All Places' },
    { key: 'destination', label: 'Beaches & Cities' },
    { key: 'attraction', label: 'Adventure & Nature' },
    { key: 'cafe', label: 'Food & Cafes' },
    { key: 'restaurant', label: 'Restaurants' }
  ];

  // Initialize active tab from search params
  useEffect(() => {
    const tabParam = searchParams.get('tab');
    if (tabParam === 'buses') {
      setActiveTab('buses');
    } else if (tabParam === 'attractions') {
      setActiveTab('attractions');
    } else {
      setActiveTab('stays');
    }
  }, [searchParams]);

  useEffect(() => {
    fetchBaseData();
    if (user) {
      fetchSavedPlaces();
    }
  }, [user]);

  // Fetch buses when origin/destination or tab changes
  useEffect(() => {
    if (activeTab === 'buses') {
      fetchBusResults();
    }
  }, [activeTab, origin, destination]);

  const fetchBaseData = async () => {
    setLoading(true);
    try {
      const locRes = await axios.get('/api/locations');
      setLocations(locRes.data);
      
      const hotelRes = await axios.get('/api/hotels');
      setHotels(hotelRes.data);
    } catch (err) {
      console.error('Failed to fetch booking hub catalog', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchBusResults = async () => {
    try {
      const res = await axios.get(`/api/buses?origin=${origin}&destination=${destination}`);
      setBuses(res.data);
    } catch (err) {
      console.error('Failed to fetch buses', err);
    }
  };

  const handleSaveToggle = async (locId: string) => {
    if (!user) {
      alert('Please log in to save places to your wishlist!');
      return;
    }
    const token = localStorage.getItem('tripla_token');
    try {
      const reelsRes = await axios.get('/api/reels');
      const matchingReel = reelsRes.data.find((r: any) => r.locationId._id === locId);
      if (matchingReel) {
        await axios.post(`/api/reels/${matchingReel._id}/save`, {}, {
          headers: { Authorization: `Bearer ${token}` }
        });
        fetchSavedPlaces();
      } else {
        alert('Saved successfully!');
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Filter calculations
  const filteredHotels = hotels.filter(h => 
    h.name.toLowerCase().includes(stayCity.toLowerCase()) ||
    h.city.toLowerCase().includes(stayCity.toLowerCase())
  );

  const filteredLocations = locations.filter(loc => {
    const matchesCategory = selectedCategory === 'all' || loc.category === selectedCategory;
    return matchesCategory;
  });

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(price);
  };

  return (
    <div className="relative min-h-[calc(100vh-64px)] py-10 px-4 sm:px-6 lg:px-8 bg-slate-50 mt-16 text-textPrimary">
      <div className="max-w-7xl mx-auto space-y-8">
        
        {/* Page Header */}
        <div className="text-center space-y-3 max-w-2xl mx-auto">
          <span className="bg-accentPurple/10 text-accentPurple text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider">
            Traveloka & Agoda Partner
          </span>
          <h1 className="text-4xl font-extrabold font-display text-textPrimary tracking-tight">
            Tripla Booking Hub
          </h1>
          <p className="text-xs text-mutedGray">
            Find vetted travel locations, book luxury lodging, or search intercity coach tickets in one unified platform.
          </p>
        </div>

        {/* Tab Selection Navigation */}
        <div className="flex justify-center space-x-6 border-b border-cardBorder pb-2 max-w-md mx-auto">
          <button
            onClick={() => {
              setActiveTab('stays');
              router.push('/booking?tab=stays');
            }}
            className={`pb-3 text-xs uppercase tracking-wider font-bold border-b-2 px-4 transition-all ${
              activeTab === 'stays'
                ? 'border-accentPurple text-accentPurple'
                : 'border-transparent text-mutedGray hover:text-textPrimary'
            }`}
          >
            🏨 Stays
          </button>
          <button
            onClick={() => {
              setActiveTab('buses');
              router.push('/booking?tab=buses');
            }}
            className={`pb-3 text-xs uppercase tracking-wider font-bold border-b-2 px-4 transition-all ${
              activeTab === 'buses'
                ? 'border-accentPurple text-accentPurple'
                : 'border-transparent text-mutedGray hover:text-textPrimary'
            }`}
          >
            🚌 Buses
          </button>
          <button
            onClick={() => {
              setActiveTab('attractions');
              router.push('/booking?tab=attractions');
            }}
            className={`pb-3 text-xs uppercase tracking-wider font-bold border-b-2 px-4 transition-all ${
              activeTab === 'attractions'
                ? 'border-accentPurple text-accentPurple'
                : 'border-transparent text-mutedGray hover:text-textPrimary'
            }`}
          >
            🎡 Attractions
          </button>
        </div>

        {/* ================= STAYS TAB ================= */}
        {activeTab === 'stays' && (
          <div className="space-y-6 animate-fade-in text-left">
            
            {/* Stays Search Form */}
            <div className="bg-white border border-cardBorder p-6 rounded-2xl shadow-sm max-w-4xl mx-auto">
              <form 
                onSubmit={(e) => e.preventDefault()}
                className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end text-xs"
              >
                <div className="space-y-1.5">
                  <label className="text-mutedGray font-semibold uppercase text-[10px]">Destination City</label>
                  <div className="relative">
                    <input
                      type="text"
                      value={stayCity}
                      onChange={(e) => setStayCity(e.target.value)}
                      placeholder="e.g. Đà Nẵng, Hà Nội"
                      className="w-full bg-slate-50 border border-cardBorder rounded-xl py-3 pl-10 pr-3 text-sm focus:outline-none"
                    />
                    <MapPin className="absolute left-3 top-3 h-4 w-4 text-accentPurple" />
                  </div>
                </div>
                <div className="space-y-1.5">
                  <label className="text-mutedGray font-semibold uppercase text-[10px]">Guests</label>
                  <input
                    type="number"
                    min={1}
                    value={2}
                    disabled
                    className="w-full bg-slate-50 border border-cardBorder rounded-xl p-3 text-sm"
                  />
                </div>
                <button
                  type="button"
                  onClick={fetchBaseData}
                  className="py-3.5 bg-accentPurple hover:bg-accentPink text-white font-bold text-xs rounded-xl transition-all shadow-md shadow-accentPurple/20 flex items-center justify-center space-x-1.5"
                >
                  <Search className="h-4 w-4" />
                  <span>Update Search</span>
                </button>
              </form>
            </div>

            {/* Stays Grid */}
            {loading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 pt-4 max-w-6xl mx-auto">
                {[1, 2, 3].map((n) => (
                  <div key={n} className="bg-white border border-cardBorder rounded-2xl h-[320px] animate-pulse" />
                ))}
              </div>
            ) : filteredHotels.length === 0 ? (
              <div className="text-center py-16 bg-white border border-cardBorder rounded-2xl max-w-4xl mx-auto">
                <p className="text-xs text-mutedGray">No luxury hotels matching your query. Please try searching 'Đà Nẵng'.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 max-w-6xl mx-auto">
                {filteredHotels.map((hotel) => (
                  <div 
                    key={hotel._id} 
                    className="bg-white border border-cardBorder rounded-2xl overflow-hidden group shadow-sm flex flex-col justify-between hover:border-cardBorder/90 transition-all duration-300"
                  >
                    <div className="h-[180px] relative overflow-hidden bg-slate-100">
                      <img
                        src={hotel.images?.[0] || 'https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=800&auto=format&fit=crop&q=60'}
                        alt={hotel.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                      <div className="absolute top-4 left-4 bg-accentPurple text-white px-2.5 py-1 rounded-lg text-[10px] font-bold shadow-md">
                        ${hotel.pricePerNight} <span className="font-normal opacity-80">/ night</span>
                      </div>
                      <div className="absolute bottom-4 right-4 bg-white/95 backdrop-blur-sm px-2 py-0.5 rounded flex items-center text-yellow-500 text-[10px] font-bold shadow-sm">
                        <Star className="h-3 w-3 fill-yellow-500 mr-0.5" />
                        <span>{hotel.rating}</span>
                      </div>
                    </div>

                    <div className="p-5 space-y-3.5 flex-grow flex flex-col justify-between">
                      <div className="space-y-1.5">
                        <h3 className="font-bold text-sm text-textPrimary font-display line-clamp-1">{hotel.name}</h3>
                        <div className="flex items-center text-[10px] text-mutedGray space-x-1">
                          <MapPin className="h-3 w-3 text-accentPurple shrink-0" />
                          <span className="line-clamp-1">{hotel.address}</span>
                        </div>
                        <p className="text-[11px] text-mutedGray line-clamp-2 pt-1 leading-relaxed">{hotel.description}</p>
                        
                        {/* Amenities */}
                        <div className="flex flex-wrap gap-1 pt-2">
                          {hotel.amenities?.slice(0, 3).map((am: string, index: number) => (
                            <span key={index} className="bg-slate-50 text-slate-500 text-[9px] px-2 py-0.5 rounded font-medium border border-cardBorder">
                              {am}
                            </span>
                          ))}
                        </div>
                      </div>

                      <div className="pt-3 border-t border-cardBorder flex justify-between items-center">
                        <span className="text-[9px] text-mutedGray">Verified lodging</span>
                        <Link
                          href={`/explore/hotels/${hotel._id}`}
                          className="px-4 py-2 bg-accentPurple text-white font-bold text-[10px] rounded-xl hover:bg-accentPink transition-all shadow-sm"
                        >
                          Book Stay
                        </Link>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ================= BUSES TAB ================= */}
        {activeTab === 'buses' && (
          <div className="space-y-6 animate-fade-in text-left max-w-5xl mx-auto">
            
            {/* Buses Search Form */}
            <div className="bg-white border border-cardBorder p-6 rounded-2xl shadow-sm">
              <form 
                onSubmit={(e) => {
                  e.preventDefault();
                  fetchBusResults();
                }}
                className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end text-xs"
              >
                <div className="space-y-1.5">
                  <label className="text-mutedGray font-semibold uppercase text-[10px]">Điểm xuất phát (Origin)</label>
                  <input
                    type="text"
                    value={origin}
                    onChange={(e) => setOrigin(e.target.value)}
                    className="w-full bg-slate-50 border border-cardBorder rounded-xl p-3 text-sm focus:outline-none"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-mutedGray font-semibold uppercase text-[10px]">Điểm đến (Destination)</label>
                  <input
                    type="text"
                    value={destination}
                    onChange={(e) => setDestination(e.target.value)}
                    className="w-full bg-slate-50 border border-cardBorder rounded-xl p-3 text-sm focus:outline-none"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-mutedGray font-semibold uppercase text-[10px]">Hạng xe (Class Type)</label>
                  <select
                    value={classType}
                    onChange={(e) => setClassType(e.target.value)}
                    className="w-full bg-slate-50 border border-cardBorder rounded-xl p-3 text-sm focus:outline-none"
                  >
                    <option value="All">Tất cả hạng xe</option>
                    <option value="Giường nằm">Giường nằm 40 chỗ</option>
                    <option value="VIP">Limousine VIP</option>
                    <option value="Massage">Ghế Massage</option>
                  </select>
                </div>
                <button
                  type="submit"
                  className="py-3.5 bg-accentPurple hover:bg-accentPink text-white font-bold text-xs rounded-xl transition-all shadow-md shadow-accentPurple/20 flex items-center justify-center space-x-1.5"
                >
                  <Search className="h-4 w-4" />
                  <span>Tìm vé xe khách</span>
                </button>
              </form>
            </div>

            {/* Buses Listings */}
            {loading ? (
              <div className="space-y-4">
                {[1, 2].map((n) => (
                  <div key={n} className="h-28 bg-white border border-cardBorder rounded-2xl animate-pulse" />
                ))}
              </div>
            ) : buses.length === 0 ? (
              <div className="bg-white border border-cardBorder p-12 rounded-2xl text-center text-mutedGray">
                Không tìm thấy chuyến xe nào phù hợp. Thử tìm "Sài Gòn" đi "Đà Lạt" hoặc "Hà Nội" đi "Sa Pa".
              </div>
            ) : (
              <div className="space-y-4">
                {buses
                  .filter(b => classType === 'All' || b.classType.toLowerCase().includes(classType.toLowerCase()) || (classType === 'VIP' && b.classType.toLowerCase().includes('vip')) || (classType === 'Massage' && b.classType.toLowerCase().includes('massage')))
                  .map((bus) => {
                    const diff = new Date(bus.arrivalTime).getTime() - new Date(bus.departureTime).getTime();
                    const hours = Math.floor(diff / (1000 * 60 * 60));
                    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
                    const durationString = `${hours}h${minutes > 0 ? ' ' + minutes + 'm' : ''}`;

                    return (
                      <div 
                        key={bus._id} 
                        className="bg-white border border-cardBorder p-5 rounded-2xl shadow-sm hover:border-accentPurple/50 transition-all flex flex-col sm:flex-row items-center justify-between gap-6"
                      >
                        {/* Bus Operator info */}
                        <div className="flex items-center space-x-4 shrink-0 w-full sm:w-[240px]">
                          <div className="p-3 bg-accentPurple/10 text-accentPurple rounded-xl">
                            <Bus className="h-6 w-6" />
                          </div>
                          <div>
                            <h4 className="font-extrabold text-sm text-textPrimary font-display">{bus.operator}</h4>
                            <span className="text-[9px] text-mutedGray font-mono">{bus.busNumber} • {bus.classType}</span>
                            <div className="flex items-center text-yellow-500 text-[10px] font-bold mt-0.5">
                              <Star className="h-3 w-3 fill-yellow-500 mr-0.5" />
                              <span>{bus.rating || 4.5}</span>
                            </div>
                          </div>
                        </div>

                        {/* Timeline */}
                        <div className="flex items-center space-x-6 flex-grow justify-center">
                          <div className="text-right">
                            <p className="font-bold text-sm text-textPrimary">
                              {new Date(bus.departureTime).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })}
                            </p>
                            <span className="text-[9px] text-mutedGray font-bold uppercase">{bus.origin}</span>
                          </div>

                          <div className="flex flex-col items-center shrink-0">
                            <span className="text-[8px] text-mutedGray font-medium">Trực tiếp</span>
                            <div className="flex items-center space-x-1 py-1">
                              <div className="w-1.5 h-1.5 bg-slate-300 rounded-full" />
                              <div className="w-16 border-t border-cardBorder border-dashed" />
                              <div className="w-1.5 h-1.5 bg-slate-300 rounded-full" />
                            </div>
                            <span className="text-[8px] text-accentPurple font-bold">{durationString}</span>
                          </div>

                          <div>
                            <p className="font-bold text-sm text-textPrimary">
                              {new Date(bus.arrivalTime).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })}
                            </p>
                            <span className="text-[9px] text-mutedGray font-bold uppercase">{bus.destination}</span>
                          </div>
                        </div>

                        {/* Pricing */}
                        <div className="flex flex-col items-center sm:items-end gap-1.5 shrink-0">
                          <div>
                            <span className="text-[8px] text-mutedGray text-right block">Giá vé từ</span>
                            <p className="font-extrabold text-sm text-green-600">{formatPrice(bus.price)}</p>
                            <span className="text-[8px] text-red-500 font-semibold block text-right">Còn {bus.seatsAvailable} chỗ</span>
                          </div>
                          <Link
                            href={`/buses/checkout?busId=${bus._id}`}
                            className="px-5 py-2.5 bg-accentPurple hover:bg-accentPink text-white rounded-xl font-bold text-[10px] shadow-sm transition-all"
                          >
                            Chọn vé
                          </Link>
                        </div>

                      </div>
                    );
                  })}
              </div>
            )}
          </div>
        )}

        {/* ================= ATTRACTIONS TAB ================= */}
        {activeTab === 'attractions' && (
          <div className="space-y-6 animate-fade-in text-left max-w-6xl mx-auto">
            
            {/* Category Tags */}
            <div className="flex flex-wrap items-center gap-2 justify-center">
              {categories.map((cat) => (
                <button
                  key={cat.key}
                  onClick={() => setSelectedCategory(cat.key)}
                  className={`px-4 py-2 rounded-full text-[10px] font-semibold border transition-all ${
                    selectedCategory === cat.key
                      ? 'bg-accentPurple border-accentPurple text-white shadow-sm'
                      : 'bg-white border-cardBorder text-mutedGray hover:text-textPrimary hover:bg-slate-50'
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>

            {/* Grid */}
            {loading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 pt-4">
                {[1, 2, 3].map((n) => (
                  <div key={n} className="bg-white border border-cardBorder rounded-2xl h-[320px] animate-pulse" />
                ))}
              </div>
            ) : filteredLocations.length === 0 ? (
              <div className="text-center py-16 bg-white border border-cardBorder rounded-2xl max-w-4xl mx-auto">
                <p className="text-xs text-mutedGray">No attractions found for this filter category.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredLocations.map((loc) => {
                  const isSaved = savedPlaces.some((sp: any) => sp._id === loc._id);
                  return (
                    <div 
                      key={loc._id} 
                      className="bg-white border border-cardBorder rounded-2xl overflow-hidden group shadow-sm flex flex-col justify-between hover:border-cardBorder/90 transition-all duration-300"
                    >
                      <div className="h-[180px] relative overflow-hidden bg-slate-100">
                        <img
                          src={loc.images?.[0] || 'https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=800&auto=format&fit=crop&q=60'}
                          alt={loc.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                        
                        {/* Wishlist toggle */}
                        <button
                          onClick={() => handleSaveToggle(loc._id)}
                          className={`absolute top-4 right-4 p-2 rounded-full backdrop-blur-md transition-all ${
                            isSaved ? 'bg-accentPurple text-white' : 'bg-white/70 text-textPrimary hover:bg-white'
                          }`}
                        >
                          <Heart className={`h-4 w-4 ${isSaved ? 'fill-white' : ''}`} />
                        </button>

                        <span className="absolute bottom-4 left-4 text-[9px] font-bold tracking-wider text-white uppercase bg-black/60 px-2 py-1 rounded">
                          {loc.category}
                        </span>
                      </div>

                      <div className="p-5 space-y-3.5 flex-grow flex flex-col justify-between">
                        <div className="space-y-1.5">
                          <div className="flex items-center justify-between">
                            <h3 className="font-bold text-sm text-textPrimary font-display line-clamp-1">{loc.title}</h3>
                            <div className="flex items-center text-yellow-500 text-xs font-bold shrink-0">
                              <Star className="h-3.5 w-3.5 fill-yellow-500 mr-0.5" />
                              <span>{loc.rating}</span>
                            </div>
                          </div>
                          <div className="flex items-center text-[10px] text-mutedGray space-x-1">
                            <MapPin className="h-3 w-3 text-accentPurple shrink-0" />
                            <span>{loc.city}, {loc.country}</span>
                          </div>
                          <p className="text-[11px] text-mutedGray line-clamp-2 pt-1 leading-relaxed">{loc.description}</p>
                        </div>

                        <div className="pt-3 border-t border-cardBorder flex justify-between items-center">
                          <span className="text-[9px] text-mutedGray">{loc.reviewsCount || 0} reviews</span>
                          <Link
                            href={`/explore/${loc._id}`}
                            className="inline-flex items-center text-[10px] font-bold text-accentPurple hover:text-accentPink transition-colors"
                          >
                            <span>Book Tickets</span>
                            <Compass className="h-3.5 w-3.5 ml-1" />
                          </Link>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

      </div>
    </div>
  );
}

export default function BookingHub() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center bg-slate-50 mt-16">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-accentPurple" />
      </div>
    }>
      <BookingHubContent />
    </Suspense>
  );
}
