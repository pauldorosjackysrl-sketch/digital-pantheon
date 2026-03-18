'use client';

import React, { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Search, 
  X, 
  Filter, 
  Calendar,
  Tag,
  ChevronDown,
  ChevronUp,
  Brain,
  Clock,
  User
} from 'lucide-react';
import { Memory, MemoryFilter, AgentId } from '../../types/index';
import { cn, getAgentById, formatRelativeTime, truncate } from '@lib/utils';
import { useInfiniteScroll } from '@hooks/index';

// ----------------------------------------------------------------------------
// SearchBar with Filters
// ----------------------------------------------------------------------------
interface SearchBarWithFiltersProps {
  value: string;
  onChange: (value: string) => void;
  filters: MemoryFilter;
  onFiltersChange: (filters: MemoryFilter) => void;
  availableTags: string[];
}

export function SearchBarWithFilters({ 
  value, 
  onChange, 
  filters, 
  onFiltersChange,
  availableTags 
}: SearchBarWithFiltersProps) {
  const [isFiltersOpen, setIsFiltersOpen] = useState(false);

  const agents: AgentId[] = ['zeus', 'hermes', 'athena', 'hephaestus', 'aphrodite', 'thoth', 'apollo'];

  const toggleAgent = (agent: AgentId) => {
    const newFilters = { ...filters };
    if (newFilters.agent === agent) {
      delete newFilters.agent;
    } else {
      newFilters.agent = agent;
    }
    onFiltersChange(newFilters);
  };

  const toggleTag = (tag: string) => {
    const newFilters = { ...filters };
    const currentTags = newFilters.tags || [];
    
    if (currentTags.includes(tag)) {
      newFilters.tags = currentTags.filter(t => t !== tag);
    } else {
      newFilters.tags = [...currentTags, tag];
    }
    onFiltersChange(newFilters);
  };

  const clearFilters = () => {
    onFiltersChange({});
    onChange('');
  };

  const hasActiveFilters = filters.agent || (filters.tags?.length ?? 0) > 0 || value;

  return (
    <div className="sticky top-0 z-30 bg-white border-b border-gray-200">
      {/* Search Input */}
      <div className="px-4 py-3">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input
            type="text"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder="Search memories..."
            className="w-full pl-10 pr-10 py-3 bg-gray-100 rounded-xl text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
          
          {value && (
            <button
              onClick={() => onChange('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded-full hover:bg-gray-200"
            >
              <X className="w-4 h-4 text-gray-400" />
            </button>
          )}
        </div>

        <div className="flex items-center justify-between mt-3">
          <button
            onClick={() => setIsFiltersOpen(!isFiltersOpen)}
            className={cn(
              'flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors',
              isFiltersOpen || hasActiveFilters
                ? 'bg-indigo-100 text-indigo-700'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            )}
          >
            <Filter className="w-4 h-4" />
            <span>Filters</span>
            {hasActiveFilters && (
              <span className="px-1.5 py-0.5 bg-indigo-600 text-white text-xs rounded-full">
                {[filters.agent, ...(filters.tags || [])].filter(Boolean).length}
              </span>
            )}
          </button>

          {hasActiveFilters && (
            <button
              onClick={clearFilters}
              className="text-sm text-gray-500 hover:text-gray-700"
            >
              Clear all
            </button>
          )}
        </div>
      </div>

      {/* Expandable Filters */}
      <AnimatePresence>
        {isFiltersOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden border-t border-gray-100"
          >
            <div className="px-4 py-3 space-y-4">
              {/* Agent Filter */}
              <div>
                <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Agent</p>
                <div className="flex flex-wrap gap-2">
                  {agents.map((agentId) => {
                    const agent = getAgentById(agentId);
                    const isSelected = filters.agent === agentId;

                    return (
                      <button
                        key={agentId}
                        onClick={() => toggleAgent(agentId)}
                        className={cn(
                          'flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm transition-colors',
                          isSelected
                            ? 'bg-indigo-600 text-white'
                            : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                        )}
                      >
                        <span>{agent.emoji}</span>
                        <span>{agent.name}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Tags Filter */}
              {availableTags.length > 0 && (
                <div>
                  <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Tags</p>
                  <div className="flex flex-wrap gap-2">
                    {availableTags.map((tag) => {
                      const isSelected = filters.tags?.includes(tag);

                      return (
                        <button
                          key={tag}
                          onClick={() => toggleTag(tag)}
                          className={cn(
                            'px-3 py-1.5 rounded-full text-sm transition-colors',
                            isSelected
                              ? 'bg-indigo-600 text-white'
                              : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                          )}
                        >
                          {tag}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ----------------------------------------------------------------------------
// MemoryCard
// ----------------------------------------------------------------------------
interface MemoryCardProps {
  memory: Memory;
  onExpand: (id: string) => void;
}

export function MemoryCard({ memory, onExpand }: MemoryCardProps) {
  const agent = getAgentById(memory.agentId);
  const isExpanded = memory.isExpanded;

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white border border-gray-200 rounded-2xl overflow-hidden"
    >
      <div className="p-4">
        {/* Header */}
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 bg-gray-100 rounded-xl flex items-center justify-center shrink-0">
            <span className="text-xl">{agent.emoji}</span>
          </div>
          
          <div className="flex-1 min-w-0">
            <h3 className="font-semibold text-gray-900 truncate">{memory.title}</h3>
            <div className="flex items-center gap-2 mt-1">
              <span className="text-sm text-gray-500">{agent.name}</span>
              <span className="text-gray-300">•</span>
              <span className="text-sm text-gray-500">{formatRelativeTime(memory.createdAt)}</span>
            </div>
          </div>
        </div>

        {/* Summary / Content */}
        <div className="mt-3">
          <AnimatePresence initial={false}>
            <motion.div
              initial={false}
              animate={{ height: isExpanded ? 'auto' : 60 }}
              className="overflow-hidden"
            >
              <p className="text-gray-700 leading-relaxed">
                {isExpanded ? memory.content : truncate(memory.summary, 120)}
              </p>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Tags */}
        {memory.tags.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mt-3">
            {memory.tags.slice(0, isExpanded ? undefined : 3).map((tag) => (
              <span 
                key={tag}
                className="px-2 py-0.5 bg-indigo-50 text-indigo-700 text-xs rounded-full"
              >
                {tag}
              </span>
            ))}
            {!isExpanded && memory.tags.length > 3 && (
              <span className="px-2 py-0.5 bg-gray-100 text-gray-600 text-xs rounded-full">
                +{memory.tags.length - 3}
              </span>
            )}
          </div>
        )}

        {/* Expand Button */}
        <button
          onClick={() => onExpand(memory.id)}
          className="flex items-center gap-1 mt-3 text-sm text-indigo-600 font-medium"
        >
          {isExpanded ? (
            <>
              <span>Show less</span>
              <ChevronUp className="w-4 h-4" />
            </>
          ) : (
            <>
              <span>Read more</span>
              <ChevronDown className="w-4 h-4" />
            </>
          )}
        </button>
      </div>
    </motion.div>
  );
}

// ----------------------------------------------------------------------------
// InfiniteMemoryList
// ----------------------------------------------------------------------------
interface InfiniteMemoryListProps {
  memories: Memory[];
  onLoadMore: () => Promise<void>;
  hasMore: boolean;
  onMemoryExpand: (id: string) => void;
}

export function InfiniteMemoryList({ 
  memories, 
  onLoadMore, 
  hasMore,
  onMemoryExpand 
}: InfiniteMemoryListProps) {
  const { setTargetRef, isLoading } = useInfiniteScroll({
    onLoadMore,
    hasMore,
    threshold: 100,
  });

  return (
    <div className="px-4 py-4 space-y-4">
      {memories.length === 0 ? (
        <div className="text-center py-16">
          <div className="w-20 h-20 bg-gray-100 rounded-full mx-auto mb-4 flex items-center justify-center">
            <Brain className="w-10 h-10 text-gray-400" />
          </div>
          <p className="text-gray-500">No memories found</p>
        </div>
      ) : (
        <>
          {memories.map((memory) => (
            <MemoryCard
              key={memory.id}
              memory={memory}
              onExpand={onMemoryExpand}
            />
          ))}
          
          {/* Loading / End indicator */}
          <div ref={setTargetRef} className="py-4 text-center">
            {isLoading ? (
              <div className="flex items-center justify-center gap-2 text-gray-500">
                <div className="w-5 h-5 border-2 border-gray-300 border-t-indigo-600 rounded-full animate-spin" />
                <span>Loading more...</span>
              </div>
            ) : hasMore ? (
              <span className="text-gray-400 text-sm">Scroll for more</span>
            ) : (
              <span className="text-gray-400 text-sm">No more memories</span>
            )}
          </div>
        </>
      )}
    </div>
  );
}

// ----------------------------------------------------------------------------
// TagChips
// ----------------------------------------------------------------------------
interface TagChipsProps {
  tags: string[];
  selectedTags: string[];
  onTagSelect: (tag: string) => void;
}

export function TagChips({ tags, selectedTags, onTagSelect }: TagChipsProps) {
  return (
    <div className="flex gap-2 overflow-x-auto scrollbar-hide py-2 px-4">
      {tags.map((tag) => {
        const isSelected = selectedTags.includes(tag);

        return (
          <motion.button
            key={tag}
            onClick={() => onTagSelect(tag)}
            whileTap={{ scale: 0.95 }}
            className={cn(
              'flex-shrink-0 px-4 py-2 rounded-full text-sm font-medium transition-colors',
              isSelected
                ? 'bg-indigo-600 text-white'
                : 'bg-white border border-gray-200 text-gray-700'
            )}
          >
            {tag}
          </motion.button>
        );
      })}
    </div>
  );
}