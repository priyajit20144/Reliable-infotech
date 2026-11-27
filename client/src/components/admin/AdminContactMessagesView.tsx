import React, { useState, useEffect, useCallback } from 'react';
import { Send, Search, Mail, Check, Trash2, X } from 'lucide-react';
import { adminService } from '../../services/adminService';
import { websocketService } from '../../services/websocketService';

interface ContactMessage {
  _id: string;
  id: string;
  name: string;
  email: string;
  phone?: string;
  subject: string;
  message: string;
  date: string;
  status: 'UNREAD' | 'READ' | 'REPLIED' | 'RESOLVED';
}

export const AdminContactMessagesView: React.FC = () => {
  const [filter, setFilter] = useState<'ALL' | 'UNREAD' | 'RESOLVED'>('ALL');
  const [search, setSearch] = useState('');
  const [replyModalMessage, setReplyModalMessage] = useState<ContactMessage | null>(null);
  const [replyText, setReplyText] = useState('');
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [loading, setLoading] = useState(true);

  const normalizeContact = (c: any): ContactMessage => ({
    _id: c._id || c.id,
    id: c._id || c.id,
    name: c.name || 'Visitor',
    email: c.email || '',
    phone: c.phone || '',
    subject: c.subject || 'General Inquiry',
    message: c.message || '',
    date: c.createdAt ? new Date(c.createdAt).toLocaleString() : 'Just now',
    status: c.status || 'UNREAD',
  });

  const loadContacts = useCallback(async () => {
    try {
      setLoading(true);
      const res = await adminService.getAllContacts();
      if (res.success && Array.isArray(res.data)) {
        setMessages(res.data.map(normalizeContact));
      }
    } catch (err) {
      console.error('[AdminContacts load error]:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadContacts();

    const unsubNew = websocketService.subscribe('NEW_CONTACT_MESSAGE', (created: any) => {
      if (!created?._id) return;
      const normalized = normalizeContact(created);
      setMessages((prev) =>
        prev.some((m) => m._id === normalized._id) ? prev : [normalized, ...prev]
      );
    });

    const unsubUpd = websocketService.subscribe('CONTACT_UPDATED', (payload: any) => {
      if (payload?.action === 'deleted' && payload._id) {
        setMessages((prev) => prev.filter((m) => m._id !== payload._id));
      } else if (payload?.data?._id) {
        const updated = normalizeContact(payload.data);
        setMessages((prev) => prev.map((m) => (m._id === updated._id ? updated : m)));
      }
    });

    return () => {
      unsubNew();
      unsubUpd();
    };
  }, [loadContacts]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && replyModalMessage) {
        setReplyModalMessage(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    if (replyModalMessage) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = '';
    };
  }, [replyModalMessage]);

  const handleUpdateStatus = async (id: string, status: 'READ' | 'REPLIED' | 'RESOLVED') => {
    try {
      const res = await adminService.updateContactStatus(id, status);
      if (res.success) {
        setMessages((prev) => prev.map((m) => (m.id === id ? { ...m, status } : m)));
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Delete this contact message?')) return;
    try {
      const res = await adminService.deleteContact(id);
      if (res.success) {
        setMessages((prev) => prev.filter((m) => m.id !== id));
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleSendReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!replyModalMessage || !replyText.trim()) return;
    const mailtoHref = `mailto:${encodeURIComponent(
      replyModalMessage.email
    )}?subject=${encodeURIComponent(`Re: ${replyModalMessage.subject}`)}&body=${encodeURIComponent(
      replyText.trim()
    )}`;
    window.open(mailtoHref, '_blank', 'noopener,noreferrer');
    await handleUpdateStatus(replyModalMessage.id, 'REPLIED');
    setReplyModalMessage(null);
    setReplyText('');
  };

  const filtered = messages.filter((m) => {
    const matchesSearch =
      !search ||
      m.name.toLowerCase().includes(search.toLowerCase()) ||
      m.email.toLowerCase().includes(search.toLowerCase()) ||
      m.subject.toLowerCase().includes(search.toLowerCase()) ||
      m.message.toLowerCase().includes(search.toLowerCase());

    const matchesFilter =
      filter === 'ALL' ||
      (filter === 'UNREAD' && m.status === 'UNREAD') ||
      (filter === 'RESOLVED' && (m.status === 'RESOLVED' || m.status === 'REPLIED'));

    return matchesSearch && matchesFilter;
  });

  return (
    <div className="space-y-4 sm:space-y-6 max-w-7xl mx-auto w-full min-w-0 animate-in fade-in duration-300">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 sm:p-6 rounded-2xl bg-[#121212] border border-[#262626]">
        <div className="flex items-start sm:items-center gap-3 min-w-0">
          <div className="w-10 h-10 rounded-xl bg-[#181818] border border-[#262626] text-[#EEEEEE] flex items-center justify-center shrink-0">
            <Send className="w-5 h-5" />
          </div>
          <div className="min-w-0 flex-1">
            <h2 className="text-lg sm:text-xl font-extrabold text-white tracking-tight break-words">
              Inbound Contact Submissions & Inquiries
            </h2>
            <p className="text-xs text-[#A1A1AA] mt-0.5 leading-relaxed">
              Live messages submitted via the public /contact form
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-4">
        <div className="col-span-2 sm:col-span-1 p-3.5 sm:p-4 rounded-xl bg-[#121212] border border-[#262626]">
          <span className="text-[11px] font-medium text-[#A1A1AA]">Total Form Inquiries</span>
          <p className="text-xl sm:text-2xl font-black text-white mt-1">{messages.length}</p>
        </div>
        <div className="p-3.5 sm:p-4 rounded-xl bg-[#121212] border border-[#262626]">
          <span className="text-[11px] font-medium text-[#A1A1AA]">Unread Submissions</span>
          <p className="text-xl sm:text-2xl font-black text-white mt-1">
            {messages.filter((m) => m.status === 'UNREAD').length}
          </p>
        </div>
        <div className="p-3.5 sm:p-4 rounded-xl bg-[#121212] border border-[#262626]">
          <span className="text-[11px] font-medium text-[#A1A1AA]">Resolved / Replied</span>
          <p className="text-xl sm:text-2xl font-black text-[#EEEEEE] mt-1">
            {messages.filter((m) => m.status === 'RESOLVED' || m.status === 'REPLIED').length}
          </p>
        </div>
      </div>

      <div className="p-3.5 sm:p-4 rounded-xl bg-[#121212] border border-[#262626] flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
        <div className="relative flex-1 w-full md:max-w-md min-w-0">
          <Search className="w-4 h-4 text-[#8D8D8D] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search sender, email, subject..."
            className="w-full bg-[#181818] text-sm sm:text-xs text-[#EEEEEE] rounded-xl pl-9 pr-4 py-2.5 sm:py-2 border border-[#262626] placeholder:text-[#71717A] focus:outline-none focus:border-[#EEEEEE]"
          />
        </div>

        <div className="flex items-center gap-2 overflow-x-auto pb-0.5 md:pb-0 scrollbar-none text-xs">
          {(['ALL', 'UNREAD', 'RESOLVED'] as const).map((st) => (
            <button
              key={st}
              onClick={() => setFilter(st)}
              className={`flex-1 sm:flex-none px-3 py-2 sm:py-1.5 rounded-xl font-semibold transition-colors whitespace-nowrap ${
                filter === st
                  ? 'bg-[#EEEEEE] text-[#121212]'
                  : 'bg-[#181818] text-[#A1A1AA] hover:text-white border border-[#262626]'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-3">
        {loading && messages.length === 0 ? (
          <div className="p-10 text-center rounded-xl bg-[#121212] border border-[#262626] text-xs text-[#A1A1AA]">
            Loading inbound contact submissions...
          </div>
        ) : filtered.length === 0 ? (
          <div className="p-10 text-center rounded-xl bg-[#121212] border border-[#262626]">
            <Mail className="w-7 h-7 text-[#71717A] mx-auto mb-2" />
            <p className="text-sm font-semibold text-white">No contact submissions yet</p>
            <p className="text-xs text-[#A1A1AA] mt-1">
              New inquiries submitted on /contact appear here in real time.
            </p>
          </div>
        ) : (
          filtered.map((msg) => (
            <div
              key={msg.id}
              className="p-4 sm:p-5 rounded-xl bg-[#121212] border border-[#262626] hover:border-[#363636] transition-all flex flex-col justify-between group min-w-0"
            >
              <div className="min-w-0">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2.5 border-b border-[#262626]">
                  <div className="flex items-start sm:items-center gap-2.5 min-w-0 flex-1">
                    <span
                      className={`w-2.5 h-2.5 rounded-full shrink-0 mt-1.5 sm:mt-0 ${
                        msg.status === 'UNREAD' ? 'bg-white animate-pulse' : 'bg-[#52525B]'
                      }`}
                    />
                    <div className="min-w-0 flex-1 flex flex-col xs:flex-row xs:items-center xs:flex-wrap gap-0.5 xs:gap-2">
                      <h3 className="text-sm font-bold text-white transition-colors break-words">
                        {msg.name}
                      </h3>
                      <span className="text-[11px] sm:text-xs text-[#A1A1AA] break-all sm:truncate">
                        ({msg.email})
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between sm:justify-end gap-2.5 shrink-0 pl-5 sm:pl-0 flex-wrap">
                    <span className="text-[11px] text-[#71717A]">{msg.date}</span>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        msg.status === 'UNREAD'
                          ? 'bg-[#EEEEEE] text-[#121212] border border-white'
                          : 'bg-[#181818] text-[#C9C9C9] border border-[#363636]'
                      }`}
                    >
                      {msg.status}
                    </span>
                  </div>
                </div>

                <h4 className="text-xs sm:text-sm font-bold text-[#EEEEEE] mt-3 break-words [overflow-wrap:anywhere]">
                  {msg.subject}
                </h4>
                <p className="text-xs text-[#A1A1AA] mt-1.5 leading-relaxed break-words [overflow-wrap:anywhere] whitespace-pre-wrap">
                  {msg.message}
                </p>
              </div>

              <div className="pt-3 mt-3 border-t border-[#262626] flex flex-wrap items-center justify-stretch sm:justify-end gap-2">
                <button
                  onClick={() => setReplyModalMessage(msg)}
                  className="flex-1 sm:flex-none px-3.5 py-2 sm:py-1.5 rounded-xl bg-[#EEEEEE] hover:bg-white text-[#121212] text-xs font-bold flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap"
                >
                  <Mail className="w-3.5 h-3.5 shrink-0" />
                  <span>Reply via Email</span>
                </button>

                {msg.status !== 'RESOLVED' && (
                  <button
                    onClick={() => handleUpdateStatus(msg.id, 'RESOLVED')}
                    className="flex-1 sm:flex-none px-3.5 py-2 sm:py-1.5 rounded-xl bg-[#181818] hover:bg-[#262626] text-[#EEEEEE] border border-[#363636] text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap"
                  >
                    <Check className="w-3.5 h-3.5 shrink-0" />
                    <span>Mark Resolved</span>
                  </button>
                )}

                <button
                  onClick={() => handleDelete(msg.id)}
                  aria-label={`Delete message from ${msg.name}`}
                  className="p-2 sm:p-1.5 rounded-xl text-[#A1A1AA] hover:text-red-400 hover:bg-red-500/10 border border-[#262626] sm:border-transparent transition-colors shrink-0"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {replyModalMessage && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 md:p-6 overflow-y-auto">
          <div
            className="fixed inset-0 bg-black/80 backdrop-blur-sm"
            onClick={() => setReplyModalMessage(null)}
            aria-hidden="true"
          />
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="contact-reply-modal-title"
            className="relative w-full max-w-lg max-h-[92dvh] sm:max-h-[90vh] flex flex-col rounded-2xl bg-[#121212] border border-[#363636] shadow-2xl p-4 sm:p-6 z-10 my-auto animate-in zoom-in-95 duration-200"
          >
            <div className="flex items-start justify-between gap-3 pb-3 border-b border-[#262626] mb-3.5 sm:mb-4 shrink-0">
              <div className="min-w-0 flex-1">
                <h3
                  id="contact-reply-modal-title"
                  className="font-bold text-base sm:text-lg text-white truncate"
                >
                  Reply to {replyModalMessage.name}
                </h3>
                <p className="text-xs text-[#A1A1AA] break-all sm:truncate mt-0.5">
                  {replyModalMessage.email}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setReplyModalMessage(null)}
                aria-label="Close reply modal"
                className="p-1.5 -mr-1 rounded-xl text-[#A1A1AA] hover:text-white hover:bg-[#1E1E1E] transition-colors shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSendReply} className="flex flex-col flex-1 min-h-0">
              <div className="overflow-y-auto flex-1 space-y-3.5 pr-0.5">
                <div className="p-3 sm:p-3.5 rounded-xl bg-[#181818] border border-[#262626] text-xs text-[#C9C9C9]">
                  <span className="block text-[10px] font-mono uppercase tracking-wider text-[#71717A] mb-1 truncate">
                    Subject: {replyModalMessage.subject}
                  </span>
                  <p className="italic text-[#A1A1AA] leading-relaxed break-words [overflow-wrap:anywhere] max-h-28 overflow-y-auto whitespace-pre-wrap">
                    "{replyModalMessage.message}"
                  </p>
                </div>

                <div>
                  <label
                    htmlFor="contact-reply-textarea"
                    className="text-xs text-[#A1A1AA] font-medium block mb-1.5"
                  >
                    Your Response
                  </label>
                  <textarea
                    id="contact-reply-textarea"
                    rows={4}
                    required
                    value={replyText}
                    onChange={(e) => setReplyText(e.target.value)}
                    placeholder="Type your official consultation response..."
                    className="w-full min-h-[112px] bg-[#181818] text-sm sm:text-xs text-[#EEEEEE] rounded-xl px-3.5 py-2.5 border border-[#262626] placeholder:text-[#71717A] focus:outline-none focus:border-[#EEEEEE] transition-colors resize-y"
                  />
                </div>
              </div>

              <div className="pt-3.5 mt-3.5 border-t border-[#262626] flex flex-col-reverse sm:flex-row sm:items-center justify-end gap-2 sm:gap-2.5 shrink-0">
                <button
                  type="button"
                  onClick={() => setReplyModalMessage(null)}
                  className="w-full sm:w-auto px-4 py-2.5 sm:py-2 rounded-xl text-xs font-semibold text-[#A1A1AA] hover:text-white bg-[#181818] sm:bg-transparent hover:bg-[#1E1E1E] border border-[#262626] sm:border-transparent transition-colors text-center"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="w-full sm:w-auto px-5 py-2.5 sm:py-2 rounded-xl bg-[#EEEEEE] hover:bg-white active:scale-[0.99] text-[#121212] text-xs font-bold shadow-lg flex items-center justify-center gap-1.5 transition-all"
                >
                  <Send className="w-4 h-4 shrink-0" />
                  <span>Open Email & Mark Replied</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
