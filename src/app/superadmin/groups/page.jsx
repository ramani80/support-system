
'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import DataTable from '../components/DataTable';

export default function GroupsPage() {
  const router = useRouter();
  const [groups, setGroups] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchGroups = async () => {
    try {
      const res = await fetch('/api/groups');
      if (!res.ok) throw new Error('Failed to fetch groups');
      const data = await res.json();
      setGroups(data.data || data);
    } catch (err) {
      console.error(err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchGroups();
  }, []);

  const handleView = (id) => {
    router.push(`/superadmin/groups/${id}`);
  };

  const handleAdd = () => {
    router.push('/superadmin/groups/create');
  };

  const handleEdit = (id) => {
    router.push(`/superadmin/groups/edit/${id}`);
  };

  const handleDelete = async (id) => {
   const res = await fetch(`/api/groups/${id}`, { // No longer /api/admin/${id} with type: 'group' in body
  method: 'DELETE',
});
    
    if (!res.ok) throw new Error('Failed to delete group');
    
    // Remove the deleted group from the list
    setGroups(groups.filter(group => group._id !== id));
  };

  const columns = [
    {
      field: 'name',
      header: 'Group Name'
    },
    {
      field: 'description',
      header: 'Description'
    },
    {
      field: 'businessHours',
      header: 'Business Hours'
    },
    {
      field: 'activeAgents',
      header: 'Active Agents'
    },
    {
      field: 'createdAt',
      header: 'Created Date',
      type: 'date'
    }
  ];

  const searchFields = ['name', 'description', 'businessHours'];

  return (
    <DataTable
      title="Groups"
      data={groups}
      columns={columns}
      loading={loading}
      error={error}
      onAdd={handleAdd}
      onEdit={handleEdit}
      onDelete={handleDelete}
      onView={handleView}
      searchFields={searchFields}
      entityType="group"
    />
  );
}
 
