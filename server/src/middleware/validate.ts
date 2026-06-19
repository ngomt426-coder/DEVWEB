import { Request, Response, NextFunction } from 'express';

type ValidationRule = {
  field: string;
  required?: boolean;
  type?: 'string' | 'number' | 'boolean' | 'array' | 'object';
  minLength?: number;
  maxLength?: number;
  min?: number;
  max?: number;
  enum?: string[];
  pattern?: RegExp;
  message?: string;
};

/**
 * Generic request body validation middleware.
 *
 * @param rules - Array of validation rules to apply to req.body
 */
export const validate = (rules: ValidationRule[]) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    const errors: string[] = [];

    for (const rule of rules) {
      const value = req.body[rule.field];

      // Required check
      if (rule.required && (value === undefined || value === null || value === '')) {
        errors.push(rule.message || `${rule.field} is required`);
        continue;
      }

      // Skip optional fields that are not provided
      if (value === undefined || value === null) continue;

      // Type check
      if (rule.type) {
        if (rule.type === 'array' && !Array.isArray(value)) {
          errors.push(`${rule.field} must be an array`);
          continue;
        }
        if (rule.type !== 'array' && typeof value !== rule.type) {
          errors.push(`${rule.field} must be a ${rule.type}`);
          continue;
        }
      }

      // String validations
      if (typeof value === 'string') {
        if (rule.minLength && value.length < rule.minLength) {
          errors.push(`${rule.field} must be at least ${rule.minLength} characters`);
        }
        if (rule.maxLength && value.length > rule.maxLength) {
          errors.push(`${rule.field} must be at most ${rule.maxLength} characters`);
        }
        if (rule.pattern && !rule.pattern.test(value)) {
          errors.push(rule.message || `${rule.field} has an invalid format`);
        }
      }

      // Number validations
      if (typeof value === 'number') {
        if (rule.min !== undefined && value < rule.min) {
          errors.push(`${rule.field} must be at least ${rule.min}`);
        }
        if (rule.max !== undefined && value > rule.max) {
          errors.push(`${rule.field} must be at most ${rule.max}`);
        }
      }

      // Enum check
      if (rule.enum && !rule.enum.includes(value)) {
        errors.push(`${rule.field} must be one of: ${rule.enum.join(', ')}`);
      }
    }

    if (errors.length > 0) {
      res.status(400).json({
        success: false,
        error: 'Validation failed',
        details: errors,
      });
      return;
    }

    next();
  };
};

// ─── Common validation rule sets ────────────────────────

export const registerRules: ValidationRule[] = [
  { field: 'name', required: true, type: 'string', minLength: 2, maxLength: 50 },
  {
    field: 'email',
    required: true,
    type: 'string',
    pattern: /^\S+@\S+\.\S+$/,
    message: 'Please provide a valid email',
  },
  { field: 'password', required: true, type: 'string', minLength: 6 },
];

export const loginRules: ValidationRule[] = [
  {
    field: 'email',
    required: true,
    type: 'string',
    pattern: /^\S+@\S+\.\S+$/,
    message: 'Please provide a valid email',
  },
  { field: 'password', required: true, type: 'string' },
];

export const createTripRules: ValidationRule[] = [
  { field: 'title', required: true, type: 'string', maxLength: 200 },
  { field: 'destination', required: true, type: 'string' },
  { field: 'startDate', required: true, type: 'string' },
  { field: 'endDate', required: true, type: 'string' },
];

export const createLocationRules: ValidationRule[] = [
  { field: 'title', required: true, type: 'string', maxLength: 200 },
  { field: 'city', required: true, type: 'string' },
  { field: 'country', required: true, type: 'string' },
  { field: 'latitude', required: true, type: 'number', min: -90, max: 90 },
  { field: 'longitude', required: true, type: 'number', min: -180, max: 180 },
  { field: 'description', required: true, type: 'string' },
  {
    field: 'category',
    required: true,
    enum: ['destination', 'restaurant', 'cafe', 'attraction', 'hotel', 'bar', 'shopping'],
  },
  { field: 'address', required: true, type: 'string' },
  { field: 'estimatedDuration', required: true, type: 'number', min: 0 },
];

export const createCollectionRules: ValidationRule[] = [
  { field: 'name', required: true, type: 'string', maxLength: 100 },
];

export const createReviewRules: ValidationRule[] = [
  { field: 'rating', required: true, type: 'number', min: 1, max: 5 },
  { field: 'content', required: true, type: 'string', maxLength: 2000 },
];
