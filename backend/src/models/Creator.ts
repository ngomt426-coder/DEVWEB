import mongoose, { Schema } from 'mongoose';

const CreatorSchema = new Schema({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
  followers: { type: Number, default: 0 },
  bio: { type: String, default: '' },
  verified: { type: Boolean, default: false }
}, {
  timestamps: true
});

export const Creator = mongoose.model('Creator', CreatorSchema);
