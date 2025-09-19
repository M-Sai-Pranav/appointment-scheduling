
import mysql from 'mysql2'
import dotenv from 'dotenv'
dotenv.config()

const  pool = mysql.createPool({
    host:process.env.MYSQL_HOST,
    user: process.env.MYSQL_USER,
    password:process.env.MYSQL_PASSWORD,
    database:process.env.MYSQL_DATABASE,
    waitForConnections:true,
    connectionLimit:10,
    queueLimit:0,
}).promise()

pool.getConnection((err , connection)=>{
    if(err){
        console.error('DB Connection Failed', err.message);
        return;
    }
    console.log('Conncted to MySQL Database with pool')
    connection.release();
})

export default pool