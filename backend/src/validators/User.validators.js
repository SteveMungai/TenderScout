import {z} from 'zod';

// max(72): bcrypt silently ignores anything past 72 bytes, so we reject longer input.
const password=z
    .string()
    .min(8,'Password must be at least 8 characters')
    .max(72)
    .regex(/[A-Za-z]/,'Password must contain a letter')
    .regex(/\d/,'Password must contain a number');

const email=z.string().trim().toLowerCase().email();

export const registerSchema=z.object({
    name:z.string().trim().min(2).max(80),
    email,
    password,
});

export const loginSchema=z.object({
    email,
    password:z.string().min(1),
});

// .strict() rejects unknown keys, so nobody can sneak { role: 'owner' } into a profile update.
export const updateMeSchema=z.object({
    name:z.string().trim().min(2).max(80),
}).strict();

export const changePasswordSchema=z.object({
    currentPassword:z.string().min(1),
    newPassword:password,
})

export const idParamsSchema=z.object({
    id:z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid id'),
})
