import axios from 'axios';
import { config } from '../config/config.js';

class EmailService {
  constructor() {
    this.apiUrl = 'https://api.postmarkapp.com/email';
    this.serverToken = config.postmark.serverToken;
    this.fromEmail = config.postmark.fromEmail;
  }

  /**
   * Send email with PDF attachment using Postmark API
   * @param {string} toEmail - Recipient email address
   * @param {Uint8Array} pdfBytes - PDF file as bytes
   * @param {string} pdfFileName - Name for the PDF attachment
   * @param {string} subject - Email subject
   * @param {string} body - Email body text
   * @returns {Promise<Object>} - Postmark API response
   */
  async sendEmailWithPdf(toEmail, pdfBytes, pdfFileName = 'filled-form.pdf', subject = 'Your Filled PDF Form', body = 'Please find your filled PDF form attached.') {
    try {
      if (!this.serverToken) {
        throw new Error('Postmark Server Token is not configured. Please set POSTMARK_SERVER_TOKEN in .env file.');
      }

      // Convert PDF bytes to base64
      const base64Pdf = Buffer.from(pdfBytes).toString('base64');

      const emailData = {
        From: this.fromEmail,
        To: toEmail,
        Subject: subject,
        TextBody: body,
        HtmlBody: `<p>${body}</p>`,
        Attachments: [
          {
            Name: pdfFileName,
            Content: base64Pdf,
            ContentType: 'application/pdf'
          }
        ]
      };

      const response = await axios.post(this.apiUrl, emailData, {
        headers: {
          'Content-Type': 'application/json',
          'X-Postmark-Server-Token': this.serverToken,
          'Accept': 'application/json'
        }
      });

      return {
        success: true,
        messageId: response.data.MessageID,
        submittedAt: response.data.SubmittedAt
      };
    } catch (error) {
      if (error.response) {
        throw new Error(`Postmark API Error: ${error.response.data.Message || error.response.statusText}`);
      }
      throw new Error(`Failed to send email: ${error.message}`);
    }
  }
}

export default new EmailService();

