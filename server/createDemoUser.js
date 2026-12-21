/**
 * Non-destructive Demo User & Sample Data Setup Script
 *
 * - Does NOT delete or overwrite any existing records.
 * - Creates the read-only demo user using DEMO_EMAIL / DEMO_PASSWORD from server/.env
 *   only if that account does not already exist.
 * - Inserts clearly fictional sample FIR records ONLY if the FIR collection is empty
 *   (so a fresh cloud database has realistic data for portfolio visitors).
 *
 * Usage:
 *   cd server
 *   node createDemoUser.js
 */
const path = require('path');
const dotenv = require('dotenv');
const mongoose = require('mongoose');

dotenv.config({ path: path.join(__dirname, '.env') });

const User = require('./models/User');
const FIR = require('./models/FIR');

function monthsAgo(months, day = 12, hour = 21, minute = 15) {
  const date = new Date();
  date.setMonth(date.getMonth() - months);
  date.setDate(day);
  date.setHours(hour, minute, 0, 0);
  return date;
}

async function setupDemo() {
  const mongoUri = process.env.MONGODB_URI;
  const demoEmail = (process.env.DEMO_EMAIL || 'demo@smartcrms.in').trim().toLowerCase();
  const demoPassword = process.env.DEMO_PASSWORD;

  if (!mongoUri) {
    console.error('Error: MONGODB_URI is not set in server/.env');
    process.exit(1);
  }

  if (!demoPassword) {
    console.error('Error: DEMO_PASSWORD is not set in server/.env');
    console.error('Please add DEMO_EMAIL and DEMO_PASSWORD to server/.env and run this script again.');
    process.exit(1);
  }

  try {
    await mongoose.connect(mongoUri);
    console.log('Connected to MongoDB.');

    // 1. Create demo user only if it does not already exist
    let demoUser = await User.findOne({ email: demoEmail });

    if (demoUser) {
      if (demoUser.role !== 'demo') {
        console.error(
          `Aborting: An existing user with email "${demoEmail}" already exists with role "${demoUser.role}". ` +
          'Please choose a dedicated DEMO_EMAIL.'
        );
        process.exitCode = 1;
        return;
      }
      console.log(`Demo user already exists (${demoEmail}). Leaving untouched.`);
    } else {
      demoUser = await User.create({
        name: 'Demo Visitor',
        email: demoEmail,
        password: demoPassword,
        role: 'demo',
        assignedDistrict: 'Chennai'
      });
      console.log(`Created read-only demo user: ${demoEmail}`);
    }

    // 2. Insert clearly fictional sample FIRs ONLY if collection is completely empty
    const existingCount = await FIR.countDocuments();
    if (existingCount > 0) {
      console.log(`FIR collection already contains ${existingCount} record(s). Skipping sample inserts.`);
      return;
    }

    const year = new Date().getFullYear();
    const sampleOfficerName = 'Inspector Demo (Sample)';

    const sampleFIRs = [
      {
        firNumber: `FIR/DEMO/${year}/CHN/1001`,
        title: '[DEMO] Sample Bicycle Theft Near Transit Hub',
        description: 'Fictional sample record: A parked bicycle was reported missing near a commuter station parking zone during evening hours.',
        crimeType: 'Theft',
        policeStation: 'Sample Central Station A',
        complainantName: 'Sample Complainant A',
        complainantAge: 29,
        complainantAddress: '100 Example Avenue, Demo Block 1 (Fictional)',
        complainantContact: '000-000-0101',
        accusedDetails: 'Unknown (Fictional Entry)',
        location: 'Sample Transit Plaza, Sector 1',
        district: 'Chennai',
        incidentTime: '20:30',
        date: monthsAgo(0, 8, 20, 30),
        status: 'Investigating',
        createdBy: sampleOfficerName,
        createdById: demoUser._id,
        inspectorName: sampleOfficerName,
        inspectorId: demoUser._id,
        assignedTo: demoUser._id,
        assignedOfficerName: sampleOfficerName,
        statusHistory: [
          { status: 'Pending', updatedBy: sampleOfficerName, updatedById: demoUser._id, note: 'Fictional FIR registered for demo view.', timestamp: monthsAgo(0, 8, 21, 0) },
          { status: 'Investigating', updatedBy: sampleOfficerName, updatedById: demoUser._id, note: 'Sample CCTV review logged.', timestamp: monthsAgo(0, 9, 10, 30) }
        ]
      },
      {
        firNumber: `FIR/DEMO/${year}/CBE/1002`,
        title: '[DEMO] Sample Online Payment Phishing Alert',
        description: 'Fictional sample record: Complainant reported receiving a simulated phishing link impersonating a utility billing portal.',
        crimeType: 'Cybercrime',
        policeStation: 'Sample Cyber Unit B',
        complainantName: 'Sample Complainant B',
        complainantAge: 34,
        complainantAddress: '202 Placeholder Lane, Demo Block 2 (Fictional)',
        complainantContact: '000-000-0102',
        accusedDetails: 'Unidentified Online Sender (Fictional)',
        location: 'Online Portal / Sector 2',
        district: 'Coimbatore',
        incidentTime: '14:15',
        date: monthsAgo(1, 15, 14, 15),
        status: 'Pending',
        createdBy: sampleOfficerName,
        createdById: demoUser._id,
        inspectorName: sampleOfficerName,
        inspectorId: demoUser._id,
        assignedTo: demoUser._id,
        assignedOfficerName: sampleOfficerName,
        statusHistory: [
          { status: 'Pending', updatedBy: sampleOfficerName, updatedById: demoUser._id, note: 'Fictional cybercrime ticket created for demo.', timestamp: monthsAgo(1, 15, 15, 0) }
        ]
      },
      {
        firNumber: `FIR/DEMO/${year}/MDU/1003`,
        title: '[DEMO] Sample Warehouse Lock Tampering Report',
        description: 'Fictional sample record: Night security noted a tampered rear door lock at a storage facility; inventory check initiated.',
        crimeType: 'Burglary',
        policeStation: 'Sample East Station C',
        complainantName: 'Sample Complainant C',
        complainantAge: 42,
        complainantAddress: '303 Mock Industrial Rd, Demo Block 3 (Fictional)',
        complainantContact: '000-000-0103',
        accusedDetails: 'Unknown (Fictional Entry)',
        location: 'Sample Storage Park, Zone 3',
        district: 'Madurai',
        incidentTime: '22:45',
        date: monthsAgo(2, 11, 22, 45),
        status: 'Closed',
        createdBy: sampleOfficerName,
        createdById: demoUser._id,
        inspectorName: sampleOfficerName,
        inspectorId: demoUser._id,
        assignedTo: demoUser._id,
        assignedOfficerName: sampleOfficerName,
        statusHistory: [
          { status: 'Pending', updatedBy: sampleOfficerName, updatedById: demoUser._id, note: 'Fictional FIR logged.', timestamp: monthsAgo(2, 12, 8, 0) },
          { status: 'Investigating', updatedBy: sampleOfficerName, updatedById: demoUser._id, note: 'Sample site inspection recorded.', timestamp: monthsAgo(2, 13, 11, 0) },
          { status: 'Closed', updatedBy: sampleOfficerName, updatedById: demoUser._id, note: 'Sample case closed after verification.', timestamp: monthsAgo(2, 18, 16, 0) }
        ]
      },
      {
        firNumber: `FIR/DEMO/${year}/TRY/1004`,
        title: '[DEMO] Sample Invoice Forgery Complaint',
        description: 'Fictional sample record: Small retail business reported a fabricated supplier invoice sent via an unknown email account.',
        crimeType: 'Fraud',
        policeStation: 'Sample Economic Offences Unit',
        complainantName: 'Sample Complainant D',
        complainantAge: 38,
        complainantAddress: '404 Test Market St, Demo Block 4 (Fictional)',
        complainantContact: '000-000-0104',
        accusedDetails: 'Unknown Vendor Account (Fictional)',
        location: 'Sample Business District',
        district: 'Trichy',
        incidentTime: '11:20',
        date: monthsAgo(3, 19, 11, 20),
        status: 'Investigating',
        createdBy: sampleOfficerName,
        createdById: demoUser._id,
        inspectorName: sampleOfficerName,
        inspectorId: demoUser._id,
        assignedTo: demoUser._id,
        assignedOfficerName: sampleOfficerName,
        statusHistory: [
          { status: 'Pending', updatedBy: sampleOfficerName, updatedById: demoUser._id, note: 'Fictional complaint logged.', timestamp: monthsAgo(3, 19, 12, 0) },
          { status: 'Investigating', updatedBy: sampleOfficerName, updatedById: demoUser._id, note: 'Document review in progress (demo).', timestamp: monthsAgo(3, 21, 14, 0) }
        ]
      },
      {
        firNumber: `FIR/DEMO/${year}/SLM/1005`,
        title: '[DEMO] Sample Public Bench Vandalism Incident',
        description: 'Fictional sample record: Municipal caretaker reported graffiti and minor damage to public park seating overnight.',
        crimeType: 'Vandalism',
        policeStation: 'Sample North Station E',
        complainantName: 'Sample Complainant E',
        complainantAge: 46,
        complainantAddress: '505 Example Park Rd, Demo Block 5 (Fictional)',
        complainantContact: '000-000-0105',
        accusedDetails: 'Unknown (Fictional Entry)',
        location: 'Sample Civic Park, West Gate',
        district: 'Salem',
        incidentTime: '23:10',
        date: monthsAgo(4, 7, 23, 10),
        status: 'Closed',
        createdBy: sampleOfficerName,
        createdById: demoUser._id,
        inspectorName: sampleOfficerName,
        inspectorId: demoUser._id,
        assignedTo: demoUser._id,
        assignedOfficerName: sampleOfficerName,
        statusHistory: [
          { status: 'Pending', updatedBy: sampleOfficerName, updatedById: demoUser._id, note: 'Fictional park incident filed.', timestamp: monthsAgo(4, 8, 9, 0) },
          { status: 'Closed', updatedBy: sampleOfficerName, updatedById: demoUser._id, note: 'Sample restoration report completed.', timestamp: monthsAgo(4, 14, 15, 0) }
        ]
      },
      {
        firNumber: `FIR/DEMO/${year}/CHN/1006`,
        title: '[DEMO] Sample Late-Evening Bag Snatching Report',
        description: 'Fictional sample record: Pedestrian reported an attempted bag snatching along an unlit side road near a bus stop.',
        crimeType: 'Robbery',
        policeStation: 'Sample Central Station A',
        complainantName: 'Sample Complainant F',
        complainantAge: 31,
        complainantAddress: '606 Placeholder Blvd, Demo Block 6 (Fictional)',
        complainantContact: '000-000-0106',
        accusedDetails: 'Two Unidentified Persons on Bike (Fictional)',
        location: 'Sample Transit Plaza, East Exit',
        district: 'Chennai',
        incidentTime: '21:15',
        date: monthsAgo(5, 14, 21, 15),
        status: 'Investigating',
        createdBy: sampleOfficerName,
        createdById: demoUser._id,
        inspectorName: sampleOfficerName,
        inspectorId: demoUser._id,
        assignedTo: demoUser._id,
        assignedOfficerName: sampleOfficerName,
        statusHistory: [
          { status: 'Pending', updatedBy: sampleOfficerName, updatedById: demoUser._id, note: 'Fictional FIR filed for pattern analysis demo.', timestamp: monthsAgo(5, 14, 22, 0) },
          { status: 'Investigating', updatedBy: sampleOfficerName, updatedById: demoUser._id, note: 'Sample patrol alert issued.', timestamp: monthsAgo(5, 15, 9, 30) }
        ]
      },
      {
        firNumber: `FIR/DEMO/${year}/VLR/1007`,
        title: '[DEMO] Sample Parked Scooter Theft Report',
        description: 'Fictional sample record: Owner reported a scooter missing from outside an apartment complex overnight.',
        crimeType: 'Theft',
        policeStation: 'Sample South Station G',
        complainantName: 'Sample Complainant G',
        complainantAge: 27,
        complainantAddress: '707 Mock Residency, Demo Block 7 (Fictional)',
        complainantContact: '000-000-0107',
        accusedDetails: 'Unknown (Fictional Entry)',
        location: 'Sample Residential Lane 4',
        district: 'Vellore',
        incidentTime: '22:00',
        date: monthsAgo(6, 22, 22, 0),
        status: 'Pending',
        createdBy: sampleOfficerName,
        createdById: demoUser._id,
        inspectorName: sampleOfficerName,
        inspectorId: demoUser._id,
        assignedTo: demoUser._id,
        assignedOfficerName: sampleOfficerName,
        statusHistory: [
          { status: 'Pending', updatedBy: sampleOfficerName, updatedById: demoUser._id, note: 'Fictional vehicle theft record added.', timestamp: monthsAgo(6, 23, 8, 15) }
        ]
      },
      {
        firNumber: `FIR/DEMO/${year}/CHN/1008`,
        title: '[DEMO] Sample Storefront Glass Breakage Report',
        description: 'Fictional sample record: Shopkeeper reported forced window damage and missing display items discovered at opening time.',
        crimeType: 'Theft',
        policeStation: 'Sample Central Station A',
        complainantName: 'Sample Complainant H',
        complainantAge: 36,
        complainantAddress: '808 Demo Arcade, Sector 1 (Fictional)',
        complainantContact: '000-000-0108',
        accusedDetails: 'Unknown (Fictional Entry)',
        location: 'Sample Transit Plaza, Market Wing',
        district: 'Chennai',
        incidentTime: '02:15',
        date: monthsAgo(1, 3, 2, 15),
        status: 'Closed',
        createdBy: sampleOfficerName,
        createdById: demoUser._id,
        inspectorName: sampleOfficerName,
        inspectorId: demoUser._id,
        assignedTo: demoUser._id,
        assignedOfficerName: sampleOfficerName,
        statusHistory: [
          { status: 'Pending', updatedBy: sampleOfficerName, updatedById: demoUser._id, note: 'Fictional incident registered.', timestamp: monthsAgo(1, 3, 8, 30) },
          { status: 'Investigating', updatedBy: sampleOfficerName, updatedById: demoUser._id, note: 'Sample evidence logged.', timestamp: monthsAgo(1, 4, 10, 0) },
          { status: 'Closed', updatedBy: sampleOfficerName, updatedById: demoUser._id, note: 'Sample demo case resolved.', timestamp: monthsAgo(1, 10, 17, 0) }
        ]
      }
    ];

    await FIR.insertMany(sampleFIRs);
    console.log(`Inserted ${sampleFIRs.length} clearly fictional sample FIR records for demo mode.`);
  } catch (error) {
    console.error('Error setting up demo user:', error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
    console.log('Disconnected from MongoDB.');
  }
}

setupDemo();
