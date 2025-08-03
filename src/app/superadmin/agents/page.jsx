// app/agent/AgentListPage.js (or wherever your AgentListPage component is)
'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import DataTable from '../components/DataTable';

export default function AgentListPage() {
  const router = useRouter();
  const [agents, setAgents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchAgents = async () => {
    try {
      const res = await fetch('/api/agents');
      if (!res.ok) throw new Error('Failed to fetch agents');
      const data = await res.json();
      setAgents(data); // The API /api/agents GET should return agents with 'group' populated
    } catch (err) {
      console.error(err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAgents();
  }, []);

  const handleAdd = () => {
    router.push('/superadmin/agents/create');
  };

  const handleEdit = (id) => {
    router.push(`/superadmin/agents/edit/${id}`);
  };

  const handleDelete = async (id) => {
    const res = await fetch(`/api/agents/${id}`, {
      method: 'DELETE',
    });

    if (!res.ok) {
        // You might want to handle the error display here too
        const errorData = await res.json();
        console.error('Delete failed:', errorData.error);
        throw new Error(errorData.error || 'Failed to delete agent');
    }

    // Remove the deleted agent from the list
    setAgents(agents.filter(agent => agent._id !== id));
    
  };

  const columns = [
    {
      field: 'profileImage',
      header: 'Profile',
      type: 'avatar',
      fallback: 'email'
    },
    {
      field: 'email',
      header: 'Email'
    },
    {
      field: 'agentType',
      header: 'Agent Type'
    },
    {
      field: 'language',
      header: 'Language'
    },
    {
      field: 'roles',
      header: 'Roles',
      type: 'chips'
    },
    {
      // --- START OF FIX ---
      field: 'group.name', // Access the 'name' property of the 'group' object
      header: 'Group',
      // No 'type' needed, or if you want a custom display,
      // you'd add logic to DataTable's renderCellContent for 'group.name'
      // or simply let it render as a string.
      // If you want it as a badge, you'd make a custom type like 'groupNameBadge'
      // For now, it will render as a plain string which is correct.
      // --- END OF FIX ---
    }
  ];

  const searchFields = ['email', 'agentType', 'language', 'group.name']; // Also update search fields

  const filterOptions = {
    agentType: {
      label: 'Agent Type',
      values: [
        { value: 'support', label: 'Support' },
        { value: 'sales', label: 'Sales' },
        { value: 'admin', label: 'Admin' },
        { value: 'manager', label: 'Manager' }
      ]
    },
    language: {
      label: 'Language',
      values: [
        { value: 'english', label: 'English' },
        { value: 'spanish', label: 'Spanish' },
        { value: 'french', label: 'French' },
        { value: 'german', label: 'German' },
        { value: 'chinese', label: 'Chinese' },
        { value: 'japanese', label: 'Japanese' }
      ]
    },
    // You might also want a filter for groups if you have many
    // This would require fetching groups in AgentListPage similar to how DataTable fetches agents
    // group: {
    //   label: 'Group',
    //   values: groups.map(g => ({ value: g._id, label: g.name })) // Assuming you fetch all groups
    // }
  };

  return (
    <DataTable
      title="Agent List"
      data={agents}
      columns={columns}
      loading={loading}
      error={error}
      onAdd={handleAdd}
      onEdit={handleEdit}
      onDelete={handleDelete}
      searchFields={searchFields}
      filterOptions={filterOptions}
      entityType="agent"
    />
  );
}