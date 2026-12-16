import {OPP_TYPES,ORG_TYPES,MATCH_STATUSES} from '../config/constant.js';



// Swagger UI reads this object and draws the interactive page at /api-docs.
// Three parts: info/servers (metadata), components (reusable schemas), paths (the endpoints).

// ---- small helpers so the paths below stay readable ----
const ref=(name)=>({$ref: '#/components/schemas/${name}'});
const res=(name)=>({$ref:'#/components/responses/${name}'});
const json=(schema)=>({'application/json':{schema}});
const ok=(description,schema)=>({description,content:json(schema)});
const body=(schema,example)=>({required:true,content:{'application/json':{schema,...MATCH_STATUSES(example && {example})}}});
const secured=[{bearerAuth:[]}];
const idParam={name:'id',in:'path',required:true,schema:{type:'string',example:'665f1c2e8a1b2c3d4e5f6a7b'}};
const query=(name,schema,description)=>({name,in:'query',required:false,schema,description});
const envelope=(props)=>({type:'object',properties:{status:{type:'string',example:'success'},...props}});
const pagination={
    results:{type:'integer'},total:{type:'integer'},page:{type:'integer'},totalPages:{type:'integer'},

};

export const openapi={
    openapi:'3.0.3',
    info:{
        title:'TenderAI',
        version:'0.1.0',
        description:
              'Tender and grant discovery platform.\n\n**Quick start:** 1) `POST /api/auth/register`, 2) copy `accessToken` from the response, ' +
      '3) click **Authorize** (top right) and paste it, 4) `POST /api/orgs`, 5) `POST /api/matches/refresh`, 6) `GET /api/matches`.',

    },
    servers:[{url:'/'}],// relative: works on localhost, behind Nginx, anywhere
    tags:[
        {name:'Auth'},{name:'Users'},{name:'Organizations'},{name:'Opportunities'},{name:'System'},

    ],

    components:{
      // This is what makes the Authorize button appear.
      securitySchemes:{bearerAuth:{type:'http',scheme:'bearer',bearerFormat:'JWT'}},  

      responses:{
        Unauthorized:{description:'Missing,invalid or expired token',content:json|(ref('Error'))},
        Forbidden:{description:'Resource not found',content:json(ref('Error'))},
        NotFound:{description:'Resource not found',content:json(ref('Error'))},
        Validation:{description:'Input failed validation(see details)',content:json(ref('Error'))},

      },

      schemas:{
        Error:{
            type:'object',
            properties:{
                status:{type:'string',example:'error'},
                message:{type:'string',example:'Validation failed'},
                details:{type:'object',additionalProperties:true},
            }
        },
        User:{
            type:'object',
            properties:{
                _id:{type:'string'},name:{type:'string'},email:{type:'string'},
                role:{type:'string',enum:['owner','member']},orgId:{type:'string',nullable:true},
                isActive:{type:'boolean'},createdAt:{type:'string',format:'date-time'},

                },
            },
            Session:envelope({data:{type:'object',properties:{user:ref('User'),accessToken:{type:'string'}}}}),
            Organization:{
                type:'object',
                properties:{
                    _id:{type:'string'},name:{type:'string'},type:{type:'string',enum:ORG_TYPES},
                    country:{type:'string'},regions:{type:'array',items:{type:'string'}},
                    sectors:{type:'array',items:{type:'string'}},capabilities:{type:'string'},
                    certifications:{type:'array',items:{type:'string'}},teamSize:{type:'string'},
                    preferences:{type:'object',additionalProperties:true},

        },
      },
      OrganizationInput:{
        type:'object',
        required:['name','type','country','sectors'],
        properties:{
            name:{type:'string'},type:{type:'string',enum:ORG_TYPES},
             regions: { type: 'array', items: { type: 'string' } }, sectors: { type: 'array', items: { type: 'string' } },
                      capabilities: { type: 'string' }, certifications: { type: 'array', items: { type: 'string' } },
                      teamSize: { type: 'integer' },
                      preferences: {
                        type: 'object',
                        properties: {
                          minValue: { type: 'number' }, maxValue: { type: 'number' }, currency: { type: 'string', example: 'KES' },
                          opportunityTypes: { type: 'array', items: { type: 'string', enum: OPP_TYPES } },
                          excludeKeywords: { type: 'array', items: { type: 'string' } },
                        },
                      },
                    },
                  },
                  Opportunity: {
                    type: 'object',
                    properties: {
                      _id: { type: 'string' }, title: { type: 'string' }, type: { type: 'string', enum: OPP_TYPES },
                      funder: { type: 'string' }, country: { type: 'string' }, sectors: { type: 'array', items: { type: 'string' } },
                      budget: { type: 'object', properties: { min: { type: 'number' }, max: { type: 'number' }, currency: { type: 'string' } } },
                      deadline: { type: 'string', format: 'date-time' }, summary: { type: 'string' },
                      eligibility: { type: 'array', items: { type: 'string' } },
                    },
                  },
                  Match: {
                    type: 'object',
                    properties: {
                      _id: { type: 'string' }, score: { type: 'integer', minimum: 0, maximum: 100 },
                      reasons: { type: 'array', items: { type: 'string' } }, gaps: { type: 'array', items: { type: 'string' } },
                      checklist: { type: 'array', items: { type: 'object', properties: { item: { type: 'string' }, status: { type: 'string', enum: ['met', 'missing', 'unknown'] } } } },
                      status: { type: 'string', enum: MATCH_STATUSES }, opportunityId: ref('Opportunity'),
                    },
                  },
                },
              },
            
              paths: {
                '/healthz': { get: { tags: ['System'], summary: 'Is the API alive?', responses: { 200: ok('OK', { type: 'object', properties: { status: { type: 'string', example: 'ok' } } }) } } },
            
                // Auth
                '/api/auth/register': {
                  post: {
                    tags: ['Auth'], summary: 'Create an account',
                    requestBody: body(
                      { type: 'object', required: ['name', 'email', 'password'], properties: { name: { type: 'string' }, email: { type: 'string' }, password: { type: 'string', minLength: 8 } } },
                      { name: 'Steve', email: 'steve@example.com', password: 'Passw0rd123' }
                    ),
                    responses: { 201: ok('Account created. Copy accessToken, then click Authorize.', ref('Session')), 409: res('Validation'), 422: res('Validation') },
                  },
                },
                '/api/auth/login': {
                  post: {
                    tags: ['Auth'], summary: 'Log in',
                    requestBody: body(
                      { type: 'object', required: ['email', 'password'], properties: { email: { type: 'string' }, password: { type: 'string' } } },
                      { email: 'steve@example.com', password: 'Passw0rd123' }
                    ),
                    responses: { 200: ok('Logged in', ref('Session')), 401: res('Unauthorized'), 422: res('Validation') },
                  },
                },
                '/api/auth/refresh': {
                  post: {
                    tags: ['Auth'], summary: 'Get a new access token using the refresh cookie',
                    description: 'No body needed. The browser sends the httpOnly cookie set at login automatically.',
                    responses: { 200: ok('New access token', ref('Session')), 401: res('Unauthorized') },
                  },
                },
                '/api/auth/logout': { post: { tags: ['Auth'], summary: 'Log out this device', responses: { 204: { description: 'Logged out' } } } },
            
                //  Users 
                '/api/users/me': {
                  get: { tags: ['Users'], summary: 'My profile', security: secured, responses: { 200: ok('Current user', envelope({ data: { type: 'object', properties: { user: ref('User') } } })), 401: res('Unauthorized') } },
                  patch: {
                    tags: ['Users'], summary: 'Update my name', security: secured,
                    requestBody: body({ type: 'object', required: ['name'], properties: { name: { type: 'string' } } }, { name: 'Steve M.' }),
                    responses: { 200: ok('Updated', envelope({ data: { type: 'object', properties: { user: ref('User') } } })), 401: res('Unauthorized'), 422: res('Validation') },
                  },
                },
                '/api/users/me/password': {
                  patch: {
                    tags: ['Users'], summary: 'Change my password (logs out other devices)', security: secured,
                    requestBody: body(
                      { type: 'object', required: ['currentPassword', 'newPassword'], properties: { currentPassword: { type: 'string' }, newPassword: { type: 'string' } } },
                      { currentPassword: 'Passw0rd123', newPassword: 'N3wPassw0rd456' }
                    ),
                    responses: { 200: ok('Password changed. Use the NEW accessToken.', envelope({ data: { type: 'object', properties: { accessToken: { type: 'string' } } } })), 401: res('Unauthorized'), 422: res('Validation') },
                  },
                },
                '/api/users/team': {
                  get: { tags: ['Users'], summary: 'List people in my organization (owner only)', security: secured, responses: { 200: ok('Team members', envelope({ results: { type: 'integer' }, data: { type: 'object', properties: { users: { type: 'array', items: ref('User') } } } })), 401: res('Unauthorized'), 403: res('Forbidden') } },
                },
                '/api/users/team/{id}': {
                  delete: { tags: ['Users'], summary: 'Remove a member from my organization (owner only)', security: secured, parameters: [idParam], responses: { 204: { description: 'Removed' }, 401: res('Unauthorized'), 403: res('Forbidden'), 404: res('NotFound') } },
                },
            
                //  Organizations 
                '/api/orgs': {
                  post: {
                    tags: ['Organizations'], summary: 'Create my organization (onboarding)', security: secured,
                    description: 'Makes you the owner. This profile is what opportunities are matched against.',
                    requestBody: body(ref('OrganizationInput'), {
                      name: 'Savannah Digital', type: 'business', country: 'Kenya', regions: ['nairobi'],
                      sectors: ['ict', 'health'], capabilities: 'We build software for health and public-sector clients.',
                      certifications: ['tax compliance'], teamSize: 12,
                      preferences: { minValue: 1000000, maxValue: 80000000, currency: 'KES', opportunityTypes: ['tender', 'rfp', 'grant'] },
                    }),
                    responses: { 201: ok('Created', envelope({ data: { type: 'object', properties: { organization: ref('Organization') } } })), 401: res('Unauthorized'), 409: res('Validation'), 422: res('Validation') },
                  },
                },
                '/api/orgs/me': {
                  get: { tags: ['Organizations'], summary: 'My organization', security: secured, responses: { 200: ok('Organization', envelope({ data: { type: 'object', properties: { organization: ref('Organization') } } })), 400: res('Validation'), 401: res('Unauthorized') } },
                  patch: {
                    tags: ['Organizations'], summary: 'Update my organization (owner only)', security: secured,
                    requestBody: body(ref('OrganizationInput'), { sectors: ['ict', 'health', 'education'] }),
                    responses: { 200: ok('Updated', envelope({ data: { type: 'object', properties: { organization: ref('Organization') } } })), 401: res('Unauthorized'), 403: res('Forbidden'), 422: res('Validation') },
                  },
                },
            
                //  Opportunities
                '/api/opportunities': {
                  get: {
                    tags: ['Opportunities'], summary: 'Browse open opportunities', security: secured,
                    parameters: [
                      query('q', { type: 'string' }, 'Keyword search in title and summary'),
                      query('type', { type: 'string', enum: OPP_TYPES }),
                      query('sector', { type: 'string', example: 'ict' }),
                      query('country', { type: 'string', example: 'Kenya' }),
                      query('closingWithinDays', { type: 'integer' }, 'Only those closing within N days'),
                      query('sort', { type: 'string', enum: ['deadline', '-deadline', '-publishedAt'], default: 'deadline' }),
                      query('page', { type: 'integer', default: 1 }),
                      query('limit', { type: 'integer', default: 20, maximum: 50 }),
                    ],
                    responses: { 200: ok('A page of opportunities', envelope({ ...pagination, data: { type: 'object', properties: { opportunities: { type: 'array', items: ref('Opportunity') } } } })), 401: res('Unauthorized'), 422: res('Validation') },
                  },
                },
                '/api/opportunities/{id}': {
                  get: { tags: ['Opportunities'], summary: 'One opportunity', security: secured, parameters: [idParam], responses: { 200: ok('Opportunity', envelope({ data: { type: 'object', properties: { opportunity: ref('Opportunity') } } })), 401: res('Unauthorized'), 404: res('NotFound') } },
                },
            
                // Matches 
                '/api/matches/refresh': {
                  post: {
                    tags: ['Matches'], summary: 'Recompute my matches (owner only)', security: secured,
                    description: 'Scores every open opportunity against your profile and saves the good ones. Run it after creating or editing your organization.',
                    responses: { 200: ok('How many were evaluated and matched', envelope({ data: { type: 'object', properties: { evaluated: { type: 'integer' }, matched: { type: 'integer' } } } })), 401: res('Unauthorized'), 403: res('Forbidden') },
                  },
                },
                '/api/matches': {
                  get: {
                    tags: ['Matches'], summary: 'My matches, best first', security: secured,
                    parameters: [
                      query('status', { type: 'string', enum: MATCH_STATUSES }, 'Dismissed matches are hidden unless you ask for them'),
                      query('minScore', { type: 'number' }),
                      query('page', { type: 'integer', default: 1 }),
                      query('limit', { type: 'integer', default: 20 }),
                    ],
                    responses: { 200: ok('A page of matches', envelope({ ...pagination, data: { type: 'object', properties: { matches: { type: 'array', items: ref('Match') } } } })), 401: res('Unauthorized') },
                  },
                },
                '/api/matches/{id}': {
                  get: { tags: ['Matches'], summary: 'One match with the full opportunity', security: secured, parameters: [idParam], responses: { 200: ok('Match', envelope({ data: { type: 'object', properties: { match: ref('Match') } } })), 401: res('Unauthorized'), 404: res('NotFound') } },
                  patch: {
                    tags: ['Matches'], summary: 'Change a match status (save, dismiss, apply...)', security: secured, parameters: [idParam],
                    requestBody: body({ type: 'object', required: ['status'], properties: { status: { type: 'string', enum: MATCH_STATUSES } } }, { status: 'saved' }),
                    responses: { 200: ok('Updated', envelope({ data: { type: 'object', properties: { match: ref('Match') } } })), 401: res('Unauthorized'), 404: res('NotFound'), 422: res('Validation') },
                  },
                },
              },
            };
            

