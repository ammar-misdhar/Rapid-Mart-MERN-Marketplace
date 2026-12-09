// Force IPv4 for local dev to prevent undici/fetch connection timeouts (ETIMEDOUT) 
// caused by local ISP IPv6 routing issues with Google Cloud endpoints.
import { setGlobalDispatcher, Agent } from 'undici';
setGlobalDispatcher(new Agent({
    connect: { family: 4 },
}));

import 'dotenv/config';
import express, { json } from 'express';
import connectDB from './config/db.js';
import sellerRouter from './routes/sellerRoute.js';
import customerRouter from './routes/customerRouter.js';
import productRouter from './routes/productRouter.js';
import orderRouter from './routes/orderRouter.js';
import authRouter from './routes/authRouter.js';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import reviewRouter from './routes/reviewRouter.js';
import aiRouter from './routes/aiRouter.js';


const app = express();
connectDB();
app.use(json());
app.use(cookieParser()); // Read HttpOnly cookies sent by the browser

// Allow HttpOnly cookies across origins (browsers require explicit origin when credentials: true)
const allowedOrigins = (process.env.FRONTEND_URL || 'http://localhost:3000,http://127.0.0.1:3000')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);

app.use(cors({
    origin: allowedOrigins,
    credentials: true
}));
//app.use('/images', express.static('public/images'));// send image to frontend

app.use(authRouter);
app.use(sellerRouter);
app.use(customerRouter);
app.use(productRouter);
app.use(orderRouter);
app.use(reviewRouter);
app.use(aiRouter);

const port = process.env.PORT;
app.listen(port, () => {
    console.log("server listening to port " + port)
})