'use client';

import React, { useState, useCallback } from 'react';
import { motion } from 'framer-motion';
import { 
  SearchBarWithFilters,
  InfiniteMemoryList,
  TagChips 
} from '@components/mobile/MemoryComponents';
import { Memory, MemoryFilter } from '../../types/index';

// Mock data for demo
const MOCK_MEMORIES: Memory[] = [
  {
    id: 'mem1',
    title: 'API Architecture Design Session',
    content: 'During the architecture review session, we decided to adopt a microservices approach with GraphQL as the query layer. Key points include:\n\n1. Services will communicate via event bus\n2. GraphQL federation for service composition\n3. Redis for caching layer\n4. PostgreSQL for persistent storage\n\nThe team agreed this approach provides the best balance of flexibility and performance.',
    summary: 'Architecture review session notes covering microservices approach with GraphQL federation.',
    agentId: 'zeus',
    tags: ['api', 'architecture', 'graphql', 'microservices'],
    createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000),
    updatedAt: new Date(Date.now() - 2 * 60 * 60 * 1000),
  },
  {
    id: 'mem2',
    title: 'Design System Specification',
    content: 'The mobile design system needs to account for:\n\n- Touch targets minimum 44x44pt\n- Dark mode support with OLED optimization\n- Bottom navigation with 5 primary tabs\n- Swipe gestures for task management\n- Pull-to-refresh on all lists\n\nColor palette uses semantic naming with CSS variables.',
    summary: 'Mobile design system specifications including touch targets, dark mode, and navigation patterns.',
    agentId: 'aphrodite',
    tags: ['design', 'mobile', 'ui', 'design-system'],
    createdAt: new Date(Date.now() - 24 * 60 * 60 * 1000),
    updatedAt: new Date(Date.now() - 24 * 60 * 60 * 1000),
  },
  {
    id: 'mem3',
    title: 'Security Audit Findings',
    content: 'Security review completed. Key findings:\n\n- JWT tokens need shorter expiry (15min)\n- Implement refresh token rotation\n- Add rate limiting on auth endpoints\n- Enable 2FA for admin accounts\n\nAll findings have been prioritized for the next sprint.',
    summary: 'Security audit results with prioritized recommendations for JWT, rate limiting, and 2FA.',
    agentId: 'athena',
    tags: ['security', 'audit', 'jwt', '2fa'],
    createdAt: new Date(Date.now() - 48 * 60 * 60 * 1000),
    updatedAt: new Date(Date.now() - 48 * 60 * 60 * 1000),
  },
  {
    id: 'mem4',
    title: 'Deployment Strategy',
    content: 'New deployment pipeline using:\n\n- GitHub Actions for CI/CD\n- Vercel for frontend hosting\n- Docker containers for backend\n- Terraform for infrastructure\n\nBlue-green deployment strategy to minimize downtime.',
    summary: 'CI/CD pipeline design using GitHub Actions, Vercel, Docker, and Terraform.',
    agentId: 'hephaestus',
    tags: ['deployment', 'ci-cd', 'docker', 'terraform'],
    createdAt: new Date(Date.now() - 72 * 60 * 60 * 1000),
    updatedAt: new Date(Date.now() - 72 * 60 * 60 * 1000),
  },
  {
    id: 'mem5',
    title: 'Content Strategy Q1',
    content: 'Q1 content calendar includes:\n\n- Weekly blog posts on AI/ML\n- Monthly video tutorials\n- Bi-weekly newsletter\n- Daily social media engagement\n\nFocus areas: Agent capabilities, use cases, and community stories.',
    summary: 'Q1 content calendar with focus on AI/ML blog posts, tutorials, and community engagement.',
    agentId: 'hermes',
    tags: ['content', 'strategy', 'marketing', 'q1'],
    createdAt: new Date(Date.now() - 96 * 60 * 60 * 1000),
    updatedAt: new Date(Date.now() - 96 * 60 * 60 * 1000),
  },
];

const AVAILABLE_TAGS = ['api', 'design', 'security', 'deployment', 'content', 'urgent', 'backend', 'mobile'];

export default function MemoryPage() {
  const [memories, setMemories] = useState<Memory[]>(MOCK_MEMORIES);
  const [searchQuery, setSearchQuery] = useState('');
  const [filters, setFilters] = useState<MemoryFilter>({});
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [hasMore, setHasMore] = useState(true);

  const handleLoadMore = useCallback(async () => {
    // Simulate loading more
    await new Promise(resolve => setTimeout(resolve, 1000));
    setHasMore(false);
  }, []);

  const handleMemoryExpand = (id: string) => {
    setMemories(prev => prev.map(m => 
      m.id === id ? { ...m, isExpanded: !m.isExpanded } : m
    ));
  };

  const handleTagSelect = (tag: string) => {
    setSelectedTags(prev => {
      if (prev.includes(tag)) {
        return prev.filter(t => t !== tag);
      }
      return [...prev, tag];
    });
  };

  // Filter memories based on search and filters
  const filteredMemories = memories.filter(memory => {
    const matchesSearch = !searchQuery || 
      memory.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      memory.summary.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesAgent = !filters.agent || memory.agentId === filters.agent;
    
    const matchesTags = selectedTags.length === 0 || 
      selectedTags.some(tag => memory.tags.includes(tag));
    
    return matchesSearch && matchesAgent && matchesTags;
  });

  return (
    <div className="min-h-full bg-gray-50 overflow-y-auto touch-pan-y">
      {/* Search and Filters */}
      <SearchBarWithFilters
        value={searchQuery}
        onChange={setSearchQuery}
        filters={filters}
        onFiltersChange={setFilters}
        availableTags={AVAILABLE_TAGS}
      />

      {/* Tag Chips */}
      <div className="bg-white border-b border-gray-200">
        <TagChips
          tags={AVAILABLE_TAGS}
          selectedTags={selectedTags}
          onTagSelect={handleTagSelect}
        />
      </div>

      {/* Memory List */}
      <InfiniteMemoryList
        memories={filteredMemories}
        onLoadMore={handleLoadMore}
        hasMore={hasMore}
        onMemoryExpand={handleMemoryExpand}
      />
    </div>
  );
}
