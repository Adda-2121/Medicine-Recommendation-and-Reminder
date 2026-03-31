const { sequelize } = require('./config/database');
const models = require('./models');

async function resetDB() {
  try {
    console.log("Connecting database...");
    await sequelize.authenticate();
    console.log("Database connected. Syncing and forcing overwrite...");
    
    // Setting force: true drops all tables and re-creates them
    await sequelize.sync({ force: true });
    
    console.log("Database synced successfully! All tables recreated according to the new schemas.");
    
    // Re-seed admins
    console.log("Re-seeding initial admin data...");
    require('./scripts/seedAdmin'); // This runs the script
    
  } catch (error) {
    console.error("Database reset failed:", error);
  }
}

resetDB();
