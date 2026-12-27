import {z} from 'zod';
import {OPP_TYPES,ORG_TYPES} from '../config/constants.js';

// Reusable piece: a list of short, lowercased, trimmed strings.
const tags=z.array(z.string().trim().toLowerCase().min(1).max(60)).max(30);

const pastProject=z.object({
    title:z.string().trim().min(1).max(200),
    client:z.string().trim().max(200).optional(),
    value:z.number().nonnegative().optional(),
    year:z.number().int().min(1990).max(2100).optional(),
    summary:z.string().trim().max(2000).optional(),
});

// .strict() = unknown keys are rejected (protects fields like ownerId from being set by the client).
const orgBase=z.object({
    name:z.string().trim().min(2).max(120),
    type:z.enum(ORG_TYPES),
    country:z.string().trim().min(2).max(60),
    regions:tags,
    sectors:tags.min(1,'Pick at least one sector'),
    capabilities:z.string().trim().max(4000),
    certifications:tags,
    annualTurnoverRange:z.string().trim().max(60),
    teamSize:z.number().int().min(1).max(100000),
    pastProjects:z.array(pastProject).max(50),
    preferences:z.object({
        minValue:z.number().nonnegative(),
        maxValue:z.number().nonnegative(),
        currency:z.string().trim().length(3).toUpperCase(),
        opportunityTypes:z.array(z.enum(OPP_TYPES)).min(1),
        excludeKeywords:tags,
    }).partial().strict(),
    alertSettings:z.object({
        frequency:z.enum(['instant','daily','weekly']),
        channels:z.array(z.enum(['email'])),
    }).partial().strict(),
}).strict();

// Creating needs the core fields; everything else is optional.
export const createOrgSchema=orgBase.partial().required({name:true,type:true,country:true,sectors:true});

// Updating: every field optional.
export const updateOrgSchema=orgBase.partial();