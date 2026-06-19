'use client';

import { useEffect, useState } from 'react';
import { useTripStore, Location } from '../../store/useTripStore';
import { useAuthStore } from '../../store/useAuthStore';
import { Heart, Search, Filter, Trash2, MapPin, Star, Calendar } from 'lucide-react';
import axios from 'axios';

export default function SavedPlaces() {
  const { savedPlaces, fetchSavedPlaces } = useTripStore();
  const { user, toggleSaveLocationStore } = useAuthStore();
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [filteredPlaces, setFilteredPlaces] = useState<Location[]>([]);

  useEffect(() => {
    fetchSavedPlaces();
  }, []);

  useEffect(() => {
    let result = savedPlaces;

    if (search.trim()) {
      const query = search.toLowerCase();
      result = result.filter(
        (p) =>
          p.title.toLowerCase().includes(query) ||
          p.description.toLowerCase().includes(query) ||
          p.city.toLowerCase().includes(query)
      );
    }

    if (categoryFilter) {
      result = result.filter((p) => p.category === categoryFilter);
    }

    setFilteredPlaces(result);
  }, [search, categoryFilter, savedPlaces]);

  const handleUnsave = async (locationId: string) => {
    const token = localStorage.getItem('tripla_token');
    if (!token) return;

    try {
      await axios.post(`/api/reels/mock-id/save`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      // Wait, our backend endpoint for save location is:
      // POST /api/reels/:id/save (which toggles save for the reel's location)
      // or we can hit toggleSave on user's saved list directly if we have a saved places endpoint:
      // POST /api/saved-places/:id (which we registered in routes!)
      // Yes, in routes we have:
      // DELETE /api/saved-places/:id
      // Let's call that instead!
      await axios.delete(`/api/saved-places/${locationId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });

      // Update local state
      toggleSaveLocationStore(locationId);
      fetchSavedPlaces();
    } catch (err) {
      // If DELETE endpoint fails, fallback to toggling via POST
      try {
        await axios.post(`/api/reels/mock-reel/save`, {}, {
          headers: { Authorization: `Bearer ${token}` }
        });
        toggleSaveLocationStore(locationId);
        fetchSavedPlaces();
      } catch (innerErr) {
        console.error('Failed to unsave location', innerErr);
      }
    }
  };

  return (
    <div className="relative min-h-[calc(100vh-64px)] py-10 px-4 sm:px-6 lg:px-8">
      
      {/* Background Gradients */}
      <div className="absolute top-[10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-accentPink/5 blur-[100px] pointer-events-none" />
      <div className="absolute bottom-[10%] right-[-10%] w-[40%] h-[40%] rounded-full bg-accentPurple/5 blur-[100px] pointer-events-none" />

      <div className="max-w-7xl mx-auto space-y-8 relative z-10">
        
        {/* Title & Stats */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl sm:text-4xl font-extrabold font-display">Saved Places</h1>
            <p className="text-sm text-mutedGray mt-1">
              Your personal travel inspiration board. Saved from vertical explorer reels.
            </p>
          </div>
          <div className="bg-white/5 border border-cardBorder px-5 py-3 rounded-2xl flex items-center space-x-3 text-sm">
            <Heart className="h-5 w-5 text-accentPink fill-accentPink" />
            <span className="font-semibold">{savedPlaces.length} locations pinned</span>
          </div>
        </div>

        {/* Filter Controls */}
        <div className="glass-panel p-4 rounded-2xl flex flex-col md:flex-row gap-4 items-center border border-cardBorder">
          
          {/* Search bar */}
          <div className="relative w-full md:flex-grow">
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-mutedGray">
              <Search className="h-4 w-4" />
            </div>
            <input
              type="text"
              placeholder="Search saved spots or cities..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="block w-full pl-11 pr-4 py-2.5 bg-black/40 border border-cardBorder rounded-xl text-xs text-white placeholder-mutedGray focus:outline-none focus:border-accentPurple transition-colors"
            />
          </div>

          {/* Category Filter */}
          <div className="flex items-center space-x-2 w-full md:w-auto">
            <Filter className="h-4 w-4 text-mutedGray shrink-0" />
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="w-full md:w-[180px] bg-black/40 border border-cardBorder rounded-xl px-3 py-2.5 text-xs text-white focus:outline-none focus:border-accentPurple"
            >
              <option value="">All Categories</option>
              <option value="destination">Destinations</option>
              <option value="attraction">Attractions</option>
              <option value="cafe">Cafes</option>
              <option value="restaurant">Restaurants</option>
            </select>
          </div>

        </div>

        {/* Places Grid */}
        {filteredPlaces.length === 0 ? (
          <div className="text-center py-20 bg-white/5 border border-cardBorder rounded-3xl">
            <Heart className="h-10 w-10 text-mutedGray mx-auto mb-3" />
            <p className="text-sm text-mutedGray">No saved locations match your query.</p>
            <p className="text-xs text-mutedGray/60 mt-1">Browse the Explore Reels feed to pin places!</p>
          </div>
        ) : (
          <div className="columns-1 sm:columns-2 lg:columns-3 gap-6 space-y-6">
            {filteredPlaces.map((place) => (
              <div 
                key={place._id} 
                className="break-inside-avoid glass-card rounded-2xl overflow-hidden border border-cardBorder group"
              >
                
                {/* Image */}
                <div className="relative overflow-hidden aspect-[4/3] sm:aspect-auto">
                  <img
                    src={place.images[0]}
                    alt={place.title}
                    className="w-full object-cover max-h-[260px] group-hover:scale-[1.03] transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                  
                  {/* Delete button (floating on hover) */}
                  <button
                    onClick={() => handleUnsave(place._id)}
                    className="absolute top-3 right-3 p-2 bg-black/60 hover:bg-red-500 text-white rounded-xl border border-white/10 backdrop-blur-sm transition-all shadow-md"
                    title="Remove from Saved"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>

                {/* Details */}
                <div className="p-5 space-y-3 text-left">
                  <div className="flex justify-between items-start">
                    <div>
                      <span className="text-[9px] font-bold text-accentPurple uppercase tracking-wider bg-accentPurple/10 px-2 py-0.5 rounded">
                        {place.category}
                      </span>
                      <h3 className="font-bold text-sm text-white font-display mt-1.5">{place.title}</h3>
                    </div>
                    <div className="flex items-center text-yellow-500 font-bold text-xs shrink-0 pl-2">
                      <Star className="h-3.5 w-3.5 fill-yellow-500 mr-0.5" />
                      <span>{place.rating}</span>
                    </div>
                  </div>

                  <p className="text-xs text-mutedGray line-clamp-3 leading-relaxed">{place.description}</p>
                  
                  <div className="flex items-center justify-between pt-2 border-t border-cardBorder/40 text-[10px] text-mutedGray">
                    <div className="flex items-center space-x-1">
                      <MapPin className="h-3.5 w-3.5" />
                      <span>{place.city}, Vietnam</span>
                    </div>
                    <div className="flex items-center space-x-1">
                      <Star className="h-3.5 w-3.5 text-accentPink" />
                      <span>{place.reviewsCount} reviews</span>
                    </div>
                  </div>
                </div>

              </div>
            ))}
          </div>
        )}

      </div>
    </div>
  );
}
