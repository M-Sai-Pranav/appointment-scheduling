import express from 'express';
import cors from 'cors';
import http from 'http';
import { Server  } from 'socket.io'
import dotenv from 'dotenv'
import path from 'path';
import { fileURLToPath } from 'url';

// Get current directory for ES modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load .env from current directory
dotenv.config({ path: path.join(__dirname, '.env') });

// Debug environment variables
console.log('Environment variables loaded:');
console.log('MYSQL_HOST:', process.env.MYSQL_HOST);
console.log('MYSQL_USER:', process.env.MYSQL_USER);
console.log('MYSQL_DATABASE:', process.env.MYSQL_DATABASE);
console.log('MYSQL_PORT:', process.env.MYSQL_PORT);

import errorHandler from '../middleware/errorHandler.js';
import { tryCatch } from '../utils/tryCatch.js';
import cookieParser from 'cookie-parser';
import jwt from 'jsonwebtoken';
import { createAccessToken} from '../utils/token.js'
import { getDistributionLocations , getTimeslots , getCalendar, createAppointment , getTimeSlotsByAppointmentCount,
  getClient,getCalendarsWithAppointmentCount
} from './my_database.js'

const app = express();
const server = http.createServer(app);

app.use(cors({
  origin: 'http://localhost:3000',
  methods: ['GET', 'POST'],
  credentials: true // allows cookies & Authorization headers
}));


app.use(cookieParser())
app.use(express.json());   

const io = new Server(server, {
  cors: {
    origin: "http://localhost:3000", // React dev server
    methods: ["GET", "POST"]
  }
});

io.on('connection', (socket) => {
  console.log('✅ Client connected:', socket.id);


  socket.on('disconnect', () => {
    console.log('❌ Client disconnected');
  });
});



app.get('/', (req, res) => {
  res.send('Server is working!');
});



app.get('/BocaHelpingHandsLocation', tryCatch ( async (req, res) => {
    const bhhAddress = await getDistributionLocations()
    if(!bhhAddress){
      throw new Error("Location Not Found")
    }
    res.json(bhhAddress);
  
}));


app.get('/timeLots', tryCatch (async (req, res) => {
  const date = req.query.date ;
  const timeSlots = await getTimeslots(date)
  if(!timeSlots){
      throw new Error("Time Slots  Not Found")
    }
  res.json(timeSlots);
 
}));


app.get('/calendar', tryCatch(async(req, res , next) => {

  const calendar = await getCalendar()
  console.log(calendar)
  if(!calendar){
      throw new Error("Calendar Not Found")
    }
  res.json(calendar)

}));




app.get('/checkTimeSlot', tryCatch(async (req , res)=> {
    const {distributionLocationId , calendarId } = req.query;
    const slotCount = await getTimeSlotsByAppointmentCount(distributionLocationId,calendarId)
    if (slotCount === undefined) {
      throw new Error("Something went wrong unable to determine available appointments")
    }
    res.json(slotCount)
    
  

}));




app.post('/makeappointment', tryCatch(async (req, res) => {
  
    const { clientId, calendarId, distributionLocationId, timeSlotId } = req.body;
    const result = await createAppointment(clientId, calendarId, distributionLocationId, timeSlotId);
    io.emit('appointmentUpdated',{calendarId , distributionLocationId});
    res.status(201).json({ message: 'Appointment created successfully' })
  

}));





app.post('/login', tryCatch (async(req , res)=>{
  
    const { clientId , phoneNumber } = req.body;
    const client = await getClient(clientId);
    

    if (!client || client.ClientId === 0) {
        const error = new Error('You have entered an invalid ID or password');
        error.status = 401;
        error.code = 'AUTH_FAILED';
        throw error;
    }
    else if(phoneNumber.replace(/\D/g,'') !== client.phone )
    {
       const error  = new Error ('Please contact Boca Helping Hand at (561) 417-0913 for assistance.');
        error.status = 401;
        error.code = 'AUTH_FAILED';
        throw error
    }
    // //check for inactive
    else if (client?.Inactive != 1){
      const error = new Error('Please contact Boca Helping Hand at (561) 417-0913 for assistance.');
        error.status = 403;
        error.code = 'INACTIVE';
        throw error;
    }
   //check pantry eligibility
    else if (client?.pantryBagEligibility != 1) {
        const error = new Error('Please contact Boca Helping Hand at (561) 417-0913 for assistance.');
        error.status = 403;
        error.code = 'PANTRY_ELIGIBILITY';
        throw error;
    }

    // Check pantry bag availability
    else if (client.remainingPantryBags <= 0) {
        const error = new Error(`${client.ClientName} you've used all your pantry bags for this month. Please come back next month for more. Thanks for understanding!`);
        error.status = 403;
        error.code = 'NO_BAGS_REMAINING';
        throw error;
    }

    //acces short life
    // refresh long life
    // Crate tokens
     const accesstoken = createAccessToken(clientId);

    res.json({
        accesstoken,
        clientId:client.ClientId,
        email:client.ClientEmail,
        name:client.ClientName,

    });
        
  
}));
 
app.post('/auth', tryCatch (async(req, res) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];
    if (!token) {
      return res.status(401).json({ message: 'No token provided' });
    }
    jwt.verify(token, process.env.ACCESS_TOKEN_SECRET, (err) => {
      if (err) {
        return res.status(403).json({ message: 'Invalid token' });
      }
      
      res.status(200).json({ message: 'Protected data'});
    });

}));


app.get('/fullDate', tryCatch(async (req, res) => {
  const { distributionLocationId } = req.query;

  const fullCalendars = await getCalendarsWithAppointmentCount(distributionLocationId);
  res.json({ fullCalendars }); // always returns an array, even if empty
}));




app.use(errorHandler)

// server
const port = process.env.PORT || 8080
server.listen(port , () => {
  console.log(`Server running at http://localhost:${port}`);
});
