import jwt from 'jwtwebtoken';
import crypto from 'node:crypto';
import {env} from '../config/env.js'

const DAY_MS=24*60*60*1000;
export const REFRESH_COOKIE= 'refreshToken';

// Access token: short-lived JWT, sent in the Authorization header.
// Only the user id goes in it; role and org are always read fresh from the DB.

export const signAccesToken=(userId) =>jwt.sign ({sub:String(userId)},env.JWT_secret,{expiresIn:env.ACCESS_TOKEN_TTL});
export const verifyAccessToken=(token)=> jwt.verify(token,env.JWT_SECRET);
export const sha256=(value)=>crypto.createHash('sha256').update(value).digest('hex');

// Refresh token: random opaque string. It is prefixed with the user id
// so we can find the user without scanning, and only its hash is stored in the DB.
export const createRefreshToken=(userId) => {
  const raw = `${userId}:${crypto.randomBytes(40).toString('hex')}`;
  return{
    raw,
    hash: sha256(raw),
    expiresAt: new Date(Date.now() +env.REFRESH_TOKEN_TTL_DAYS * DAY_MS),

  };
};

// httpOnly = JavaScript can't read it (blocks XSS theft).
// path = the browser only sends it to /api/auth, not on every request.
// maxAge = the cookie will be automatically deleted after this time.
const base={
    httpOnly:true,
    secure:env.NODE_ENV==='production',
    sameSite:'lax',
    path:'/api/auth',
};

export const clearCookieOptions=base;
export const refreshCookieOptions={...base,maxAge:env.REFRESH_TOKEN_TTL_DAYS*DAY_MS};
