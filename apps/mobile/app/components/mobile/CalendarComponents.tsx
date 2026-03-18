'use client';

import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  ChevronLeft, 
  ChevronRight, 
  Calendar as CalendarIcon,
  Clock,
  Plus,
  User,
  MapPin
} from 'lucide-react';
import { CalendarEvent, CalendarView, AgentId } from '../../types/index';
import { cn, getAgentById, formatDateShort, formatTime, isToday, isTomorrow } from '@lib/utils';

// ----------------------------------------------------------------------------
// CalendarViewToggle
// ----------------------------------------------------------------------------
interface CalendarViewToggleProps {
  currentView: CalendarView;
  onViewChange: (view: CalendarView) => void;
}

export function CalendarViewToggle({ currentView, onViewChange }: CalendarViewToggleProps) {
  const views: { id: CalendarView; label: string }[] = [
    { id: 'month', label: 'Month' },
    { id: 'week', label: 'Week' },
    { id: 'day', label: 'Day' },
    { id: 'agenda', label: 'Agenda' },
  ];

  return (
    <div className="flex p-1 bg-gray-100 rounded-xl">
      {views.map((view) => (
        <button
          key={view.id}
          onClick={() => onViewChange(view.id)}
          className={cn(
            'flex-1 py-2 px-3 rounded-lg text-sm font-medium transition-all',
            currentView === view.id
              ? 'bg-white text-gray-900 shadow-sm'
              : 'text-gray-500 hover:text-gray-700'
          )}
        >
          {view.label}
        </button>
      ))}
    </div>
  );
}

// ----------------------------------------------------------------------------
// MonthView
// ----------------------------------------------------------------------------
interface MonthViewProps {
  events: CalendarEvent[];
  currentDate: Date;
  onDateChange: (date: Date) => void;
  onEventPress: (event: CalendarEvent) => void;
}

export function MonthView({ events, currentDate, onDateChange, onEventPress }: MonthViewProps) {
  const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  
  const calendarDays = useMemo(() => {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    
    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    
    const days: { date: number | null; hasEvents: boolean; isToday: boolean }[] = [];
    
    // Empty cells for days before the first day of the month
    for (let i = 0; i < firstDay; i++) {
      days.push({ date: null, hasEvents: false, isToday: false });
    }
    
    // Days of the month
    for (let i = 1; i <= daysInMonth; i++) {
      const date = new Date(year, month, i);
      const hasEvents = events.some(e => 
        new Date(e.startTime).toDateString() === date.toDateString()
      );
      days.push({ 
        date: i, 
        hasEvents, 
        isToday: isToday(date) 
      });
    }
    
    return days;
  }, [currentDate, events]);

  const monthName = currentDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });

  const goToPreviousMonth = () => {
    onDateChange(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));
  };

  const goToNextMonth = () => {
    onDateChange(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));
  };

  return (
    <div className="p-4">
      {/* Month Header */}
      <div className="flex items-center justify-between mb-4">
        <button
          onClick={goToPreviousMonth}
          className="p-2 rounded-lg hover:bg-gray-100"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>
        
        <h2 className="text-lg font-bold">{monthName}</h2>
        
        <button
          onClick={goToNextMonth}
          className="p-2 rounded-lg hover:bg-gray-100"
        >
          <ChevronRight className="w-5 h-5" />
        </button>
      </div>

      {/* Days Header */}
      <div className="grid grid-cols-7 mb-2">
        {days.map((day) => (
          <div key={day} className="text-center text-xs font-medium text-gray-500 py-2">
            {day}
          </div>
        ))}
      </div>

      {/* Calendar Grid */}
      <div className="grid grid-cols-7 gap-1">
        {calendarDays.map((day, index) => (
          <motion.button
            key={index}
            whileTap={{ scale: 0.95 }}
            className={cn(
              'aspect-square rounded-xl flex flex-col items-center justify-center relative',
              day.isToday && 'bg-indigo-600 text-white',
              !day.isToday && day.date && 'hover:bg-gray-100',
              !day.date && 'pointer-events-none'
            )}
          >
            {day.date && (
              <>
                <span className={cn(
                  'text-sm font-medium',
                  day.isToday ? 'text-white' : 'text-gray-900'
                )}>
                  {day.date}
                </span>
                {day.hasEvents && (
                  <div className={cn(
                    'absolute bottom-1 w-1.5 h-1.5 rounded-full',
                    day.isToday ? 'bg-white' : 'bg-indigo-600'
                  )} />
                )}
              </>
            )}
          </motion.button>
        ))}
      </div>
    </div>
  );
}

// ----------------------------------------------------------------------------
// AgendaView
// ----------------------------------------------------------------------------
interface AgendaViewProps {
  events: CalendarEvent[];
  onEventPress: (event: CalendarEvent) => void;
}

export function AgendaView({ events, onEventPress }: AgendaViewProps) {
  // Group events by date
  const groupedEvents = useMemo(() => {
    const groups: Record<string, CalendarEvent[]> = {};
    
    events.sort((a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime());
    
    events.forEach((event) => {
      const dateKey = new Date(event.startTime).toDateString();
      if (!groups[dateKey]) {
        groups[dateKey] = [];
      }
      groups[dateKey].push(event);
    });
    
    return groups;
  }, [events]);

  const getDateLabel = (dateStr: string) => {
    const date = new Date(dateStr);
    if (isToday(date)) return 'Today';
    if (isTomorrow(date)) return 'Tomorrow';
    return date.toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' });
  };

  return (
    <div className="px-4 py-4 space-y-6">
      {Object.entries(groupedEvents).length === 0 ? (
        <div className="text-center py-16">
          <div className="w-20 h-20 bg-gray-100 rounded-full mx-auto mb-4 flex items-center justify-center">
            <CalendarIcon className="w-10 h-10 text-gray-400" />
          </div>
          <p className="text-gray-500">No upcoming events</p>
        </div>
      ) : (
        Object.entries(groupedEvents).map(([dateStr, dateEvents]) => (
          <div key={dateStr}>
            <h3 className={cn(
              'text-sm font-semibold mb-3',
              isToday(new Date(dateStr)) ? 'text-indigo-600' : 'text-gray-500'
            )}>
              {getDateLabel(dateStr)}
            </h3>
            
            <div className="space-y-3">
              {dateEvents.map((event) => (
                <EventCard 
                  key={event.id} 
                  event={event} 
                  onPress={() => onEventPress(event)} 
                />
              ))}
            </div>
          </div>
        ))
      )}
    </div>
  );
}

// ----------------------------------------------------------------------------
// EventCard
// ----------------------------------------------------------------------------
interface EventCardProps {
  event: CalendarEvent;
  onPress: () => void;
}

export function EventCard({ event, onPress }: EventCardProps) {
  const agent = getAgentById(event.assignee);
  const startTime = new Date(event.startTime);
  const endTime = new Date(event.endTime);

  return (
    <motion.button
      whileTap={{ scale: 0.98 }}
      onClick={onPress}
      className="w-full p-4 bg-white border border-gray-200 rounded-2xl text-left"
    >
      <div className="flex items-start gap-3">
        {/* Time Column */}
        <div className="text-center min-w-[60px]">
          <p className="font-semibold text-gray-900">{formatTime(startTime)}</p>
          <p className="text-xs text-gray-500">{formatTime(endTime)}</p>
        </div>

        {/* Divider */}
        <div className={cn(
          'w-1 h-12 rounded-full shrink-0',
          event.status === 'completed' ? 'bg-green-500' :
          event.status === 'in_progress' ? 'bg-blue-500' :
          event.status === 'cancelled' ? 'bg-gray-300' :
          'bg-indigo-500'
        )} />

        {/* Content */}
        <div className="flex-1 min-w-0">
          <h4 className={cn(
            'font-semibold truncate',
            event.status === 'cancelled' && 'line-through text-gray-400'
          )}>
            {event.title}
          </h4>
          
          {event.description && (
            <p className="text-sm text-gray-500 mt-0.5 line-clamp-1">{event.description}</p>
          )}

          <div className="flex items-center gap-3 mt-2">
            <div className="flex items-center gap-1.5">
              <span className="text-sm">{agent.emoji}</span>
              <span className="text-xs text-gray-500">{agent.name}</span>
            </div>

            {event.status !== 'scheduled' && (
              <span className={cn(
                'text-xs px-2 py-0.5 rounded-full',
                event.status === 'completed' ? 'bg-green-100 text-green-700' :
                event.status === 'in_progress' ? 'bg-blue-100 text-blue-700' :
                'bg-gray-100 text-gray-600'
              )}>
                {event.status}
              </span>
            )}
          </div>
        </div>
      </div>
    </motion.button>
  );
}

// ----------------------------------------------------------------------------
// QuickScheduleFAB
// ----------------------------------------------------------------------------
interface QuickScheduleFABProps {
  onPress: () => void;
}

export function QuickScheduleFAB({ onPress }: QuickScheduleFABProps) {
  return (
    <motion.button
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.95 }}
      onClick={onPress}
      className="fixed bottom-20 right-4 z-30 flex items-center gap-2 px-4 py-3 bg-indigo-600 text-white rounded-full shadow-lg shadow-indigo-600/30"
    >
      <Plus className="w-5 h-5" />
      <span className="font-medium">Schedule</span>
    </motion.button>
  );
}

// ----------------------------------------------------------------------------
// WeekView
// ----------------------------------------------------------------------------
interface WeekViewProps {
  events: CalendarEvent[];
  currentDate: Date;
  onDateChange: (date: Date) => void;
  onEventPress: (event: CalendarEvent) => void;
}

export function WeekView({ events, currentDate, onDateChange, onEventPress }: WeekViewProps) {
  const weekDays = useMemo(() => {
    const startOfWeek = new Date(currentDate);
    startOfWeek.setDate(currentDate.getDate() - currentDate.getDay());
    
    return Array.from({ length: 7 }, (_, i) => {
      const date = new Date(startOfWeek);
      date.setDate(startOfWeek.getDate() + i);
      return date;
    });
  }, [currentDate]);

  const weekRange = `${weekDays[0].toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} - ${weekDays[6].toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}`;

  const goToPreviousWeek = () => {
    const newDate = new Date(currentDate);
    newDate.setDate(currentDate.getDate() - 7);
    onDateChange(newDate);
  };

  const goToNextWeek = () => {
    const newDate = new Date(currentDate);
    newDate.setDate(currentDate.getDate() + 7);
    onDateChange(newDate);
  };

  return (
    <div className="p-4">
      <div className="flex items-center justify-between mb-4">
        <button
          onClick={goToPreviousWeek}
          className="p-2 rounded-lg hover:bg-gray-100"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>
        
        <h2 className="text-lg font-bold">{weekRange}</h2>
        
        <button
          onClick={goToNextWeek}
          className="p-2 rounded-lg hover:bg-gray-100"
        >
          <ChevronRight className="w-5 h-5" />
        </button>
      </div>

      <div className="space-y-4">
        {weekDays.map((day) => {
          const dayEvents = events.filter(e => 
            new Date(e.startTime).toDateString() === day.toDateString()
          );

          return (
            <div key={day.toISOString()}>
              <div className={cn(
                'flex items-center gap-2 mb-2',
                isToday(day) ? 'text-indigo-600' : 'text-gray-500'
              )}>
                <span className="font-semibold">
                  {day.toLocaleDateString('en-US', { weekday: 'short' })}
                </span>
                <span className="text-sm">{day.getDate()}</span>
              </div>

              {dayEvents.length === 0 ? (
                <div className="py-4 text-center text-gray-400 text-sm">
                  No events
                </div>
              ) : (
                <div className="space-y-2">
                  {dayEvents.map((event) => (
                    <EventCard
                      key={event.id}
                      event={event}
                      onPress={() => onEventPress(event)}
                    />
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ----------------------------------------------------------------------------
// DayView
// ----------------------------------------------------------------------------
interface DayViewProps {
  events: CalendarEvent[];
  currentDate: Date;
  onDateChange: (date: Date) => void;
  onEventPress: (event: CalendarEvent) => void;
}

export function DayView({ events, currentDate, onDateChange, onEventPress }: DayViewProps) {
  const dayEvents = useMemo(() => {
    return events
      .filter(e => new Date(e.startTime).toDateString() === currentDate.toDateString())
      .sort((a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime());
  }, [events, currentDate]);

  const goToPreviousDay = () => {
    const newDate = new Date(currentDate);
    newDate.setDate(currentDate.getDate() - 1);
    onDateChange(newDate);
  };

  const goToNextDay = () => {
    const newDate = new Date(currentDate);
    newDate.setDate(currentDate.getDate() + 1);
    onDateChange(newDate);
  };

  const dayLabel = isToday(currentDate) 
    ? 'Today' 
    : currentDate.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });

  return (
    <div className="p-4">
      <div className="flex items-center justify-between mb-4">
        <button
          onClick={goToPreviousDay}
          className="p-2 rounded-lg hover:bg-gray-100"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>
        
        <h2 className={cn(
          'text-lg font-bold',
          isToday(currentDate) && 'text-indigo-600'
        )}>
          {dayLabel}
        </h2>
        
        <button
          onClick={goToNextDay}
          className="p-2 rounded-lg hover:bg-gray-100"
        >
          <ChevronRight className="w-5 h-5" />
        </button>
      </div>

      <div className="space-y-3">
        {dayEvents.length === 0 ? (
          <div className="text-center py-16">
            <div className="w-20 h-20 bg-gray-100 rounded-full mx-auto mb-4 flex items-center justify-center">
              <CalendarIcon className="w-10 h-10 text-gray-400" />
            </div>
            <p className="text-gray-500">No events for this day</p>
          </div>
        ) : (
          dayEvents.map((event) => (
            <EventCard
              key={event.id}
              event={event}
              onPress={() => onEventPress(event)}
            />
          ))
        )}
      </div>
    </div>
  );
}