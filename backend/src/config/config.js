import dotenv from 'dotenv';

dotenv.config();

export const config = {
  port: process.env.PORT || 3000,
  postmark: {
    serverToken: process.env.POSTMARK_SERVER_TOKEN || '',
    fromEmail: process.env.FROM_EMAIL || 'noreply@example.com'
  },
  pdf: {
    templatePath: process.env.PDF_TEMPLATE_PATH || 'templates/2023 10 10  - Huge TNS (Pty) Ltd - Services Agreement - V6.0 (Final).pdf'
  },
  cors: {
    origin: process.env.CORS_ORIGIN || 'http://localhost:4200'
  }
};

