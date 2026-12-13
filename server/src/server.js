
import dotenv from 'dotenv';
import app from './app.js';
import db from './config/db.js';
import logger from './utils/logger.js';

dotenv.config();
  
const PORT = process.env.PORT || 5000;

db.getConnection()
  .then((connection) => {
    logger.info('MySQL database connected successfully');
    connection.release();
  })
  .catch((error) => {
    logger.error({ err: error }, 'Database connection failed');
  });

app.listen(PORT, () => {
  logger.info({ port: PORT }, 'Server started');
});
