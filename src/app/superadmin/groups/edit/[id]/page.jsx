'use client';
import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { Card } from "../../../../../components/ui/card"; // Assuming Shadcn Card component
import { Input } from "../../../../../components/ui/input"; // Assuming Shadcn Input component
import { Button } from "../../../../../components/ui/button"; // Assuming Shadcn Button component
import { Alert, AlertDescription, AlertTitle } from "../../../../../components/ui/alert"; // Assuming Shadcn Alert component
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "../../../../../components/ui/select"; // Assuming Shadcn Select components
import { Label } from "../../../../../components/ui/label"; // Assuming Shadcn Label component
import { Textarea } from "../../../../../components/ui/textarea"; // Assuming Shadcn Textarea component
import { ArrowLeft, Save } from 'lucide-react'; // Icons from lucide-react

const businessHoursOptions = [
  'General working hours',
  '24/7 Support',
  'Business hours (9 AM - 6 PM)',
  'Extended hours (8 AM - 10 PM)',
  'Weekend only',
  'Weekdays only'
];

const EditGroupPage = () => {
  const router = useRouter();
  const params = useParams();
  const groupId = params.id;

  const [formData, setFormData] = useState({
    name: '',
    description: '',
    businessHours: 'General working hours'
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [fetchLoading, setFetchLoading] = useState(true);
  const [alert, setAlert] = useState({ show: false, type: '', message: '' });

  // Fetch group data
  useEffect(() => {
    const fetchGroup = async () => {
      try {
        setFetchLoading(true);
        const response = await fetch(`/api/groups/${groupId}`);
        const data = await response.json();

        if (data.success) {
          setFormData({
            name: data.data.name,
            description: data.data.description || '',
            businessHours: data.data.businessHours
          });
        } else {
          setAlert({
            show: true,
            type: 'destructive', // Changed to 'destructive' for error alert
            message: data.error || 'Failed to fetch group'
          });
        }
      } catch (err) {
        setAlert({
          show: true,
          type: 'destructive', // Changed to 'destructive' for error alert
          message: 'Failed to fetch group'
        });
      } finally {
        setFetchLoading(false);
      }
    };

    if (groupId) {
      fetchGroup();
    }
  }, [groupId]);

  const handleChange = (field) => (event) => {
    // Handle change for Shadcn Select which passes value directly, and Input/Textarea which pass event
    const value = event?.target?.value !== undefined ? event.target.value : event;
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));

    // Clear error when user starts typing
    if (errors[field]) {
      setErrors(prev => ({
        ...prev,
        [field]: ''
      }));
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.name.trim()) {
      newErrors.name = 'Group name is required';
    }

    if (!formData.businessHours) {
      newErrors.businessHours = 'Business hours are required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    try {
      setLoading(true);
      const response = await fetch(`/api/groups/${groupId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (data.success) {
        setAlert({
          show: true,
          type: 'success',
          message: 'Group updated successfully!'
        });

        // Redirect to groups list after a short delay
        setTimeout(() => {
          router.push('/superadmin/groups');
        }, 1500);
      } else {
        setAlert({
          show: true,
          type: 'destructive', // Changed to 'destructive' for error alert
          message: data.error || 'Failed to update group'
        });
      }
    } catch (err) {
      setAlert({
        show: true,
        type: 'destructive', // Changed to 'destructive' for error alert
        message: 'Failed to update group'
      });
    } finally {
      setLoading(false);
    }
  };

  const handleBack = () => {
    router.push('/superadmin/groups');
  };

  if (fetchLoading) {
    return (
      <div className="p-6 max-w-[800px] mx-auto">
        {/* Skeleton for Breadcrumbs */}
        <div className="h-5 w-48 bg-gray-200 rounded mb-4 animate-pulse"></div>
        {/* Skeleton for Header */}
        <div className="h-8 w-64 bg-gray-200 rounded mb-6 animate-pulse"></div>
        <Card className="p-6">
          {/* Skeleton for Form fields */}
          <div className="space-y-6">
            <div className="h-10 w-full bg-gray-200 rounded animate-pulse"></div>
            <div className="h-24 w-full bg-gray-200 rounded animate-pulse"></div>
            <div className="h-10 w-full bg-gray-200 rounded animate-pulse"></div>
          </div>
          <div className="flex justify-end gap-4 mt-8">
            <div className="h-10 w-20 bg-gray-200 rounded animate-pulse"></div>
            <div className="h-10 w-32 bg-gray-200 rounded animate-pulse"></div>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-[800px] mx-auto">
      {/* Breadcrumbs */}
      <nav className="flex items-center gap-2 mb-4 text-sm">
        <button
          onClick={handleBack}
          className="text-blue-600 hover:underline"
        >
          Groups
        </button>
        <span className="text-slate-400">/</span>
        <span className="text-slate-900">
          Edit Group
        </span>
      </nav>

      {/* Header */}
      <div className="flex items-center mb-6">
        <Button
          variant="ghost"
          onClick={handleBack}
          className="mr-4"
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back
        </Button>
        <h1 className="text-2xl font-semibold text-slate-900">
          Edit Group
        </h1>
      </div>

      {/* Alert */}
      {alert.show && (
        <Alert
          variant={alert.type === 'destructive' ? 'destructive' : 'success'}
          className="mb-6"
          onClose={() => setAlert({ show: false, type: '', message: '' })}
        >
          <AlertDescription>{alert.message}</AlertDescription>
        </Alert>
      )}

      {/* Form */}
      <Card className="p-6">
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <Label htmlFor="name">Name *</Label>
            <Input
              id="name"
              placeholder="e.g. Refund group"
              value={formData.name}
              onChange={handleChange('name')}
              className={errors.name ? 'border-red-500' : ''}
            />
            {errors.name && (
              <p className="text-sm text-red-500 mt-1">{errors.name}</p>
            )}
          </div>

          <div>
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              placeholder="e.g. This group will answer all queries related to refunds."
              value={formData.description}
              onChange={handleChange('description')}
              rows={4}
            />
          </div>

          <div>
            <Label htmlFor="businessHours">Business Hours *</Label>
            <Select
              value={formData.businessHours}
              onValueChange={handleChange('businessHours')}
            >
              <SelectTrigger className={errors.businessHours ? 'border-red-500' : ''}>
                <SelectValue placeholder="Select business hours" />
              </SelectTrigger>
              <SelectContent>
                {businessHoursOptions.map((option) => (
                  <SelectItem key={option} value={option}>
                    {option}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errors.businessHours && (
              <p className="text-sm text-red-500 mt-1">{errors.businessHours}</p>
            )}
          </div>

          <div className="flex justify-end gap-4 mt-8">
            <Button
              type="button"
              variant="outline"
              onClick={handleBack}
              disabled={loading}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={loading}
              className="min-w-[120px]"
            >
              {loading ? (
                <span className="flex items-center">
                  <svg className="animate-spin -ml-1 mr-2 h-4 w-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Updating...
                </span>
              ) : (
                <>
                  <Save className="h-4 w-4 mr-2" />
                  Update Group
                </>
              )}
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
};

export default EditGroupPage;
