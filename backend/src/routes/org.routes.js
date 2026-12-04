import {router} from 'express';
import {createOrg,getMyOrg,updateMyOrg} from '../controllers/org.controller.js';
import {authenticate,authorize,requireOrg} from '../middleware/auth.middleware.js';
import {validate} from '../middleware/validate.middleware.js';
import {createOrgSchema,updateOrgSchema} from '../validators/org.validators.js';

const router=Router();
router.use(authenticate);
router.post('/',validate({body:createOrgSchema}),createOrg);
router.get('/me',requireOrg,getMyOrg);
router.patch('/me',requireOrg,authorize('owner'),validate({body:updateOrgSchema}),updateMyOrg);

export default router;
