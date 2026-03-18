'use client';

import React, { useRef, useState } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { 
  Lightbulb, 
  FileText, 
  Image, 
  Eye, 
  Send,
  ChevronRight,
  Plus,
  Clock,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';
import { ContentStage, ContentStageName, ContentItem } from '../../types/index';
import { cn, kebabToTitle } from '@lib/utils';

// ----------------------------------------------------------------------------
// Stage Carousel
// ----------------------------------------------------------------------------
interface StageCarouselProps {
  stages: ContentStage[];
  activeStageId: string | null;
  onStageSelect: (stageId: string) => void;
}

const STAGE_CONFIG: Record<ContentStageName, { 
  icon: React.ElementType; 
  color: string; 
  bgColor: string;
  label: string;
}> = {
  ideas: { 
    icon: Lightbulb, 
    color: 'text-yellow-600', 
    bgColor: 'bg-yellow-50',
    label: 'Ideas'
  },
  script: { 
    icon: FileText, 
    color: 'text-blue-600', 
    bgColor: 'bg-blue-50',
    label: 'Script'
  },
  visuals: { 
    icon: Image, 
    color: 'text-purple-600', 
    bgColor: 'bg-purple-50',
    label: 'Visuals'
  },
  review: { 
    icon: Eye, 
    color: 'text-orange-600', 
    bgColor: 'bg-orange-50',
    label: 'Review'
  },
  publish: { 
    icon: Send, 
    color: 'text-green-600', 
    bgColor: 'bg-green-50',
    label: 'Publish'
  },
};

export function StageCarousel({ stages, activeStageId, onStageSelect }: StageCarouselProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const { scrollXProgress } = useScroll({ container: scrollRef });
  
  const progressWidth = useTransform(scrollXProgress, [0, 1], ['0%', '100%']);

  return (
    <div className="relative">
      {/* Scrollable Stage Cards */}
      <div 
        ref={scrollRef}
        className="flex gap-3 overflow-x-auto scrollbar-hide px-4 py-3 snap-x snap-mandatory"
        style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
      >
        {stages.map((stage, index) => {
          const config = STAGE_CONFIG[stage.stageName];
          const Icon = config.icon;
          const isActive = activeStageId === stage.id;
          const isCompleted = stage.status === 'completed';

          return (
            <motion.button
              key={stage.id}
              onClick={() => onStageSelect(stage.id)}
              className={cn(
                'flex-shrink-0 w-28 p-3 rounded-2xl snap-center transition-all',
                isActive ? 'bg-indigo-600 shadow-lg shadow-indigo-600/25' : 'bg-white border border-gray-200',
                isCompleted && !isActive && 'ring-2 ring-green-500 ring-offset-1'
              )}
              whileTap={{ scale: 0.95 }}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.05 }}
            >
              <div className={cn(
                'w-10 h-10 rounded-xl flex items-center justify-center mb-2',
                isActive ? 'bg-white/20' : config.bgColor
              )}>
                <Icon className={cn(
                  'w-5 h-5',
                  isActive ? 'text-white' : config.color
                )} />
              </div>
              
              <p className={cn(
                'font-semibold text-sm',
                isActive ? 'text-white' : 'text-gray-900'
              )}>
                {config.label}
              </p>
              
              <div className="flex items-center gap-1 mt-1">
                {isCompleted ? (
                  <CheckCircle2 className="w-3.5 h-3.5 text-green-500" />
                ) : stage.status === 'blocked' ? (
                  <AlertCircle className="w-3.5 h-3.5 text-red-500" />
                ) : (
                  <Clock className={cn(
                    'w-3.5 h-3.5',
                    isActive ? 'text-indigo-200' : 'text-gray-400'
                  )} />
                )}
                <span className={cn(
                  'text-xs',
                  isActive ? 'text-indigo-200' : 'text-gray-500'
                )}>
                  {stage.itemCount} items
                </span>
              </div>
            </motion.button>
          );
        })}
      </div>

      {/* Progress Indicator */}
      <div className="px-4 pb-2">
        <div className="h-1 bg-gray-200 rounded-full overflow-hidden">
          <motion.div 
            className="h-full bg-indigo-600 rounded-full"
            style={{ width: progressWidth }}
          />
        </div>
      </div>
    </div>
  );
}

// ----------------------------------------------------------------------------
// Stage Card Detail
// ----------------------------------------------------------------------------
interface StageCardDetailProps {
  stage: ContentStage;
  items: ContentItem[];
  onItemPress: (item: ContentItem) => void;
  onAddItem: () => void;
}

export function StageCardDetail({ stage, items, onItemPress, onAddItem }: StageCardDetailProps) {
  const config = STAGE_CONFIG[stage.stageName];
  const Icon = config.icon;

  return (
    <div className="px-4 py-4">
      {/* Stage Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className={cn('w-12 h-12 rounded-2xl flex items-center justify-center', config.bgColor)}>
            <Icon className={cn('w-6 h-6', config.color)} />
          </div>
          <div>
            <h2 className="text-xl font-bold text-gray-900">{config.label}</h2>
            <p className="text-sm text-gray-500">{items.length} items in this stage</p>
          </div>
        </div>
        
        <motion.button
          whileTap={{ scale: 0.95 }}
          onClick={onAddItem}
          className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-xl font-medium"
        >
          <Plus className="w-4 h-4" />
          <span>Add</span>
        </motion.button>
      </div>

      {/* Progress Bar */}
      <div className="mb-6">
        <div className="flex items-center justify-between text-sm mb-2">
          <span className="text-gray-500">Progress</span>
          <span className="font-medium text-gray-900">
            {Math.round((items.filter(i => i.status === 'completed').length / Math.max(items.length, 1)) * 100)}%
          </span>
        </div>
        <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
          <div 
            className={cn('h-full rounded-full transition-all duration-500', config.color.replace('text', 'bg'))}
            style={{ 
              width: `${(items.filter(i => i.status === 'completed').length / Math.max(items.length, 1)) * 100}%` 
            }}
          />
        </div>
      </div>

      {/* Items List */}
      <div className="space-y-3">
        {items.length === 0 ? (
          <div className="text-center py-12 bg-gray-50 rounded-2xl">
            <div className={cn('w-16 h-16 rounded-full mx-auto mb-3 flex items-center justify-center', config.bgColor)}>
              <Icon className={cn('w-8 h-8', config.color)} />
            </div>
            <p className="text-gray-500">No items yet</p>
            <button
              onClick={onAddItem}
              className="mt-3 text-indigo-600 font-medium"
            >
              Add your first item
            </button>
          </div>
        ) : (
          items.map((item, index) => (
            <motion.button
              key={item.id}
              onClick={() => onItemPress(item)}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
              className="w-full p-4 bg-white border border-gray-200 rounded-2xl text-left active:bg-gray-50 transition-colors"
            >
              <div className="flex items-center gap-3">
                <div className={cn(
                  'w-2 h-12 rounded-full',
                  item.status === 'completed' ? 'bg-green-500' : 
                  item.status === 'in_progress' ? 'bg-blue-500' : 
                  item.status === 'blocked' ? 'bg-red-500' : 'bg-gray-300'
                )} />
                
                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold text-gray-900 truncate">{item.title}</h3>
                  <p className="text-sm text-gray-500 mt-0.5 line-clamp-1">{item.description}</p>
                  
                  <div className="flex items-center gap-3 mt-2">
                    <span className={cn(
                      'text-xs px-2 py-0.5 rounded-full',
                      item.status === 'completed' ? 'bg-green-100 text-green-700' :
                      item.status === 'in_progress' ? 'bg-blue-100 text-blue-700' :
                      item.status === 'blocked' ? 'bg-red-100 text-red-700' :
                      'bg-gray-100 text-gray-600'
                    )}>
                      {kebabToTitle(item.status)}
                    </span>
                  </div>
                </div>
                
                <ChevronRight className="w-5 h-5 text-gray-400" />
              </div>
            </motion.button>
          ))
        )}
      </div>
    </div>
  );
}

// ----------------------------------------------------------------------------
// Content Pipeline Progress
// ----------------------------------------------------------------------------
interface PipelineProgressProps {
  stages: ContentStage[];
}

export function PipelineProgress({ stages }: PipelineProgressProps) {
  const completedStages = stages.filter(s => s.status === 'completed').length;
  const totalStages = stages.length;
  const progress = (completedStages / totalStages) * 100;

  return (
    <div className="px-4 py-4 bg-gradient-to-r from-indigo-600 to-purple-600">
      <div className="flex items-center justify-between text-white mb-3">
        <div>
          <p className="text-sm opacity-80">Pipeline Progress</p>
          <p className="text-2xl font-bold">{completedStages}/{totalStages} Stages</p>
        </div>
        <div className="text-right">
          <p className="text-3xl font-bold">{Math.round(progress)}%</p>
        </div>
      </div>

      {/* Stage Dots */}
      <div className="flex items-center gap-2">
        {stages.map((stage, index) => {
          const config = STAGE_CONFIG[stage.stageName];
          const isCompleted = stage.status === 'completed';
          const isActive = stage.status === 'in_progress';

          return (
            <div key={stage.id} className="flex items-center">
              <motion.div
                initial={false}
                animate={{ 
                  scale: isActive ? 1.2 : 1,
                  backgroundColor: isCompleted ? '#10b981' : isActive ? '#ffffff' : 'rgba(255,255,255,0.3)'
                }}
                className={cn(
                  'w-3 h-3 rounded-full',
                  isActive && 'ring-2 ring-white ring-offset-2 ring-offset-indigo-600'
                )}
              />
              {index < stages.length - 1 && (
                <div 
                  className={cn(
                    'w-6 h-0.5 mx-1',
                    isCompleted ? 'bg-green-500' : 'bg-white/30'
                  )} 
                />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}