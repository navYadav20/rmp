import express, { Express, Request, Response } from "express";
import dotenv from "dotenv";
import cors from "cors";
import applicantRoutes from "./routes/applicant.routes";
import skillRoutes from "./routes/skill.routes";
import jobRoutes from "./routes/job.routes";
import authRoutes from "./routes/auth.routes";
import path from "path";
import userRoutes from "./routes/user.routes";
import { startCronJobs } from "./services/cron.service";
import educationRoutes from "./routes/education.route";
import applicationNoRoutes from "./routes/applicationNo.routes";
import jobCodeRoutes from "./routes/jobCode.routes";
dotenv.config();

const app: Express = express();
const port = process.env.PORT || 5000;

app.use(cors());
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));

app.use("/uploads", express.static(path.join(__dirname, "../uploads")));

// start the Cron Job
startCronJobs();

// api routes
app.use("/api/v1/applications", applicationNoRoutes);
app.use("/api/v1/applications", applicantRoutes);
app.use("/api/v1/skills", skillRoutes);
app.use("/api/v1/jobs", jobCodeRoutes);
app.use("/api/v1/jobs", jobRoutes);
app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/users", userRoutes);
app.use("/api/v1/education", educationRoutes);
// health check route
app.get("/", (req: Request, res: Response) => {
  res.send("Job Application Portal API is running!");
});

// statt server
app.listen(port, () => {
  console.log(`[server]: Server is running at http://localhost:${port}`);
});
