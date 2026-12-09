import { drizzle } from 'drizzle-orm/postgres-js';
import { config } from '../../config.js';
import { relations } from './relations.js';

export const db = drizzle(config.databaseUrl, { relations });
