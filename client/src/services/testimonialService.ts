import { apiRequest } from './api';

export interface TestimonialItem {
  _id?: string;
  id: string;
  clientName: string;
  role: string;
  company: string;
  avatar: string;
  content: string;
  rating: number;
  published: boolean;
  date: string;
}

export const testimonialService = {
  async getTestimonials(all = false) {
    const qs = all ? '?all=true' : '';
    return apiRequest<{ success: boolean; count: number; data: TestimonialItem[] }>(`/testimonials${qs}`);
  },

  async createTestimonial(data: Omit<TestimonialItem, 'id' | '_id' | 'date'> & { date?: string }) {
    return apiRequest<{ success: boolean; data: TestimonialItem }>('/testimonials', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  async updateTestimonial(id: string, data: Partial<TestimonialItem>) {
    return apiRequest<{ success: boolean; data: TestimonialItem }>(`/testimonials/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    });
  },

  async deleteTestimonial(id: string) {
    return apiRequest<{ success: boolean; message: string }>(`/testimonials/${id}`, {
      method: 'DELETE',
    });
  },
};
