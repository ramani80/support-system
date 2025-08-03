'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Card } from "../../../components/ui/card";
import { Badge } from "../../../components/ui/badge";
import { Button } from "../../../components/ui/button";
import { Alert, AlertDescription } from "../../../components/ui/alert";
import {
  FileText,
  HelpCircle,
  Wrench,
  ChevronLeft,
  Clock,
  Tag,
  Edit
} from 'lucide-react';

export default function SolutionDetail() {
  const router = useRouter();
  const params = useParams();
  const [solution, setSolution] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchSolution();
  }, [params.id]);

  const fetchSolution = async () => {
    try {
      const res = await fetch(`/api/solutions/${params.id}`);
      const data = await res.json();

      if (data.success) {
        setSolution(data.data);
      } else {
        setError(data.error || 'Failed to fetch solution');
      }
    } catch (error) {
      console.error('Error fetching solution:', error);
      setError('Failed to load solution');
    } finally {
      setLoading(false);
    }
  };

  const getCategoryIcon = (hierarchy) => {
    switch (hierarchy) {
      case "HOW TO'S":
        return <FileText className="h-6 w-6 text-blue-600" />;
      case "FAQ":
        return <HelpCircle className="h-6 w-6 text-green-600" />;
      case "Troubleshooting":
        return <Wrench className="h-6 w-6 text-orange-600" />;
      default:
        return <FileText className="h-6 w-6 text-gray-600" />;
    }
  };

  const getCategoryColor = (hierarchy) => {
    switch (hierarchy) {
      case "HOW TO'S":
        return "bg-blue-50 text-blue-700";
      case "FAQ":
        return "bg-green-50 text-green-700";
      case "Troubleshooting":
        return "bg-orange-50 text-orange-700";
      default:
        return "bg-gray-50 text-gray-700";
    }
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6 max-w-4xl mx-auto">
        <Alert variant="destructive">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
        <Button
          variant="ghost"
          onClick={() => router.back()}
          className="mt-4"
        >
          <ChevronLeft className="h-4 w-4 mr-2" />
          Back
        </Button>
      </div>
    );
  }

  if (!solution) {
    return (
      <div className="p-6 max-w-4xl mx-auto">
        <Alert>
          <AlertDescription>Solution not found</AlertDescription>
        </Alert>
        <Button
          variant="ghost"
          onClick={() => router.back()}
          className="mt-4"
        >
          <ChevronLeft className="h-4 w-4 mr-2" />
          Back
        </Button>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-4xl mx-auto">
      {/* Header */}
      <div className="flex justify-between items-start mb-6">
        <Button
          variant="ghost"
          onClick={() => router.back()}
          className="mb-4"
        >
          <ChevronLeft className="h-4 w-4 mr-2" />
          Back
        </Button>

        <Button
          variant="outline"
          onClick={() => router.push(`/solutions/edit/${solution._id}`)}
        >
          <Edit className="h-4 w-4 mr-2" />
          Edit
        </Button>
      </div>

      <Card className="p-6">
        {/* Title and Category */}
        <div className="flex items-start justify-between mb-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 mb-2">
              {solution.title}
            </h1>
            <div className="flex items-center gap-2">
              {getCategoryIcon(solution.hierarchy)}
              <Badge variant="secondary" className={getCategoryColor(solution.hierarchy)}>
                {solution.hierarchy}
              </Badge>
            </div>
          </div>
        </div>

        {/* Metadata */}
        <div className="flex items-center gap-4 text-sm text-gray-500 mb-6">
          <div className="flex items-center gap-1">
            <Clock className="h-4 w-4" />
            <span>Updated {formatDate(solution.updatedAt)}</span>
          </div>
          {solution.tags?.length > 0 && (
            <div className="flex items-center gap-1">
              <Tag className="h-4 w-4" />
              <span>{solution.tags.length} tags</span>
            </div>
          )}
        </div>

        {/* Content */}
        <div className="prose max-w-none">
          <div dangerouslySetInnerHTML={{ __html: solution.content }} />
        </div>

        {/* Tags */}
        {solution.tags?.length > 0 && (
          <div className="mt-6 pt-6 border-t">
            <h2 className="text-sm font-medium text-gray-500 mb-2">Tags</h2>
            <div className="flex flex-wrap gap-2">
              {solution.tags.map((tag, index) => (
                <Badge key={index} variant="secondary">
                  {tag}
                </Badge>
              ))}
            </div>
          </div>
        )}
      </Card>
    </div>
  );
} 