import { z } from 'zod';

const password = z.string().refine(value => {
  const bytes = new TextEncoder().encode(value).length;
  return bytes >= 8 && bytes <= 72;
}, 'Password must be 8–72 UTF-8 bytes');

export const loginSchema = z.object({
  email: z.string().trim().email('Enter a valid email').max(254, 'Email cannot exceed 254 characters').toLowerCase(),
  password,
}).strict();

export const registerSchema = loginSchema.extend({
  name: z.string().trim().min(2, 'Name must be 2–50 characters').max(50, 'Name must be 2–50 characters'),
});

export const registrationFormSchema = registerSchema.extend({
  confirmPassword: z.string(),
}).refine(data => data.password === data.confirmPassword, {
  path: ['confirmPassword'], message: 'Passwords must match',
});

export const TASK_STATUSES = ['Pending', 'In Progress', 'Completed'];
export const TASK_PRIORITIES = ['Low', 'Medium', 'High'];

export const taskSchema = z.object({
  title: z.string().trim().min(3, 'Title must be 3–100 characters').max(100, 'Title must be 3–100 characters'),
  description: z.string().max(1000, 'Description cannot exceed 1000 characters').default(''),
  status: z.enum(TASK_STATUSES, { message: 'Choose a valid status' }).default('Pending'),
  priority: z.enum(TASK_PRIORITIES, { message: 'Choose a valid priority' }).default('Medium'),
  dueDate: z.string().date('Use a valid calendar date').refine(value => !value.startsWith('0000-'), 'Use a valid calendar date'),
}).strict();
