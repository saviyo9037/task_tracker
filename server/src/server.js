import 'dotenv/config';
import app from './app.js';
import { connectDatabase } from './config/database.js';

const port = Number(process.env.PORT || 5000);

connectDatabase()
  .then(() => {
    app.listen(port, () => {
      console.log(`TaskFlow API listening on port ${port}`);
    });
  })
  .catch((error) => {
    console.error(`TaskFlow database connection failed: ${error.message}`);
    process.exitCode = 1;
  });
