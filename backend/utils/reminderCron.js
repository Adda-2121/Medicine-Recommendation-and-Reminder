const cron = require('node-cron');
const { Op } = require('sequelize');
const { Reminder, User, Notification } = require('../models');
const sendEmail = require('./sendEmail');

// Check every minute
cron.schedule('* * * * *', async () => {
  try {
    const now = new Date();
    
    // Find all pending reminders that are past due
    const remindersToProcess = await Reminder.findAll({
      where: {
        status: 'pending',
        scheduled_time: {
          [Op.lte]: now // scheduled time is less than or equal to now
        }
      },
      include: [{ model: User, as: 'Patient' }]
    });

    if (remindersToProcess.length > 0) {
      console.log(`Found ${remindersToProcess.length} pending reminder(s) to send.`);
      
      for (const reminder of remindersToProcess) {
        
        let amharicMessage = "መድሀኒትዎን አሁን ይውሰዱ"; 
        
        console.log(`Sending ${reminder.reminder_type} reminder to ${reminder.Patient.name}`);
        
        // Use Notification model to track sent status
        let pushPayload = {
          user_id: reminder.Patient.id,
          type: 'email',
          title: `HealthConnect ${reminder.reminder_type} Reminder`,
          message: reminder.description || "You have a scheduled reminder.",
          status: 'pending'
        };

        if (reminder.Patient && reminder.Patient.email) {
          try {
            await sendEmail({
              email: reminder.Patient.email,
              subject: pushPayload.title,
              message: `Hello ${reminder.Patient.name},\n\nThis is a reminder for your scheduled ${reminder.reminder_type.replace('_', ' ')}: ${pushPayload.message}\n\nPlease log in to your dashboard to mark this action.\n\nAmharic: ${amharicMessage}\n\nBest Regards,\nHealthConnect Team`
            });
            pushPayload.status = 'sent';
            pushPayload.sent_at = now;
          } catch (err) {
            console.error(`Failed to send email to ${reminder.Patient.email}:`, err);
            pushPayload.status = 'failed';
          }
        }
        
        await Notification.create(pushPayload);

        // SMS Fallback logic (MOCK)
        if (reminder.Patient && reminder.Patient.phone_number) {
            console.log(`\n\n========== MOCK SMS ==========\nTo: ${reminder.Patient.phone_number}\nMessage: ${amharicMessage}\n==============================\n\n`);
            await Notification.create({
                user_id: reminder.Patient.id,
                type: 'sms',
                message: amharicMessage,
                status: 'sent',
                sent_at: now
            });
        }
        
        // Push notification alert through web sockets
        if (global.io) {
          global.io.to(`user_${reminder.patient_id}`).emit('reminder_alert', reminder);
        }

        // Leave the 'status' as 'sent' natively, so the user has to click Taken / Snoozed / Skipped on the frontend
        reminder.status = 'sent';
        await reminder.save();
      }
    }
  } catch (error) {
    console.error('Reminder Cron Job Error:', error);
  }
});

console.log('Reminder Cron Job Initialized');
