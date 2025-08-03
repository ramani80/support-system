'use client';

import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { Card } from "../../../../components/ui/card"; // Assuming Shadcn Card component
import { Button } from "../../../../components/ui/button"; // Assuming Shadcn Button component
import { Alert, AlertDescription } from "../../../../components/ui/alert"; // Assuming Shadcn Alert component
import { Avatar, AvatarFallback, AvatarImage } from "../../../../components/ui/avatar"; // Assuming Shadcn Avatar component
import {
  ArrowLeft,
  Edit,
  User as PersonIcon, // Renamed to avoid conflict with 'Person'
  Users as GroupIcon, // Renamed to avoid conflict with 'Group'
  PlusCircle, // For 'Add Agent' button
  Clock, // For business hours, replacing Schedule
  Mail, // For email, replacing Email
  Briefcase, // For work type, replacing Business
  Globe // For timezone
} from 'lucide-react'; // Icons from lucide-react

export default function GroupDetailPage() {
  const router = useRouter();
  const params = useParams();
  const groupId = params.id;

  const [group, setGroup] = useState(null);
  const [agents, setAgents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchGroupDetails = async () => {
    try {
      setLoading(true);

      // Fetch group details
      const groupRes = await fetch(`/api/groups/${groupId}`);
      if (!groupRes.ok) throw new Error('Failed to fetch group details');
      const groupData = await groupRes.json();
      setGroup(groupData.data || groupData);

      // Fetch agents in this group
      const agentsRes = await fetch('/api/agents');
      if (!agentsRes.ok) throw new Error('Failed to fetch agents');
      const agentsData = await agentsRes.json();

      // Filter agents that belong to this group
      const allAgents = agentsData.data || agentsData;
      const groupAgents = allAgents.filter(agent =>
        agent.groups && agent.groups.includes(groupData.data?.name || groupData.name)
      );
      setAgents(groupAgents);

    } catch (err) {
      console.error(err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (groupId) {
      fetchGroupDetails();
    }
  }, [groupId]);

  const handleEditGroup = () => {
    router.push(`/superadmin/groups/edit/${groupId}`);
  };

  const handleEditAgent = (agentId) => {
    router.push(`/superadmin/agents/edit/${agentId}`);
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] p-6">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-blue-500 border-t-transparent mb-4"></div>
        <p className="text-gray-600">Loading group details...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6">
        <Alert variant="destructive" className="mb-4">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
        <Button
          variant="outline"
          onClick={() => router.push('/groups')}
          className="flex items-center"
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Groups
        </Button>
      </div>
    );
  }

  if (!group) {
    return (
      <div className="p-6">
        <Alert variant="warning" className="mb-4">
          <AlertDescription>Group not found</AlertDescription>
        </Alert>
        <Button
          variant="outline"
          onClick={() => router.push('/groups')}
          className="flex items-center"
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Groups
        </Button>
      </div>
    );
  }

  return (
    <div className="p-6">
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <div className="flex items-center gap-4">
          <Button
            variant="outline"
            onClick={() => router.push('/groups')}
            className="flex items-center"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Groups
          </Button>
          <h1 className="text-3xl font-bold text-gray-900">
            {group.name}
          </h1>
        </div>
        <Button
          variant="default"
          onClick={handleEditGroup}
          className="flex items-center"
        >
          <Edit className="h-4 w-4 mr-2" />
          Edit Group
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Group Information */}
        <div className="md:col-span-1">
          <Card className="p-6 shadow-sm rounded-lg">
            <div className="flex items-center mb-4 text-blue-600">
              <GroupIcon className="h-6 w-6 mr-2" />
              <h2 className="text-lg font-semibold">
                Group Information
              </h2>
            </div>
            <hr className="my-4 border-gray-200" />

            <div className="mb-4">
              <p className="text-sm text-gray-500 mb-1">
                Name
              </p>
              <p className="text-base font-medium text-gray-900">
                {group.name}
              </p>
            </div>

            <div className="mb-4">
              <p className="text-sm text-gray-500 mb-1">
                Description
              </p>
              <p className="text-base text-gray-700">
                {group.description || 'No description provided'}
              </p>
            </div>

            <div className="mb-4">
              <p className="text-sm text-gray-500 mb-1">
                Business Hours
              </p>
              <p className="text-base text-gray-700">
                {group.businessHours || 'Not specified'}
              </p>
            </div>

            <div className="mb-4">
              <p className="text-sm text-gray-500 mb-1">
                Active Agents
              </p>
              <span
                className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${
                  agents.length > 0 ? 'bg-blue-100 text-blue-800' : 'bg-gray-100 text-gray-800'
                }`}
              >
                {agents.length}
              </span>
            </div>

            <div>
              <p className="text-sm text-gray-500 mb-1">
                Created Date
              </p>
              <p className="text-base text-gray-700">
                {group.createdAt ? new Date(group.createdAt).toLocaleDateString() : 'N/A'}
              </p>
            </div>
          </Card>
        </div>

        {/* Agents List */}
        <div className="md:col-span-2">
          <Card className="p-6 shadow-sm rounded-lg">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-lg font-semibold">
                Agents in this Group ({agents.length})
              </h2>
              <Button
                variant="outline"
                size="sm"
                onClick={() => router.push('/agents/create')}
                className="flex items-center"
              >
                <PlusCircle className="h-4 w-4 mr-2" />
                Add Agent
              </Button>
            </div>
            <hr className="my-4 border-gray-200" />

            {agents.length === 0 ? (
              <div className="text-center py-8">
                <PersonIcon className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-gray-600 mb-2">
                  No agents in this group
                </h3>
                <p className="text-sm text-gray-500">
                  Add agents to this group to see them here.
                </p>
              </div>
            ) : (
              <ul className="space-y-3">
                {agents.map((agent) => (
                  <li
                    key={agent._id}
                    className="flex items-center p-3 border border-gray-200 rounded-md hover:bg-gray-50 transition-colors duration-200"
                  >
                    <Avatar className="mr-3">
                      <AvatarImage src={agent.profileImage} alt={agent.email} />
                      <AvatarFallback>
                        {agent.email?.charAt(0).toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-grow">
                      <div className="flex items-center gap-2 mb-1">
                        <p className="font-medium text-gray-900">
                          {agent.email}
                        </p>
                        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                          {agent.agentType}
                        </span>
                      </div>
                      <div className="flex items-center gap-4 text-sm text-gray-500">
                        <span className="flex items-center">
                          <Briefcase className="h-3 w-3 mr-1" />
                          {agent.workType === 'fulltime' ? 'Full Time' : 'Occasional'}
                        </span>
                        <span className="flex items-center">
                          <Mail className="h-3 w-3 mr-1" />
                          {agent.language}
                        </span>
                        <span className="flex items-center">
                          <Globe className="h-3 w-3 mr-1" />
                          {agent.timezone}
                        </span>
                      </div>
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleEditAgent(agent._id)}
                      title="Edit Agent"
                    >
                      <Edit className="h-4 w-4" />
                    </Button>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}
