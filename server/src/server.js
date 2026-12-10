
import dotenv from 'dotenv';
import app from './app.js';
import db from './config/db.js';

dotenv.config();
  
const PORT = process.env.PORT || 5000;

db.getConnection()
  .then((connection) => {
    console.log('MySQL database connected successfully!');
    connection.release();
  })
  .catch((error) => {
    console.error('Database connection failed:', error.message);
  });

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
