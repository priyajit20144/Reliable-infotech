import mongoose, { Schema, Document } from 'mongoose';

export interface ITestimonial extends Document<string> {
  clientName: string;
  role: string;
  company: string;
  avatar: string;
  content: string;
  rating: number;
  published: boolean;
  date: string;
  createdAt: Date;
  updatedAt: Date;
}

const TestimonialSchema = new Schema<ITestimonial>(
  {
    _id: { type: String, default: () => `t_${Date.now()}` },
    clientName: { type: String, required: true },
    role: { type: String, default: 'Founder' },
    company: { type: String, default: '' },
    avatar: {
      type: String,
      default: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80',
    },
    content: { type: String, required: true },
    rating: { type: Number, default: 5, min: 1, max: 5 },
    published: { type: Boolean, default: true },
    date: {
      type: String,
      default: () =>
        new Date().toLocaleDateString('en-US', { month: 'long', day: '2-digit', year: 'numeric' }),
    },
  },
  { timestamps: true }
);

export const TestimonialModel =
  mongoose.models.Testimonial || mongoose.model<ITestimonial>('Testimonial', TestimonialSchema);
