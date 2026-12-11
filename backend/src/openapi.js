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

        }
      }
    }
    }
}
