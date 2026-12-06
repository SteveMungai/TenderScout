import 'dotenv/config';
import {z} from 'zod';

// Validate environment variables once, at startup. If something is missing the
// app refuses to boot with a clear message, instead of failing mysteriously later.

const schema=z.object({
    NODE_ENV:z.enum(['development','test','production']).default('development'),
    PORT:z.coerce.number().default(4000),
    MONGO_URI:z.string().min(1),
    JWT_SECRET:z.string().min(32,'JWT_SECRET must be at least 32 characters'),
    REFRESH_TOKEN_TTL_DAYS:z.coerce.number().default(7),
    ACCESS_TOKEN_TTL:z.string().default('15m'),
    CLIENT_ORIGIN:z.string().default('http://localhost:3000'),

});

const parsed=schema.safeParse(process.env);
if(!parsed.success){
    console.error('Invalid environment:',parsed.error.flatten().fieldErrors);
    process.exit(1);
}

export const env=parsed.data;