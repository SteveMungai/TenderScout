import {Router} from 'express';
import {ListMatches,getMatch,updateMatch,refreshMatches} from '../controller/match.controller.js';
import {authenticate,authorize,requireOrg} from '../middleware/auth.js';
import {validate} from '../middleware/validate.js';
import {listMatchesQuery,updateMatchSchema} from '../validators/match.validators.js';
import {idParamsSchema} from '../validators/user.validators.js';

const router = Router();
router.use(authenticate, requireOrg); // every match route needs a login AND an organization

// Declared /refresh BEFORE /:id, otherwise Express would treat "refresh" as an id.
router.post('/refresh', authorize('owner'), refreshMatches);
router.get('/', validate({ query: listMatchesQuery }), listMatches);
router.get('/:id', validate({ params: idParamsSchema }), getMatch);
router.patch('/:id', validate({ params: idParamsSchema, body: updateMatchSchema }), updateMatch);

export default router;