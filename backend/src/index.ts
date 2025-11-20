import express, { Express, Request, Response } from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
import applicantRoutes from './routes/applicant.routes';
import skillRoutes from './routes/skill.routes'; 
import jobRoutes from './routes/job.routes'; 
import path from 'path';

dotenv.config();

const app: Express = express();
const port = process.env.PORT || 5000;


app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// make the uploads folder public so resumes can be downloaded
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));


// api routes
app.use('/api/v1/applications', applicantRoutes);
app.use('/api/v1/skills', skillRoutes);
app.use('/api/v1/jobs', jobRoutes); 

// health check route 
app.get('/', (req: Request, res: Response) => {
  res.send('Job Application Portal API is running!');
});

// statt server 
app.listen(port, () => {
  console.log(`[server]: Server is running at http://localhost:${port}`);
});