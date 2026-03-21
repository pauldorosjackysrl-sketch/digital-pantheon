'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

interface ProjectTemplate {
  id: string;
  name: string;
  description: string;
  icon: string;
  type: 'mobile' | 'web' | 'ecommerce' | 'landing' | 'api';
  color: string;
}

const templates: ProjectTemplate[] = [
  {
    id: 'mobile-react',
    name: 'React Native App',
    description: 'Cross-platform mobile app with React Native',
    icon: '📱',
    type: 'mobile',
    color: '#8B5CF6',
  },
  {
    id: 'mobile-flutter',
    name: 'Flutter App',
    description: 'Beautiful native apps with Flutter',
    icon: '🦋',
    type: 'mobile',
    color: '#06B6D4',
  },
  {
    id: 'web-next',
    name: 'Next.js App',
    description: 'Full-stack React with Next.js',
    icon: '▲',
    type: 'web',
    color: '#3B82F6',
  },
  {
    id: 'web-react',
    name: 'React SPA',
    description: 'Single page application with React',
    icon: '⚛️',
    type: 'web',
    color: '#61DAFB',
  },
  {
    id: 'ecommerce-shopify',
    name: 'Shopify Store',
    description: 'E-commerce powered by Shopify',
    icon: '🛍️',
    type: 'ecommerce',
    color: '#10B981',
  },
  {
    id: 'ecommerce-custom',
    name: 'Custom Store',
    description: 'Custom-built e-commerce platform',
    icon: '🏪',
    type: 'ecommerce',
    color: '#F59E0B',
  },
  {
    id: 'landing-product',
    name: 'Product Launch',
    description: 'High-converting product landing page',
    icon: '🚀',
    type: 'landing',
    color: '#EC4899',
  },
  {
    id: 'landing-saas',
    name: 'SaaS Landing',
    description: 'SaaS marketing landing page',
    icon: '☁️',
    type: 'landing',
    color: '#6366F1',
  },
  {
    id: 'api-rest',
    name: 'REST API',
    description: 'RESTful API with documentation',
    icon: '🔌',
    type: 'api',
    color: '#EF4444',
  },
  {
    id: 'api-graphql',
    name: 'GraphQL API',
    description: 'GraphQL API with playground',
    icon: '◈',
    type: 'api',
    color: '#E535AB',
  },
];

const projectTypes = [
  { id: 'mobile', label: 'Mobile App', icon: '📱', color: '#8B5CF6' },
  { id: 'web', label: 'Web App', icon: '🌐', color: '#3B82F6' },
  { id: 'ecommerce', label: 'E-commerce', icon: '🛒', color: '#10B981' },
  { id: 'landing', label: 'Landing Page', icon: '🎯', color: '#F59E0B' },
  { id: 'api', label: 'API', icon: '🔌', color: '#EF4444' },
];

export default function NewProjectPage() {
  const router = useRouter();
  const [projectName, setProjectName] = useState('');
  const [selectedType, setSelectedType] = useState<string>('');
  const [selectedTemplate, setSelectedTemplate] = useState<string>('');
  const [description, setDescription] = useState('');
  const [isCreating, setIsCreating] = useState(false);

  const filteredTemplates = selectedType
    ? templates.filter((t) => t.type === selectedType)
    : templates;

  const handleCreate = async () => {
    if (!projectName || !selectedType || !selectedTemplate) return;

    setIsCreating(true);

    // Simulate creating project in Supabase
    // const { data, error } = await supabase
    //   .from('projects')
    //   .insert([{ name: projectName, type: selectedType, template: selectedTemplate, description }])
    //   .select();

    await new Promise((resolve) => setTimeout(resolve, 1500));

    // Redirect to the new project
    router.push('/dashboard/factory/1'); // Replace with actual project ID
  };

  const isValid = projectName && selectedType && selectedTemplate;

  return (
    <div className="h-full flex flex-col overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-6">
          <div className="hidden md:flex flex-col items-center">
            <div className="w-4 h-16 column-texture rounded-t" />
            <div className="w-6 h-2 column-capital" />
          </div>

          <div>
            <h1 className="text-3xl font-bold text-gold-gradient divine-heading tracking-[0.15em] flex items-center gap-3">
              ⚒️ FORGE NEW CREATION
            </h1>
            <p className="text-[#A09080] text-sm mt-1 tracking-wide">
              Shape your vision into reality
            </p>
          </div>
        </div>

        <Link
          href="/dashboard/factory"
          className="px-4 py-2 rounded-lg bg-[rgba(26,31,46,0.8)] border border-[rgba(212,175,55,0.2)] text-[#A09080] hover:text-[#D4AF37] hover:border-[rgba(212,175,55,0.4)] transition-all"
        >
          ← Back to Forge
        </Link>
      </div>

      {/* Form Content */}
      <div className="flex-1 overflow-y-auto pb-8">
        <div className="max-w-4xl mx-auto space-y-8">
          {/* Project Name */}
          <div className="bg-gradient-to-br from-[rgba(26,31,46,0.95)] to-[rgba(13,17,23,0.98)] rounded-xl border border-[rgba(212,175,55,0.15)] p-6">
            <label className="block text-[#D4AF37] text-sm font-medium mb-3 uppercase tracking-wider">
              Name Your Creation
            </label>
            <input
              type="text"
              value={projectName}
              onChange={(e) => setProjectName(e.target.value)}
              placeholder="e.g., Olympus Mobile, Temple Commerce..."
              className="w-full px-4 py-3 bg-[rgba(13,17,23,0.8)] border border-[rgba(139,115,85,0.3)] rounded-lg text-[#E8E4DC] placeholder-[#6B5B4F] focus:outline-none focus:border-[#D4AF37] focus:shadow-[0_0_15px_rgba(212,175,55,0.2)] transition-all"
            />
          </div>

          {/* Project Type */}
          <div>
            <label className="block text-[#D4AF37] text-sm font-medium mb-4 uppercase tracking-wider">
              Choose Project Type
            </label>
            <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
              {projectTypes.map((type) => (
                <button
                  key={type.id}
                  onClick={() => {
                    setSelectedType(type.id);
                    setSelectedTemplate('');
                  }}
                  className={`p-4 rounded-xl border transition-all duration-300 flex flex-col items-center gap-2 ${
                    selectedType === type.id
                      ? 'border-[#D4AF37] bg-[rgba(212,175,55,0.15)] shadow-[0_0_20px_rgba(212,175,55,0.2)]'
                      : 'border-[rgba(139,115,85,0.3)] bg-[rgba(26,31,46,0.6)] hover:border-[rgba(212,175,55,0.3)]'
                  }`}
                >
                  <span className="text-2xl">{type.icon}</span>
                  <span
                    className={`text-xs font-medium ${
                      selectedType === type.id ? 'text-[#D4AF37]' : 'text-[#A09080]'
                    }`}
                  >
                    {type.label}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Template Selection */}
          <div>
            <label className="block text-[#D4AF37] text-sm font-medium mb-4 uppercase tracking-wider">
              Select a Template
            </label>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredTemplates.map((template) => (
                <button
                  key={template.id}
                  onClick={() => setSelectedTemplate(template.id)}
                  className={`group relative p-4 rounded-xl border transition-all duration-300 text-left ${
                    selectedTemplate === template.id
                      ? 'border-[#D4AF37] bg-[rgba(212,175,55,0.15)] shadow-[0_0_20px_rgba(212,175,55,0.2)]'
                      : 'border-[rgba(139,115,85,0.3)] bg-[rgba(26,31,46,0.6)] hover:border-[rgba(212,175,55,0.3)]'
                  }`}
                >
                  <div className="flex items-start gap-4">
                    <div
                      className="w-12 h-12 rounded-lg flex items-center justify-center text-2xl flex-shrink-0"
                      style={{
                        backgroundColor: `${template.color}20`,
                        border: `1px solid ${template.color}40`,
                      }}
                    >
                      {template.icon}
                    </div>
                    <div className="flex-1">
                      <h3
                        className={`font-semibold mb-1 ${
                          selectedTemplate === template.id
                            ? 'text-[#D4AF37]'
                            : 'text-[#E8E4DC] group-hover:text-[#D4AF37]'
                        } transition-colors`}
                      >
                        {template.name}
                      </h3>
                      <p className="text-sm text-[#A09080]">{template.description}</p>
                    </div>
                    {selectedTemplate === template.id && (
                      <div className="text-[#D4AF37]">✓</div>
                    )}
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Description */}
          <div className="bg-gradient-to-br from-[rgba(26,31,46,0.95)] to-[rgba(13,17,23,0.98)] rounded-xl border border-[rgba(212,175,55,0.15)] p-6">
            <label className="block text-[#D4AF37] text-sm font-medium mb-3 uppercase tracking-wider">
              Description (Optional)
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe your project vision..."
              rows={3}
              className="w-full px-4 py-3 bg-[rgba(13,17,23,0.8)] border border-[rgba(139,115,85,0.3)] rounded-lg text-[#E8E4DC] placeholder-[#6B5B4F] focus:outline-none focus:border-[#D4AF37] focus:shadow-[0_0_15px_rgba(212,175,55,0.2)] transition-all resize-none"
            />
          </div>

          {/* Create Button */}
          <div className="flex justify-end pt-4">
            <button
              onClick={handleCreate}
              disabled={!isValid || isCreating}
              className={`px-8 py-4 rounded-xl font-bold text-lg tracking-wider transition-all duration-300 flex items-center gap-3 ${
                isValid && !isCreating
                  ? 'bg-gradient-to-r from-[#B8941F] via-[#D4AF37] to-[#B8941F] text-[#0D1117] hover:shadow-[0_0_40px_rgba(212,175,55,0.5)] divine-heading'
                  : 'bg-[rgba(139,115,85,0.3)] text-[#6B5B4F] cursor-not-allowed'
              }`}
            >
              {isCreating ? (
                <>
                  <div className="w-5 h-5 border-2 border-[#0D1117] border-t-transparent rounded-full animate-spin" />
                  <span>Forging...</span>
                </>
              ) : (
                <>
                  <span>🔥</span>
                  <span>Create & Analyze</span>
                  <span>🔥</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
