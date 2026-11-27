import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Clock, ExternalLink, ShieldCheck, User } from 'lucide-react';
import { CustomRequest, CustomRequestStatus } from '../../types';
import { Card } from '../common/Card';
import { Badge } from '../common/Badge';

interface RecentRequestsProps {
  requests: CustomRequest[];
  allClientRequests?: CustomRequest[];
  isAdmin?: boolean;
}

export const RecentRequests: React.FC<RecentRequestsProps> = ({
  requests,
  allClientRequests = [],
  isAdmin = false,
}) => {
  const [viewMode, setViewMode] = useState<'admin' | 'my'>(
    isAdmin && allClientRequests.length > 0 ? 'admin' : 'my'
  );

  const displayedRequests = viewMode === 'admin' ? allClientRequests : requests;

  const getStatusBadge = (status: CustomRequestStatus) => {
    switch (status) {
      case 'NEW':
        return <Badge variant="purple" size="sm" dot>NEW</Badge>;
      case 'IN_DEVELOPMENT':
        return <Badge variant="sky" size="sm" dot>In Progress</Badge>;
      case 'UNDER_REVIEW':
        return <Badge variant="amber" size="sm" dot>Under Review</Badge>;
      case 'QUOTATION':
        return <Badge variant="purple" size="sm">Quotation</Badge>;
      case 'COMPLETED':
      case 'DELIVERED':
        return <Badge variant="emerald" size="sm">Completed</Badge>;
      default:
        return <Badge variant="gray" size="sm">{status}</Badge>;
    }
  };

  return (
    <Card brackets={true} className="p-5 sm:p-6 flex flex-col justify-between">
      <div>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-[#262626] mb-4 gap-2.5">
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-base font-semibold text-white">Recent Website Requests</h3>
              {isAdmin && (
                <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-[#181818] text-[#EEEEEE] border border-[#262626]">
                  ADMIN VIEW
                </span>
              )}
            </div>
            <p className="text-xs text-[#A1A1AA] mt-0.5 font-mono">
              {viewMode === 'admin'
                ? 'All incoming client website requirements & quotes'
                : 'Track your personal website requirement milestones'}
            </p>
          </div>

          <div className="flex items-center gap-2">
            {isAdmin && allClientRequests.length > 0 && (
              <div className="flex items-center p-0.5 rounded bg-[#121212] border border-[#262626] text-xs font-mono">
                <button
                  type="button"
                  onClick={() => setViewMode('admin')}
                  className={`px-2.5 py-1 rounded font-semibold transition-all ${
                    viewMode === 'admin'
                      ? 'bg-[#EEEEEE] text-[#121212]'
                      : 'text-[#8D8D8D] hover:text-white'
                  }`}
                >
                  All Clients ({allClientRequests.length})
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode('my')}
                  className={`px-2.5 py-1 rounded font-semibold transition-all ${
                    viewMode === 'my'
                      ? 'bg-[#EEEEEE] text-[#121212]'
                      : 'text-[#8D8D8D] hover:text-white'
                  }`}
                >
                  My Own ({requests.length})
                </button>
              </div>
            )}

            <Link
              to={viewMode === 'admin' ? '/admin?tab=requests' : '/dashboard/requests'}
              className="text-xs font-mono font-semibold text-[#EEEEEE] hover:text-white inline-flex items-center gap-1 transition-colors ml-1"
            >
              <span>View All</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>

        {displayedRequests.length === 0 ? (
          <div className="text-center py-10">
            <p className="text-xs text-[#8D8D8D]">
              {viewMode === 'admin'
                ? 'No client website requests found in database.'
                : 'No active personal custom website requests found.'}
            </p>
            <Link
              to="/request"
              className="mt-3 inline-block text-xs font-mono font-semibold text-[#EEEEEE] hover:underline"
            >
              Submit a new request
            </Link>
          </div>
        ) : (
          <div className="space-y-3">
            {displayedRequests.slice(0, 5).map((req) => (
              <div
                key={req._id}
                className="p-3.5 rounded bg-[#121212] hover:bg-[#1E1E1E] border border-[#262626] transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3 group"
              >
                <div className="space-y-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-semibold text-white transition-colors">
                      {req.businessName || req.websiteType}
                    </span>
                    <span className="text-xs text-[#8D8D8D] font-mono">
                      · ${req.budgetMin}–${req.budgetMax}
                    </span>
                    {viewMode === 'admin' && (
                      <span className="text-[11px] font-mono text-[#C9C9C9] font-medium">
                        (Client: {req.name})
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-[#8D8D8D] line-clamp-1 leading-relaxed">
                    {req.description}
                  </p>
                </div>

                <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0">
                  {getStatusBadge(req.status)}
                  <Link
                    to={
                      viewMode === 'admin'
                        ? `/admin?tab=requests`
                        : `/dashboard/requests/${req._id}`
                    }
                    className="p-1.5 rounded text-[#8D8D8D] hover:text-white hover:bg-[#262626] transition-colors"
                    title={viewMode === 'admin' ? 'Manage in Admin Console' : 'View request timeline'}
                  >
                    <ExternalLink className="w-4 h-4" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="pt-4 mt-4 border-t border-[#262626] flex items-center justify-between">
        {isAdmin ? (
          <Link
            to="/admin?tab=requests"
            className="text-xs font-mono font-semibold text-[#EEEEEE] hover:text-white inline-flex items-center gap-1.5"
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Open Master Admin Console</span>
          </Link>
        ) : (
          <span className="text-[11px] font-mono text-[#71717A]">Fixed scope &amp; custom quote</span>
        )}

        <Link
          to="/request"
          className="text-xs font-mono font-semibold text-[#EEEEEE] hover:text-white"
        >
          + Request New Website Project
        </Link>
      </div>
    </Card>
  );
};
