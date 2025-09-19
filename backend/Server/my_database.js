import mysql from 'mysql2'
import dotenv from 'dotenv'

// Make sure dotenv is loaded here too
dotenv.config()

// Debug the environment variables in the database file
console.log('=== DATABASE FILE DEBUG ===');
console.log('MYSQL_HOST:', process.env.MYSQL_HOST);
console.log('MYSQL_USER:', process.env.MYSQL_USER);
console.log('MYSQL_PASSWORD:', process.env.MYSQL_PASSWORD);
console.log('MYSQL_DATABASE:', process.env.MYSQL_DATABASE);
console.log('MYSQL_PORT:', process.env.MYSQL_PORT);
console.log('=============================');

const pool = mysql.createPool({
    host: process.env.MYSQL_HOST,
    port: process.env.MYSQL_PORT,
    user: process.env.MYSQL_USER,
    password: process.env.MYSQL_PASSWORD,
    database: process.env.MYSQL_DATABASE,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0,
}).promise()

export default pool

export async function getDistributionLocations() {
    const [rows] = await pool.query("SELECT * FROM distributionlocations");
    return rows

}

export async function getTimeslots(date) {
    const [rows] = await pool.execute(`
        SELECT t.TimeSlotId, t.TimeSlotName
        FROM my_database.timeslots t
        WHERE t.state = 1
        AND (SELECT DayName FROM my_database.calendar WHERE Date = ?) = 'Thursday'
        UNION ALL
        SELECT t.TimeSlotId, t.TimeSlotName
        FROM my_database.timeslots t
        WHERE t.state = 1
        AND (SELECT DayName FROM my_database.calendar WHERE Date = ?) NOT IN ('Thursday', 'Sunday')
        AND t.TimeSlotId between 1 and 20;

        `, [date,date]);
    return rows
}

export async function getCalendar() {
    const [rows] = await pool.execute(`
    SELECT 
    MonthName,
    DayName,
    Date,
    DayOfMonth,
    YearNumber,
    CalendarId
    FROM my_database.Calendar 
    WHERE StartOfWeek = DATE_SUB(CURDATE(), INTERVAL WEEKDAY(CURDATE()) DAY)
    OR StartOfWeek = DATE_SUB(CURDATE(), INTERVAL WEEKDAY(CURDATE()) DAY) + INTERVAL 14 DAY
    ORDER BY MonthNumber, DayOfMonth;
                        `);
    return rows

}



export async function createAppointment(clientId , calendarId , distributionLocationId , timeSlotId) {
    
    const connc = await pool.getConnection();
    try{
    await connc.query('SET TRANSACTION ISOLATION LEVEL REPEATABLE READ')
    await connc.beginTransaction()

    await connc.execute(`
        INSERT INTO pantrypickupappointmentssummary(CalendarId, DistributionLocationId, TimeSlotId, AppointmentCount)
	    VALUES (?, ?, ?, 0)
	    ON DUPLICATE KEY UPDATE  AppointmentCount = AppointmentCount;
        `, [calendarId , distributionLocationId , timeSlotId])


    const [rows] = await connc.execute(`
        SELECT AppointmentCount
        FROM pantrypickupappointmentssummary WHERE
        calendarId = ? AND distributionLocationId = ? AND timeSlotId = ?
        for update;`,[calendarId , distributionLocationId , timeSlotId])

    const MAX_ALLOWED = 10
    if (rows[0].AppointmentCount >= MAX_ALLOWED){
       throw new Error('Sorry, this time slot is already full. Please choose a different one.') 
    }
     const [result] =  await connc.execute(`
        INSERT INTO pantrypickupappointments(ClientId, CalendarId, DistributionLocationId, TimeSlotId)
        VALUES (?, ?, ?, ?)`, [clientId, calendarId, distributionLocationId, timeSlotId]);

     await connc.execute(`
        UPDATE pantrypickupappointmentssummary
        SET AppointmentCount = AppointmentCount + 1
        WHERE calendarId = ? AND distributionLocationId = ? AND timeSlotId = ?
        `, [calendarId , distributionLocationId , timeSlotId])

    await connc.commit()
    connc.release()
    return result
     }
    catch(err){
        await connc.rollback()
        connc.release()
        throw err;

    }
}



export async function getTimeSlotsByAppointmentCount(distributionLocationId , calendarId , appointmentCount = 10) {
    const [result] = await pool.execute(`
        SELECT TimeSlotId FROM  pantrypickupappointmentssummary
        WHERE DistributionLocationId = ?
        AND CalendarId = ?
        AND AppointmentCount = ?
        `,[distributionLocationId , calendarId , appointmentCount])
    return result
}   



export async function getClient(clientId) {
    const [result] = await pool.execute(`
        SELECT ClientName, ClientEmail,
        \`Remaining Pantry Bags\` AS remainingPantryBags, 
        Inactive,
        \`Home Phone\` AS phone,
        \`Pantry Bag Eligibility\` AS pantryBagEligibility,
        ClientId FROM clients
        WHERE ClientId = ?;       
        `,[clientId])
    return result[0] || null;
}

export async function getCalendarsWithAppointmentCount(distributionLocationId)
{
  const [result] = await pool.execute(
    `
    SELECT 
    c.CalendarId,
    COUNT(t.TimeSlotId) AS totalSlots,
    COALESCE(SUM(CASE WHEN p.AppointmentCount >= 10 THEN 1 ELSE 0 END), 0) AS fullSlots
    FROM Calendar c
    -- Join TimeSlots based on your day rules
    JOIN TimeSlots t
        ON t.State = 1
        AND (
            (c.DayName = 'Thursday') 
            OR (c.DayName NOT IN ('Thursday', 'Sunday') AND t.TimeSlotId BETWEEN 1 AND 20)
        )
    -- Left join booked appointments
    LEFT JOIN PantryPickupAppointmentsSummary p
        ON p.CalendarId = c.CalendarId
        AND p.DistributionLocationId = ?
    WHERE c.Date BETWEEN CURDATE() AND CURDATE() + INTERVAL 14 DAY
    GROUP BY c.CalendarId
    `,
    [distributionLocationId]
  );

  return result;
}




