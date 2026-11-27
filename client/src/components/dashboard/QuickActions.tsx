import React from 'react';
import { Link } from 'react-router-dom';
import { FolderGit2, PlusCircle, MessageSquare, GitPullRequest } from 'lucide-react';
import { Card } from '../common/Card';

export const QuickActions: React.FC = () => {
  const actions = [
    {
      label: 'Browse Projects',
      sub: 'Explore live showcase',
      path: '/projects',
      icon: FolderGit2,
      color: 'text-[#EEEEEE] bg-[#121212] border-[#363636]',
    },
    {
      label: 'Request Website',
      sub: 'Build custom product',
      path: '/request',
      icon: PlusCircle,
      color: 'text-[#EEEEEE] bg-[#121212] border-[#363636]',
    },
    {
      label: 'Contact Team',
      sub: 'Talk to an architect',
      path: '/contact',
      icon: MessageSquare,
      color: 'text-[#C9C9C9] bg-[#121212] border-[#363636]',
    },
    {
      label: 'View Requests',
      sub: 'Track active status',
      path: '/dashboard/requests',
      icon: GitPullRequest,
      color: 'text-[#EEEEEE] bg-[#121212] border-[#363636]',
    },
  ];

  return (
    <Card brackets={true} className="p-5 sm:p-6">
      <h3 className="text-base font-semibold text-white mb-1">Quick Actions</h3>
      <p className="text-xs text-[#A1A1AA] mb-4 font-mono">Direct shortcuts to key platform workflows</p>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {actions.map((act, i) => {
          const Icon = act.icon;
          return (
            <Link
              key={i}
              to={act.path}
              className="p-3.5 rounded bg-[#121212] hover:bg-[#1E1E1E] border border-[#262626] hover:border-[#363636] transition-all flex items-center gap-3 group"
            >
              <div
                className={`w-9 h-9 rounded border flex items-center justify-center shrink-0 ${act.color} group-hover:scale-105 transition-transform`}
              >
                <Icon className="w-4 h-4" />
              </div>
              <div className="truncate">
                <p className="text-xs font-semibold text-white group-hover:text-[#EEEEEE] transition-colors truncate">
                  {act.label}
                </p>
                <p className="text-[10px] font-mono text-[#71717A] truncate">{act.sub}</p>
              </div>
            </Link>
          );
        })}
      </div>
    </Card>
  );
};
