const nodemailer = require('nodemailer');

// Create reusable transporter (only if email is configured)
let transporter = null;
if (process.env.EMAIL_SERVICE && process.env.EMAIL_USER && process.env.EMAIL_PASSWORD) {
  transporter = nodemailer.createTransporter({
    service: process.env.EMAIL_SERVICE,
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASSWORD
    }
  });
  console.log('Email notifications enabled');
} else {
  console.log('Email notifications disabled - configure EMAIL_* environment variables to enable');
}

// Send email notification
exports.sendEmail = async (options) => {
  if (!transporter) {
    console.log('Email notification skipped (not configured):', options.subject);
    return { success: false, error: 'Email not configured' };
  }
  
  try {
    const mailOptions = {
      from: `Event Planning Platform <${process.env.EMAIL_USER}>`,
      to: options.to,
      subject: options.subject,
      text: options.text,
      html: options.html
    };

    await transporter.sendMail(mailOptions);
    console.log(`Email sent to ${options.to}`);
    return { success: true };
  } catch (error) {
    console.error('Email send error:', error);
    return { success: false, error: error.message };
  }
};

// Send RSVP reminder
exports.sendRSVPReminder = async (guest, event) => {
  const subject = `RSVP Reminder: ${event.title}`;
  const text = `Hi ${guest.name},\n\nThis is a friendly reminder to RSVP for ${event.title} on ${new Date(event.date).toLocaleDateString()}.\n\nPlease let us know if you can attend.\n\nBest regards,\nEvent Planning Team`;
  
  const html = `
    <h2>RSVP Reminder</h2>
    <p>Hi ${guest.name},</p>
    <p>This is a friendly reminder to RSVP for <strong>${event.title}</strong> on <strong>${new Date(event.date).toLocaleDateString()}</strong>.</p>
    <p>Please let us know if you can attend.</p>
    <p>Best regards,<br>Event Planning Team</p>
  `;

  if (guest.email) {
    return await exports.sendEmail({
      to: guest.email,
      subject,
      text,
      html
    });
  }
  return { success: false, error: 'No email address provided' };
};

// Send milestone reminder
exports.sendMilestoneReminder = async (userEmail, milestone, event) => {
  const subject = `Reminder: ${milestone.title} - ${event.title}`;
  const text = `Reminder: The milestone "${milestone.title}" for ${event.title} is due on ${new Date(milestone.dueDate).toLocaleDateString()}.\n\nDescription: ${milestone.description || 'No description'}`;
  
  const html = `
    <h2>Milestone Reminder</h2>
    <p>The milestone <strong>"${milestone.title}"</strong> for <strong>${event.title}</strong> is due on <strong>${new Date(milestone.dueDate).toLocaleDateString()}</strong>.</p>
    ${milestone.description ? `<p><strong>Description:</strong> ${milestone.description}</p>` : ''}
    <p>Priority: <span style="color: ${milestone.priority === 'critical' ? 'red' : milestone.priority === 'high' ? 'orange' : 'green'}">${milestone.priority.toUpperCase()}</span></p>
  `;

  return await exports.sendEmail({
    to: userEmail,
    subject,
    text,
    html
  });
};

// Send budget alert
exports.sendBudgetAlert = async (userEmail, event, budgetInfo) => {
  const subject = `Budget Alert: ${event.title}`;
  const text = `Budget Alert for ${event.title}!\n\nYou have spent ${budgetInfo.percentSpent.toFixed(2)}% of your total budget.\n\nTotal Budget: $${budgetInfo.totalBudget}\nSpent: $${budgetInfo.totalActual}\nRemaining: $${budgetInfo.remaining}`;
  
  const html = `
    <h2>Budget Alert</h2>
    <p>Budget alert for <strong>${event.title}</strong>!</p>
    <p>You have spent <strong>${budgetInfo.percentSpent.toFixed(2)}%</strong> of your total budget.</p>
    <ul>
      <li><strong>Total Budget:</strong> $${budgetInfo.totalBudget}</li>
      <li><strong>Spent:</strong> $${budgetInfo.totalActual}</li>
      <li><strong>Remaining:</strong> $${budgetInfo.remaining}</li>
    </ul>
    <p style="color: red;"><strong>Please review your expenses.</strong></p>
  `;

  return await exports.sendEmail({
    to: userEmail,
    subject,
    text,
    html
  });
};
