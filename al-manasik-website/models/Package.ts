import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IPackage extends Document {
  title: {
    ar: string;
    en: string;
  };
  description: {
    ar: string;
    en: string;
  };
  type: 'hajj' | 'umrah';
  category: 'economy' | 'standard' | 'vip';
  price: number;
  duration: number; // in days
  hotel: {
    name: {
      ar: string;
      en: string;
    };
    stars: number;
    distanceFromHaram: string;
  };
  transportation: {
    ar: string;
    en: string;
  };
  includedServices: {
    ar: string[];
    en: string[];
  };
  images: string[];
  availableFrom: Date;
  availableTo: Date;
  maxCapacity: number;
  currentBookings: number;
  isActive: boolean;
  featured: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const PackageSchema = new Schema<IPackage>(
  {
    title: {
      ar: { type: String, required: true },
      en: { type: String, required: true },
    },
    description: {
      ar: { type: String, required: true },
      en: { type: String, required: true },
    },
    type: {
      type: String,
      enum: ['hajj', 'umrah'],
      required: true,
    },
    category: {
      type: String,
      enum: ['economy', 'standard', 'vip'],
      required: true,
    },
    price: {
      type: Number,
      required: true,
    },
    duration: {
      type: Number,
      required: true,
    },
    hotel: {
      name: {
        ar: { type: String, required: true },
        en: { type: String, required: true },
      },
      stars: {
        type: Number,
        min: 1,
        max: 5,
        required: true,
      },
      distanceFromHaram: {
        type: String,
        required: true,
      },
    },
    transportation: {
      ar: { type: String, required: true },
      en: { type: String, required: true },
    },
    includedServices: {
      ar: [{ type: String }],
      en: [{ type: String }],
    },
    images: [{ type: String }],
    availableFrom: {
      type: Date,
      required: true,
    },
    availableTo: {
      type: Date,
      required: true,
    },
    maxCapacity: {
      type: Number,
      required: true,
      default: 50,
    },
    currentBookings: {
      type: Number,
      default: 0,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    featured: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

// Index for better query performance
PackageSchema.index({ type: 1, category: 1, isActive: 1 });
PackageSchema.index({ featured: 1, isActive: 1 });

const Package: Model<IPackage> =
  mongoose.models.Package || mongoose.model<IPackage>('Package', PackageSchema);

export default Package;
