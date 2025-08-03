
'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import DataTable from '../../superadmin/components/DataTable';

export default function CompanyListPage() {
  const router = useRouter();
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchCompanies = async () => {
    try {
      const res = await fetch('/api/company');
      if (!res.ok) throw new Error('Failed to fetch companies');
      const data = await res.json();
      setCompanies(data);
    } catch (err) {
      console.error(err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCompanies();
  }, []);

  const handleAdd = () => {
    router.push('/superadmin/company/create');
  };

  const handleEdit = (id) => {
    router.push(`/superadmin/company/edit/${id}`);
  };

  const handleDelete = async (id) => {
    const res = await fetch(`/api/company/${id}`, {
      method: 'DELETE',
    });
    
    if (!res.ok) throw new Error('Failed to delete company');
    
    // Remove the deleted company from the list
    setCompanies(companies.filter(company => company._id !== id));
  };

  const columns = [
    {
      field: 'name',
      header: 'Company Name'
    },
    {
      field: 'domain',
      header: 'Domain'
    },
    {
      field: 'industry',
      header: 'Industry'
    },

    {
      field: 'createdAt',
      header: 'Created Date',
      type: 'date'
    }
  ];

  const searchFields = ['name', 'domain', 'industry'];

  const filterOptions = {
    industry: {
      label: 'Industry',
      values: [
        { value: 'technology', label: 'Technology' },
        { value: 'healthcare', label: 'Healthcare' },
        { value: 'finance', label: 'Finance' },
        { value: 'education', label: 'Education' },
        { value: 'retail', label: 'Retail' },
        { value: 'manufacturing', label: 'Manufacturing' },
        { value: 'other', label: 'Other' }
      ]
    },
    size: {
      label: 'Company Size',
      values: [
        { value: 'startup', label: 'Startup (1-10)' },
        { value: 'small', label: 'Small (11-50)' },
        { value: 'medium', label: 'Medium (51-200)' },
        { value: 'large', label: 'Large (201-1000)' },
        { value: 'enterprise', label: 'Enterprise (1000+)' }
      ]
    },
    status: {
      label: 'Status',
      values: [
        { value: 'active', label: 'Active' },
        { value: 'inactive', label: 'Inactive' },
        { value: 'suspended', label: 'Suspended' }
      ]
    }
  };

  return (
    <DataTable
      title="Companies"
      data={companies}
      columns={columns}
      loading={loading}
      error={error}
      onAdd={handleAdd}
      onEdit={handleEdit}
      onDelete={handleDelete}
      searchFields={searchFields}
      filterOptions={filterOptions}
      entityType="company"
    />
  );
}
