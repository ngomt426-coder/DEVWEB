'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Plus, Calendar, MapPin, ArrowRight, Trash2, X, PlusCircle } from 'lucide-react';
import axios from 'axios';

export default function TripDashboard() {
  const router = useRouter();
  const [trips, setTrips] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newStartDate, setNewStartDate] = useState('');
  const [newEndDate, setNewEndDate] = useState('');
  const [newCoverImage, setNewCoverImage] = useState('');

  useEffect(() => {
    fetchTrips();
  }, []);

  const fetchTrips = async () => {
    const token = localStorage.getItem('tripla_token');
    if (!token) {
      setLoading(false);
      return;
    }

    try {
      const res = await axios.get('/api/trips', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setTrips(res.data);
      setLoading(false);
    } catch (err) {
      console.error(err);
      setLoading(false);
    }
  };

  const handleCreateTrip = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle || !newStartDate || !newEndDate) return;

    const token = localStorage.getItem('tripla_token');
    if (!token) return;

    try {
      const res = await axios.post('/api/trips', {
        title: newTitle,
        startDate: newStartDate,
        endDate: newEndDate,
        coverImage: newCoverImage || undefined
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });

      setShowCreateModal(false);
      // Redirect to newly created workspace
      router.push(`/trips/${res.data._id}`);
    } catch (err) {
      console.error('Failed to create trip', err);
    }
  };

  const handleDeleteTrip = async (id: string, e: React.MouseEvent) => {
    e.preventDefault(); // Don't trigger link redirect
    const confirmDelete = confirm('Are you sure you want to delete this trip plan?');
    if (!confirmDelete) return;

    const token = localStorage.getItem('tripla_token');
    if (!token) return;

    try {
      await axios.delete(`/api/trips/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setTrips(trips.filter(t => t._id !== id));
    } catch (err) {
      console.error(err);
    }
  };

  const formatDateRange = (startStr: string, endStr: string) => {
    const start = new Date(startStr);
    const end = new Date(endStr);
    return `${start.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })} - ${end.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}`;
  };

  const getTripDuration = (startStr: string, endStr: string) => {
    const start = new Date(startStr);
    const end = new Date(endStr);
    const diff = Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)) + 1;
    return `${diff} ${diff === 1 ? 'day' : 'days'}`;
  };

  // Group Trips
  const now = new Date();
  const upcomingTrips = trips.filter(t => new Date(t.startDate) >= now);
  const pastTrips = trips.filter(t => new Date(t.endDate) < now);

  const token = typeof window !== 'undefined' ? localStorage.getItem('tripla_token') : null;
  if (!token && !loading) {
    return (
      <div className="relative min-h-[calc(100vh-64px)] flex items-center justify-center py-10 px-4 bg-slate-50 mt-16 text-textPrimary">
        <div className="max-w-md w-full bg-white border border-cardBorder rounded-3xl p-8 text-center shadow-lg space-y-6">
          <div className="p-4 bg-accentPurple/10 text-accentPurple rounded-full w-16 h-16 flex items-center justify-center mx-auto">
            <Calendar className="h-8 w-8" />
          </div>
          <h2 className="text-2xl font-extrabold font-display">Itinerary Planner</h2>
          <p className="text-xs text-mutedGray leading-relaxed">
            Create custom travel plans, manage daily itineraries, collaborate with friends, and view routes on the interactive map.
          </p>
          <div className="flex flex-col space-y-3 pt-2">
            <Link
              href="/login"
              className="py-3 bg-gradient-to-r from-accentPurple to-accentPink text-white font-bold text-xs rounded-xl shadow-md hover:opacity-90 transition-opacity text-center animate-pulse"
            >
              Log In to Start Planning
            </Link>
            <Link
              href="/register"
              className="py-3 bg-slate-50 border border-cardBorder text-textPrimary hover:bg-slate-100 font-bold text-xs rounded-xl transition-colors text-center"
            >
              Sign Up
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="relative min-h-[calc(100vh-64px)] py-10 px-4 sm:px-6 lg:px-8">
      
      {/* Background Gradients */}
      <div className="absolute top-[10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-accentPurple/5 blur-[100px] pointer-events-none" />
      <div className="absolute bottom-[10%] right-[-10%] w-[40%] h-[40%] rounded-full bg-accentPink/5 blur-[100px] pointer-events-none" />

      <div className="max-w-7xl mx-auto space-y-10 relative z-10">
        
        {/* Header Banner */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl sm:text-4xl font-extrabold font-display">My Vacations</h1>
            <p className="text-sm text-mutedGray mt-1">
              Select or generate a trip timeline workspace. Manage days, routes, and itineraries.
            </p>
          </div>
          <button
            onClick={() => setShowCreateModal(true)}
            className="w-full sm:w-auto inline-flex items-center justify-center space-x-2 px-5 py-3 rounded-xl bg-gradient-to-r from-accentPurple to-accentPink text-white text-xs font-bold hover:opacity-90 shadow-md shadow-accentPurple/25 transition-all"
          >
            <Plus className="h-4 w-4" />
            <span>Create New Plan</span>
          </button>
        </div>

        {loading ? (
          <div className="flex flex-col items-center justify-center py-20">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-accentPurple" />
            <p className="text-xs text-mutedGray mt-2">Loading Trips...</p>
          </div>
        ) : (
          <div className="space-y-10">
            
            {/* Upcoming Trips */}
            <div className="space-y-4 text-left">
              <h2 className="text-lg font-bold font-display text-white border-l-4 border-accentPurple pl-3">Upcoming Trips</h2>
              {upcomingTrips.length === 0 ? (
                <div className="text-center py-10 bg-white/5 border border-cardBorder rounded-2xl">
                  <p className="text-xs text-mutedGray">No upcoming trips scheduled. Click "Create New Plan" to start planning!</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {upcomingTrips.map((trip) => {
                    // Count total places in itinerary
                    const totalPlaces = trip.itinerary.reduce((sum: number, day: any) => sum + day.items.length, 0);

                    return (
                      <Link 
                        key={trip._id} 
                        href={`/trips/${trip._id}`}
                        className="glass-card rounded-2xl overflow-hidden border border-cardBorder block group relative"
                      >
                        <div className="h-[180px] relative">
                          <img
                            src={trip.coverImage}
                            alt={trip.title}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />
                          
                          {/* Duration Badge */}
                          <div className="absolute top-4 left-4 bg-black/60 backdrop-blur-sm border border-white/10 px-3 py-1 rounded-lg text-[10px] font-bold">
                            {getTripDuration(trip.startDate, trip.endDate)}
                          </div>

                          {/* Delete Trip button */}
                          <button
                            onClick={(e) => handleDeleteTrip(trip._id, e)}
                            className="absolute top-4 right-4 p-2 bg-black/60 hover:bg-red-500 text-white rounded-lg border border-white/10 backdrop-blur-sm transition-all"
                            title="Delete Trip"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>

                          {/* Title Overlay */}
                          <div className="absolute bottom-4 left-4 right-4 text-left">
                            <h3 className="font-bold text-white text-base leading-tight font-display">{trip.title}</h3>
                          </div>
                        </div>

                        <div className="p-4 flex items-center justify-between text-xs text-mutedGray">
                          <div className="flex items-center space-x-1.5">
                            <Calendar className="h-4 w-4 text-accentPurple" />
                            <span>{formatDateRange(trip.startDate, trip.endDate)}</span>
                          </div>
                          <div className="flex items-center space-x-1">
                            <MapPin className="h-4 w-4 text-accentPink" />
                            <span>{totalPlaces} stops planned</span>
                          </div>
                        </div>
                      </Link>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Past Trips */}
            {pastTrips.length > 0 && (
              <div className="space-y-4 text-left">
                <h2 className="text-lg font-bold font-display text-white border-l-4 border-accentPink pl-3">Past Trips</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {pastTrips.map((trip) => {
                    const totalPlaces = trip.itinerary.reduce((sum: number, day: any) => sum + day.items.length, 0);

                    return (
                      <Link 
                        key={trip._id} 
                        href={`/trips/${trip._id}`}
                        className="glass-card rounded-2xl overflow-hidden border border-cardBorder opacity-80 hover:opacity-100 block group relative"
                      >
                        <div className="h-[160px] relative">
                          <img
                            src={trip.coverImage}
                            alt={trip.title}
                            className="w-full h-full object-cover"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent" />
                          
                          <button
                            onClick={(e) => handleDeleteTrip(trip._id, e)}
                            className="absolute top-4 right-4 p-2 bg-black/60 hover:bg-red-500 text-white rounded-lg border border-white/10 backdrop-blur-sm transition-all"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>

                          <div className="absolute bottom-4 left-4 right-4 text-left">
                            <h3 className="font-bold text-white text-base leading-tight font-display">{trip.title}</h3>
                          </div>
                        </div>

                        <div className="p-4 flex items-center justify-between text-xs text-mutedGray">
                          <div className="flex items-center space-x-1.5">
                            <Calendar className="h-4 w-4 text-accentPurple" />
                            <span>{formatDateRange(trip.startDate, trip.endDate)}</span>
                          </div>
                          <span>{totalPlaces} stops</span>
                        </div>
                      </Link>
                    );
                  })}
                </div>
              </div>
            )}

          </div>
        )}

      </div>

      {/* MODAL: Create New Trip Plan */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-[2000] p-4 backdrop-blur-sm">
          <div className="glass-panel max-w-md w-full p-6 rounded-3xl border border-cardBorder animate-slide-up">
            
            <div className="flex justify-between items-center border-b border-cardBorder pb-3">
              <h3 className="font-bold text-lg text-white font-display">Create Travel Plan</h3>
              <button onClick={() => setShowCreateModal(false)}>
                <X className="h-4 w-4 text-mutedGray hover:text-white" />
              </button>
            </div>

            <form onSubmit={handleCreateTrip} className="py-4 space-y-4 text-left text-xs">
              
              {/* Trip Title */}
              <div>
                <label className="block text-mutedGray font-semibold mb-1.5 uppercase tracking-wider text-[10px]">
                  Trip Name / Title
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Da Nang Adventure Trip ☀️"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  className="w-full bg-black/60 border border-cardBorder rounded-xl p-3 text-sm text-white placeholder-mutedGray focus:outline-none focus:border-accentPurple"
                />
              </div>

              {/* Start & End Dates */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-mutedGray font-semibold mb-1.5 uppercase tracking-wider text-[10px]">
                    Start Date
                  </label>
                  <input
                    type="date"
                    required
                    value={newStartDate}
                    onChange={(e) => setNewStartDate(e.target.value)}
                    className="w-full bg-black/60 border border-cardBorder rounded-xl p-3 text-sm text-white focus:outline-none focus:border-accentPurple"
                  />
                </div>
                <div>
                  <label className="block text-mutedGray font-semibold mb-1.5 uppercase tracking-wider text-[10px]">
                    End Date
                  </label>
                  <input
                    type="date"
                    required
                    value={newEndDate}
                    onChange={(e) => setNewEndDate(e.target.value)}
                    className="w-full bg-black/60 border border-cardBorder rounded-xl p-3 text-sm text-white focus:outline-none focus:border-accentPurple"
                  />
                </div>
              </div>

              {/* Cover Image URL */}
              <div>
                <label className="block text-mutedGray font-semibold mb-1.5 uppercase tracking-wider text-[10px]">
                  Cover Image URL (Optional)
                </label>
                <input
                  type="text"
                  placeholder="https://images.unsplash.com/..."
                  value={newCoverImage}
                  onChange={(e) => setNewCoverImage(e.target.value)}
                  className="w-full bg-black/60 border border-cardBorder rounded-xl p-3 text-sm text-white placeholder-mutedGray focus:outline-none focus:border-accentPurple"
                />
              </div>

              <div className="pt-4">
                <button
                  type="submit"
                  className="w-full py-3.5 bg-gradient-to-r from-accentPurple to-accentPink text-white text-sm font-bold rounded-xl hover:opacity-90 shadow-lg shadow-accentPurple/25 transition-all"
                >
                  Create Plan and Open Workspace
                </button>
              </div>

            </form>

          </div>
        </div>
      )}

    </div>
  );
}
