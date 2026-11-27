import React, { useState, useEffect } from 'react';
import { X, Check, Clock, User, Mail, Globe, DollarSign, Calendar, ShieldCheck } from 'lucide-react';
import { CustomRequest, CustomRequestStatus } from '../../types';
import { RequestRowItem } from './AdminRecentRequestsTable';

interface AdminRequestModalProps {
  isOpen: boolean;
  onClose: () => void;
  request: RequestRowItem | null;
  onSaveStatus?: (reqId: string, newStatus: string, note: string, assignedTo: string) => Promise<void>;
}

export const AdminRequestModal: React.FC<AdminRequestModalProps> = ({
  isOpen,
  onClose,
  request,
  onSaveStatus,
}) => {
  const original = request?.originalRequest;
  const [status, setStatus] = useState<string>(original?.status || 'UNDER_REVIEW');
  const [assignedTo, setAssignedTo] = useState<string>(
    original?.assignedTo || 'Priyajit Das (Lead Architect)'
  );
  const [teamOptions, setTeamOptions] = useState<any[]>(() => {
    try {
      localStorage.removeItem('reliable_admin_team_members');
      localStorage.removeItem('devcraft_team_members');
      const saved = localStorage.getItem('reliable_foundation_team_members');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          const fakeNames = [
            'sarah chen',
            'rahul sharma',
            'priya mehta',
            'amit verma',
            'neha singh',
            'alex rivera',
          ];
          const demoIds = ['tm_1', 'tm_2', 'tm_3', 'tm_4', 'tm_5', 'tm_6'];
          return parsed.filter(
            (m: any) =>
              m &&
              m.name &&
              !demoIds.includes(m.id) &&
              !fakeNames.includes(m.name.toLowerCase().trim())
          );
        }
      }
    } catch {}
    return [];
  });
  const [note, setNote] = useState<string>('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (request) {
      setStatus(request.originalRequest?.status || 'UNDER_REVIEW');
      setAssignedTo(request.originalRequest?.assignedTo || 'Priyajit Das (Lead Architect)');
      setNote('');
    }
  }, [request]);

  if (!isOpen || !request) return null;

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!onSaveStatus) {
      onClose();
      return;
    }
    try {
      setSaving(true);
      await onSaveStatus(original?._id || request.id, status, note, assignedTo);
      onClose();
    } catch (err) {
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 overflow-y-auto">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/80 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      />

      {/* Modal Dialog */}
      <div className="relative w-full max-w-2xl max-h-[92dvh] sm:max-h-[90vh] flex flex-col rounded-2xl bg-[#121212] border border-[#363636] shadow-2xl overflow-hidden z-10 my-auto animate-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="p-4 sm:p-6 border-b border-[#262626] flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3 min-w-0 pr-2">
            <span className="p-2 rounded-xl bg-[#181818] border border-[#262626] text-[#EEEEEE] font-mono font-bold text-xs shrink-0">
              {request.id}
            </span>
            <div className="min-w-0">
              <h3 className="font-extrabold text-base sm:text-lg text-white truncate">
                {request.type}
              </h3>
              <p className="text-xs text-[#A1A1AA] truncate">
                Submitted by <span className="text-white font-medium">{request.client}</span> on {request.date}
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-[#A1A1AA] hover:text-white hover:bg-[#1E1E1E] transition-colors shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <form onSubmit={handleSave} className="p-4 sm:p-6 space-y-5 overflow-y-auto flex-1 scrollbar-thin scrollbar-thumb-[#262626]">
          {/* Key details grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3.5">
            <div className="p-3 rounded-xl bg-[#181818] border border-[#262626]">
              <span className="text-[10px] font-semibold text-[#8D8D8D] uppercase tracking-wider block">
                Client Contact
              </span>
              <p className="text-xs font-bold text-white mt-1 truncate">
                {original?.email || 'client@reliableinfotech.io'}
              </p>
              <p className="text-[10px] text-[#A1A1AA] mt-0.5">
                {original?.phone || '+1 (555) 234-5678'}
              </p>
            </div>

            <div className="p-3 rounded-xl bg-[#181818] border border-[#262626]">
              <span className="text-[10px] font-semibold text-[#8D8D8D] uppercase tracking-wider block">
                Target Budget
              </span>
              <p className="text-xs font-bold text-[#EEEEEE] mt-1">
                ${original?.budgetMin || 2500} – ${original?.budgetMax || 5000}
              </p>
              <p className="text-[10px] text-[#A1A1AA] mt-0.5">
                Priority: <span className="text-white font-semibold">{request.priority}</span>
              </p>
            </div>

            <div className="p-3 rounded-xl bg-[#181818] border border-[#262626] col-span-2 sm:col-span-1">
              <span className="text-[10px] font-semibold text-[#8D8D8D] uppercase tracking-wider block">
                Target Deadline
              </span>
              <p className="text-xs font-bold text-[#EEEEEE] mt-1">
                {original?.deadline || 'Dec 15, 2026'}
              </p>
              <p className="text-[10px] text-[#A1A1AA] mt-0.5">SLA: Active</p>
            </div>
          </div>

          {/* Description */}
          <div className="p-3.5 rounded-xl bg-[#181818] border border-[#262626] text-xs text-[#C9C9C9] space-y-1">
            <span className="text-[11px] font-bold text-white block">Project Requirements Description:</span>
            <p className="leading-relaxed">
              {original?.description ||
                'Full custom development required including high performance responsive architecture, custom client review dashboard, modern animated interactions, secure user auth, and Stripe payment gateway.'}
            </p>
          </div>

          {/* Workflow Status Modifier */}
          <div className="space-y-3 pt-2 border-t border-[#262626]">
            <h4 className="text-xs font-bold text-white uppercase tracking-wider">
              Manage Pipeline State
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-[11px] text-[#A1A1AA] font-medium block mb-1">
                  Change Status
                </label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                  className="w-full bg-[#181818] text-xs text-[#EEEEEE] rounded-xl px-3 py-2 border border-[#262626] focus:outline-none focus:border-[#EEEEEE]"
                >
                  <option value="NEW">NEW</option>
                  <option value="UNDER_REVIEW">UNDER REVIEW</option>
                  <option value="REQUIREMENTS">REQUIREMENTS</option>
                  <option value="QUOTATION">QUOTATION</option>
                  <option value="APPROVED">APPROVED</option>
                  <option value="IN_DEVELOPMENT">IN DEVELOPMENT</option>
                  <option value="TESTING">TESTING</option>
                  <option value="COMPLETED">COMPLETED</option>
                  <option value="DELIVERED">DELIVERED</option>
                  <option value="CANCELLED">CANCELLED</option>
                </select>
              </div>

              <div>
                <label className="text-[11px] text-[#A1A1AA] font-medium block mb-1">
                  Assign Lead Engineer
                </label>
                <select
                  value={assignedTo}
                  onChange={(e) => setAssignedTo(e.target.value)}
                  className="w-full bg-[#181818] text-xs text-[#EEEEEE] rounded-xl px-3 py-2 border border-[#262626] focus:outline-none focus:border-[#EEEEEE]"
                >
                  <option value="Priyajit Das (Lead Architect)">Priyajit Das (Lead Architect)</option>
                  <option value="Reliable Info Tech Core Team">Reliable Info Tech Core Team</option>
                  {teamOptions.map((t: any) => (
                    <option key={t.id} value={`${t.name} (${t.role})`}>
                      {t.name} ({t.role})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="text-[11px] text-[#A1A1AA] font-medium block mb-1">
                Internal Status Update Note
              </label>
              <textarea
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Add milestone note or client feedback..."
                rows={2}
                className="w-full bg-[#181818] text-xs text-[#EEEEEE] rounded-xl p-2.5 border border-[#262626] placeholder:text-[#71717A] focus:outline-none focus:border-[#EEEEEE]"
              />
            </div>
          </div>

          {/* Action Buttons */}
          <div className="pt-3 border-t border-[#262626] flex flex-col-reverse sm:flex-row sm:items-center justify-end gap-2 sm:gap-3">
            <button
              type="button"
              onClick={onClose}
              className="w-full sm:w-auto px-4 py-2.5 sm:py-2 rounded-xl text-xs font-semibold text-[#A1A1AA] hover:text-white bg-[#181818] sm:bg-transparent hover:bg-[#1E1E1E] border border-[#262626] sm:border-transparent transition-colors text-center"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="w-full sm:w-auto px-5 py-2.5 sm:py-2 rounded-xl bg-[#EEEEEE] hover:bg-white text-[#121212] text-xs font-bold shadow-lg transition-all flex items-center justify-center gap-1.5"
            >
              <Check className="w-4 h-4" />
              <span>{saving ? 'Updating...' : 'Save Changes'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
