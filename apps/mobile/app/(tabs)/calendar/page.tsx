'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  CalendarViewToggle,
  MonthView,
  WeekView,
  DayView,
  AgendaView,
  QuickScheduleFAB 
} from '@components/mobile/CalendarComponents';
import { CalendarEvent, CalendarView } from '../../types/index';

// Mock data for demo
const MOCK_EVENTS: CalendarEvent[] = [
  {
    id: 'evt1',
    title: 'Daily Standup',
    description: 'Team sync on tasks, blockers, and priorities',
    startTime: new Date(new Date().setHours(9, 0, 0, 0)),
    endTime: new Date(new Date().setHours(9, 30, 0, 0)),
    assignee: 'zeus',
    status: 'scheduled',
    createdBy: 'zeus',
  },
  {
    id: 'evt2',
    title: 'Content Review',
    description: 'Review content pipeline items',
    startTime: new Date(new Date().setHours(14, 0, 0, 0)),
    endTime: new Date(new Date().setHours(15, 0, 0, 0)),
    assignee: 'hermes',
    status: 'scheduled',
    createdBy: 'zeus',
  },
  {
    id: 'evt3',
    title: 'Security Audit',
    description: 'Monthly security review meeting',
    startTime: new Date(new Date().setHours(16, 30, 0, 0)),
    endTime: new Date(new Date().setHours(17, 30, 0, 0)),
    assignee: 'athena',
    status: 'scheduled',
    createdBy: 'athena',
  },
  {
    id: 'evt4',
    title: 'Design Sync',
    description: 'UI/UX design review and feedback',
    startTime: new Date(Date.now() + 24 * 60 * 60 * 1000),
    endTime: new Date(Date.now() + 24 * 60 * 60 * 1000 + 60 * 60 * 1000),
    assignee: 'aphrodite',
    status: 'scheduled',
    createdBy: 'aphrodite',
  },
  {
    id: 'evt5',
    title: 'Sprint Planning',
    description: 'Plan next sprint tasks and assignments',
    startTime: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000),
    endTime: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000 + 2 * 60 * 60 * 1000),
    assignee: 'zeus',
    status: 'scheduled',
    createdBy: 'zeus',
  },
];

export default function CalendarPage() {
  const [events] = useState<CalendarEvent[]>(MOCK_EVENTS);
  const [currentView, setCurrentView] = useState<CalendarView>('agenda');
  const [currentDate, setCurrentDate] = useState<Date>(new Date());
  const [selectedEvent, setSelectedEvent] = useState<CalendarEvent | null>(null);

  const handleEventPress = (event: CalendarEvent) => {
    setSelectedEvent(event);
  };

  const handleSchedulePress = () => {
    console.log('Schedule new event');
  };

  return (
    <div className="min-h-full bg-gray-50 overflow-y-auto touch-pan-y">
      {/* Header */}
      <div className="sticky top-0 z-20 bg-white border-b border-gray-200 px-4 py-3">
        <div className="flex items-center justify-between mb-3">
          <div>
            <h2 className="text-xl font-bold text-gray-900">Calendar</h2>
            <p className="text-sm text-gray-500">{events.length} events scheduled</p>
          </div>
        </div>
        
        <CalendarViewToggle
          currentView={currentView}
          onViewChange={setCurrentView}
        />
      </div>

      {/* Calendar Views */}
      <div className="pb-24">
        {currentView === 'month' && (
          <MonthView
            events={events}
            currentDate={currentDate}
            onDateChange={setCurrentDate}
            onEventPress={handleEventPress}
          />
        )}
        
        {currentView === 'week' && (
          <WeekView
            events={events}
            currentDate={currentDate}
            onDateChange={setCurrentDate}
            onEventPress={handleEventPress}
          />
        )}
        
        {currentView === 'day' && (
          <DayView
            events={events}
            currentDate={currentDate}
            onDateChange={setCurrentDate}
            onEventPress={handleEventPress}
          />
        )}
        
        {currentView === 'agenda' && (
          <AgendaView
            events={events}
            onEventPress={handleEventPress}
          />
        )}
      </div>

      {/* FAB */}
      <QuickScheduleFAB onPress={handleSchedulePress} />
    </div>
  );
}
