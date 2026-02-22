const mysql = require("mysql2");

const db = mysql.createConnection({
    host: "localhost",
    user: "root",
    password: "root",
    database: "task_manager_db"
});

db.connect((err)=>{
    if(err){
        console.log("D atabase connection error: ", err);
    }
    else{
        console.log("Database connected successfully");
    }
});

module.exports = db;