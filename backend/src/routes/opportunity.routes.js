import {Router} from 'express';
import {listOpportunities, getOpportunity} from '../controllers/opportunity.controller.js';
import {authenticate} from '../middleware/auth.middleware.js';
import {validate} from '../middleware/validate.middleware.js';
import {listOpportunitiesQuery} from '../validators/opportunity.validators.js';
import {idParamsSchema} from '../validators/user.validators.js';
const router=Router();
router.use(authenticate);

//Read-only for users. Opportunities are created by scrapers (or the seed script), never by customers.
router.get('/',validate({query:listOpportunitiesQuery}),listOpportunities);
router.get('/:id',validate({params:idParamsSchema}),getOpportunity);
export default router;