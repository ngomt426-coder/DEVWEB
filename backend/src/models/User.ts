import mongoose, { Schema } from 'mongoose';
import bcrypt from 'bcryptjs';

const UserSchema = new Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true, index: true },
  password: { type: String, required: function(this: any) { return !this.googleId; } },
  googleId: { type: String, sparse: true },
  avatar: { type: String, default: 'https://api.dicebear.com/7.x/adventurer/svg?seed=Felix' },
  role: { type: String, enum: ['guest', 'traveler', 'provider', 'admin'], default: 'traveler' },
  savedLocations: [{ type: Schema.Types.ObjectId, ref: 'Location' }],
  points: { type: Number, default: 500 },
  redeemedVouchers: [{ type: String, default: [] }]
}, {
  timestamps: true
});

// Hash password before saving
UserSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  try {
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password as string, salt);
    next();
  } catch (err: any) {
    next(err);
  }
});

// Compare password
UserSchema.methods.comparePassword = async function(candidatePassword: string) {
  if (!this.password) return false;
  return bcrypt.compare(candidatePassword, this.password);
};

export const User = mongoose.model('User', UserSchema);
