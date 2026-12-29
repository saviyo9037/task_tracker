import mongoose from 'mongoose';
import { z } from 'zod';
import { TASK_PRIORITIES, TASK_STATUSES } from '../models/Task.js';

export { taskSchema } from '../../../shared/validation.js';

const positiveInteger = z.string().regex(/^[0-9]+$/, 'Enter a positive integer')
  .transform(Number).pipe(z.number().int().positive().safe());

const optionalEnum = (values) => z.enum(values).optional();

export const taskQuerySchema = z.object({
  search: z.string().trim().max(100).optional(),
  status: optionalEnum(TASK_STATUSES),
  priority: optionalEnum(TASK_PRIORITIES),
  sort: z.enum(['dueDateAsc', 'dueDateDesc', 'createdDesc']).default('dueDateAsc'),
  page: positiveInteger.default('1'),
  limit: positiveInteger.pipe(z.number().max(50)).default('10'),
}).strict();

export const summaryQuerySchema = taskQuerySchema.pick({ status: true, priority: true }).strict();

export function validObjectId(value) {
  return mongoose.isObjectIdOrHexString(value);
}
