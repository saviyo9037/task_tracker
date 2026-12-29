import mongoose from 'mongoose';
import Task, { TASK_STATUSES } from '../models/Task.js';
import { summaryQuerySchema, taskQuerySchema, taskSchema, validObjectId } from '../schemas/taskSchemas.js';

function validationError(response, error) {
  const fields = Object.fromEntries(error.issues.map((issue) => [issue.path.join('.') || 'request', issue.message]));
  return response.status(400).json({ success: false, error: { code: 'VALIDATION_ERROR', message: 'Invalid request', fields } });
}

function notFound(response) {
  return response.status(404).json({ success: false, error: { code: 'TASK_NOT_FOUND', message: 'Task not found' } });
}

function invalidId(response) {
  return response.status(400).json({
    success: false,
    error: { code: 'VALIDATION_ERROR', message: 'Invalid request', fields: { id: 'Invalid task ID' } },
  });
}

function ownershipFilter(request, id) {
  return { _id: id, userId: request.user.id };
}

function safeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export async function listTasks(request, response, next) {
  try {
    const parsed = taskQuerySchema.safeParse(request.query);
    if (!parsed.success) return validationError(response, parsed.error);
    const { search, status, priority, sort, page, limit } = parsed.data;
    const filter = { userId: request.user.id };
    if (search) filter.title = { $regex: safeRegex(search), $options: 'i' };
    if (status) filter.status = status;
    if (priority) filter.priority = priority;
    const sortBy = sort === 'dueDateDesc' ? { dueDate: -1, _id: 1 } : sort === 'createdDesc' ? { createdAt: -1, _id: 1 } : { dueDate: 1, _id: 1 };
    const [tasks, total] = await Promise.all([
      Task.find(filter).sort(sortBy).skip((page - 1) * limit).limit(limit).lean(),
      Task.countDocuments(filter),
    ]);
    return response.json({ success: true, data: tasks, meta: { page, limit, total, totalPages: Math.ceil(total / limit) } });
  } catch (error) { return next(error); }
}

export async function createTask(request, response, next) {
  try {
    const parsed = taskSchema.safeParse(request.body);
    if (!parsed.success) return validationError(response, parsed.error);
    const task = await Task.create({ ...parsed.data, userId: request.user.id });
    return response.status(201).json({ success: true, data: task });
  } catch (error) { return next(error); }
}

export async function getTask(request, response, next) {
  try {
    if (!validObjectId(request.params.id)) return invalidId(response);
    const task = await Task.findOne(ownershipFilter(request, request.params.id)).lean();
    return task ? response.json({ success: true, data: task }) : notFound(response);
  } catch (error) { return next(error); }
}

export async function updateTask(request, response, next) {
  try {
    if (!validObjectId(request.params.id)) return invalidId(response);
    const parsed = taskSchema.safeParse(request.body);
    if (!parsed.success) return validationError(response, parsed.error);
    const task = await Task.findOneAndUpdate(ownershipFilter(request, request.params.id), parsed.data, { new: true, runValidators: true }).lean();
    return task ? response.json({ success: true, data: task }) : notFound(response);
  } catch (error) { return next(error); }
}

export async function deleteTask(request, response, next) {
  try {
    if (!validObjectId(request.params.id)) return invalidId(response);
    const result = await Task.deleteOne(ownershipFilter(request, request.params.id));
    return result.deletedCount ? response.status(204).send() : notFound(response);
  } catch (error) { return next(error); }
}

export async function taskSummary(request, response, next) {
  try {
    const parsed = summaryQuerySchema.safeParse(request.query);
    if (!parsed.success) return validationError(response, parsed.error);
    const filter = { userId: new mongoose.Types.ObjectId(request.user.id) };
    if (parsed.data.status) filter.status = parsed.data.status;
    if (parsed.data.priority) filter.priority = parsed.data.priority;
    const groups = await Task.aggregate([{ $match: filter }, { $group: { _id: '$status', count: { $sum: 1 } } }]);
    const counts = Object.fromEntries(TASK_STATUSES.map((value) => [value, 0]));
    groups.forEach(({ _id, count }) => { counts[_id] = count; });
    return response.json({ success: true, data: { counts, total: Object.values(counts).reduce((sum, count) => sum + count, 0) } });
  } catch (error) { return next(error); }
}
