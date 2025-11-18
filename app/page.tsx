'use client';

import { useState } from 'react';
import { Sparkles, Plus, FileText, Send, Check, X, Trash2 } from 'lucide-react';

interface Template {
  id: string;
  name: string;
  format: string;
  placeholders: string[];
}

interface Post {
  id: string;
  content: string;
  template: string;
  status: 'pending' | 'approved' | 'rejected';
  createdAt: string;
}

export default function Home() {
  const [templates, setTemplates] = useState<Template[]>([
    {
      id: '1',
      name: 'Product Launch',
      format: '🚀 Exciting news! We\'re launching {{product_name}}!\n\n{{description}}\n\n{{cta}}\n\n{{hashtags}}',
      placeholders: ['product_name', 'description', 'cta', 'hashtags']
    },
    {
      id: '2',
      name: 'Weekly Update',
      format: '📊 Week in Review\n\nThis week we:\n{{achievement_1}}\n{{achievement_2}}\n{{achievement_3}}\n\nWhat are you working on? {{hashtags}}',
      placeholders: ['achievement_1', 'achievement_2', 'achievement_3', 'hashtags']
    }
  ]);

  const [posts, setPosts] = useState<Post[]>([]);
  const [activeTab, setActiveTab] = useState<'templates' | 'generate' | 'approve'>('templates');

  const [newTemplate, setNewTemplate] = useState({ name: '', format: '' });
  const [selectedTemplate, setSelectedTemplate] = useState<Template | null>(null);
  const [templateData, setTemplateData] = useState<Record<string, string>>({});
  const [generatedContent, setGeneratedContent] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);

  const extractPlaceholders = (format: string): string[] => {
    const regex = /\{\{(\w+)\}\}/g;
    const matches = format.matchAll(regex);
    return Array.from(new Set([...matches].map(m => m[1])));
  };

  const handleCreateTemplate = () => {
    if (newTemplate.name && newTemplate.format) {
      const placeholders = extractPlaceholders(newTemplate.format);
      const template: Template = {
        id: Date.now().toString(),
        name: newTemplate.name,
        format: newTemplate.format,
        placeholders
      };
      setTemplates([...templates, template]);
      setNewTemplate({ name: '', format: '' });
    }
  };

  const handleDeleteTemplate = (id: string) => {
    setTemplates(templates.filter(t => t.id !== id));
  };

  const handleGeneratePost = async () => {
    if (!selectedTemplate) return;

    setIsGenerating(true);
    let content = selectedTemplate.format;

    for (const [key, value] of Object.entries(templateData)) {
      content = content.replace(new RegExp(`\\{\\{${key}\\}\\}`, 'g'), value);
    }

    try {
      const response = await fetch('/api/enhance', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content })
      });

      if (response.ok) {
        const data = await response.json();
        setGeneratedContent(data.enhanced || content);
      } else {
        setGeneratedContent(content);
      }
    } catch (error) {
      setGeneratedContent(content);
    }

    setIsGenerating(false);
  };

  const handleSubmitForApproval = () => {
    if (generatedContent && selectedTemplate) {
      const post: Post = {
        id: Date.now().toString(),
        content: generatedContent,
        template: selectedTemplate.name,
        status: 'pending',
        createdAt: new Date().toISOString()
      };
      setPosts([post, ...posts]);
      setGeneratedContent('');
      setTemplateData({});
      setSelectedTemplate(null);
      setActiveTab('approve');
    }
  };

  const handleApprovePost = (id: string) => {
    setPosts(posts.map(p => p.id === id ? { ...p, status: 'approved' } : p));
  };

  const handleRejectPost = (id: string) => {
    setPosts(posts.map(p => p.id === id ? { ...p, status: 'rejected' } : p));
  };

  const handleDeletePost = (id: string) => {
    setPosts(posts.filter(p => p.id !== id));
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="text-center mb-12">
          <div className="flex items-center justify-center gap-3 mb-4">
            <Sparkles className="w-10 h-10 text-purple-600" />
            <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
              Social Media Automation Agent
            </h1>
          </div>
          <p className="text-gray-600 dark:text-gray-400">
            Create templates, generate posts, and approve before publishing
          </p>
        </div>

        <div className="flex gap-4 mb-8 border-b border-gray-200 dark:border-gray-700">
          <button
            onClick={() => setActiveTab('templates')}
            className={`px-6 py-3 font-semibold transition-colors ${
              activeTab === 'templates'
                ? 'text-blue-600 border-b-2 border-blue-600'
                : 'text-gray-600 hover:text-gray-900 dark:text-gray-400'
            }`}
          >
            <FileText className="w-5 h-5 inline mr-2" />
            Templates
          </button>
          <button
            onClick={() => setActiveTab('generate')}
            className={`px-6 py-3 font-semibold transition-colors ${
              activeTab === 'generate'
                ? 'text-blue-600 border-b-2 border-blue-600'
                : 'text-gray-600 hover:text-gray-900 dark:text-gray-400'
            }`}
          >
            <Plus className="w-5 h-5 inline mr-2" />
            Generate Post
          </button>
          <button
            onClick={() => setActiveTab('approve')}
            className={`px-6 py-3 font-semibold transition-colors relative ${
              activeTab === 'approve'
                ? 'text-blue-600 border-b-2 border-blue-600'
                : 'text-gray-600 hover:text-gray-900 dark:text-gray-400'
            }`}
          >
            <Check className="w-5 h-5 inline mr-2" />
            Approve Posts
            {posts.filter(p => p.status === 'pending').length > 0 && (
              <span className="absolute top-2 right-2 w-5 h-5 bg-red-500 text-white text-xs rounded-full flex items-center justify-center">
                {posts.filter(p => p.status === 'pending').length}
              </span>
            )}
          </button>
        </div>

        {activeTab === 'templates' && (
          <div className="space-y-6">
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
              <h2 className="text-2xl font-bold mb-4">Create New Template</h2>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-2">Template Name</label>
                  <input
                    type="text"
                    value={newTemplate.name}
                    onChange={(e) => setNewTemplate({ ...newTemplate, name: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                    placeholder="e.g., Product Launch"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">
                    Template Format <span className="text-gray-500 text-xs">(use {`{{placeholder}}`} for variables)</span>
                  </label>
                  <textarea
                    value={newTemplate.format}
                    onChange={(e) => setNewTemplate({ ...newTemplate, format: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white h-32"
                    placeholder="e.g., 🚀 Exciting news! {{product_name}} is here!\n\n{{description}}"
                  />
                </div>
                <button
                  onClick={handleCreateTemplate}
                  className="w-full bg-gradient-to-r from-blue-600 to-purple-600 text-white py-3 rounded-lg font-semibold hover:shadow-lg transition-shadow"
                >
                  <Plus className="w-5 h-5 inline mr-2" />
                  Create Template
                </button>
              </div>
            </div>

            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
              <h2 className="text-2xl font-bold mb-4">Your Templates</h2>
              <div className="grid gap-4">
                {templates.map((template) => (
                  <div key={template.id} className="border border-gray-200 dark:border-gray-700 rounded-lg p-4">
                    <div className="flex justify-between items-start mb-2">
                      <h3 className="text-lg font-bold">{template.name}</h3>
                      <button
                        onClick={() => handleDeleteTemplate(template.id)}
                        className="text-red-500 hover:text-red-700"
                      >
                        <Trash2 className="w-5 h-5" />
                      </button>
                    </div>
                    <pre className="bg-gray-50 dark:bg-gray-900 p-3 rounded text-sm whitespace-pre-wrap mb-2">
                      {template.format}
                    </pre>
                    <div className="flex flex-wrap gap-2">
                      {template.placeholders.map(ph => (
                        <span key={ph} className="px-2 py-1 bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200 rounded text-xs">
                          {ph}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'generate' && (
          <div className="space-y-6">
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
              <h2 className="text-2xl font-bold mb-4">Generate New Post</h2>

              <div className="mb-6">
                <label className="block text-sm font-medium mb-2">Select Template</label>
                <select
                  value={selectedTemplate?.id || ''}
                  onChange={(e) => {
                    const template = templates.find(t => t.id === e.target.value);
                    setSelectedTemplate(template || null);
                    setTemplateData({});
                    setGeneratedContent('');
                  }}
                  className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                >
                  <option value="">Choose a template...</option>
                  {templates.map(t => (
                    <option key={t.id} value={t.id}>{t.name}</option>
                  ))}
                </select>
              </div>

              {selectedTemplate && (
                <div className="space-y-4">
                  <h3 className="font-semibold text-lg">Fill in Template Data</h3>
                  {selectedTemplate.placeholders.map(placeholder => (
                    <div key={placeholder}>
                      <label className="block text-sm font-medium mb-2 capitalize">
                        {placeholder.replace(/_/g, ' ')}
                      </label>
                      <input
                        type="text"
                        value={templateData[placeholder] || ''}
                        onChange={(e) => setTemplateData({ ...templateData, [placeholder]: e.target.value })}
                        className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                        placeholder={`Enter ${placeholder.replace(/_/g, ' ')}`}
                      />
                    </div>
                  ))}

                  <button
                    onClick={handleGeneratePost}
                    disabled={isGenerating || !Object.keys(templateData).length}
                    className="w-full bg-gradient-to-r from-blue-600 to-purple-600 text-white py-3 rounded-lg font-semibold hover:shadow-lg transition-shadow disabled:opacity-50"
                  >
                    {isGenerating ? 'Generating...' : 'Generate Post'}
                  </button>
                </div>
              )}

              {generatedContent && (
                <div className="mt-6 space-y-4">
                  <h3 className="font-semibold text-lg">Generated Post Preview</h3>
                  <div className="bg-gray-50 dark:bg-gray-900 p-4 rounded-lg border border-gray-200 dark:border-gray-700">
                    <pre className="whitespace-pre-wrap text-gray-900 dark:text-white">{generatedContent}</pre>
                  </div>
                  <div className="flex gap-4">
                    <button
                      onClick={handleSubmitForApproval}
                      className="flex-1 bg-green-600 text-white py-3 rounded-lg font-semibold hover:bg-green-700 transition-colors"
                    >
                      <Send className="w-5 h-5 inline mr-2" />
                      Submit for Approval
                    </button>
                    <button
                      onClick={() => setGeneratedContent('')}
                      className="flex-1 bg-gray-500 text-white py-3 rounded-lg font-semibold hover:bg-gray-600 transition-colors"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === 'approve' && (
          <div className="space-y-6">
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
              <h2 className="text-2xl font-bold mb-4">Posts Awaiting Approval</h2>

              {posts.length === 0 ? (
                <div className="text-center py-12 text-gray-500">
                  <FileText className="w-16 h-16 mx-auto mb-4 opacity-50" />
                  <p>No posts yet. Generate your first post!</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {posts.map((post) => (
                    <div
                      key={post.id}
                      className={`border rounded-lg p-4 ${
                        post.status === 'approved'
                          ? 'border-green-500 bg-green-50 dark:bg-green-900/20'
                          : post.status === 'rejected'
                          ? 'border-red-500 bg-red-50 dark:bg-red-900/20'
                          : 'border-gray-300 dark:border-gray-600'
                      }`}
                    >
                      <div className="flex justify-between items-start mb-2">
                        <div>
                          <span className="text-xs text-gray-500">
                            {new Date(post.createdAt).toLocaleString()} • {post.template}
                          </span>
                          <span
                            className={`ml-3 px-2 py-1 rounded text-xs font-semibold ${
                              post.status === 'approved'
                                ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
                                : post.status === 'rejected'
                                ? 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
                                : 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200'
                            }`}
                          >
                            {post.status.toUpperCase()}
                          </span>
                        </div>
                        <button
                          onClick={() => handleDeletePost(post.id)}
                          className="text-gray-400 hover:text-red-500"
                        >
                          <Trash2 className="w-5 h-5" />
                        </button>
                      </div>

                      <div className="bg-white dark:bg-gray-900 p-4 rounded mb-4">
                        <pre className="whitespace-pre-wrap text-sm text-gray-900 dark:text-white">{post.content}</pre>
                      </div>

                      {post.status === 'pending' && (
                        <div className="flex gap-3">
                          <button
                            onClick={() => handleApprovePost(post.id)}
                            className="flex-1 bg-green-600 text-white py-2 rounded-lg font-semibold hover:bg-green-700 transition-colors"
                          >
                            <Check className="w-5 h-5 inline mr-2" />
                            Approve
                          </button>
                          <button
                            onClick={() => handleRejectPost(post.id)}
                            className="flex-1 bg-red-600 text-white py-2 rounded-lg font-semibold hover:bg-red-700 transition-colors"
                          >
                            <X className="w-5 h-5 inline mr-2" />
                            Reject
                          </button>
                        </div>
                      )}

                      {post.status === 'approved' && (
                        <div className="text-center text-green-600 dark:text-green-400 font-semibold">
                          ✓ Ready to publish
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
