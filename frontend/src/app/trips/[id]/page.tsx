'use client';

import { useEffect, useState, useRef } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useTripStore, Location, TripItem, TripDay } from '../../../store/useTripStore';
import MapComponent from '../../../components/map/MapComponent';
import { Trash2, Plus, Calendar, MapPin, ArrowLeft, Clock, FileText, ChevronRight, Layout, Info, Users, DollarSign, UserPlus } from 'lucide-react';
import Link from 'next/link';
import axios from 'axios';


export default function TripWorkspace() {
  const { id } = useParams();
  const router = useRouter();
  const { 
    activeTrip, 
    savedPlaces, 
    loading, 
    fetchTrip, 
    fetchSavedPlaces, 
    addLocationToItinerary, 
    removeLocationFromItinerary,
    moveItineraryItem,
    selectedPlacesForComparison,
    toggleSelectPlaceForComparison,
    clearComparisonList
  } = useTripStore();

  const [activeDayIdx, setActiveDayIdx] = useState(0);
  const [editingNotesId, setEditingNotesId] = useState<string | null>(null);
  const [tempNotes, setTempNotes] = useState('');

  const [collaboratorEmail, setCollaboratorEmail] = useState('');
  const [expenseDesc, setExpenseDesc] = useState('');
  const [expenseAmount, setExpenseAmount] = useState('');
  const [isInviting, setIsInviting] = useState(false);
  const [isAddingExpense, setIsAddingExpense] = useState(false);

  const scrollContainerRef = useRef<HTMLDivElement>(null);

  // Drag-to-resize timeline items state and handlers
  const [resizingItemId, setResizingItemId] = useState<string | null>(null);
  const [resizingEndTime, setResizingEndTime] = useState<string>('');

  const handleResizeStart = (e: React.MouseEvent, item: TripItem) => {
    e.preventDefault();
    e.stopPropagation();

    const startY = e.clientY;
    const [startH, startM] = item.startTime.split(':').map(Number);
    const [endH, endM] = item.endTime.split(':').map(Number);
    const initialEndVal = endH + endM / 60;
    const initialStartVal = startH + startM / 60;

    let currentEndTime = item.endTime;
    setResizingItemId(item._id);
    setResizingEndTime(item.endTime);

    const handleMouseMove = (moveEvent: MouseEvent) => {
      const deltaY = moveEvent.clientY - startY;
      const deltaHours = deltaY / 60; // 60px per hour
      let newEndVal = initialEndVal + deltaHours;

      // Round to nearest 15 mins (0.25 hour)
      newEndVal = Math.round(newEndVal * 4) / 4;

      // Bounds: min 30 minutes, max 24:00
      if (newEndVal < initialStartVal + 0.5) {
        newEndVal = initialStartVal + 0.5;
      }
      if (newEndVal > 24) {
        newEndVal = 24;
      }

      const newEndHour = Math.floor(newEndVal);
      const newEndMin = Math.round((newEndVal - newEndHour) * 60);
      const formattedEndTime = `${String(newEndHour === 24 ? 23 : newEndHour).padStart(2, '0')}:${String(newEndHour === 24 ? 59 : newEndMin).padStart(2, '0')}`;

      currentEndTime = formattedEndTime;
      setResizingEndTime(formattedEndTime);
    };

    const handleMouseUp = () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);

      if (activeDay) {
        handleUpdateTime(activeDay._id, item._id, item.startTime, currentEndTime);
      }
      setResizingItemId(null);
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);
  };

  const getPeriodFromTime = (time: string): 'morning' | 'afternoon' | 'evening' => {
    const hour = parseInt(time.split(':')[0], 10);
    if (hour < 12) return 'morning';
    if (hour < 18) return 'afternoon';
    return 'evening';
  };

  const getPosition = (startTime: string, endTime: string) => {
    const parseTime = (time: string) => {
      const [h, m] = (time || '09:00').split(':').map(Number);
      return h + m / 60;
    };
    const start = parseTime(startTime);
    const end = parseTime(endTime);
    const duration = Math.max(0.75, end - start);
    
    const hourHeight = 60;
    const top = start * hourHeight;
    const height = duration * hourHeight;
    return { top, height };
  };

  const getOverlappingStyle = (item: TripItem, allItems: TripItem[]) => {
    const parseTime = (time: string) => {
      const [h, m] = (time || '09:00').split(':').map(Number);
      return h + m / 60;
    };
    const start = parseTime(item.startTime);
    const end = parseTime(item.endTime);
    
    const overlaps = allItems.filter(other => {
      if (other._id === item._id) return false;
      const oStart = parseTime(other.startTime);
      const oEnd = parseTime(other.endTime);
      return (start < oEnd && end > oStart);
    });
    
    if (overlaps.length === 0) {
      return { left: '0%', width: '100%' };
    }
    
    const sorted = [item, ...overlaps].sort((a, b) => {
      const diff = parseTime(a.startTime) - parseTime(b.startTime);
      return diff !== 0 ? diff : a._id.localeCompare(b._id);
    });
    
    const index = sorted.indexOf(item);
    const width = 100 / sorted.length;
    const left = index * width;
    
    return {
      left: `${left}%`,
      width: `${width - 2}%`
    };
  };

  const handleUpdateTime = (dayId: string, itemId: string, newStartTime: string, newEndTime: string) => {
    if (!activeTrip) return;
    const period = getPeriodFromTime(newStartTime);
    const updatedItinerary = activeTrip.itinerary.map(day => {
      if (day._id === dayId) {
        return {
          ...day,
          items: day.items.map(item => {
            if (item._id === itemId) {
              return {
                ...item,
                period,
                startTime: newStartTime,
                endTime: newEndTime
              };
            }
            return item;
          })
        };
      }
      return day;
    });
    useTripStore.setState({ activeTrip: { ...activeTrip, itinerary: updatedItinerary } });
    useTripStore.getState().saveItinerary();
  };

  const handleDropOnTime = (e: React.DragEvent, destDayId: string, destHour: number) => {
    e.preventDefault();
    if (!activeTrip) return;
    try {
      const data = JSON.parse(e.dataTransfer.getData('application/json'));
      const formattedHour = `${String(destHour).padStart(2, '0')}:00`;
      const formattedEndHour = `${String(Math.min(23, destHour + 1)).padStart(2, '0')}:30`;
      const period = getPeriodFromTime(formattedHour);
      
      if (data.type === 'sidebar') {
        const newItem: TripItem = {
          _id: `temp-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
          locationId: data.location,
          period,
          startTime: formattedHour,
          endTime: formattedEndHour,
          notes: ''
        };
        const updatedItinerary = activeTrip.itinerary.map(day => {
          if (day._id === destDayId) {
            return {
              ...day,
              items: [...day.items, newItem]
            };
          }
          return day;
        });
        useTripStore.setState({ activeTrip: { ...activeTrip, itinerary: updatedItinerary } });
        useTripStore.getState().saveItinerary();
      } else if (data.type === 'itinerary') {
        const updatedItinerary = activeTrip.itinerary.map(day => {
          if (day._id === data.sourceDayId) {
            const updatedItems = day.items.map(item => {
              if (item._id === data.itemId) {
                return {
                  ...item,
                  period,
                  startTime: formattedHour,
                  endTime: formattedEndHour
                };
              }
              return item;
            });
            
            if (data.sourceDayId === destDayId) {
              return { ...day, items: updatedItems };
            } else {
              return { ...day, items: day.items.filter(i => i._id !== data.itemId) };
            }
          }
          
          if (day._id === destDayId && data.sourceDayId !== destDayId) {
            const sourceDay = activeTrip.itinerary.find(d => d._id === data.sourceDayId);
            const item = sourceDay?.items.find(i => i._id === data.itemId);
            if (item) {
              const movedItem = {
                ...item,
                period,
                startTime: formattedHour,
                endTime: formattedEndHour
              };
              return { ...day, items: [...day.items, movedItem] };
            }
          }
          return day;
        });
        
        useTripStore.setState({ activeTrip: { ...activeTrip, itinerary: updatedItinerary } });
        useTripStore.getState().saveItinerary();
      }
    } catch (err) {
      console.error('Drop on time parsing error', err);
    }
  };

  const handleInviteCollaborator = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!collaboratorEmail.trim() || !activeTrip) return;
    setIsInviting(true);
    const token = localStorage.getItem('tripla_token');
    try {
      const res = await axios.post(`/api/trips/${activeTrip._id}/collaborators`, {
        email: collaboratorEmail
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      useTripStore.setState({ activeTrip: res.data });
      setCollaboratorEmail('');
      alert('Collaborator successfully added!');
    } catch (err: any) {
      console.error(err);
      alert(err.response?.data?.message || 'Failed to add collaborator.');
    } finally {
      setIsInviting(false);
    }
  };

  const handleAddExpense = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!expenseDesc.trim() || !expenseAmount || !activeTrip) return;
    setIsAddingExpense(true);
    const token = localStorage.getItem('tripla_token');
    try {
      const res = await axios.post(`/api/trips/${activeTrip._id}/expenses`, {
        description: expenseDesc,
        amount: Number(expenseAmount)
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      useTripStore.setState({ activeTrip: res.data });
      setExpenseDesc('');
      setExpenseAmount('');
    } catch (err: any) {
      console.error(err);
      alert('Failed to add expense.');
    } finally {
      setIsAddingExpense(false);
    }
  };

  const handleDeleteExpense = async (expenseId: string) => {
    if (!activeTrip) return;
    const confirmDelete = confirm('Delete this expense item?');
    if (!confirmDelete) return;

    const token = localStorage.getItem('tripla_token');
    try {
      const res = await axios.delete(`/api/trips/${activeTrip._id}/expenses/${expenseId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      useTripStore.setState({ activeTrip: res.data });
    } catch (err) {
      console.error(err);
    }
  };

  const handleUpdateBudget = async (newBudget: number) => {
    if (!activeTrip) return;
    const token = localStorage.getItem('tripla_token');
    try {
      const res = await axios.put(`/api/trips/${activeTrip._id}`, { budget: newBudget }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      useTripStore.setState({ activeTrip: res.data });
    } catch (err) {
      console.error(err);
    }
  };


  useEffect(() => {
    if (id && id !== 'undefined') {
      fetchTrip(id as string);
      fetchSavedPlaces();
    }
    return () => {
      clearComparisonList();
    };
  }, [id]);

  const activeDay = activeTrip && activeTrip.itinerary.length > activeDayIdx 
    ? activeTrip.itinerary[activeDayIdx] 
    : null;

  // Auto-scroll on mount or day changes
  useEffect(() => {
    if (scrollContainerRef.current) {
      if (activeDay && activeDay.items.length > 0) {
        const parseTime = (time: string) => {
          const [h, m] = (time || '09:00').split(':').map(Number);
          return h + m / 60;
        };
        const times = activeDay.items.map(item => parseTime(item.startTime));
        const minTime = Math.min(...times);
        const scrollPosition = Math.max(0, (minTime - 1) * 60);
        scrollContainerRef.current.scrollTop = scrollPosition;
      } else {
        scrollContainerRef.current.scrollTop = 480;
      }
    }
  }, [activeDayIdx, activeTrip?.itinerary]);

  // --- HTML5 Drag & Drop Handlers ---
  
  // Dragging from Left Sidebar (Saved Locations Pool)
  const handleDragStartFromSidebar = (e: React.DragEvent, location: Location) => {
    e.dataTransfer.setData('application/json', JSON.stringify({ type: 'sidebar', location }));
    e.dataTransfer.effectAllowed = 'copy';
  };

  // Dragging within Itinerary (reordering / moving between periods)
  const handleDragStartFromItinerary = (e: React.DragEvent, item: TripItem, sourceDayId: string) => {
    e.dataTransfer.setData('application/json', JSON.stringify({ type: 'itinerary', itemId: item._id, sourceDayId }));
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = e.dataTransfer.types.includes('application/json') ? 'copy' : 'move';
  };

  // Quick Action Buttons
  const handleQuickAdd = (location: Location, period: 'morning' | 'afternoon' | 'evening') => {
    if (!activeDay) return;
    addLocationToItinerary(location, activeDay._id, period);
  };


  // Notes editors
  const handleSaveNotes = (dayId: string, itemId: string) => {
    if (!activeTrip) return;
    
    const updatedItinerary = activeTrip.itinerary.map(day => {
      if (day._id === dayId) {
        return {
          ...day,
          items: day.items.map(item => {
            if (item._id === itemId) {
              return { ...item, notes: tempNotes };
            }
            return item;
          })
        };
      }
      return day;
    });

    // Save directly to server
    useTripStore.setState({ activeTrip: { ...activeTrip, itinerary: updatedItinerary } });
    useTripStore.getState().saveItinerary();
    setEditingNotesId(null);
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[calc(100vh-64px)]">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-accentPurple" />
        <p className="text-xs text-mutedGray mt-2">Opening Trip Workspace...</p>
      </div>
    );
  }

  if (!activeTrip) {
    return (
      <div className="text-center py-20">
        <p className="text-mutedGray">Trip not found or access denied.</p>
        <Link href="/trips" className="text-accentPurple font-bold hover:underline mt-4 inline-block">
          Go to Dashboard
        </Link>
      </div>
    );
  }

  return (
    <div className="flex h-[calc(100vh-64px)] overflow-hidden">
      
      {/* 1. LEFT PANEL: Saved Locations Drawer */}
      <aside className="w-[320px] shrink-0 border-r border-cardBorder bg-black/40 flex flex-col justify-between hidden md:flex">
        <div className="p-4 border-b border-cardBorder">
          <div className="flex items-center space-x-2 text-mutedGray mb-4">
            <Link href="/trips" className="hover:text-white transition-colors">
              <ArrowLeft className="h-4 w-4" />
            </Link>
            <span className="text-xs font-semibold uppercase tracking-wider">Saved Places Curation</span>
          </div>
          <h2 className="text-lg font-bold font-display leading-tight">{activeTrip.title}</h2>
          <p className="text-[10px] text-mutedGray mt-1">Drag locations onto the day periods at the right.</p>
        </div>

        {/* Places List (Draggable Cards) */}
        <div className="flex-grow overflow-y-scroll p-4 space-y-3 custom-scrollbar text-left">
          {savedPlaces.length === 0 ? (
            <div className="text-center py-10 bg-white/5 rounded-xl border border-cardBorder">
              <p className="text-xs text-mutedGray">No pinned places yet.</p>
              <Link href="/reels" className="text-accentPurple font-bold text-[10px] hover:underline mt-2 inline-block">
                Browse Explore Reels
              </Link>
            </div>
          ) : (
            savedPlaces.map((loc) => {
              const isSelectedForComp = selectedPlacesForComparison.some(p => p._id === loc._id);
              
              return (
                <div
                  key={loc._id}
                  draggable
                  onDragStart={(e) => handleDragStartFromSidebar(e, loc)}
                  className={`p-3 bg-white/5 hover:bg-white/10 border rounded-xl cursor-grab active:cursor-grabbing transition-all flex flex-col justify-between gap-2.5 ${
                    isSelectedForComp ? 'border-accentPink' : 'border-cardBorder'
                  }`}
                >
                  <div className="flex gap-2">
                    <img
                      src={loc.images[0]}
                      alt={loc.title}
                      className="h-12 w-12 rounded-lg object-cover shrink-0"
                    />
                    <div>
                      <span className="text-[8px] font-bold text-accentPurple uppercase tracking-wider px-1.5 py-0.5 rounded bg-accentPurple/10">
                        {loc.category}
                      </span>
                      <h4 className="font-semibold text-xs text-white mt-1 leading-tight">{loc.title}</h4>
                      <p className="text-[10px] text-mutedGray mt-0.5">{loc.city}</p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-[9px] pt-1.5 border-t border-white/5">
                    {/* Add shortcut buttons */}
                    <div className="flex space-x-1">
                      <button
                        onClick={() => handleQuickAdd(loc, 'morning')}
                        className="px-1.5 py-0.5 bg-accentPurple/10 hover:bg-accentPurple/30 text-accentPurple rounded text-[9px] font-medium"
                      >
                        + Morn
                      </button>
                      <button
                        onClick={() => handleQuickAdd(loc, 'afternoon')}
                        className="px-1.5 py-0.5 bg-accentPurple/10 hover:bg-accentPurple/30 text-accentPurple rounded text-[9px] font-medium"
                      >
                        + Aft
                      </button>
                    </div>

                    {/* Toggle Map Highlight */}
                    <button
                      onClick={() => toggleSelectPlaceForComparison(loc)}
                      className={`px-1.5 py-0.5 rounded text-[9px] font-semibold transition-colors ${
                        isSelectedForComp 
                          ? 'bg-accentPink text-white' 
                          : 'bg-white/5 text-mutedGray hover:text-white'
                      }`}
                    >
                      Highlight Pin
                    </button>
                  </div>

                </div>
              );
            })
          )}
        </div>
      </aside>

      {/* 2. CENTER PANEL: Day-by-Day Timeline Workspace */}
      <section className="flex-grow flex flex-col bg-[#0d0d0d] overflow-hidden">
        
        {/* Days Navigation Header */}
        <div className="p-4 border-b border-cardBorder bg-black/40 flex items-center space-x-2 overflow-x-auto custom-scrollbar">
          {activeTrip.itinerary.map((day, idx) => (
            <button
              key={day._id}
              onClick={() => setActiveDayIdx(idx)}
              className={`px-4 py-2.5 rounded-xl text-xs font-semibold shrink-0 transition-all flex items-center space-x-2 ${
                activeDayIdx === idx
                  ? 'bg-accentPurple text-white shadow-md shadow-accentPurple/25'
                  : 'bg-white/5 text-mutedGray hover:text-white border border-cardBorder'
              }`}
            >
              <Calendar className="h-3.5 w-3.5" />
              <span>Day {idx + 1}</span>
            </button>
          ))}
        </div>

        {/* Booked Accommodations & Transports */}
        {activeDay && activeDay.items.some(item => item.bookingType === 'hotel' || item.bookingType === 'bus') && (
          <div className="p-4 bg-white/5 border-b border-cardBorder text-left space-y-2 shrink-0">
            <h3 className="text-xs font-bold text-mutedGray uppercase tracking-wider">Booked Services (Fixed)</h3>
            <div className="flex flex-wrap gap-3">
              {activeDay.items.filter(item => item.bookingType === 'hotel' || item.bookingType === 'bus').map(item => {
                const isHotel = item.bookingType === 'hotel';
                const badgeStyle = isHotel ? 'bg-green-500/20 text-[#22C55E] border-green-500/30' : 'bg-purple-500/20 text-purple-400 border-purple-500/30';
                const icon = isHotel ? '🏨' : '🚌';
                return (
                  <div key={item._id} className="flex items-center space-x-3 px-3 py-2 rounded-xl bg-black/40 border border-cardBorder text-xs text-white max-w-xs shrink-0">
                    <div className={`p-1.5 rounded-lg border ${badgeStyle}`}>
                      {icon}
                    </div>
                    <div className="min-w-0 flex-grow pr-2">
                      <p className="font-bold truncate">{item.customTitle}</p>
                      <p className="text-[10px] text-mutedGray">{isHotel ? 'Accommodation' : 'Transport Operator'}</p>
                    </div>
                    <button
                      onClick={() => removeLocationFromItinerary(item._id, activeDay._id)}
                      className="text-mutedGray hover:text-red-400 p-1 rounded transition-colors shrink-0"
                      title="Remove from itinerary"
                    >
                      ✕
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Timeline slots */}
        {activeDay ? (
          <div 
            ref={scrollContainerRef}
            className="flex-grow overflow-y-scroll custom-scrollbar text-left h-full select-none bg-black/10 relative"
          >
            <div className="relative min-w-[500px]" style={{ height: '1440px' }}>
              
              {/* Hour Grid Lines */}
              <div className="absolute inset-0 pointer-events-none">
                {Array.from({ length: 24 }).map((_, hour) => (
                  <div 
                    key={hour} 
                    className="border-b border-cardBorder/20 flex items-center pl-20"
                    style={{ height: '60px' }}
                  >
                    {/* Horizontal dividing line */}
                  </div>
                ))}
              </div>

              {/* Time Column (Sticky on Left) */}
              <div className="absolute left-0 top-0 w-20 h-full border-r border-cardBorder/20 select-none bg-black/40 z-10">
                {Array.from({ length: 24 }).map((_, hour) => {
                  const displayTime = `${String(hour).padStart(2, '0')}:00`;
                  return (
                    <div 
                      key={hour} 
                      className="text-[10px] text-mutedGray font-mono pr-3 text-right pt-2 border-b border-transparent"
                      style={{ height: '60px' }}
                    >
                      {displayTime}
                    </div>
                  );
                })}
              </div>

              {/* Hourly Drop Slots */}
              <div className="absolute left-20 right-0 top-0 h-full z-0">
                {Array.from({ length: 24 }).map((_, hour) => (
                  <div
                    key={hour}
                    onDragOver={handleDragOver}
                    onDrop={(e) => handleDropOnTime(e, activeDay._id, hour)}
                    className="w-full transition-colors hover:bg-accentPurple/5 cursor-pointer border-b border-transparent"
                    style={{ height: '60px' }}
                    title={`Drop here for ${String(hour).padStart(2, '0')}:00`}
                  />
                ))}
              </div>

              {/* Absolutely Positioned Cards */}
              <div className="absolute left-24 right-4 top-0 h-full pointer-events-none z-20">
                {(() => {
                  const gridItems = activeDay.items.filter(item => item.bookingType !== 'hotel' && item.bookingType !== 'bus');
                  return gridItems.map((item) => {
                    const endTimeToUse = resizingItemId === item._id ? resizingEndTime : item.endTime;
                    const { top, height } = getPosition(item.startTime, endTimeToUse);
                    const overlapStyle = getOverlappingStyle(item, gridItems);
                    const loc = item.locationId;
                    
                    // Card height styles & mode
                    const isCompact = height < 95;
                    
                    let cardColor = 'border-cardBorder';
                    let badgeColor = 'bg-accentPink/10 text-accentPink';
                    let badgeText = loc?.category || 'Stop';
                    let title = loc?.title || item.customTitle || 'Travel Stop';
                    let imageUrl = loc?.images?.[0] || '';
                    
                    if (item.bookingType === 'hotel') {
                      cardColor = 'border-green-300/40 bg-green-500/5 hover:border-green-500/20';
                      badgeColor = 'bg-green-500/20 text-[#22C55E]';
                      badgeText = '🏨 Khách sạn';
                      imageUrl = item.hotelId?.images?.[0] || 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=200&auto=format&fit=crop&q=80';
                    } else if (item.bookingType === 'bus') {
                      cardColor = 'border-purple-300/40 bg-purple-500/5 hover:border-purple-500/20';
                      badgeColor = 'bg-purple-500/20 text-purple-400';
                      badgeText = '🚌 Vé xe khách';
                      imageUrl = 'https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?w=200&auto=format&fit=crop&q=80';
                    } else if (item.bookingType === 'attraction') {
                      cardColor = 'border-yellow-300/40 bg-yellow-500/5 hover:border-yellow-500/20';
                      badgeColor = 'bg-yellow-500/20 text-yellow-500';
                      badgeText = '🎯 Xperience';
                      imageUrl = 'https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=200&auto=format&fit=crop&q=80';
                    }

                    return (
                      <div
                        key={item._id}
                        draggable
                        onDragStart={(e) => handleDragStartFromItinerary(e, item, activeDay._id)}
                        className={`absolute pointer-events-auto bg-black/85 border ${cardColor} rounded-xl shadow-lg p-2.5 flex flex-col justify-between group cursor-grab active:cursor-grabbing hover:bg-black/95 transition-all duration-200 overflow-hidden pb-4`}
                        style={{
                          top: `${top}px`,
                          height: `${height}px`,
                          left: overlapStyle.left,
                          width: overlapStyle.width,
                        }}
                      >
                        {isCompact ? (
                          /* COMPACT VIEW */
                          <div className="flex items-center justify-between w-full h-full gap-2 text-left">
                            <div className="flex items-center space-x-2 min-w-0 flex-grow">
                              {imageUrl && (
                                <img
                                  src={imageUrl}
                                  alt={title}
                                  className="h-7 w-7 rounded object-cover shrink-0"
                                />
                              )}
                              <div className="min-w-0">
                                <h4 className="font-bold text-[11px] text-white truncate leading-tight">{title}</h4>
                                <div className="flex items-center space-x-1.5 text-[9px] text-mutedGray">
                                  <span className={`font-bold px-1 rounded ${badgeColor} text-[8px]`}>
                                    {badgeText}
                                  </span>
                                  <div className="flex items-center font-mono">
                                    <input
                                      type="time"
                                      value={item.startTime}
                                      onChange={(e) => handleUpdateTime(activeDay._id, item._id, e.target.value, item.endTime)}
                                      className="bg-transparent text-white focus:outline-none border-b border-transparent focus:border-accentPurple w-8 text-center text-[9px] select-all cursor-text font-mono"
                                    />
                                    <span>-</span>
                                    <input
                                      type="time"
                                      value={item.endTime}
                                      onChange={(e) => handleUpdateTime(activeDay._id, item._id, item.startTime, e.target.value)}
                                      className="bg-transparent text-white focus:outline-none border-b border-transparent focus:border-accentPurple w-8 text-center text-[9px] select-all cursor-text font-mono"
                                    />
                                  </div>
                                </div>
                              </div>
                            </div>

                            <button
                              onClick={() => removeLocationFromItinerary(item._id, activeDay._id)}
                              className="text-mutedGray hover:text-red-400 p-1 rounded hover:bg-white/5 transition-colors shrink-0"
                              title="Remove stop"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        ) : (
                          /* EXPANDED VIEW */
                          <div className="flex flex-col h-full justify-between gap-1 text-left pb-1">
                            <div className="flex items-start justify-between gap-1.5">
                              <div className="flex space-x-2.5 min-w-0">
                                {imageUrl && (
                                  <img
                                    src={imageUrl}
                                    alt={title}
                                    className="h-10 w-10 rounded-lg object-cover shrink-0 mt-0.5"
                                  />
                                )}
                                <div className="min-w-0">
                                  <span className={`text-[8px] font-bold ${badgeColor} px-1.5 py-0.5 rounded inline-block`}>
                                    {badgeText}
                                  </span>
                                  <h4 className="font-bold text-xs text-white mt-1 leading-tight truncate">{title}</h4>
                                  <div className="flex items-center text-[10px] text-mutedGray mt-1 font-mono">
                                    <Clock className="h-3 w-3 mr-1 text-accentPurple shrink-0" />
                                    <input
                                      type="time"
                                      value={item.startTime}
                                      onChange={(e) => handleUpdateTime(activeDay._id, item._id, e.target.value, item.endTime)}
                                      className="bg-transparent text-white focus:outline-none border-b border-transparent focus:border-accentPurple w-9 text-center text-[10px] select-all cursor-text font-mono"
                                    />
                                    <span className="mx-0.5">-</span>
                                    <input
                                      type="time"
                                      value={item.endTime}
                                      onChange={(e) => handleUpdateTime(activeDay._id, item._id, item.startTime, e.target.value)}
                                      className="bg-transparent text-white focus:outline-none border-b border-transparent focus:border-accentPurple w-9 text-center text-[10px] select-all cursor-text font-mono"
                                    />
                                  </div>
                                </div>
                              </div>

                              <button
                                onClick={() => removeLocationFromItinerary(item._id, activeDay._id)}
                                className="text-mutedGray hover:text-red-400 p-1.5 rounded hover:bg-white/5 transition-colors shrink-0"
                                title="Remove stop"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>

                            {/* Notes field inside expanded card */}
                            <div className="border-t border-cardBorder/30 pt-1.5 mt-1">
                              {editingNotesId === item._id ? (
                                <div className="space-y-1">
                                  <textarea
                                    value={tempNotes}
                                    onChange={(e) => setTempNotes(e.target.value)}
                                    className="w-full text-[10px] bg-black/60 border border-cardBorder rounded p-1 text-white placeholder-mutedGray focus:outline-none focus:border-accentPurple h-10 resize-none"
                                    placeholder="Add specific notes, preparations..."
                                  />
                                  <div className="flex space-x-1.5 justify-end">
                                    <button
                                      onClick={() => setEditingNotesId(null)}
                                      className="px-1.5 py-0.5 text-[9px] text-mutedGray hover:text-white"
                                    >
                                      Cancel
                                    </button>
                                    <button
                                      onClick={() => handleSaveNotes(activeDay._id, item._id)}
                                      className="px-2 py-0.5 bg-accentPurple text-white text-[9px] font-bold rounded"
                                    >
                                      Save
                                    </button>
                                  </div>
                                </div>
                              ) : (
                                <div 
                                  onClick={() => {
                                    setEditingNotesId(item._id);
                                    setTempNotes(item.notes || '');
                                  }}
                                  className="text-[10px] text-mutedGray cursor-pointer hover:text-white transition-colors flex items-center space-x-1 p-0.5 rounded hover:bg-white/5"
                                >
                                  <FileText className="h-3 w-3 text-accentPurple shrink-0" />
                                  <span className="truncate flex-grow">
                                    {item.notes || 'Add specific notes, preparations...'}
                                  </span>
                                </div>
                              )}
                            </div>
                          </div>
                        )}

                        {/* Resize handle at bottom border of card */}
                        <div
                          draggable
                          onDragStart={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                          }}
                          className="absolute bottom-0 left-0 right-0 h-2 cursor-ns-resize z-30 flex items-center justify-center bg-transparent group-hover:bg-accentPurple/20 transition-colors"
                          onMouseDown={(e) => handleResizeStart(e, item)}
                        >
                          <div className="w-8 h-1 bg-white/30 rounded-full" />
                        </div>
                      </div>
                    );
                  });
                })()}
              </div>

            </div>
          </div>
        ) : (
          <div className="text-center py-20 text-mutedGray">No days registered for this trip.</div>
        )}

      </section>

      {/* 3. RIGHT PANEL: Interactive Routing Map & Collaboration Workspace */}
      <aside className="w-[450px] shrink-0 bg-cardBg border-l border-cardBorder h-full p-4 flex flex-col justify-between hidden lg:flex overflow-y-auto custom-scrollbar">
        <div className="h-[280px] shrink-0 relative">
          <MapComponent day={activeDay} comparisonPlaces={selectedPlacesForComparison} />
        </div>
        
        {/* Collaboration, Budget and Shared Expenses */}
        <div className="flex-grow space-y-6 text-left border-t border-cardBorder pt-4 mt-4">
          
          {/* Budget & Shared Expenses Header */}
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <h3 className="font-extrabold text-sm text-textPrimary font-display">Shared Trip Budget</h3>
              <input
                type="number"
                value={activeTrip.budget || 1000}
                onChange={(e) => handleUpdateBudget(Number(e.target.value))}
                className="w-20 bg-white border border-cardBorder rounded-lg px-2 py-1 text-xs font-bold text-accentPurple text-right"
              />
            </div>
            
            {/* Calculation */}
            {(() => {
              const totalExpenses = (activeTrip.expenses || []).reduce((sum, exp) => sum + exp.amount, 0);
              const budgetPercent = Math.min(100, Math.round((totalExpenses / (activeTrip.budget || 1000)) * 100));
              const progressColor = budgetPercent > 90 ? 'bg-red-500' : budgetPercent > 70 ? 'bg-yellow-500' : 'bg-green-500';

              return (
                <div className="space-y-1.5">
                  <div className="flex justify-between text-xs font-semibold">
                    <span className="text-mutedGray">Spent: ${totalExpenses}</span>
                    <span className="text-textPrimary">Limit: ${activeTrip.budget || 1000}</span>
                  </div>
                  <div className="w-full bg-slate-100 rounded-full h-2">
                    <div className={`${progressColor} h-2 rounded-full transition-all duration-300`} style={{ width: `${budgetPercent}%` }} />
                  </div>
                </div>
              );
            })()}
          </div>

          {/* Collaborators List */}
          <div className="space-y-3.5 border-t border-cardBorder/60 pt-4">
            <div className="flex justify-between items-center">
              <h3 className="font-extrabold text-sm text-textPrimary font-display flex items-center space-x-1.5">
                <Users className="h-4 w-4 text-accentPurple" />
                <span>Invited Friends</span>
              </h3>
              <span className="text-[10px] text-mutedGray">{(activeTrip.collaborators || []).length + 1} sharing</span>
            </div>

            {/* Invite input form */}
            <form onSubmit={handleInviteCollaborator} className="flex gap-2">
              <input
                type="email"
                required
                placeholder="friend@email.com"
                value={collaboratorEmail}
                onChange={(e) => setCollaboratorEmail(e.target.value)}
                className="flex-grow bg-white border border-cardBorder rounded-xl px-3 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-accentPurple"
              />
              <button
                type="submit"
                disabled={isInviting}
                className="px-3 py-2 bg-accentPurple text-white rounded-xl text-xs font-bold hover:bg-accentPink disabled:opacity-50"
              >
                Invite
              </button>
            </form>

            {/* Avatars */}
            <div className="flex flex-wrap gap-2.5 pt-1">
              {/* Creator/Owner */}
              <div className="flex items-center space-x-1.5 bg-slate-100 px-2.5 py-1.5 rounded-lg border border-cardBorder">
                <img
                  src={activeTrip.userId?.avatar || 'https://api.dicebear.com/7.x/adventurer/svg?seed=Felix'}
                  alt="Owner"
                  className="h-5 w-5 rounded-full"
                />
                <span className="text-[10px] font-bold text-textPrimary">Owner</span>
              </div>

              {/* Collaborators */}
              {(activeTrip.collaborators || []).map((col: any) => (
                <div key={col._id} className="flex items-center space-x-1.5 bg-slate-50 px-2.5 py-1.5 rounded-lg border border-cardBorder">
                  <img
                    src={col.avatar}
                    alt={col.name}
                    className="h-5 w-5 rounded-full"
                  />
                  <span className="text-[10px] font-semibold text-textPrimary leading-none truncate max-w-[80px]">{col.name}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Expenses Curation */}
          <div className="space-y-3.5 border-t border-cardBorder/60 pt-4">
            <h3 className="font-extrabold text-sm text-textPrimary font-display flex items-center space-x-1.5">
              <DollarSign className="h-4 w-4 text-accentPink" />
              <span>Shared Expenses</span>
            </h3>

            {/* Add expense form */}
            <form onSubmit={handleAddExpense} className="grid grid-cols-3 gap-2">
              <input
                type="text"
                required
                placeholder="Description"
                value={expenseDesc}
                onChange={(e) => setExpenseDesc(e.target.value)}
                className="col-span-2 bg-white border border-cardBorder rounded-xl px-3 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-accentPurple"
              />
              <input
                type="number"
                required
                placeholder="Amount ($)"
                value={expenseAmount}
                onChange={(e) => setExpenseAmount(e.target.value)}
                className="bg-white border border-cardBorder rounded-xl px-3 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-accentPurple"
              />
              <button
                type="submit"
                disabled={isAddingExpense}
                className="col-span-3 py-2 bg-accentPink text-white font-bold text-xs rounded-xl hover:opacity-90 disabled:opacity-50"
              >
                Log Shared Expense
              </button>
            </form>

            {/* Expenses List */}
            <div className="space-y-2 max-h-[200px] overflow-y-auto custom-scrollbar">
              {(activeTrip.expenses || []).length === 0 ? (
                <p className="text-[10px] text-mutedGray/60 text-center py-4">No expenses logged yet.</p>
              ) : (
                activeTrip.expenses.map((exp: any) => (
                  <div 
                    key={exp._id} 
                    className="p-3 bg-white border border-cardBorder rounded-xl flex justify-between items-center text-xs shadow-sm hover:border-accentPink/20 transition-all"
                  >
                    <div>
                      <span className="font-bold text-textPrimary block">{exp.description}</span>
                      <span className="text-[9px] text-mutedGray">
                        Paid by {exp.paidBy?.name || 'Owner'} • Split evenly
                      </span>
                    </div>
                    <div className="flex items-center space-x-2.5">
                      <span className="font-bold text-accentPink">${exp.amount}</span>
                      <button
                        onClick={() => handleDeleteExpense(exp._id)}
                        className="text-mutedGray hover:text-red-500 p-1 rounded hover:bg-slate-100"
                      >
                        ✕
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

        </div>
      </aside>


    </div>
  );
}
