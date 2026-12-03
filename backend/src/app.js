import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import swaggerUi from 'swagger-ui-express';
import {env} from './config/env.js';
import {openapi} from '.docs/openapi.js';
import authRoutes from './routes/auth.js';
import userRoutes from './routes/user.js';
import orgRoutes from './routes/org.routes.js';
import opportunityRoutes from './routes/opportunity.routes.js';
import matchRoutes from './routes/match.routes.js';
import {notFound,errorHandler} from './middleware/error.middleware.js';

const app=express();

// Behind Nginx the client IP arrives in X-Forwarded-For. Without this, the rate
// limiter would see every request as coming from the proxy.
app.set('trust proxy', 1);

// Swagger UI is mounted BEFORE helmet because helmet's strict Content-Security-Policy
// blocks the scripts Swagger UI needs. Docs are switched off in production.

if (env.NODE_ENV!=='production') {
    app.use(
        '/api-docs',
        swaggerUi.serve,
        swaggerUi.setup(openapi,{
            customSiteTitle:'TenderAi',
            swaggerOptions: {persistAuthorization:true},//keeps the token after a page refresh

        })
    );
    app.get('/api-docs.json',(req,res)=>res.json(openapi));//raw spec and importable to postman
}

app.use(helmet()); //SECURITY HEADERS
app.use(cors({origin:env.CLIENT_ORIGIN,credentials:true}));// credential :allow the refresh cookie
app.use(express.json({limit:'100kb'}));//body parser and reject oversized bodies
app.use(cookieParser());//parse cookies into req.cookies

app.get('/healthz',(req,res)=>res.json({status:'ok'}));
app.use('/api/auth',authRoutes);
app.use('/api/users',userRoutes);
app.use('/api/orgs',orgRoutes);
app.use('/api/opportunities',opportunityRoutes);
app.use('/api/matches',matchRoutes);

app.use(notFound);//404 handler
app.use(errorHandler);//generic error handler

export default app;