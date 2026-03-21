'use client';

import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';

interface CreateTaskModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (task: CreateTaskData) => void;
  loading?: boolean;
}

export interface CreateTaskData {
  title: string;
  description: string;
  assignee: string;
  priority: 'urgent' | 'high' | 'medium' | 'low';
}

const divineAgents = [
  { id: 'zeus', name: 'ZEUS', title: 'King of Olympus', icon: '⚡', color: '#D4AF37' },
  { id: 'aphrodite', name: 'APHRODITE', title: 'Goddess of Beauty', icon: '🌸', color: '#FFB6C1' },
  { id: 'apollo', name: 'APOLLO', title: 'God of Code', icon: '☀️', color: '#FFA500' },
  { id: 'hermes', name: 'HERMES', title: 'Messenger of the Gods', icon: '📡', color: '#87CEEB' },
  { id: 'athena', name: 'ATHENA', title: 'Goddess of Wisdom', icon: '🛡️', color: '#A09080' },
  { id: 'hephaestus', name: 'HEPHAESTUS', title: 'God of the Forge', icon: '🔨', color: '#CD5C5C' },
];

const priorityOptions = [
  { value: 'urgent', label: '⚡ Wrath of Zeus', color: 'text-red-500' },
  { value: 'high', label: '🔥 Blessing of Ares', color: 'text-orange-500' },
  { value: 'medium', label: '✨ Favor of Athena', color: 'text-amber-400' },
  { value: 'low', label: '☁️ Whim of Zephyr', color: 'text-stone-500' },
];

export function CreateTaskModal({ isOpen, onClose, onSubmit, loading }: CreateTaskModalProps) {
  const [formData, setFormData] = useState<CreateTaskData>({
    title: '',
    description: '',
    assignee: '',
    priority: 'medium',
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (formData.title.trim() && formData.assignee) {
      onSubmit(formData);
      // Reset form
      setFormData({
        title: '',
        description: '',
        assignee: '',
        priority: 'medium',
      });
    }
  };

  const selectedAgent = divineAgents.find(a => a.id === formData.assignee);

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-lg bg-gradient-to-br from-[#1A1A24] to-[#0D0D12] border-[#D4AF37]/30 text-[#F8F6F0]">
        {/* Divine Header */}
        <DialogHeader>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-[#D4AF37]/30 to-[#D4AF37]/10 border border-[#D4AF37]/50 flex items-center justify-center text-xl">
              📜
            </div>
            <div>
              <DialogTitle className="text-xl font-bold text-[#D4AF37] divine-heading tracking-wider">
                Issue Divine Decree
              </DialogTitle>
              <p className="text-xs text-[#8A8A9A] mt-0.5">
                Command the Pantheon to fulfill your will
              </p>
            </div>
          </div>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-5 mt-4">
          {/* Title */}
          <div className="space-y-2">
            <Label htmlFor="title" className="text-sm text-[#B8941F] divine-heading tracking-wider">
              Decree Title
            </Label>
            <Input
              id="title"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              placeholder="What must be accomplished?"
              className="bg-[#0D0D12]/80 border-[#D4AF37]/30 text-[#F8F6F0] placeholder:text-[#4A4A5A] focus:border-[#D4AF37]/60 focus:ring-[#D4AF37]/20"
              required
            />
          </div>

          {/* Description */}
          <div className="space-y-2">
            <Label htmlFor="description" className="text-sm text-[#B8941F] divine-heading tracking-wider">
              Sacred Instructions
            </Label>
            <Textarea
              id="description"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="Describe the task in detail..."
              rows={4}
              className="bg-[#0D0D12]/80 border-[#D4AF37]/30 text-[#F8F6F0] placeholder:text-[#4A4A5A] focus:border-[#D4AF37]/60 focus:ring-[#D4AF37]/20 resize-none"
            />
          </div>

          {/* Assignee & Priority Row */}
          <div className="grid grid-cols-2 gap-4">
            {/* Assignee */}
            <div className="space-y-2">
              <Label htmlFor="assignee" className="text-sm text-[#B8941F] divine-heading tracking-wider">
                Assign to Deity
              </Label>
              <Select
                value={formData.assignee}
                onValueChange={(value) => setFormData({ ...formData, assignee: value })}
              >
                <SelectTrigger 
                  id="assignee"
                  className="bg-[#0D0D12]/80 border-[#D4AF37]/30 text-[#F8F6F0] focus:ring-[#D4AF37]/20"
                >
                  <SelectValue placeholder="Choose deity..." />
                </SelectTrigger>
                <SelectContent className="bg-[#1A1A24] border-[#D4AF37]/30">
                  {divineAgents.map((agent) => (
                    <SelectItem 
                      key={agent.id} 
                      value={agent.id}
                      className="text-[#F8F6F0] focus:bg-[#D4AF37]/20 focus:text-[#F8F6F0]"
                    >
                      <div className="flex items-center gap-2">
                        <span>{agent.icon}</span>
                        <span>{agent.name}</span>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Priority */}
            <div className="space-y-2">
              <Label htmlFor="priority" className="text-sm text-[#B8941F] divine-heading tracking-wider">
                Divine Priority
              </Label>
              <Select
                value={formData.priority}
                onValueChange={(value: CreateTaskData['priority']) => setFormData({ ...formData, priority: value })}
              >
                <SelectTrigger 
                  id="priority"
                  className="bg-[#0D0D12]/80 border-[#D4AF37]/30 text-[#F8F6F0] focus:ring-[#D4AF37]/20"
                >
                  <SelectValue placeholder="Select priority..." />
                </SelectTrigger>
                <SelectContent className="bg-[#1A1A24] border-[#D4AF37]/30">
                  {priorityOptions.map((option) => (
                    <SelectItem 
                      key={option.value} 
                      value={option.value}
                      className="text-[#F8F6F0] focus:bg-[#D4AF37]/20 focus:text-[#F8F6F0]"
                    >
                      <span className={option.color}>{option.label}</span>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Selected Agent Preview */}
          {selectedAgent && (
            <div 
              className="p-3 rounded-lg border flex items-center gap-3"
              style={{
                background: `linear-gradient(135deg, ${selectedAgent.color}15 0%, transparent 100%)`,
                borderColor: `${selectedAgent.color}40`,
              }}
            >
              <div 
                className="w-10 h-10 rounded-lg flex items-center justify-center text-xl"
                style={{ 
                  background: `linear-gradient(135deg, ${selectedAgent.color}40 0%, ${selectedAgent.color}15 100%)`,
                  border: `1px solid ${selectedAgent.color}60`,
                }}
              >
                {selectedAgent.icon}
              </div>
              <div>
                <p className="text-sm font-medium text-[#F8F6F0]">{selectedAgent.name}</p>
                <p className="text-xs text-[#8A8A9A]">{selectedAgent.title}</p>
              </div>
              {formData.assignee === 'zeus' && (
                <div className="ml-auto text-xs text-[#D4AF37] bg-[#D4AF37]/10 px-2 py-1 rounded border border-[#D4AF37]/30">
                  ⚡ Auto-Orchestration
                </div>
              )}
            </div>
          )}

          {/* Actions */}
          <div className="flex gap-3 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              className="flex-1 border-[#4A4A5A] text-[#8A8A9A] hover:text-[#F8F6F0] hover:border-[#8A8A9A] bg-transparent"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={!formData.title.trim() || !formData.assignee || loading}
              className="flex-1 bg-gradient-to-r from-[#D4AF37] to-[#B8860B] text-[#0D0D12] font-bold hover:shadow-[0_0_20px_rgba(212,175,55,0.4)] disabled:opacity-50"
            >
              {loading ? (
                <span className="flex items-center gap-2">
                  <span className="w-4 h-4 border-2 border-[#0D0D12] border-t-transparent rounded-full animate-spin" />
                  Issuing Decree...
                </span>
              ) : (
                <span className="flex items-center gap-2">
                  <span>⚡</span>
                  Issue Decree
                  <span>⚡</span>
                </span>
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
