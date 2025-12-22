const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('../models/User');
const Event = require('../models/Event');
const Guest = require('../models/Guest');
const Vendor = require('../models/Vendor');
const SeatingChart = require('../models/SeatingChart');

dotenv.config();

const seedData = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI, { family: 4 });
        console.log('MongoDB Connected...');

        // Clear existing data
        await User.deleteMany({});
        await Event.deleteMany({});
        await Guest.deleteMany({});
        await Vendor.deleteMany({});
        await SeatingChart.deleteMany({});
        console.log('Data Cleared...');

        // Create Users
        const planner = await User.create({
            name: 'Jane Doe',
            email: 'jane@example.com',
            password: 'password123',
            role: 'planner'
        });

        const vendorUser = await User.create({
            name: 'Best Catering Co.',
            email: 'catering@example.com',
            password: 'password123',
            role: 'vendor'
        });

        console.log('Users Created...');

        // Create Events
        const wedding = await Event.create({
            planner: planner._id,
            title: 'Smith & Johnson Wedding',
            description: 'A beautiful summer wedding at the Grand Hotel.',
            date: new Date('2025-06-15T14:00:00'),
            location: 'Grand Hotel Ballroom',
            status: 'planning',
            category: 'wedding',
            attendeeCount: 150,
            confirmedAttendees: 0
        });

        const conference = await Event.create({
            planner: planner._id,
            title: 'Tech Innovators Summit',
            description: 'Annual tech conference featuring industry leaders.',
            date: new Date('2025-09-20T09:00:00'),
            location: 'Convention Center',
            status: 'confirmed',
            category: 'conference',
            attendeeCount: 500,
            confirmedAttendees: 0
        });

        console.log('Events Created...');

        // Create Guests for Wedding
        const guestNames = [
            'Alice Smith', 'Bob Johnson', 'Charlie Brown', 'Diana Prince', 'Evan Wright',
            'Fiona Green', 'George Hall', 'Hannah White', 'Ian Black', 'Julia Roberts',
            'Kevin Hart', 'Laura Croft', 'Mike Tyson', 'Nina Simon', 'Oscar Wilde'
        ];

        const guests = [];
        for (const name of guestNames) {
            guests.push({
                event: wedding._id,
                name: name,
                email: `${name.split(' ')[0].toLowerCase()}@example.com`,
                phone: '555-0100',
                rsvpStatus: Math.random() > 0.5 ? 'attending' : 'pending',
                category: Math.random() > 0.5 ? 'Family' : 'Friends',
                dietaryRestrictions: Math.random() > 0.8 ? 'Vegetarian' : '',
                plusOne: Math.random() > 0.7
            });
        }
        const createdGuests = await Guest.insertMany(guests);

        // Update confirmed count
        const confirmedCount = createdGuests.filter(g => g.rsvpStatus === 'attending').length;
        wedding.confirmedAttendees = confirmedCount;
        await wedding.save();

        console.log('Guests Created...');

        // Create Vendors
        await Vendor.create({
            event: wedding._id,
            user: vendorUser._id,
            name: 'Best Catering Co.',
            serviceType: 'catering',
            contactName: 'Chef Gordon',
            email: 'gordon@bestcatering.com',
            phone: '555-9999',
            cost: 5000,
            depositPaid: 2000,
            paymentStatus: 'partial',
            status: 'confirmed'
        });

        await Vendor.create({
            event: wedding._id,
            name: 'Flash Photography',
            serviceType: 'photography',
            contactName: 'Peter Parker',
            email: 'peter@flashphoto.com',
            phone: '555-1111',
            cost: 1500,
            depositPaid: 0,
            paymentStatus: 'pending',
            status: 'pending'
        });

        console.log('Vendors Created...');

        // Create Seating Chart
        const tables = [
            { tableName: 'Table 1', capacity: 8, shape: 'round', _id: new mongoose.Types.ObjectId() },
            { tableName: 'Table 2', capacity: 8, shape: 'round', _id: new mongoose.Types.ObjectId() },
            { tableName: 'Head Table', capacity: 4, shape: 'rectangular', _id: new mongoose.Types.ObjectId() }
        ];

        // Assign some guests
        const seatAssignments = [];
        // Assign first 4 guests to Head Table
        for (let i = 0; i < 4; i++) {
            if (createdGuests[i]) {
                seatAssignments.push({
                    guest: createdGuests[i]._id,
                    tableId: tables[2]._id.toString(),
                    seatNumber: i + 1
                });
            }
        }
        // Assign next 5 to Table 1
        for (let i = 4; i < 9; i++) {
            if (createdGuests[i]) {
                seatAssignments.push({
                    guest: createdGuests[i]._id,
                    tableId: tables[0]._id.toString(),
                    seatNumber: i - 3
                });
            }
        }

        await SeatingChart.create({
            event: wedding._id,
            tables: tables,
            seatAssignments: seatAssignments
        });

        console.log('Seating Chart Created...');
        console.log('Seed Data Imported Successfully!');
        process.exit();

    } catch (error) {
        console.error('Error with Seeding:', error);
        process.exit(1);
    }
};

seedData();
