import dotenv from 'dotenv';
dotenv.config();


export const config = {
  port: Number(process.env.PORT || 4000),
  gridSize: Number(process.env.GRID_SIZE || 10),
  timedRestriction: String(process.env.TIMED_RESTRICTION || 'false').toLowerCase() === 'true',
  restrictionSeconds: Number(process.env.RESTRICTION_SECONDS || 60),
  corsOrigin: process.env.CORS_ORIGIN || '*'
};

