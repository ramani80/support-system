'use client'

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { Card } from '../../../components/ui/card';
import { Button } from '../../../components/ui/button';
import { Input } from '../../../components/ui/input';
import { Badge } from '../../../components/ui/badge';
import Notification from '../../../components/ui/notification';

import {
  Search,
  Plus,
  RefreshCw,
  Edit,
  FileText,
  HelpCircle,
  Wrench,
  ExternalLink,
  Eye,
  CheckCircle
} from 'lucide-react';
import { cn } from '../../../lib/utils';

const KnowledgeBaseUI = () => {
  const router = useRouter();
  const searchParams = useSearchParams();

  // State declarations
  const [drafts, setDrafts] = useState([]);
  const [solutions, setSolutions] = useState({});
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [refreshing, setRefreshing] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [notification, setNotification] = useState(null);

  // Helper to format date as relative time
  const formatDate = (dateString) => {
    if (!mounted) return 'Loading...';
    try {
      const date = new Date(dateString);
      const now = new Date();
      const diffTime = Math.abs(now - date);
      const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
      const diffHours = Math.floor(diffTime / (1000 * 60 * 60));
      const diffMinutes = Math.floor(diffTime / (1000 * 60));
      if (diffMinutes < 5) return 'Just now';
      if (diffMinutes < 60) return `${diffMinutes} minutes ago`;
      if (diffHours < 24) return `${diffHours} hours ago`;
      if (diffDays === 0) return 'Today';
      if (diffDays === 1) return 'Yesterday';
      return `${diffDays} days ago`;
    } catch {
      return 'Recently';
    }
  };

  // Navigate to create new solution with returnUrl
  const handleCreateNew = () => {
    const currentUrl = encodeURIComponent(window.location.href);
    router.push(`/superadmin/solutions/create?returnUrl=${currentUrl}`);
  };

  // Edit draft navigation
  const handleEditDraft = (draftId) => {
    router.push(`/superadmin/solutions/edit/${draftId}`);
  };

  // View solution navigation
  const handleViewSolution = (solutionId) => {
    router.push(`/superadmin/solutions/${solutionId}`);
  };

  // Add or update solutions in local state after creation/edit
  const addOrUpdateSolution = (newSolution) => {
    console.log('addOrUpdateSolution called with:', newSolution);
    if (!newSolution || !newSolution.hierarchy) {
      console.log('Invalid solution data, returning early');
      return;
    }

    console.log('Updating solutions state with new solution');
    setSolutions((prevSolutions) => {
      const updatedSolutions = { ...prevSolutions };
      if (!updatedSolutions[newSolution.hierarchy]) {
        updatedSolutions[newSolution.hierarchy] = [];
      }
      const index = updatedSolutions[newSolution.hierarchy].findIndex(
        (sol) => sol._id === newSolution._id
      );
      if (index > -1) {
        console.log('Updating existing solution in hierarchy:', newSolution.hierarchy);
        updatedSolutions[newSolution.hierarchy][index] = newSolution;
      } else {
        console.log('Adding new solution to hierarchy:', newSolution.hierarchy);
        updatedSolutions[newSolution.hierarchy] = [newSolution, ...updatedSolutions[newSolution.hierarchy]];
      }
      return updatedSolutions;
    });

    if (newSolution.published === false) {
      console.log('Adding/updating draft');
      setDrafts((prevDrafts) => {
        const index = prevDrafts.findIndex((d) => d._id === newSolution._id);
        if (index > -1) {
          const newDrafts = [...prevDrafts];
          newDrafts[index] = newSolution;
          return newDrafts;
        } else {
          return [newSolution, ...prevDrafts];
        }
      });
    }
  };

  // Fetch drafts and published solutions from backend
  const fetchSolutions = useCallback(async (showRefreshing = true) => {
    try {
      if (showRefreshing) setRefreshing(true);

      const timestamp = Date.now();

      const draftsRes = await fetch(`/api/solutions?published=false&_t=${timestamp}`, {
        cache: 'no-cache',
        headers: {
          'Cache-Control': 'no-cache, no-store, must-revalidate',
          Pragma: 'no-cache',
          Expires: '0',
        },
      });
      if (!draftsRes.ok) throw new Error(`Failed to fetch drafts: ${draftsRes.status}`);
      const draftsData = await draftsRes.json();
      setDrafts(draftsData.data || []);

      const publishedRes = await fetch(`/api/solutions?published=true&_t=${timestamp}`, {
        cache: 'no-cache',
        headers: {
          'Cache-Control': 'no-cache, no-store, must-revalidate',
          Pragma: 'no-cache',
          Expires: '0',
        },
      });
      if (!publishedRes.ok) throw new Error(`Failed to fetch published: ${publishedRes.status}`);
      const publishedData = await publishedRes.json();

      // Group published solutions by hierarchy
      const grouped = (publishedData.data || []).reduce((acc, sol) => {
        if (!acc[sol.hierarchy]) acc[sol.hierarchy] = [];
        acc[sol.hierarchy].push(sol);
        return acc;
      }, {});

      setSolutions(grouped);
    } catch (error) {
      console.error('Error fetching solutions:', error);
      setNotification({ message: 'Failed to refresh data. Please try again.', type: 'error' });
    } finally {
      setLoading(false);
      if (showRefreshing) setRefreshing(false);
    }
  }, []);

  // On mount, fetch data and set listeners for updates
  useEffect(() => {
    setMounted(true);
    fetchSolutions();

    const onFocus = () => fetchSolutions(false);
    const onVisibilityChange = () => { if (!document.hidden) fetchSolutions(false); };
    const onStorage = (e) => {
      if (e.key === 'solutionCreated' || e.key === 'solutionUpdated') {
        console.log('Storage event received:', e.key);
        try {
          const str = localStorage.getItem('solutionData');
          if (str) {
            const data = JSON.parse(str);
            console.log('Parsed solution data from storage:', data);
            addOrUpdateSolution(data);
          } else {
            console.log('No solution data in storage, fetching fresh data');
            fetchSolutions(false);
          }
          localStorage.removeItem(e.key);
          localStorage.removeItem('solutionData');
        } catch (error) {
          console.error('Error handling storage event:', error);
          fetchSolutions(false);
        }
      }
    };
    const onCustomEvent = (e) => {
      console.log('Custom event received:', e.type, e.detail);
      if (e.detail?.articleData) {
        console.log('Adding/updating solution from custom event:', e.detail.articleData);
        addOrUpdateSolution(e.detail.articleData);
      }
    };

    window.addEventListener('focus', onFocus);
    document.addEventListener('visibilitychange', onVisibilityChange);
    window.addEventListener('storage', onStorage);
    window.addEventListener('solutionCreated', onCustomEvent);
    window.addEventListener('solutionUpdated', onCustomEvent);

    return () => {
      window.removeEventListener('focus', onFocus);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      window.removeEventListener('storage', onStorage);
      window.removeEventListener('solutionCreated', onCustomEvent);
      window.removeEventListener('solutionUpdated', onCustomEvent);
    };
  }, [fetchSolutions]);

  // Show notification if URL params indicate new solution created
  useEffect(() => {
    const solutionId = searchParams.get('solutionId');
    const solutionTitle = searchParams.get('solutionTitle');
    if (solutionId && solutionTitle) {
      setNotification({
        message: `Solution "${decodeURIComponent(solutionTitle)}" created successfully!`,
        type: 'success',
      });
      setTimeout(() => setNotification(null), 3000);
      const url = new URL(window.location);
      url.searchParams.delete('solutionId');
      url.searchParams.delete('solutionTitle');
      window.history.replaceState({}, '', url);
    }
  }, [searchParams]);

  // Memoized filtered drafts and solutions on search term
  const filteredDrafts = useMemo(
    () => drafts.filter(d => d.title?.toLowerCase().includes(searchTerm.toLowerCase())),
    [drafts, searchTerm]
  );

  const filteredSolutions = useMemo(() => {
    return Object.entries(solutions).reduce((acc, [cat, items]) => {
      const filtered = items.filter(i => i.title?.toLowerCase().includes(searchTerm.toLowerCase()));
      if (filtered.length > 0) acc[cat] = filtered;
      return acc;
    }, {});
  }, [solutions, searchTerm]);

  // Category Icon helper
  const getCategoryIcon = (category) => {
    switch (category) {
      case "HOW TO'S": return <FileText className="text-blue-600 h-5 w-5 mr-2" />;
      case "FAQ": return <HelpCircle className="text-blue-600 h-5 w-5 mr-2" />;
      case "Troubleshooting": return <Wrench className="text-blue-600 h-5 w-5 mr-2" />;
      case "User Guides": return <FileText className="text-green-600 h-5 w-5 mr-2" />;
      case "API Documentation": return <FileText className="text-purple-600 h-5 w-5 mr-2" />;
      default: return <FileText className="text-gray-600 h-5 w-5 mr-2" />;
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-100 flex items-center justify-center">
        <div className="text-center">
          <RefreshCw className="h-8 w-8 animate-spin mx-auto mb-4 text-blue-600" />
          <p className="text-slate-600 text-lg">Loading knowledge base...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-100">
      {/* Notification */}
      <Notification
        open={!!notification}
        message={notification?.message || ''}
        type={notification?.type || 'info'}
        onClose={() => setNotification(null)}
        duration={4000}
      />

      {/* Header */}
      <div className="bg-white border-b border-slate-200 px-6 py-5 sticky top-0 z-10 shadow-sm">
        <div className="flex justify-between items-center max-w-7xl mx-auto">
          <div className="flex items-center flex-1 max-w-lg">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 h-4 w-4" aria-hidden />
              <Input
                placeholder="Search articles..."
                className="pl-10 pr-4 h-10 text-sm border-slate-200 focus:border-blue-300 focus:ring-blue-300"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                aria-label="Search articles"
                type="search"
                spellCheck="false"
                autoComplete="off"
              />
            </div>
          </div>

          <div className="flex items-center gap-3 ml-6">
            <Button
              variant="ghost"
              onClick={() => fetchSolutions(true)}
              disabled={refreshing}
              className="text-slate-600 hover:text-slate-800 hover:bg-slate-50"
              aria-label="Refresh solutions list"
            >
              {refreshing ? (
                <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
              ) : (
                <RefreshCw className="h-4 w-4 mr-2" />
              )}
              Refresh
            </Button>

            <Button
              variant="ghost"
              className="text-blue-600 hover:text-blue-700 hover:bg-blue-50"
              aria-label="Manage Solutions (no action set)"
            >
              Manage
            </Button>

            <Button
              onClick={handleCreateNew}
              className="bg-blue-600 hover:bg-blue-700 text-white shadow-sm"
              aria-label="Create new article"
            >
              <Plus className="h-4 w-4 mr-2" />
              New article
            </Button>

            <Button
              variant="ghost"
              size="icon"
              className="h-9 w-9 hover:bg-slate-50"
              aria-label="External link"
            >
              <ExternalLink className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>

      <main className="max-w-7xl mx-auto py-6 px-4">
        {/* Drafts Section */}
        {filteredDrafts.length > 0 && (
          <section className="mb-10">
            <div className="flex justify-between items-center mb-6">
              <div className="flex items-center gap-3">
                <div className="w-1 h-6 bg-blue-600 rounded-full"></div>
                <h2 className="text-xl font-bold text-slate-800">
                  My Drafts ({filteredDrafts.length})
                </h2>
              </div>
              <Link href="#" className="text-blue-600 text-sm hover:text-blue-700 hover:underline font-medium" aria-label="View all drafts">
                View all →
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredDrafts.map(draft => (
                <Card key={draft._id} className="border border-slate-200 hover:shadow-lg transition-all duration-200 hover:border-blue-300 group">
                  <div className="p-5">
                    <div className="flex justify-between items-start mb-3">
                      <h3 className="text-base font-semibold text-slate-800 mb-1 flex-1 truncate group-hover:text-blue-600 transition-colors" title={draft.title}>
                        {draft.title}
                      </h3>
                      <Button 
                        variant="ghost" 
                        size="sm" 
                        onClick={() => handleEditDraft(draft._id)} 
                        className="h-8 w-8 p-0 ml-2 opacity-60 group-hover:opacity-100 transition-opacity" 
                        aria-label={`Edit draft ${draft.title}`}
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                    </div>
                    <p className="text-sm text-slate-500 mb-3">
                      Last edited {formatDate(draft.updatedAt)}
                    </p>
                    {draft.hierarchy && (
                      <Badge variant="outline" className="text-xs bg-blue-50 border-blue-200 text-blue-700">
                        {draft.hierarchy}
                      </Badge>
                    )}
                  </div>
                </Card>
              ))}
            </div>
          </section>
        )}

        {/* Published Solutions Section */}
        <section>
          <div className="flex items-center gap-3 mb-6">
            <div className="w-1 h-6 bg-green-600 rounded-full"></div>
            <h2 className="text-xl font-bold text-slate-800">
              Categories ({Object.keys(filteredSolutions).length})
            </h2>
          </div>

          {Object.keys(filteredSolutions).length === 0 ? (
            <Card className="border border-slate-200 p-12 text-center bg-gradient-to-br from-slate-50 to-white">
              <div className="max-w-md mx-auto">
                <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <FileText className="h-8 w-8 text-slate-400" />
                </div>
                <h3 className="text-lg font-semibold text-slate-700 mb-2">
                  {searchTerm ? 'No articles found' : 'No published articles yet'}
                </h3>
                <p className="text-slate-500 text-sm">
                  {searchTerm 
                    ? 'Try adjusting your search terms or browse all articles.' 
                    : 'Create your first article to get started with your knowledge base.'
                  }
                </p>
                {!searchTerm && (
                  <Button 
                    onClick={handleCreateNew}
                    className="mt-4 bg-blue-600 hover:bg-blue-700"
                  >
                    <Plus className="h-4 w-4 mr-2" />
                    Create your first article
                  </Button>
                )}
              </div>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {Object.entries(filteredSolutions).map(([category, items]) => (
                <Card key={category} className="border border-slate-200 hover:shadow-lg transition-all duration-200 hover:border-blue-300 group">
                  <div className="p-5">
                    <div className="flex items-center mb-5">
                      {getCategoryIcon(category)}
                      <h3 className="text-lg font-semibold text-slate-800">{category}</h3>
                      <Badge variant="secondary" className="ml-auto text-xs bg-slate-100 text-slate-700">{items.length}</Badge>
                    </div>

                    <div className="space-y-3">
                      {items.slice(0, 5).map(item => (
                        <div key={item._id} className="flex justify-between items-center hover:bg-slate-50 rounded-lg px-3 py-2 transition-all duration-200 group/item">
                          <div className="flex-1 min-w-0">
                            <button
                              onClick={() => handleEditDraft(item._id)}
                              className="text-sm text-slate-700 hover:text-blue-600 hover:underline block truncate text-left w-full cursor-pointer transition-colors flex items-center gap-2 group-hover/item:text-blue-600"
                              title={`Click to edit: ${item.title}`}
                              aria-label={`Edit solution: ${item.title}`}
                            >
                              <Edit className="h-3 w-3 opacity-60 group-hover/item:opacity-100 transition-opacity" />
                              <span className="truncate font-medium">{item.title}</span>
                            </button>
                            <p className="text-xs text-slate-400 mt-1">{formatDate(item.updatedAt)}</p>
                          </div>

                          <div className="flex items-center gap-2 ml-2 opacity-60 group-hover/item:opacity-100 transition-opacity">
                            {item.tags?.length > 0 && (
                              <Badge variant="secondary" className="text-xs bg-blue-50 text-blue-700 border-blue-200">
                                {item.tags.length} tags
                              </Badge>
                            )}
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleViewSolution(item._id)}
                              className="h-6 w-6 p-0 hover:bg-slate-100"
                              aria-label={`View solution ${item.title}`}
                            >
                              <Eye className="h-3 w-3" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleEditDraft(item._id)}
                              className="h-6 w-6 p-0 hover:bg-blue-50"
                              aria-label={`Edit solution ${item.title}`}
                            >
                              <Edit className="h-3 w-3" />
                            </Button>
                          </div>
                        </div>
                      ))}
                      {items.length > 5 && (
                        <div className="pt-3 border-t border-slate-100 mt-3">
                          <Link
                            href={`/solutions?category=${encodeURIComponent(category)}`}
                            className="text-xs text-blue-600 hover:text-blue-800 hover:underline font-medium"
                            aria-label={`View all ${items.length} articles in ${category}`}
                          >
                            View all {items.length} articles →
                          </Link>
                        </div>
                      )}
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </section>
      </main>

      {/* Chat widget placeholder */}
      <div
        className="fixed bottom-5 right-5 w-12 h-12 rounded-full bg-slate-800 flex items-center justify-center cursor-pointer hover:bg-slate-700 shadow-lg"
        role="button"
        aria-label="Open chat support"
        tabIndex={0}
        onClick={() => alert('Chat not implemented yet')}
        onKeyDown={e => { if (e.key === 'Enter') alert('Chat not implemented yet'); }}
      >
        <div className="absolute top-2 right-2 w-3 h-3 bg-orange-500 rounded-full flex items-center justify-center text-[8px] text-white">1</div>
        <div className="w-6 h-6 bg-white rounded flex items-center justify-center">
          <div className="w-4 h-4 bg-slate-800 rounded" />
        </div>
      </div>
    </div>
  );
};

export default KnowledgeBaseUI;
