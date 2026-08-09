const dns = require("dns");
dns.setServers(["8.8.8.8", "1.1.1.1"]);

const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
const jwt = require("jsonwebtoken");
require("dotenv").config();
const Complaint = require("./models/complaint");

const app = express();

app.use(cors());
app.use(express.json());

// ==========================================
// ADMIN LOGIN
// ==========================================

app.post("/api/admin/login", (req, res) => {

    const { email, password } = req.body;

    if (
        email === process.env.ADMIN_EMAIL &&
        password === process.env.ADMIN_PASSWORD
    ) {

        const token = jwt.sign(
            {
                role: "admin",
                email: email
            },
            process.env.JWT_SECRET,
            {
                expiresIn: "2h"
            }
        );

        return res.json({
            success: true,
            message: "Login successful",
            token: token
        });
    }

    res.status(401).json({
        success: false,
        message: "Invalid email or password"
    });
});

// ==========================================
// ADMIN AUTHENTICATION MIDDLEWARE
// ==========================================

function verifyAdmin(req, res, next) {

    const authHeader = req.headers.authorization;

    if (!authHeader) {
        return res.status(401).json({
            success: false,
            message: "Admin login required"
        });
    }

    const token = authHeader.split(" ")[1];

    try {

        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET
        );

        if (decoded.role !== "admin") {
            return res.status(403).json({
                success: false,
                message: "Admin access denied"
            });
        }

        req.admin = decoded;

        next();

    } catch (error) {

        return res.status(401).json({
            success: false,
            message: "Invalid or expired token"
        });
    }
}

// Home route
app.get("/", (req, res) => {
    res.send("CampusCare Backend is running");
});

// Create a new complaint
app.post("/api/complaints", async (req, res) => {
    try {
        const {
            name,
            email,
            category,
            location,
            description,
            priority
        } = req.body;

        const complaint = new Complaint({
            complaintId: "CC" + Date.now(),
            name,
            email,
            category,
            location,
            description,
            priority
        });

        await complaint.save();

        res.status(201).json({
            success: true,
            message: "Complaint submitted successfully",
            complaintId: complaint.complaintId
        });

    } catch (error) {
        console.log("Complaint Error:", error);
        res.status(500).json({
            success: false,
            message: "Failed to submit complaint",
            error: error.message
        });
    }
});

// Get all complaints
app.get("/api/complaints", async (req, res) => {
    try {

        const complaints = await Complaint.find()
            .sort({ createdAt: -1 });

        res.json({
            success: true,
            complaints
        });

    } catch (error) {

        console.log("Fetch complaints error:", error);

        res.status(500).json({
            success: false,
            message: "Failed to fetch complaints"
        });
    }
});

// Get latest complaint for Home Page
app.get("/api/complaints/latest", async (req, res) => {
    try {
        const latestComplaint = await Complaint.findOne()
            .sort({ _id: -1 });

        if (!latestComplaint) {
            return res.json({
                success: true,
                complaint: null
            });
        }

        res.json({
            success: true,
            complaint: latestComplaint
        });

    } catch (error) {
        console.log("Latest complaint error:", error);
        res.status(500).json({
            success: false,
            message: "Failed to fetch latest complaint",
            error: error.message
        });
    }
});

// Get complaint by ID
app.get("/api/complaints/:id", async (req, res) => {
    try {
        const complaint = await Complaint.findOne({
            complaintId: req.params.id
        });

        if (!complaint) {
            return res.status(404).json({
                success: false,
                message: "Complaint not found"
            });
        }

        res.json({
            success: true,
            complaint
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to fetch complaint",
            error: error.message
        });
    }
});

// Update complaint status
app.put("/api/complaints/:id/status", verifyAdmin, async (req, res) => {
    try {

        const { status } = req.body;

        const complaint = await Complaint.findOneAndUpdate(
            { complaintId: req.params.id },
            { status: status },
            { new: true }
        );

        if (!complaint) {
            return res.status(404).json({
                success: false,
                message: "Complaint not found"
            });
        }

        res.json({
            success: true,
            message: "Status updated successfully",
            complaint
        });

    } catch (error) {

        console.log("Status update error:", error);

        res.status(500).json({
            success: false,
            message: "Failed to update status"
        });
    }
});

// Dashboard statistics
app.get("/api/stats", async (req, res) => {
    try {
        const total = await Complaint.countDocuments();

        const pending = await Complaint.countDocuments({
            status: "Pending"
        });

        const progress = await Complaint.countDocuments({
            status: "In Progress"
        });

        const resolved = await Complaint.countDocuments({
            status: "Resolved"
        });

        res.json({
            success: true,
            total,
            pending,
            progress,
            resolved
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to load statistics"
        });
    }
});

// Start server

const PORT = process.env.PORT || 5001;

app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on port ${PORT}`);
});

// Connect MongoDB

mongoose.connect(process.env.MONGO_URI, {
    serverSelectionTimeoutMS: 10000
})
.then(() => {
    console.log("MongoDB Connected");
})
.catch((error) => {
    console.log("MongoDB Connection Error");
    console.log(error.message);
});