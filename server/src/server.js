import dotenv from 'dotenv';
import { fileURLToPath } from 'node:url';
import app from './app.js';
import { connectDatabase } from './config/database.js';

dotenv.config({ path: fileURLToPath(new URL('../../.env', import.meta.url)) });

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
