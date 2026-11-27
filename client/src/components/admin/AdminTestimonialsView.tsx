import React, { useState, useEffect, useCallback } from 'react';
import { Star, Plus, Trash2, X, Quote } from 'lucide-react';
import { testimonialService, TestimonialItem } from '../../services/testimonialService';
import { websocketService } from '../../services/websocketService';

export const AdminTestimonialsView: React.FC = () => {
  const [filter, setFilter] = useState<'ALL' | 'PUBLISHED' | 'DRAFT'>('ALL');
  const [addModal, setAddModal] = useState(false);
  const [testimonials, setTestimonials] = useState<TestimonialItem[]>([]);
  const [loading, setLoading] = useState(true);

  const [newClient, setNewClient] = useState('');
  const [newCompany, setNewCompany] = useState('');
  const [newRole, setNewRole] = useState('');
  const [newContent, setNewContent] = useState('');
  const [newRating, setNewRating] = useState(5);
  const [submitting, setSubmitting] = useState(false);

  const normalizeItem = (t: any): TestimonialItem => ({
    ...t,
    id: t._id || t.id,
    _id: t._id || t.id,
  });

  const loadTestimonials = useCallback(async () => {
    try {
      setLoading(true);
      const res = await testimonialService.getTestimonials(true);
      if (res.success && Array.isArray(res.data)) {
        setTestimonials(res.data.map(normalizeItem));
      }
    } catch (err) {
      console.error('[AdminTestimonials load error]:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadTestimonials();
    const unsub = websocketService.subscribe('TESTIMONIAL_UPDATED', () => {
      loadTestimonials();
    });
    return () => unsub();
  }, [loadTestimonials]);

  const togglePublished = async (item: TestimonialItem) => {
    try {
      const targetId = item._id || item.id;
      const res = await testimonialService.updateTestimonial(targetId, {
        published: !item.published,
      });
      if (res.success && res.data) {
        const updated = normalizeItem(res.data);
        setTestimonials((prev) => prev.map((t) => (t.id === targetId ? updated : t)));
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Delete this testimonial?')) return;
    try {
      const res = await testimonialService.deleteTestimonial(id);
      if (res.success) {
        setTestimonials((prev) => prev.filter((t) => t.id !== id && t._id !== id));
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleAddTestimonial = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newClient.trim() || !newContent.trim()) return;

    try {
      setSubmitting(true);
      const res = await testimonialService.createTestimonial({
        clientName: newClient.trim(),
        role: newRole.trim() || 'Founder',
        company: newCompany.trim() || 'Independent Client',
        avatar: `https://ui-avatars.com/api/?name=${encodeURIComponent(
          newClient.trim()
        )}&background=262626&color=fff&bold=true`,
        content: newContent.trim(),
        rating: newRating,
        published: true,
      });

      if (res.success && res.data) {
        const created = normalizeItem(res.data);
        setTestimonials((prev) =>
          prev.some((t) => t.id === created.id) ? prev : [created, ...prev]
        );
        setNewClient('');
        setNewCompany('');
        setNewRole('');
        setNewContent('');
        setNewRating(5);
        setAddModal(false);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  const filteredTestimonials = testimonials.filter((t) => {
    if (filter === 'PUBLISHED') return t.published;
    if (filter === 'DRAFT') return !t.published;
    return true;
  });

  const avgRating =
    testimonials.length > 0
      ? (testimonials.reduce((sum, t) => sum + (t.rating || 5), 0) / testimonials.length).toFixed(
          1
        )
      : '5.0';

  return (
    <div className="space-y-6 max-w-7xl mx-auto animate-in fade-in duration-300">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 sm:p-6 rounded-2xl bg-[#121212] border border-[#262626]">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#181818] border border-[#262626] text-[#EEEEEE] flex items-center justify-center shrink-0">
            <Star className="w-5 h-5 fill-[#EEEEEE]" />
          </div>
          <div>
            <h2 className="text-xl font-extrabold text-white tracking-tight">
              Client Feedback & Testimonials Showcase
            </h2>
            <p className="text-xs text-[#A1A1AA] mt-0.5">
              Curate client reviews published on the public landing page in real time
            </p>
          </div>
        </div>

        <button
          onClick={() => setAddModal(true)}
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#EEEEEE] hover:bg-white active:scale-95 text-[#121212] text-xs font-bold shadow-lg transition-all w-full sm:w-auto shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Add Testimonial</span>
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
        <div className="p-3.5 sm:p-4 rounded-xl bg-[#121212] border border-[#262626]">
          <span className="text-[11px] font-medium text-[#A1A1AA]">Total Client Reviews</span>
          <p className="text-xl sm:text-2xl font-black text-white mt-1">{testimonials.length}</p>
        </div>
        <div className="p-3.5 sm:p-4 rounded-xl bg-[#121212] border border-[#262626]">
          <span className="text-[11px] font-medium text-[#A1A1AA]">Live on Public Landing</span>
          <p className="text-xl sm:text-2xl font-black text-[#EEEEEE] mt-1">
            {testimonials.filter((t) => t.published).length}
          </p>
        </div>
        <div className="p-3.5 sm:p-4 rounded-xl bg-[#121212] border border-[#262626]">
          <span className="text-[11px] font-medium text-[#A1A1AA]">Average Rating</span>
          <div className="flex items-center gap-2 mt-1">
            <span className="text-xl sm:text-2xl font-black text-[#EEEEEE]">{avgRating}</span>
            <div className="flex items-center gap-0.5">
              {[...Array(5)].map((_, i) => (
                <Star key={i} className="w-3.5 h-3.5 fill-[#EEEEEE] text-[#EEEEEE]" />
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none text-xs">
        {(['ALL', 'PUBLISHED', 'DRAFT'] as const).map((st) => (
          <button
            key={st}
            onClick={() => setFilter(st)}
            className={`px-3.5 py-1.5 rounded-xl font-semibold transition-colors whitespace-nowrap ${
              filter === st
                ? 'bg-[#EEEEEE] text-[#121212]'
                : 'bg-[#121212] text-[#A1A1AA] hover:text-white border border-[#262626]'
            }`}
          >
            {st}
          </button>
        ))}
      </div>

      {loading && testimonials.length === 0 ? (
        <div className="p-10 text-center rounded-xl bg-[#121212] border border-[#262626] text-xs text-[#A1A1AA]">
          Loading testimonials...
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {filteredTestimonials.map((item) => (
            <div
              key={item.id}
              className="p-5 sm:p-6 rounded-xl bg-[#121212] border border-[#262626] hover:border-[#363636] transition-all flex flex-col justify-between group relative overflow-hidden"
            >
              <Quote className="w-16 h-16 text-white/[0.03] absolute -top-2 -right-2 pointer-events-none" />

              <div>
                <div className="flex items-center justify-between pb-3 border-b border-[#262626]">
                  <div className="flex items-center gap-1">
                    {[...Array(item.rating || 5)].map((_, i) => (
                      <Star key={i} className="w-4 h-4 fill-[#EEEEEE] text-[#EEEEEE]" />
                    ))}
                  </div>

                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                      item.published
                        ? 'bg-[#EEEEEE] text-[#121212] border border-white'
                        : 'bg-[#181818] text-[#A1A1AA] border border-[#262626]'
                    }`}
                  >
                    {item.published ? 'Live on Landing' : 'Draft / Hidden'}
                  </span>
                </div>

                <p className="text-xs sm:text-sm text-[#EEEEEE] mt-3 leading-relaxed italic">
                  "{item.content}"
                </p>
              </div>

              <div className="pt-4 mt-4 border-t border-[#262626] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <img
                    src={item.avatar}
                    alt={item.clientName}
                    className="w-10 h-10 rounded-full object-cover ring-2 ring-[#363636]"
                  />
                  <div>
                    <h4 className="text-xs font-bold text-white">{item.clientName}</h4>
                    <p className="text-[11px] text-[#A1A1AA]">
                      {item.role}
                      {item.company ? ` • ${item.company}` : ''}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => togglePublished(item)}
                    className={`px-3 py-1 rounded-lg text-xs font-semibold transition-colors ${
                      item.published
                        ? 'bg-[#181818] hover:bg-[#262626] text-[#C9C9C9] border border-[#363636]'
                        : 'bg-[#EEEEEE] hover:bg-white text-[#121212]'
                    }`}
                  >
                    {item.published ? 'Unpublish' : 'Publish'}
                  </button>
                  <button
                    onClick={() => handleDelete(item.id)}
                    className="p-1.5 rounded-lg text-[#A1A1AA] hover:text-red-400 hover:bg-red-500/10 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {addModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 overflow-y-auto">
          <div
            className="fixed inset-0 bg-black/80 backdrop-blur-sm"
            onClick={() => setAddModal(false)}
          />
          <div className="relative w-full max-w-md max-h-[92dvh] sm:max-h-[90vh] overflow-y-auto rounded-2xl bg-[#121212] border border-[#363636] shadow-2xl p-4 sm:p-6 z-10 my-auto animate-in zoom-in-95">
            <div className="flex items-center justify-between pb-3 border-b border-[#262626] mb-4">
              <h3 className="font-bold text-base text-white">Add Client Review</h3>
              <button onClick={() => setAddModal(false)} className="text-[#A1A1AA] hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddTestimonial} className="space-y-3.5">
              <div>
                <label className="text-xs text-[#A1A1AA] block mb-1">Client Name</label>
                <input
                  type="text"
                  required
                  value={newClient}
                  onChange={(e) => setNewClient(e.target.value)}
                  placeholder="e.g. Marcus Vance"
                  className="w-full bg-[#181818] text-xs text-[#EEEEEE] rounded-xl px-3 py-2 border border-[#262626] placeholder:text-[#71717A] focus:outline-none focus:border-[#EEEEEE]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-[#A1A1AA] block mb-1">Role</label>
                  <input
                    type="text"
                    value={newRole}
                    onChange={(e) => setNewRole(e.target.value)}
                    placeholder="e.g. CTO"
                    className="w-full bg-[#181818] text-xs text-[#EEEEEE] rounded-xl px-3 py-2 border border-[#262626] placeholder:text-[#71717A] focus:outline-none focus:border-[#EEEEEE]"
                  />
                </div>
                <div>
                  <label className="text-xs text-[#A1A1AA] block mb-1">Company</label>
                  <input
                    type="text"
                    value={newCompany}
                    onChange={(e) => setNewCompany(e.target.value)}
                    placeholder="e.g. TechCorp"
                    className="w-full bg-[#181818] text-xs text-[#EEEEEE] rounded-xl px-3 py-2 border border-[#262626] placeholder:text-[#71717A] focus:outline-none focus:border-[#EEEEEE]"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs text-[#A1A1AA] block mb-1">Rating</label>
                <select
                  value={newRating}
                  onChange={(e) => setNewRating(Number(e.target.value))}
                  className="w-full bg-[#181818] text-xs text-[#EEEEEE] rounded-xl px-3 py-2 border border-[#262626] focus:outline-none focus:border-[#EEEEEE]"
                >
                  {[5, 4, 3, 2, 1].map((r) => (
                    <option key={r} value={r}>
                      {r} Stars
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-xs text-[#A1A1AA] block mb-1">Review Statement</label>
                <textarea
                  rows={3}
                  required
                  value={newContent}
                  onChange={(e) => setNewContent(e.target.value)}
                  placeholder="Write the client's quote and recommendation..."
                  className="w-full bg-[#181818] text-xs text-[#EEEEEE] rounded-xl px-3 py-2 border border-[#262626] placeholder:text-[#71717A] focus:outline-none focus:border-[#EEEEEE]"
                />
              </div>

              <div className="pt-3 border-t border-[#262626] flex flex-col-reverse sm:flex-row justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setAddModal(false)}
                  className="w-full sm:w-auto px-4 py-2.5 sm:py-2 rounded-xl text-xs text-[#A1A1AA] hover:text-white bg-[#181818] sm:bg-transparent hover:bg-[#1E1E1E] border border-[#262626] sm:border-transparent text-center"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full sm:w-auto px-5 py-2.5 sm:py-2 rounded-xl bg-[#EEEEEE] hover:bg-white text-[#121212] text-xs font-bold shadow-lg disabled:opacity-50 text-center"
                >
                  {submitting ? 'Publishing...' : 'Publish Review'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
