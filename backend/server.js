// backend/server.js
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 5000;

// --- Middleware ---
app.use(cors()); // Allows cross-origin requests from your React frontend
app.use(express.json());

// --- MongoDB Connection ---
// IMPORTANT: Replace with your own MongoDB connection string
const MONGO_URI = 'mongodb+srv://trishabiswas393:H52od41Lg2Auog4U@cluster0.ecpqhba.mongodb.net/';

mongoose.connect(MONGO_URI)
    .then(() => console.log('Successfully connected to MongoDB 🍃'))
    .catch(err => console.error('Connection error', err));

// --- Mongoose Schema & Model ---
const CommentSchema = new mongoose.Schema({
    author: { type: String, required: true, default: 'Anonymous' },
    text: { type: String, required: true },
    createdAt: { type: Date, default: Date.now }
});

const TicketSchema = new mongoose.Schema({
    title: { type: String, required: true },
    description: { type: String, required: true },
    status: { type: String, default: 'Open' },
    priority: { type: String, default: 'Medium' },
    createdAt: { type: Date, default: Date.now },
    slaDeadline: { type: Date, required: true },
    comments: [CommentSchema]
}, { optimisticConcurrency: true, versionKey: 'version' }); // Mongoose handles optimistic locking!

const Ticket = mongoose.model('Ticket', TicketSchema);

// --- API Routes ---

// GET /api/tickets - Get all tickets
app.get('/api/tickets', async (req, res) => {
    try {
        const tickets = await Ticket.find().sort({ createdAt: -1 });
        res.json(tickets);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// POST /api/tickets - Create a new ticket
app.post('/api/tickets', async (req, res) => {
    const { title, description, priority = 'Medium' } = req.body;
    const slaHours = priority === 'High' ? 24 : 48;
    const slaDeadline = new Date(Date.now() + slaHours * 60 * 60 * 1000);

    const newTicket = new Ticket({ title, description, priority, slaDeadline });
    try {
        const savedTicket = await newTicket.save();
        res.status(201).json(savedTicket);
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
});

// PATCH /api/tickets/:id - Update a ticket (example: update status)
app.patch('/api/tickets/:id', async (req, res) => {
    try {
        const { status, version } = req.body;
        const ticket = await Ticket.findById(req.params.id);

        if (!ticket) {
            return res.status(404).json({ error: 'Ticket not found' });
        }
        
        // Mongoose handles the version check automatically on .save()
        ticket.status = status || ticket.status;
        ticket.__v = version; // Set the version for concurrency check

        const updatedTicket = await ticket.save();
        res.json(updatedTicket);
    } catch (err) {
        if (err.name === 'VersionError') {
            return res.status(409).json({ error: 'Conflict: Ticket was modified by someone else.' });
        }
        res.status(500).json({ error: err.message });
    }
});

// DELETE /api/tickets/:id - Delete a ticket
app.delete('/api/tickets/:id', async (req, res) => {
    try {
        const deletedTicket = await Ticket.findByIdAndDelete(req.params.id);
        if (!deletedTicket) {
            return res.status(404).json({ error: 'Ticket not found' });
        }
        res.json({ message: 'Ticket successfully deleted' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});


// --- Start Server ---
app.listen(PORT, () => {
    console.log(`Backend server running on http://localhost:${PORT} 🚀`);
});