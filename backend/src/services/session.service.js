import {User} from '../models/User.js';
import {createRefreshToken,signAccessToken,refreshCookieOptions,REFRESH_COOKIE,}from '../utils/tokens.js'

const MAX_SESSIONS=5; //devices logged in at once

//Creates a login session:stores a hashed refresh token,sets the cookie,returns a fresh access token.Used by register,login,refresh,change-password.

export async function startSession(user,res){
    const {raw,hash,expiresAt}=createRefrshToken(user.id);
    // One atomic Mongo update. $slice keeps only the newest 5 entries, so old
  // sessions (including expired ones) fall off without a cleanup .

  await User.updateOne(
    {id:user.id},
    {$push:{refreshTokens:{$each:[{tokenHash:hash,expiresAt}],
      $slice:-MAX_SESSIONS
    }}}
  );

  res.cookie(REFRESH_COOKIE, raw, refreshCookieOptions);
  return signAccessToken(user.id);

}

