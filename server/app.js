import express from "express"
import cors from "cors"
import cookieParser from "cookie-parser"
import mediaRoutes from "./routes/media.routes.js"
import adminRoutes from "./routes/Admin.routes.js"

const app= express();

app.use(cors());

app.use(express.json());
app.use(express.urlencoded({ extended: true }))
app.use(express.static("public"))
app.use(cookieParser())

// Routes
app.use("/admin", adminRoutes);
app.use("/media", mediaRoutes);


export { app };