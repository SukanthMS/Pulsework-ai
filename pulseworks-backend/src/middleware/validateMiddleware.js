const mongoose = require('mongoose');
const { z } = require('zod');

const objectIdRegex = /^[0-9a-fA-F]{24}$/;

// Zod schemas: only listed fields are kept; extra fields (like role or _id) are stripped
const createUserSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters.').max(60),
  email: z.string().trim().toLowerCase().email('Please enter a valid email.'),
  password: z
    .string()
    .min(6, 'Password must be at least 6 characters.')
    .max(128),
});

const updateUserSchema = createUserSchema
  .partial()
  .refine((data) => Object.keys(data).length > 0, {
    message: 'Provide at least one valid field to update.',
  });

const createTaskSchema = z.object({
  title: z.string().trim().min(3, 'Title must be at least 3 characters.').max(100),
  description: z
    .string()
    .trim()
    .min(5, 'Description must be at least 5 characters.')
    .max(500),
  status: z.enum(['todo', 'in-progress', 'done']).optional(),
  priority: z.enum(['low', 'medium', 'high']).optional(),
  dueDate: z.coerce.date({ message: 'Please provide a valid due date.' }),
  createdBy: z
    .string()
    .regex(objectIdRegex, 'createdBy must be a valid MongoDB user ID.'),
});

const updateTaskSchema = createTaskSchema
  .omit({ createdBy: true })
  .partial()
  .refine((data) => Object.keys(data).length > 0, {
    message: 'Provide at least one valid field to update.',
  });

// Validate req.body against a Zod schema and replace req.body with clean data
function validateBody(schema) {
  return (req, res, next) => {
    const result = schema.safeParse(req.body);

    if (!result.success) {
      return res.status(400).json({
        message: 'Validation failed.',
        errors: result.error.issues.map((issue) => ({
          field: issue.path.join('.') || 'body',
          message: issue.message,
        })),
      });
    }

    // Keep only validated fields so unwanted fields cannot reach Mongoose
    req.body = result.data;
    return next();
  };
}

// Check that :id route params are valid MongoDB ObjectIds
function validateObjectId(req, res, next) {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    return res.status(400).json({ message: 'Invalid ID format.' });
  }
  return next();
}

module.exports = {
  createUserSchema,
  updateUserSchema,
  createTaskSchema,
  updateTaskSchema,
  validateBody,
  validateObjectId,
};
