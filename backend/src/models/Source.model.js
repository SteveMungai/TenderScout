import mongoose from 'mongoose';

// A website or feed we collect opportunities from.
const sourceSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    baseUrl: { type: String, required: true },
    scraperKey: { type: String, required: true, unique: true }, // maps to scrapers/registry.js later
    type: { type: String, enum: ['portal', 'donor', 'foundation'], default: 'portal' },
    country: String,
    active: { type: Boolean, default: true },
    schedule: { type: String, default: '0 */6 * * *' }, // cron: every 6 hours
    lastRunAt: Date,
    lastStatus: String,
  },
  { timestamps: true }
);

export const Source = mongoose.model('Source', sourceSchema);
