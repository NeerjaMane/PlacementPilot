import { app } from './app.js';
import { connectDatabase } from './config/database.js';
import { env } from './config/env.js';

async function startServer() {
  try {
    await connectDatabase();
    app.listen(env.PORT, () => {
      console.log(`PlacementPilot API listening on http://localhost:${env.PORT}`);
    });
  } catch (error) {
    console.error('Could not start PlacementPilot:', error.message);
    process.exit(1);
  }
}

startServer();
