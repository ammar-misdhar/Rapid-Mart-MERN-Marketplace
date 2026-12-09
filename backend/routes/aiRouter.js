import express from 'express'
import { generateProductDescription } from '../controllers/aiController.js';

const aiRouter = express.Router();

aiRouter.post('/api/ai/generate-description', generateProductDescription);

export default aiRouter;