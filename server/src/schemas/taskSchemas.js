import mongoose from 'mongoose';
import { z } from 'zod';
import { TASK_PRIORITIES, TASK_STATUSES } from '../models/Task.js';

const dateSchema = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Use YYYY-MM-DD').refine((value) => {
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}, 'Use a valid calendar date');

export const taskSchema = z.object({
  title: z.string().trim().min(3).max(100),
  description: z.string().max(1000).optional().default(''),
  status: z.enum(TASK_STATUSES).default('Pending'),
  priority: z.enum(TASK_PRIORITIES).default('Medium'),
  dueDate: dateSchema,
}).strict();

const optionalEnum = (values) => z.enum(values).optional();

export const taskQuerySchema = z.object({
  search: z.string().trim().max(100).optional(),
  status: optionalEnum(TASK_STATUSES),
  priority: optionalEnum(TASK_PRIORITIES),
  sort: z.enum(['dueDateAsc', 'dueDateDesc', 'createdDesc']).default('dueDateAsc'),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(10),
}).strict();

export const summaryQuerySchema = taskQuerySchema.pick({ status: true, priority: true }).strict();

export function validObjectId(value) {
  return mongoose.isValidObjectId(value);
}
