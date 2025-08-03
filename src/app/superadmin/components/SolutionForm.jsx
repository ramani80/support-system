'use client';

import React, { useState, useRef } from 'react';
import { useSession } from 'next-auth/react';
import { Card } from '../../../components/ui/card';
import { Input } from '../../../components/ui/input';
import { Button } from '../../../components/ui/button';
import { Alert, AlertDescription } from '../../../components/ui/alert';
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from '../../../components/ui/select';
import { Label } from '../../../components/ui/label';
import { Badge } from '../../../components/ui/badge';
import { Switch } from '../../../components/ui/switch';
import { Separator } from '../../../components/ui/separator';
// Use this when ready:
// import { RichTextEditor } from '../../../components/ui/rich-text-editor';

import {
  Accordion,
  AccordionItem,
  AccordionTrigger,
  AccordionContent,
} from '../../../components/ui/accordion';
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  DialogHeader,
} from '../../../components/ui/dialog';
import { Copy, Eye, Info, Globe, Plus, Save, X, FileText, Settings, Search, Tag, ExternalLink } from 'lucide-react';
import NewFolderDialog from '../components/NewFolderDialog';

export default function CMSEditor({ onSubmit, initialData = {}, isEdit = false }) {
  const { data: session } = useSession();

  const [title, setTitle] = useState(initialData.title || '');
  const [content, setContent] = useState(initialData.content || '');
  const [selectedHierarchy, setSelectedHierarchy] = useState(initialData.hierarchy || '');
  const [tags, setTags] = useState(initialData.tags || []);
  const [tagInput, setTagInput] = useState('');
  const [seoTitle, setSeoTitle] = useState(initialData.seoTitle || '');
  const [seoDescription, setSeoDescription] = useState(initialData.seoDescription || '');
  const [isPublished, setIsPublished] = useState(initialData.published || false);
  const [notification, setNotification] = useState({ open: false, message: '', type: 'success' });
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Dialog states
  const [linkDialog, setLinkDialog] = useState(false);
  const [imageDialog, setImageDialog] = useState(false);
  const [linkUrl, setLinkUrl] = useState('');
  const [linkText, setLinkText] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [imageAlt, setImageAlt] = useState('');
  const [showFolderDialog, setShowFolderDialog] = useState(false);

  const contentRef = useRef(null);

  const templates = [
    '[Sample] User Guide template',
    '[Sample] How to template',
    '[Sample] FAQ template',
  ];

  const [hierarchies, setHierarchies] = useState([
    "HOW TO'S",
    "FAQ",
    "Troubleshooting",
    "User Guides",
    "API Documentation",
  ]);

  // Notification helper
  const showNotification = (message, type = 'success') => {
    // Removed notification display
  };

  // Tag handlers
  const handleTagAdd = () => {
    const trimmed = tagInput.trim();
    if (trimmed && !tags.includes(trimmed)) {
      setTags([...tags, trimmed]);
      setTagInput('');
    }
  };
  const handleTagDelete = (tagToDelete) => {
    setTags(tags.filter((tag) => tag !== tagToDelete));
  };
  const handleTagKeyPress = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleTagAdd();
    }
  };

  const afterSaveOrPublish = (articleData) => {
    // Dispatch event to update dashboard
    const event = new CustomEvent('solutionUpdated', {
      detail: { solution: articleData, action: isPublished ? 'published' : 'saved' }
    });
    window.dispatchEvent(event);

    // Also update localStorage for cross-tab communication
    localStorage.setItem('solutionUpdated', JSON.stringify({
      solution: articleData,
      action: isPublished ? 'published' : 'saved',
      timestamp: Date.now()
    }));
  };

  const formatText = (formatType) => {
    const textarea = contentRef.current;
    if (!textarea) return;

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const selectedText = content.substring(start, end);
    let formattedText = '';

    switch (formatType) {
      case 'bold':
        formattedText = `**${selectedText}**`;
        break;
      case 'italic':
        formattedText = `*${selectedText}*`;
        break;
      case 'code':
        formattedText = `\`${selectedText}\``;
        break;
      case 'link':
        formattedText = `[${selectedText}](url)`;
        break;
      case 'list':
        formattedText = `- ${selectedText}`;
        break;
      case 'heading':
        formattedText = `# ${selectedText}`;
        break;
      default:
        return;
    }

    const newContent = content.substring(0, start) + formattedText + content.substring(end);
    setContent(newContent);

    // Set cursor position after the inserted text
    setTimeout(() => {
      textarea.focus();
      textarea.setSelectionRange(start + formattedText.length, start + formattedText.length);
    }, 0);
  };

  const insertLink = () => {
    setLinkDialog(true);
  };

  const handleInsertLink = () => {
    if (linkUrl && linkText) {
      const linkMarkdown = `[${linkText}](${linkUrl})`;
      const textarea = contentRef.current;
      if (textarea) {
        const start = textarea.selectionStart;
        const newContent = content.substring(0, start) + linkMarkdown + content.substring(start);
        setContent(newContent);
        
        // Set cursor position after the link
        setTimeout(() => {
          textarea.focus();
          textarea.setSelectionRange(start + linkMarkdown.length, start + linkMarkdown.length);
        }, 0);
      }
      setLinkDialog(false);
      setLinkUrl('');
      setLinkText('');
    }
  };

  const insertImage = () => {
    setImageDialog(true);
  };

  const handleInsertImage = () => {
    if (imageUrl) {
      const imageMarkdown = `![${imageAlt || 'Image'}](${imageUrl})`;
      const textarea = contentRef.current;
      if (textarea) {
        const start = textarea.selectionStart;
        const newContent = content.substring(0, start) + imageMarkdown + content.substring(start);
        setContent(newContent);
        
        // Set cursor position after the image
        setTimeout(() => {
          textarea.focus();
          textarea.setSelectionRange(start + imageMarkdown.length, start + imageMarkdown.length);
        }, 0);
      }
      setImageDialog(false);
      setImageUrl('');
      setImageAlt('');
    }
  };

  const insertTable = () => {
    const tableMarkdown = `| Header 1 | Header 2 | Header 3 |
|----------|----------|----------|
| Cell 1   | Cell 2   | Cell 3   |
| Cell 4   | Cell 5   | Cell 6   |`;
    
    const textarea = contentRef.current;
    if (textarea) {
      const start = textarea.selectionStart;
      const newContent = content.substring(0, start) + tableMarkdown + content.substring(start);
      setContent(newContent);
      
      // Set cursor position after the table
      setTimeout(() => {
        textarea.focus();
        textarea.setSelectionRange(start + tableMarkdown.length, start + tableMarkdown.length);
      }, 0);
    }
  };

  const handleSave = async () => {
    if (!title.trim()) {
      console.error('Title is required');
      return;
    }

    if (!content.trim()) {
      console.error('Content is required');
      return;
    }

    setIsSubmitting(true);
    
    try {
      // Simulate async operation
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      const articleData = {
        title: title.trim(),
        content: content.trim(),
        hierarchy: selectedHierarchy,
        tags,
        seoTitle: seoTitle.trim(),
        seoDescription: seoDescription.trim(),
        published: false,
      };

      if (onSubmit) {
        await onSubmit(articleData);
      }

      afterSaveOrPublish(articleData);
      console.log('Article saved successfully');
    } catch (error) {
      console.error('Error saving article:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handlePublish = async () => {
    if (!title.trim()) {
      console.error('Title is required');
      return;
    }

    if (!content.trim()) {
      console.error('Content is required');
      return;
    }

    setIsSubmitting(true);
    
    try {
      // Simulate async operation
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      const articleData = {
        title: title.trim(),
        content: content.trim(),
        hierarchy: selectedHierarchy,
        tags,
        seoTitle: seoTitle.trim(),
        seoDescription: seoDescription.trim(),
        published: true,
      };

      if (onSubmit) {
        await onSubmit(articleData);
      }

      afterSaveOrPublish(articleData);
      console.log('Article published successfully');
    } catch (error) {
      console.error('Error publishing article:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handlePreview = () => {
    console.log('Preview functionality - Article data:', {
      title,
      content,
      hierarchy: selectedHierarchy,
      tags,
      seoTitle,
      seoDescription,
      published: isPublished
    });
  };

  const loadTemplate = (templateName) => {
    let templateContent = '';
    
    switch (templateName) {
      case '[Sample] User Guide template':
        templateContent = `# User Guide Template

## Overview
Brief description of what this guide covers.

## Prerequisites
What users need before starting:
- Requirement 1
- Requirement 2
- Requirement 3

## Step-by-Step Instructions

### 1. First Step
Detailed explanation of the first step.

### 2. Second Step
Detailed explanation of the second step.

### 3. Final Step
Detailed explanation of the final step.

## Verification
How to verify the task was completed successfully.

## Next Steps
What to do after completing this task.`;
        break;
      case '[Sample] How to template':
        templateContent = `# How to Template

## Problem
Describe the problem or task.

## Solution
Step-by-step solution:

1. **First Step**
   Detailed explanation of the first step.

2. **Second Step**
   Detailed explanation of the second step.

3. **Final Step**
   Detailed explanation of the final step.

## Verification
How to verify the task was completed successfully.

## Next Steps
What to do after completing this task.`;
        break;
      case '[Sample] FAQ template':
        templateContent = `# Frequently Asked Questions

## General Questions

**Q: What is this service?**
A: Brief description of the service.

**Q: How do I get started?**
A: Step-by-step getting started instructions.

**Q: What are the system requirements?**
A: List of system requirements.

## Technical Questions

**Q: How do I troubleshoot common issues?**
A: Troubleshooting steps.

**Q: Where can I find more documentation?**
A: Links to additional resources.

## Contact

For questions not covered here, please contact [support information].`;
        break;
      default:
        templateContent = '';
    }

    setContent(templateContent);
    console.log(`Template "${templateName}" loaded successfully`);
  };

  const contentString = typeof content === 'string' ? content : '';
  const wordCount = contentString.trim() ? contentString.trim().split(/\s+/).length : 0;
  const readingTime = Math.ceil(wordCount / 200) || 1;

  return (
    <div className="flex h-screen bg-gradient-to-br from-slate-50 to-blue-50">
      {/* Main Editor Area */}
      <div className="flex-1 p-6">
        {/* Top Action Bar */}
        <div className="flex justify-between items-center mb-6">
          <div className="flex items-center gap-3">
            <div className="w-1 h-8 bg-blue-600 rounded-full"></div>
            <h1 className="text-2xl font-bold text-slate-900">
              {isEdit ? 'Edit Article' : 'Create New Article'}
            </h1>
            {isPublished && (
              <Badge className="flex items-center gap-1 bg-green-100 text-green-800 border-green-200">
                <Eye className="h-3 w-3" />
                Published
              </Badge>
            )}
          </div>

          <div className="flex gap-3">
            <Button variant="outline" onClick={handlePreview} className="hover:bg-slate-50">
              <Eye className="h-4 w-4 mr-2" />
              Preview
            </Button>
            <Button variant="outline" onClick={handleSave} disabled={isSubmitting} className="hover:bg-blue-50">
              <Save className="h-4 w-4 mr-2" />
              {isEdit ? 'Update' : 'Save'}
            </Button>
            <Button
              variant="default"
              onClick={handlePublish}
              disabled={
                isSubmitting ||
                !title ||
                !content ||
                (typeof title === 'string' ? !title.trim() : true) ||
                (typeof content === 'string' ? !content.trim() : true)
              }
              className="bg-blue-600 hover:bg-blue-700 shadow-sm"
            >
              {isEdit ? 'Update & Publish' : isPublished ? 'Update' : 'Publish'}
            </Button>
          </div>
        </div>

        {/* Title Input */}
        <Card className="mb-6 p-6 bg-white shadow-sm border-slate-200">
          <Label htmlFor="title" className="text-sm font-medium text-slate-700 mb-2 block">
            Article Title *
          </Label>
          <Input
            id="title"
            placeholder="Enter a compelling title for your article..."
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="text-xl font-semibold border-slate-200 focus:border-blue-300 focus:ring-blue-300 h-12"
            disabled={isSubmitting}
          />
        </Card>

        {/* Editor */}
        <Card className="mb-6 bg-white shadow-sm border-slate-200">
          <div className="p-4 border-b border-slate-100 bg-slate-50">
            <div className="flex items-center gap-2 text-sm text-slate-600">
              <FileText className="h-4 w-4" />
              <span className="font-medium">Content Editor</span>
              <div className="flex gap-1 ml-auto">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => formatText('bold')}
                  className="h-8 w-8 p-0 hover:bg-slate-200"
                  title="Bold"
                >
                  <strong>B</strong>
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => formatText('italic')}
                  className="h-8 w-8 p-0 hover:bg-slate-200"
                  title="Italic"
                >
                  <em>I</em>
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => formatText('code')}
                  className="h-8 w-8 p-0 hover:bg-slate-200"
                  title="Code"
                >
                  <code>{'</>'}</code>
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={insertLink}
                  className="h-8 w-8 p-0 hover:bg-slate-200"
                  title="Insert Link"
                >
                  <ExternalLink className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>
          <div className="p-4">
            <textarea
              ref={contentRef}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Start writing your article here... Use markdown for formatting."
              className="w-full h-[300px] resize-none border-0 focus:outline-none focus:ring-0 text-sm leading-relaxed"
              disabled={isSubmitting}
            />
          </div>
        </Card>

        {/* Article Stats */}
        <Card className="mb-6 p-4 bg-white shadow-sm border-slate-200">
          <div className="flex items-center justify-between text-sm text-slate-600">
            <div className="flex items-center gap-4">
              <span>Words: {wordCount}</span>
              <span>Reading time: ~{readingTime} min</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs text-slate-500">Last saved: Just now</span>
            </div>
          </div>
        </Card>
      </div>

      {/* Sidebar */}
      <div className="w-80 p-6 bg-white border-l border-slate-200">
        <div className="space-y-4">
          {/* Categories */}
          <Accordion type="single" collapsible defaultValue="categories">
            <AccordionItem value="categories" className="border border-slate-200 rounded-lg">
              <AccordionTrigger className="px-4 py-3 text-sm font-semibold text-slate-700 hover:text-slate-900">
                <div className="flex items-center gap-2">
                  <Tag className="h-4 w-4" />
                  CATEGORY
                </div>
              </AccordionTrigger>
              <AccordionContent className="px-4 pb-4">
                <div className="space-y-3">
                  <div className="space-y-2">
                    <Label className="text-sm font-medium text-slate-700">Select Category</Label>
                    <Select value={selectedHierarchy} onValueChange={setSelectedHierarchy}>
                      <SelectTrigger className="h-10 border-slate-200 focus:border-blue-300 focus:ring-blue-300">
                        <SelectValue placeholder="Choose a category..." />
                      </SelectTrigger>
                      <SelectContent>
                        {hierarchies.map((hierarchy) => (
                          <SelectItem key={hierarchy} value={hierarchy}>
                            {hierarchy}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setShowFolderDialog(true)}
                      className="w-full h-8 text-xs"
                    >
                      <Plus className="h-3 w-3 mr-1" />
                      Add New Category
                    </Button>
                  </div>
                </div>
              </AccordionContent>
            </AccordionItem>
          </Accordion>

          {/* Tags */}
          <Accordion type="single" collapsible defaultValue="tags">
            <AccordionItem value="tags" className="border border-slate-200 rounded-lg">
              <AccordionTrigger className="px-4 py-3 text-sm font-semibold text-slate-700 hover:text-slate-900">
                <div className="flex items-center gap-2">
                  <Tag className="h-4 w-4" />
                  TAGS
                </div>
              </AccordionTrigger>
              <AccordionContent className="px-4 pb-4">
                <div className="space-y-3">
                  <div className="space-y-2">
                    <Label className="text-sm font-medium text-slate-700">Add Tags</Label>
                    <div className="flex gap-2">
                      <Input
                        value={tagInput}
                        onChange={(e) => setTagInput(e.target.value)}
                        onKeyPress={handleTagKeyPress}
                        placeholder="Enter tag..."
                        className="h-10 border-slate-200 focus:border-blue-300 focus:ring-blue-300"
                        disabled={isSubmitting}
                      />
                      <Button
                        onClick={handleTagAdd}
                        disabled={!tagInput.trim() || isSubmitting}
                        className="h-10 px-3 bg-blue-600 hover:bg-blue-700"
                      >
                        Add
                      </Button>
                    </div>
                  </div>
                  {tags.length > 0 && (
                    <div className="flex flex-wrap gap-2">
                      {tags.map((tag, index) => (
                        <Badge
                          key={index}
                          variant="secondary"
                          className="bg-slate-100 text-slate-700 hover:bg-slate-200"
                        >
                          {tag}
                          <button
                            onClick={() => handleTagDelete(tag)}
                            className="ml-1 hover:text-red-600"
                          >
                            <X className="h-3 w-3" />
                          </button>
                        </Badge>
                      ))}
                    </div>
                  )}
                </div>
              </AccordionContent>
            </AccordionItem>
          </Accordion>

          {/* Templates */}
          <Accordion type="single" collapsible defaultValue="templates">
            <AccordionItem value="templates" className="border border-slate-200 rounded-lg">
              <AccordionTrigger className="px-4 py-3 text-sm font-semibold text-slate-700 hover:text-slate-900">
                <div className="flex items-center gap-2">
                  <FileText className="h-4 w-4" />
                  TEMPLATES
                </div>
              </AccordionTrigger>
              <AccordionContent className="px-4 pb-4">
                <div className="space-y-2">
                  {templates.map((template) => (
                    <Button
                      key={template}
                      variant="ghost"
                      onClick={() => loadTemplate(template)}
                      className="w-full justify-start text-sm h-8"
                    >
                      {template}
                    </Button>
                  ))}
                </div>
              </AccordionContent>
            </AccordionItem>
          </Accordion>

          {/* Settings */}
          <Accordion type="single" collapsible defaultValue="settings">
            <AccordionItem value="settings" className="border border-slate-200 rounded-lg">
              <AccordionTrigger className="px-4 py-3 text-sm font-semibold text-slate-700 hover:text-slate-900">
                <div className="flex items-center gap-2">
                  <Settings className="h-4 w-4" />
                  SETTINGS
                </div>
              </AccordionTrigger>
              <AccordionContent className="px-4 pb-4">
                <div className="space-y-3">
                  {/* Published Toggle */}
                  <div className="flex items-center justify-between">
                    <Label className="text-sm font-medium text-slate-700">Published Status</Label>
                    <Switch
                      checked={isPublished}
                      onCheckedChange={setIsPublished}
                      disabled={isSubmitting}
                    />
                  </div>
                </div>
              </AccordionContent>
            </AccordionItem>
          </Accordion>

          {/* SEO Section */}
          <Accordion type="single" collapsible defaultValue="seo">
            <AccordionItem value="seo" className="border border-slate-200 rounded-lg">
              <AccordionTrigger className="px-4 py-3 text-sm font-semibold text-slate-700 hover:text-slate-900">
                <div className="flex items-center gap-2">
                  <Search className="h-4 w-4" />
                  SEO SETTINGS
                </div>
              </AccordionTrigger>
              <AccordionContent className="px-4 pb-4">
                <div className="space-y-3">
                  <div className="space-y-2">
                    <Label className="text-sm font-medium text-slate-700">SEO Title *</Label>
                    <Input
                      placeholder="Enter SEO title..."
                      value={seoTitle}
                      onChange={(e) => setSeoTitle(e.target.value)}
                      maxLength={60}
                      disabled={isSubmitting}
                      className="border-slate-200 focus:border-blue-300 focus:ring-blue-300"
                    />
                    <div className="flex justify-between text-xs text-slate-500">
                      <span>Recommended: 50-60 characters</span>
                      <span>{seoTitle.length}/60</span>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label className="text-sm font-medium text-slate-700">SEO Description</Label>
                    <textarea
                      className="w-full h-[60px] rounded-md border border-slate-200 bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-300 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 resize-none"
                      placeholder="Enter SEO description..."
                      value={seoDescription}
                      onChange={(e) => setSeoDescription(e.target.value)}
                      maxLength={160}
                      disabled={isSubmitting}
                    />
                    <div className="flex justify-between text-xs text-slate-500">
                      <span>Recommended: 150-160 characters</span>
                      <span>{seoDescription.length}/160</span>
                    </div>
                  </div>
                </div>
              </AccordionContent>
            </AccordionItem>
          </Accordion>
        </div>

        {/* Bottom Status */}
        <div className="border-t border-slate-200 p-4 bg-slate-50">
          <div className="flex items-center justify-between">
            <div className="flex gap-3">
              <button className="text-slate-600 hover:text-slate-900 transition-colors" disabled={isSubmitting} title="Help">
                <Info className="h-4 w-4" />
              </button>
              <button className="text-slate-600 hover:text-slate-900 transition-colors" disabled={isSubmitting} title="Settings">
                <Globe className="h-4 w-4" />
              </button>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs text-slate-500">Tags: {tags.length}</span>
              <div className="w-6 h-6 rounded-full bg-orange-500 text-white flex items-center justify-center text-xs font-semibold">
                {tags.length}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Link Dialog */}
      <Dialog open={linkDialog} onOpenChange={setLinkDialog}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-lg font-semibold">Insert Link</DialogTitle>
            <DialogDescription>
              Add a link to your article content.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label className="text-sm font-medium">Link Text</Label>
              <Input 
                value={linkText} 
                onChange={(e) => setLinkText(e.target.value)} 
                placeholder="Enter link text" 
                className="border-slate-200 focus:border-blue-300 focus:ring-blue-300"
              />
            </div>
            <div className="space-y-2">
              <Label className="text-sm font-medium">URL</Label>
              <Input 
                value={linkUrl} 
                onChange={(e) => setLinkUrl(e.target.value)} 
                placeholder="https://example.com" 
                className="border-slate-200 focus:border-blue-300 focus:ring-blue-300"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setLinkDialog(false)}>
              Cancel
            </Button>
            <Button onClick={handleInsertLink} disabled={!linkUrl || !linkText} className="bg-blue-600 hover:bg-blue-700">
              Insert Link
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Image Dialog */}
      <Dialog open={imageDialog} onOpenChange={setImageDialog}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-lg font-semibold">Insert Image</DialogTitle>
            <DialogDescription>
              Add an image to your article content.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label className="text-sm font-medium">Image URL</Label>
              <Input 
                value={imageUrl} 
                onChange={(e) => setImageUrl(e.target.value)} 
                placeholder="https://example.com/image.jpg" 
                className="border-slate-200 focus:border-blue-300 focus:ring-blue-300"
              />
            </div>
            <div className="space-y-2">
              <Label className="text-sm font-medium">Alt Text</Label>
              <Input 
                value={imageAlt} 
                onChange={(e) => setImageAlt(e.target.value)} 
                placeholder="Describe the image" 
                className="border-slate-200 focus:border-blue-300 focus:ring-blue-300"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setImageDialog(false)}>
              Cancel
            </Button>
            <Button onClick={handleInsertImage} disabled={!imageUrl} className="bg-blue-600 hover:bg-blue-700">
              Insert Image
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <NewFolderDialog
        open={showFolderDialog}
        onOpenChange={setShowFolderDialog}
        hierarchies={hierarchies}
        setHierarchies={setHierarchies}
        onSave={(folderData) => {
          if (folderData?.hierarchy) {
            setSelectedHierarchy(folderData.hierarchy);
          }
        }}
      />
    </div>
  );
}
