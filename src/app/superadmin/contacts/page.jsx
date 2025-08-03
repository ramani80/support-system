
'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import DataTable from '../components/DataTable';

export default function ContactListPage() {
  const router = useRouter();
  const [contacts, setContacts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

 const fetchContacts = async () => {
    try {
      const res = await fetch('/api/contacts');
      if (!res.ok) throw new Error('Failed to fetch contacts');
      const data = await res.json();
      setContacts(data);
    } catch (err) {
      console.error(err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchContacts();
  }, []);

  const handleAdd = () => {
    router.push('/superadmin/contacts/create');
  };

  const handleEdit = (id) => {
    router.push(`/superadmin/contacts/edit/${id}`);
  };

  const handleDelete = async (id) => {
    const res = await fetch(`/api/contacts/${id}`, {
      method: 'DELETE',
    });
    
    if (!res.ok) throw new Error('Failed to delete contact');
    
    // Remove the deleted contact from the list
    setContacts(contacts.filter(contact => contact._id !== id));
  };

  const columns = [
    {
      field: 'name',
      header: 'Name'
    },
    {
      field: 'email',
      header: 'Email'
    },
    {
      field: 'phone',
      header: 'Phone'
    },
   {
  field: 'company.name',
  header: 'Company',
  render: (row) => typeof row.company === 'object' && row.company?.name
    ? row.company?.name
    : (typeof row.company.name === 'string' ? row.company : '')
},

   
    {
      field: 'createdAt',
      header: 'Created Date',
      type: 'date'
    }
  ];

  const searchFields = ['name', 'email', 'phone', 'company'];

  const filterOptions = {
    status: {
      label: 'Status',
      values: [
        { value: 'active', label: 'Active' },
        { value: 'inactive', label: 'Inactive' },
        { value: 'blocked', label: 'Blocked' }
      ]
    }
  };

  return (
    <DataTable
      title="Contacts"
      data={contacts}
      columns={columns}
      loading={loading}
      error={error}
      onAdd={handleAdd}
      onEdit={handleEdit}
      onDelete={handleDelete}
      searchFields={searchFields}
      filterOptions={filterOptions}
      entityType="contact"
    />
  );
}
