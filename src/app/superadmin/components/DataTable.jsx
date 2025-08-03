"use client";

import { useState, useMemo, useEffect } from 'react';
import { Input } from '../../../components/ui/input';
import { Button } from '../../../components/ui/button';
import { Alert, AlertDescription } from '../../../components/ui/alert';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '../../../components/ui/dialog';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '../../../components/ui/table';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../../../components/ui/select';
import { Card } from '../../../components/ui/card';
import { 
  PencilIcon,
  PlusIcon, 
  TrashIcon,
  EyeIcon,
  SearchIcon,
  SlidersHorizontalIcon,
  Loader2Icon
} from 'lucide-react';
import { cn } from '@/lib/utils';

export default function DataTable({
  title,
  data = [],
  columns = [],
  loading = false,
  error = null,
  onAdd,
  onEdit,
  onDelete,
  onView,
  searchFields = [],
  filterOptions = {},
  entityType = 'item',
  showView = false
}) {
  // For agent assignment dropdown
  const [agents, setAgents] = useState([]);
  useEffect(() => {
    // Only fetch agents if assignedTo column is present
    if (columns.some(col => col.field === 'assignedTo')) {
      fetch('/api/agents')
        .then(res => res.json())
        .then(data => setAgents(data || []))
        .catch(err => console.error("Failed to fetch agents:", err));
    }
  }, [columns]);

  // Inline update for assignedTo
  const handleAssignAgent = async (ticketId, newAssignedEmail) => {
    try {
      const res = await fetch(`/api/tickets/${ticketId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ assignedTo: newAssignedEmail }) // Send email to backend
      });
      if (!res.ok) {
        throw new Error('Failed to assign agent');
      }
      // Assuming the backend returns the updated ticket with populated agent data
      // You might need to refetch tickets or update local state more precisely here
      // For simplicity, we'll let the parent component (TicketListPage) refetch
      // or you can update the individual item in the 'data' state if needed.
    } catch (err) {
      console.error('Failed to assign agent:', err);
      // alert('Failed to assign agent'); // Avoid alert(), use a message box or toast
    }
  };
  const [searchTerm, setSearchTerm] = useState('');
  const [filters, setFilters] = useState({});
  const [deleteDialog, setDeleteDialog] = useState({ open: false, item: null });
  const [deleting, setDeleting] = useState(false);

  // Helper function to get nested object values
  const getNestedValue = (obj, path) => {
    return path.split('.').reduce((value, key) => value?.[key], obj);
  };

  // Filter and search data
  const filteredData = useMemo(() => {
    let result = data;

    // Apply search
    if (searchTerm && searchFields.length > 0) {
      result = result.filter(item =>
        searchFields.some(field => {
          const value = getNestedValue(item, field);
          // Adjust search for assignedTo to search by name or email
          if (field === 'assignedTo' && typeof value === 'object' && value !== null) {
            return (value.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                    value.email?.toLowerCase().includes(searchTerm.toLowerCase()));
          }
          return value && value.toString().toLowerCase().includes(searchTerm.toLowerCase());
        })
      );
    }

    // Apply filters
    Object.entries(filters).forEach(([key, value]) => {
      if (value && value !== 'all') {
        result = result.filter(item => {
          const itemValue = getNestedValue(item, key);
          // For assignedTo filter, compare by _id if filtering by agent
          if (key === 'assignedTo' && typeof itemValue === 'object' && itemValue !== null) {
            return itemValue._id === value; // Assuming filter value will be agent _id
          }
          return itemValue === value;
        });
      }
    });

    return result;
  }, [data, searchTerm, filters, searchFields]);

  // Render cell content based on column configuration
  const renderCellContent = (item, column) => {
    const value = getNestedValue(item, column.field);

    // Special handling for 'assignedTo' column
    if (column.field === 'assignedTo') {
      // If value is an object (populated agent), display the name
      if (typeof value === 'object' && value !== null && value.name) {
        return (
          <Select
            // Set the value of the Select to the agent's _id for proper selection
            value={value._id} 
            onValueChange={async (newAgentId) => {
              // Find the agent's email from the agents list using the newAgentId
              const selectedAgent = agents.find(agent => agent._id === newAgentId);
              if (selectedAgent) {
                await handleAssignAgent(item._id, selectedAgent.email); // Send email to backend
                // Optimistically update the local state for immediate feedback
                item.assignedTo = selectedAgent; 
              } else {
                // If unassigning or agent not found, send null
                await handleAssignAgent(item._id, null);
                item.assignedTo = null;
              }
            }}
          >
            <SelectTrigger className="w-full border border-slate-300 focus:border-blue-400 focus:ring-2 focus:ring-blue-100 shadow-none rounded-md bg-white text-sm">
              {/* Display the agent's name in the trigger */}
              <SelectValue placeholder="Select agent">
                 {value.name} 
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              {/* Option to unassign */}
              <SelectItem key="unassigned" value={null}>Unassigned</SelectItem>
              {agents.map(agent => (
                <SelectItem key={agent._id} value={agent._id}>
                  {agent.name} ({agent.email}) {/* Display name and email in dropdown */}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        );
      } else {
        // If assignedTo is null or not populated, show "Unassigned" and the dropdown
        return (
          <Select
            value={null} // Default to null for unassigned
            onValueChange={async (newAgentId) => {
              const selectedAgent = agents.find(agent => agent._id === newAgentId);
              if (selectedAgent) {
                await handleAssignAgent(item._id, selectedAgent.email);
                item.assignedTo = selectedAgent;
              } else {
                await handleAssignAgent(item._id, null);
                item.assignedTo = null;
              }
            }}
          >
            <SelectTrigger className="w-full border border-slate-300 focus:border-blue-400 focus:ring-2 focus:ring-blue-100 shadow-none rounded-md bg-white text-sm">
              <SelectValue placeholder="Select agent">Unassigned</SelectValue>
            </SelectTrigger>
            <SelectContent>
              <SelectItem key="unassigned" value={null}>Unassigned</SelectItem>
              {agents.map(agent => (
                <SelectItem key={agent._id} value={agent._id}>
                  {agent.name} ({agent.email})
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        );
      }
    }

    switch (column.type) {
      case 'avatar':
        return (
          <div className={cn(
            "h-9 w-9 rounded-full flex items-center justify-center bg-slate-100 text-base font-semibold border border-slate-200 shadow-sm",
            value ? "overflow-hidden" : ""
          )}>
            {value ? (
              <img src={value} alt="Avatar" className="w-full h-full object-cover" />
            ) : (
              column.fallback ? getNestedValue(item, column.fallback)?.charAt(0).toUpperCase() : '?'
            )}
          </div>
        );
      case 'chips':
        return (
          <div className="flex flex-wrap gap-1">
            {value?.map((chipValue, index) => (
              <span
                key={`${item._id}-${column.field}-${index}`}
                className="inline-flex items-center px-2 py-1 rounded-full text-xs bg-blue-50 text-blue-700 border border-blue-200 font-medium"
              >
                {chipValue}
              </span>
            ))}
          </div>
        );
      case 'status':
        return (
          <span className={cn(
            "inline-flex items-center px-2 py-1 rounded-full text-xs font-semibold border",
            column.statusColors?.[value] === 'success' && "bg-green-50 text-green-700 border-green-200",
            column.statusColors?.[value] === 'warning' && "bg-yellow-50 text-yellow-700 border-yellow-200",
            column.statusColors?.[value] === 'error' && "bg-red-50 text-red-700 border-red-200",
            column.statusColors?.[value] === 'info' && "bg-blue-50 text-blue-700 border-blue-200",
            !column.statusColors?.[value] && "bg-slate-100 text-slate-700 border-slate-200"
          )}>
            {value}
          </span>
        );
      case 'date':
        return value ? new Date(value).toLocaleDateString() : '';
      default:
        // If the value is an object and not specifically handled, return empty string
        return (typeof value === 'object' && value !== null)
          ? '' 
          : value || '';
    }
  };

  const handleDeleteClick = (item) => {
    setDeleteDialog({ open: true, item });
  };

  const handleDeleteConfirm = async () => {
    if (!deleteDialog.item || !onDelete) return;
    
    setDeleting(true);
    try {
      await onDelete(deleteDialog.item._id);
      setDeleteDialog({ open: false, item: null });
    } catch (err) {
      console.error('Delete error:', err);
    } finally {
      setDeleting(false);
    }
  };

  const handleDeleteCancel = () => {
    setDeleteDialog({ open: false, item: null });
  };

  const handleFilterChange = (filterKey, value) => {
    setFilters(prev => ({
      ...prev,
      [filterKey]: value
    }));
  };

  return (
    <div className="p-8">
      {/* Header and Controls */}
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-6 flex-1">
          <h1 className="text-xl font-semibold text-gray-900 min-w-[120px]">
            {title}
          </h1>
          
          {/* Search */}
          {searchFields.length > 0 && (
            <div className="relative w-[280px]">
              <SearchIcon className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
              <Input
                placeholder={`Search ${entityType}s...`}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-9 h-10 w-full bg-white border-gray-200 rounded-md text-sm"
              />
            </div>
          )}

          {/* Filters */}
          <div className="flex items-center gap-3 ml-auto">
            {Object.entries(filterOptions).length > 0 && Object.entries(filterOptions).map(([filterKey, options]) => {
              // Calculate minimum width based on content
              const minWidth = Math.max(
                options.label.length * 8,  // Approx width of label
                ...options.values.map(opt => opt.label.length * 8), // Width of longest option
                80 // Minimum width
              );
              
              return (
                <Select
                  key={filterKey}
                  value={filters[filterKey] || 'all'}
                  onValueChange={(value) => handleFilterChange(filterKey, value)}
                >
                  <SelectTrigger 
                    className="h-10 bg-white border-gray-200 text-sm rounded-md"
                    style={{ minWidth: `${minWidth}px` }}
                  >
                    <SelectValue placeholder={options.label} />
                  </SelectTrigger>
                  <SelectContent 
                    className="bg-white border border-gray-100 shadow-md rounded-md"
                    style={{ minWidth: `${minWidth}px` }}
                  >
                    <SelectItem value="all" className="text-sm py-2">All {options.label}</SelectItem>
                    {options.values.map((option) => (
                      <SelectItem 
                        key={option.value} 
                        value={option.value}
                        className="text-sm py-2"
                      >
                        {option.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              );
            })}
          </div>
        </div>

        {onAdd && (
          <Button 
            onClick={onAdd}
            className="bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-md px-4 py-2 h-10 border-0 ml-4"
          >
            <PlusIcon className="w-4 h-4 mr-2" />
            New {entityType}
          </Button>
        )}
      </div>

      {/* Error Alert */}
      {error && (
        <Alert variant="destructive" className="mb-4">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {/* Table */}
      {loading ? (
        <div className="flex items-center justify-center py-8">
          <Loader2Icon className="h-6 w-6 animate-spin text-blue-500" />
        </div>
      ) : (
        <div className="border border-gray-200 rounded-md overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow>
                {columns.map((column) => (
                  <TableHead key={column.field} className="bg-gray-50 text-gray-600 text-sm font-medium py-3">
                    {column.header}
                  </TableHead>
                ))}
                <TableHead className="bg-gray-50 text-gray-600 text-sm font-medium py-3 text-right">
                  Actions
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredData.map((item) => (
                <TableRow 
                  key={item._id}
                  onClick={() => onView && onView(item._id)}
                  className={cn(
                    "border-b border-gray-200",
                    onView ? "cursor-pointer hover:bg-gray-50" : ""
                  )}
                >
                  {columns.map((column) => (
                    <TableCell key={column.field} className="py-3">
                      {renderCellContent(item, column)}
                    </TableCell>
                  ))}
                  <TableCell className="text-right py-3">
                    <div 
                      className="flex justify-end gap-1"
                      onClick={(e) => e.stopPropagation()}
                    >
                      {showView && onView && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => onView(item._id)}
                          className="h-8 px-2 hover:bg-gray-100 text-gray-600"
                        >
                          <EyeIcon className="h-4 w-4" />
                        </Button>
                      )}
                      {onEdit && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => onEdit(item._id)}
                          className="h-8 px-2 hover:bg-gray-100 text-gray-600"
                        >
                          <PencilIcon className="h-4 w-4" />
                        </Button>
                      )}
                      {onDelete && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleDeleteClick(item)}
                          className="h-8 px-2 hover:bg-red-50 text-red-600"
                        >
                          <TrashIcon className="h-4 w-4" />
                        </Button>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              ))}
              {filteredData.length === 0 && (
                <TableRow>
                  <TableCell colSpan={columns.length + 1} className="text-center py-8">
                    <div className="flex flex-col items-center gap-1.5">
                      <p className="text-sm font-medium text-gray-600">
                        {data.length === 0 ? `No ${entityType}s yet` : `No ${entityType}s match your search criteria`}
                      </p>
                      <p className="text-xs text-gray-500">
                        {data.length === 0 ? `Create your first ${entityType} to get started` : 'Try adjusting your search or filters'}
                      </p>
                      {data.length === 0 && onAdd && (
                        <Button
                          onClick={onAdd}
                          variant="outline"
                          size="sm"
                          className="mt-2"
                        >
                          <PlusIcon className="w-4 h-4 mr-1.5" />
                          Create {entityType}
                        </Button>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      )}

      {/* Delete Confirmation Dialog */}
      <Dialog open={deleteDialog.open} onOpenChange={() => !deleting && handleDeleteCancel()}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete {entityType}</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete this {entityType}? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={handleDeleteCancel}
              disabled={deleting}
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={handleDeleteConfirm}
              disabled={deleting}
            >
              {deleting ? (
                <>
                  <Loader2Icon className="mr-2 h-4 w-4 animate-spin" />
                  Deleting...
                </>
              ) : (
                <>
                  <TrashIcon className="mr-2 h-4 w-4" />
                  Delete
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}