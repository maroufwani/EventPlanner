const express = require('express');
const router = express.Router();
const Message = require('../models/Message');
const User = require('../models/User');
const Event = require('../models/Event');
const { protect } = require('../middleware/auth');

// @route   POST /api/messages
// @desc    Send a message
// @access  Private
router.post('/', protect, async (req, res) => {
    try {
        const { receiverId, eventId, content } = req.body;

        // Verify receiver exists
        const receiver = await User.findById(receiverId);
        if (!receiver) {
            return res.status(404).json({ success: false, message: 'Receiver not found' });
        }

        // Verify event exists
        const event = await Event.findById(eventId);
        if (!event) {
            return res.status(404).json({ success: false, message: 'Event not found' });
        }

        const message = await Message.create({
            sender: req.user.id,
            receiver: receiverId,
            event: eventId,
            content
        });

        res.status(201).json({
            success: true,
            message
        });
    } catch (error) {
        console.error('Send message error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error sending message'
        });
    }
});

// @route   GET /api/messages/:eventId/:contactId
// @desc    Get conversation with a specific user for an event
// @access  Private
router.get('/:eventId/:contactId', protect, async (req, res) => {
    try {
        const { eventId, contactId } = req.params;

        const messages = await Message.find({
            event: eventId,
            $or: [
                { sender: req.user.id, receiver: contactId },
                { sender: contactId, receiver: req.user.id }
            ]
        }).sort({ createdAt: 1 });

        res.json({
            success: true,
            count: messages.length,
            messages
        });
    } catch (error) {
        console.error('Get messages error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error retrieving messages'
        });
    }
});

module.exports = router;
