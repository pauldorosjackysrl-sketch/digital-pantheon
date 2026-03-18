'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  StageCarousel,
  StageCardDetail,
  PipelineProgress 
} from '@components/mobile/ContentPipelineComponents';
import { ContentStage, ContentStageName, ContentItem } from '../../types/index';

// Mock data for demo
const MOCK_STAGES: ContentStage[] = [
  {
    id: '1',
    projectId: 'proj1',
    stageName: 'ideas',
    content: 'Content ideas collection',
    attachments: [],
    assignedAgent: 'aphrodite',
    status: 'completed',
    orderIndex: 0,
    itemCount: 4,
  },
  {
    id: '2',
    projectId: 'proj1',
    stageName: 'script',
    content: 'Script writing',
    attachments: [],
    assignedAgent: 'thoth',
    status: 'in_progress',
    orderIndex: 1,
    itemCount: 2,
  },
  {
    id: '3',
    projectId: 'proj1',
    stageName: 'visuals',
    content: 'Visual design',
    attachments: [],
    assignedAgent: 'aphrodite',
    status: 'pending',
    orderIndex: 2,
    itemCount: 1,
  },
  {
    id: '4',
    projectId: 'proj1',
    stageName: 'review',
    content: 'Content review',
    attachments: [],
    assignedAgent: 'zeus',
    status: 'pending',
    orderIndex: 3,
    itemCount: 3,
  },
  {
    id: '5',
    projectId: 'proj1',
    stageName: 'publish',
    content: 'Publishing',
    attachments: [],
    assignedAgent: 'hermes',
    status: 'pending',
    orderIndex: 4,
    itemCount: 12,
  },
];

const MOCK_ITEMS: Record<string, ContentItem[]> = {
  '1': [
    {
      id: 'item1',
      stageId: '1',
      title: 'Blog Post: AI Trends 2025',
      description: 'Comprehensive analysis of upcoming AI trends',
      status: 'completed',
      createdAt: new Date(Date.now() - 48 * 60 * 60 * 1000),
      updatedAt: new Date(Date.now() - 24 * 60 * 60 * 1000),
    },
    {
      id: 'item2',
      stageId: '1',
      title: 'Video Tutorial Series',
      description: 'Getting started with Pantheon mobile',
      status: 'completed',
      createdAt: new Date(Date.now() - 72 * 60 * 60 * 1000),
      updatedAt: new Date(Date.now() - 48 * 60 * 60 * 1000),
    },
    {
      id: 'item3',
      stageId: '1',
      title: 'Product Launch Thread',
      description: 'Twitter/X thread for product announcement',
      status: 'completed',
      createdAt: new Date(Date.now() - 24 * 60 * 60 * 1000),
      updatedAt: new Date(Date.now() - 12 * 60 * 60 * 1000),
    },
    {
      id: 'item4',
      stageId: '1',
      title: 'March Newsletter',
      description: 'Monthly newsletter content',
      status: 'completed',
      createdAt: new Date(Date.now() - 12 * 60 * 60 * 1000),
      updatedAt: new Date(Date.now() - 6 * 60 * 60 * 1000),
    },
  ],
  '2': [
    {
      id: 'item5',
      stageId: '2',
      title: 'API Documentation Video',
      description: 'Script for API docs tutorial',
      status: 'in_progress',
      createdAt: new Date(Date.now() - 24 * 60 * 60 * 1000),
      updatedAt: new Date(Date.now() - 2 * 60 * 60 * 1000),
    },
    {
      id: 'item6',
      stageId: '2',
      title: 'Migration Guide',
      description: 'Guide for migrating from v1 to v2',
      status: 'pending',
      createdAt: new Date(Date.now() - 12 * 60 * 60 * 1000),
      updatedAt: new Date(Date.now() - 12 * 60 * 60 * 1000),
    },
  ],
  '3': [
    {
      id: 'item7',
      stageId: '3',
      title: 'Dashboard Mockups',
      description: 'Visual designs for new dashboard',
      status: 'pending',
      createdAt: new Date(Date.now() - 6 * 60 * 60 * 1000),
      updatedAt: new Date(Date.now() - 6 * 60 * 60 * 1000),
    },
  ],
  '4': [
    {
      id: 'item8',
      stageId: '4',
      title: 'Security Audit Post',
      description: 'Security best practices article',
      status: 'pending',
      createdAt: new Date(Date.now() - 48 * 60 * 60 * 1000),
      updatedAt: new Date(Date.now() - 24 * 60 * 60 * 1000),
    },
    {
      id: 'item9',
      stageId: '4',
      title: 'Quick Start Guide',
      description: 'Getting started guide review',
      status: 'in_progress',
      createdAt: new Date(Date.now() - 24 * 60 * 60 * 1000),
      updatedAt: new Date(Date.now() - 4 * 60 * 60 * 1000),
    },
    {
      id: 'item10',
      stageId: '4',
      title: 'Agent Announcement',
      description: 'New agent launch announcement',
      status: 'pending',
      createdAt: new Date(Date.now() - 12 * 60 * 60 * 1000),
      updatedAt: new Date(Date.now() - 12 * 60 * 60 * 1000),
    },
  ],
  '5': [],
};

export default function ContentPage() {
  const [stages] = useState<ContentStage[]>(MOCK_STAGES);
  const [activeStageId, setActiveStageId] = useState<string | null>('2');

  const activeStage = stages.find(s => s.id === activeStageId);
  const activeItems = activeStageId ? MOCK_ITEMS[activeStageId] || [] : [];

  const handleItemPress = (item: ContentItem) => {
    console.log('Item pressed:', item);
  };

  const handleAddItem = () => {
    console.log('Add item clicked');
  };

  return (
    <div className="min-h-full bg-gray-50 overflow-y-auto touch-pan-y">
      {/* Pipeline Progress */}
      <PipelineProgress stages={stages} />

      {/* Stage Carousel */}
      <div className="bg-white border-b border-gray-200">
        <StageCarousel
          stages={stages}
          activeStageId={activeStageId}
          onStageSelect={setActiveStageId}
        />
      </div>

      {/* Stage Detail */}
      {activeStage && (
        <StageCardDetail
          stage={activeStage}
          items={activeItems}
          onItemPress={handleItemPress}
          onAddItem={handleAddItem}
        />
      )}
    </div>
  );
}
