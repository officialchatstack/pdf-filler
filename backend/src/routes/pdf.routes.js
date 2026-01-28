import express from 'express';
import pdfService from '../services/pdf.service.js';
import emailService from '../services/email.service.js';

const router = express.Router();

/**
 * GET /api/fields
 * Get all form fields from the PDF template
 */
router.get('/fields', async (req, res) => {
  try {
    const fields = await pdfService.getFormFields();
    res.json({
      success: true,
      fields
    });
  } catch (error) {
    console.error('Error getting PDF fields:', error);
    console.error('Error stack:', error.stack);
    res.status(500).json({
      success: false,
      error: error.message,
      details: process.env.NODE_ENV === 'development' ? error.stack : undefined
    });
  }
});

/**
 * POST /api/submit-form
 * Submit form data, fill PDF, and optionally send via email
 */
router.post('/submit-form', async (req, res) => {
  try {
    const { formData, recipientEmail, downloadOnly } = req.body;

    if (!formData) {
      return res.status(400).json({
        success: false,
        error: 'Form data is required'
      });
    }

    // Fill the PDF with form data
    const pdfBytes = await pdfService.fillPdfForm(formData);

    // If downloadOnly is true, just return the PDF for download
    if (downloadOnly) {
      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', 'attachment; filename="filled-form.pdf"');
      res.setHeader('Content-Length', pdfBytes.length);
      return res.send(Buffer.from(pdfBytes));
    }

    // Otherwise, send via email (original behavior)
    if (!recipientEmail) {
      return res.status(400).json({
        success: false,
        error: 'Recipient email is required when not downloading'
      });
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(recipientEmail)) {
      return res.status(400).json({
        success: false,
        error: 'Invalid email format'
      });
    }

    // Send email with filled PDF
    const emailResult = await emailService.sendEmailWithPdf(
      recipientEmail,
      pdfBytes,
      'filled-form.pdf',
      'Your Filled PDF Form',
      'Please find your filled PDF form attached.'
    );

    res.json({
      success: true,
      message: 'PDF filled and emailed successfully',
      emailResult
    });
  } catch (error) {
    console.error('Error processing form submission:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * POST /api/download-pdf
 * Fill PDF and return it for download (alternative endpoint)
 */
router.post('/download-pdf', async (req, res) => {
  try {
    const { formData } = req.body;

    if (!formData) {
      return res.status(400).json({
        success: false,
        error: 'Form data is required'
      });
    }

    // Fill the PDF with form data
    const pdfBytes = await pdfService.fillPdfForm(formData);

    // Return PDF for download
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', 'attachment; filename="filled-form.pdf"');
    res.setHeader('Content-Length', pdfBytes.length);
    res.send(Buffer.from(pdfBytes));
  } catch (error) {
    console.error('Error generating PDF for download:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

export default router;

