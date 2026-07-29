const express = require("express");
const app = express();
require('dotenv').config();

const connectDB = require('./config/db');
const authRouter = require('./routes/authRoute');

connectDB();

app.use(express.json());

app.get("/", (req, res) => {
    res.send("Hello everyone");
});
app.use('/api/auth',authRouter)

app.get("/health", (req, res) => {
    res.status(200).json({
        message: "All are good."
    });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});