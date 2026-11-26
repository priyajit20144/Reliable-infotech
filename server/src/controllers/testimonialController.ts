import { Request, Response } from 'express';
import { store } from '../seed/seedData.js';
import { TestimonialModel } from '../models/Testimonial.js';
import { isConnectedToMongo } from '../config/db.js';
import { notifyTestimonialsUpdated } from '../services/websocketService.js';

export const getTestimonials = async (req: Request, res: Response) => {
  try {
    const includeAll = req.query.all === 'true' && (req.user?.role === 'ADMIN' || req.user?.role === 'TEAM_MEMBER');

    if (isConnectedToMongo) {
      const filter = includeAll ? {} : { published: true };
      let items = await TestimonialModel.find(filter).sort({ createdAt: -1 }).lean();
      if (items.length === 0 && !includeAll) {
        items = store.testimonials.filter((t) => t.published);
      }
      return res.json({ success: true, count: items.length, data: items });
    }

    const items = includeAll
      ? store.testimonials
      : store.testimonials.filter((t) => t.published !== false);

    return res.json({ success: true, count: items.length, data: items });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const createTestimonial = async (req: Request, res: Response) => {
  try {
    const { clientName, role, company, avatar, content, rating, published } = req.body;
    if (!clientName || !content) {
      return res.status(400).json({ success: false, message: 'Client name and testimonial content are required.' });
    }

    const newItem = {
      _id: `t_${Date.now()}`,
      id: `t_${Date.now()}`,
      clientName: clientName.trim(),
      role: (role || 'Founder').trim(),
      company: (company || '').trim(),
      avatar:
        avatar ||
        `https://ui-avatars.com/api/?name=${encodeURIComponent(clientName)}&background=262626&color=fff&bold=true`,
      content: content.trim(),
      rating: Math.min(5, Math.max(1, Number(rating) || 5)),
      published: published !== undefined ? Boolean(published) : true,
      date: new Date().toLocaleDateString('en-US', { month: 'long', day: '2-digit', year: 'numeric' }),
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    if (isConnectedToMongo) {
      const created = await TestimonialModel.create(newItem);
      const plain = created.toObject ? created.toObject() : created;
      notifyTestimonialsUpdated({ action: 'created', data: plain });
      return res.status(201).json({ success: true, data: plain });
    }

    store.testimonials.unshift(newItem);
    notifyTestimonialsUpdated({ action: 'created', data: newItem });
    return res.status(201).json({ success: true, data: newItem });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const updateTestimonial = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    if (isConnectedToMongo) {
      const updated = await TestimonialModel.findByIdAndUpdate(
        id,
        { ...req.body, updatedAt: new Date() },
        { new: true }
      ).lean();
      if (!updated) return res.status(404).json({ success: false, message: 'Testimonial not found.' });
      notifyTestimonialsUpdated({ action: 'updated', data: updated });
      return res.json({ success: true, data: updated });
    }

    const idx = store.testimonials.findIndex((t) => t._id === id || t.id === id);
    if (idx === -1) return res.status(404).json({ success: false, message: 'Testimonial not found.' });

    store.testimonials[idx] = { ...store.testimonials[idx], ...req.body, updatedAt: new Date() };
    notifyTestimonialsUpdated({ action: 'updated', data: store.testimonials[idx] });
    return res.json({ success: true, data: store.testimonials[idx] });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const deleteTestimonial = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    if (isConnectedToMongo) {
      const deleted = await TestimonialModel.findByIdAndDelete(id);
      if (!deleted) return res.status(404).json({ success: false, message: 'Testimonial not found.' });
      notifyTestimonialsUpdated({ action: 'deleted', _id: id });
      return res.json({ success: true, message: 'Testimonial deleted.' });
    }

    const idx = store.testimonials.findIndex((t) => t._id === id || t.id === id);
    if (idx === -1) return res.status(404).json({ success: false, message: 'Testimonial not found.' });

    store.testimonials.splice(idx, 1);
    notifyTestimonialsUpdated({ action: 'deleted', _id: id });
    return res.json({ success: true, message: 'Testimonial deleted.' });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
};
