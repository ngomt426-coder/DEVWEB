import { Request, Response, NextFunction } from 'express';
import mongoose from 'mongoose';

export const validateObjectId = (req: Request, res: Response, next: NextFunction): void => {
  for (const param of Object.keys(req.params)) {
    const val = req.params[param];
    // Check if parameter ends with "id" or "Id" (e.g. id, hotelId, busId, expenseId)
    if (val && param.toLowerCase().endsWith('id') && !mongoose.Types.ObjectId.isValid(val)) {
      res.status(400).json({ message: `Invalid parameter format for ${param}: '${val}'` });
      return;
    }
  }
  next();
};
