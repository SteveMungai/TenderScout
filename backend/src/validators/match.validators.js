import {z} from 'zod';
import {MATCH_STATUSES} from '../config/constants.js';

export const listMatchesQuery=z.object({
    status:z.enum(MATCH_STATUSES).optional(),
    minScore:z.coerce.number().min(0).max(100).optional(),
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(50).default(20),
})

export const updateMatchSchema=z.object({status:z.enum(MATCH_STATUSES)}).strict();