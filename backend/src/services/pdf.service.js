import { PDFDocument, rgb, StandardFonts } from 'pdf-lib';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { config } from '../config/config.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

class PdfService {
  constructor() {
    this.templatePath = path.join(__dirname, '../../', config.pdf.templatePath);
    this.fieldMappingPath = path.join(__dirname, '../config/field-mapping.json');
    this.fieldMapping = this.loadFieldMapping();
  }

  /**
   * Load manual field mapping if it exists
   */
  loadFieldMapping() {
    try {
      if (fs.existsSync(this.fieldMappingPath)) {
        const mappingData = fs.readFileSync(this.fieldMappingPath, 'utf8');
        return JSON.parse(mappingData);
      }
    } catch (error) {
      console.warn('Could not load field mapping:', error.message);
    }
    return null;
  }

  /**
   * Load the PDF template
   */
  async loadTemplate() {
    try {
      if (!fs.existsSync(this.templatePath)) {
        throw new Error(`PDF template not found at: ${this.templatePath}`);
      }
      const pdfBytes = fs.readFileSync(this.templatePath);
      // Use ignoreEncryption and more lenient parsing options
      return await PDFDocument.load(pdfBytes, { 
        ignoreEncryption: true,
        parseSpeed: 1, // Slower but more thorough
        throwOnInvalidBytes: false // Don't throw on invalid bytes
      });
    } catch (error) {
      throw new Error(`Failed to load PDF template: ${error.message}. The PDF structure may be corrupted. Try running 'npm run fix-pdf' to attempt automatic repair.`);
    }
  }

  /**
   * Fill PDF form fields with provided data
   * @param {Object} formData - Object containing field names and values
   * @returns {Uint8Array} - Filled PDF as bytes
   */
  async fillPdfForm(formData) {
    try {
      const pdfDoc = await this.loadTemplate();
      const form = pdfDoc.getForm();
      const fields = form.getFields();

      // Check if PDF has form fields
      if (!fields || fields.length === 0) {
        // Use text overlay method for PDFs without form fields
        return await this.fillPdfWithTextOverlay(pdfDoc, formData);
      }

      // Get all field names for debugging
      const fieldNames = fields.map(field => field.getName());

      // Fill each field from formData
      for (const [fieldName, fieldValue] of Object.entries(formData)) {
        // Skip email field as it's not part of the PDF
        if (fieldName === 'recipientEmail') {
          continue;
        }

        try {
          const field = fields.find(f => f.getName() === fieldName);
          
          if (!field) {
            console.warn(`Field "${fieldName}" not found in PDF. Available fields:`, fieldNames);
            continue;
          }

          const fieldType = field.constructor.name;

          // Handle different field types
          if (fieldType === 'PDFTextField') {
            const textField = form.getTextField(fieldName);
            textField.setText(String(fieldValue || ''));
          } else if (fieldType === 'PDFCheckBox') {
            const checkBox = form.getCheckBox(fieldName);
            if (fieldValue === true || fieldValue === 'true' || fieldValue === 'yes') {
              checkBox.check();
            } else {
              checkBox.uncheck();
            }
          } else if (fieldType === 'PDFDropdown') {
            const dropdown = form.getDropdown(fieldName);
            dropdown.select(String(fieldValue || ''));
          } else if (fieldType === 'PDFRadioGroup') {
            const radioGroup = form.getRadioGroup(fieldName);
            radioGroup.select(String(fieldValue || ''));
          }
        } catch (fieldError) {
          console.warn(`Error filling field "${fieldName}":`, fieldError.message);
        }
      }

      // Flatten the form to prevent further editing
      form.flatten();

      // Save the PDF
      const pdfBytes = await pdfDoc.save();
      return pdfBytes;
    } catch (error) {
      throw new Error(`Failed to fill PDF form: ${error.message}`);
    }
  }

  /**
   * Fill PDF using text overlay for PDFs without form fields
   */
  async fillPdfWithTextOverlay(pdfDoc, formData) {
    try {
      if (!this.fieldMapping || !this.fieldMapping.fields) {
        throw new Error('No field mapping configured. Please create backend/src/config/field-mapping.json with field coordinates.');
      }

      // Get pages from original PDF - work directly with it
      let pages;
      try {
        pages = pdfDoc.getPages();
      } catch (pagesError) {
        throw new Error(`Failed to get pages from PDF: ${pagesError.message}. The PDF structure is corrupted. Please run 'npm run fix-pdf' or manually repair the PDF using Adobe Acrobat.`);
      }
      
      if (!pages || pages.length === 0) {
        throw new Error('PDF has no pages');
      }

      // Try to embed font
      let font;
      try {
        font = await pdfDoc.embedFont(StandardFonts.Helvetica);
      } catch (fontError) {
        // Try alternative fonts
        try {
          font = await pdfDoc.embedFont(StandardFonts.TimesRoman);
        } catch (e2) {
          try {
            font = await pdfDoc.embedFont(StandardFonts.Courier);
          } catch (e3) {
            throw new Error(`Cannot embed fonts due to PDF structure issues. Error: ${fontError.message}. Please run 'npm run fix-pdf' to attempt automatic repair, or manually fix the PDF using Adobe Acrobat Pro (File → Save As Other → Optimized PDF).`);
          }
        }
      }

      // Fill each field using text overlay
      for (const fieldConfig of this.fieldMapping.fields) {
        const fieldName = fieldConfig.name;
        const fieldValue = formData[fieldName];

        // Skip if field value is empty or undefined
        if (fieldValue === undefined || fieldValue === null || fieldValue === '') {
          continue;
        }

        const pageIndex = fieldConfig.page || 0;
        if (pageIndex >= pages.length) {
          console.warn(`Page ${pageIndex} does not exist for field ${fieldName}. PDF has ${pages.length} page(s).`);
          continue;
        }

        const page = pages[pageIndex];
        if (!page) {
          console.warn(`Page ${pageIndex} is null for field ${fieldName}`);
          continue;
        }

        const x = fieldConfig.x || 100;
        const y = fieldConfig.y || 700;
        const fontSize = fieldConfig.fontSize || 12;

        try {
          // For checkboxes, draw a checkmark
          if (fieldConfig.type === 'checkbox') {
            if (fieldValue === true || fieldValue === 'true' || fieldValue === 'yes' || fieldValue === 1) {
              page.drawText('✓', {
                x: x,
                y: y,
                size: fontSize,
                font: font,
                color: rgb(0, 0, 0)
              });
            }
          } else {
            // For text fields, draw the text
            const textValue = String(fieldValue).trim();
            if (textValue) {
              page.drawText(textValue, {
                x: x,
                y: y,
                size: fontSize,
                font: font,
                color: rgb(0, 0, 0)
              });
            }
          }
        } catch (drawError) {
          console.error(`Error drawing field ${fieldName}:`, drawError.message);
          // Continue with other fields even if one fails
        }
      }

      const pdfBytes = await pdfDoc.save();
      return pdfBytes;
    } catch (error) {
      console.error('Text overlay error details:', error);
      throw new Error(`Failed to fill PDF with text overlay: ${error.message}`);
    }
  }

  /**
   * Get all form fields from the PDF template
   * @returns {Object} - Object containing field names by type
   */
  async getFormFields() {
    try {
      const pdfDoc = await this.loadTemplate();
      
      // Check if PDF has form fields
      if (!pdfDoc.getForm) {
        throw new Error('PDF does not support form fields');
      }
      
      const form = pdfDoc.getForm();
      const fields = form.getFields();
      
      // Handle case where PDF has no form fields
      if (!fields || fields.length === 0) {
        console.warn('PDF has no interactive form fields');
        
        // Check if we have manual field mapping
        if (this.fieldMapping && this.fieldMapping.fields && this.fieldMapping.fields.length > 0) {
          console.log('Using manual field mapping');
          const mappedFields = {
            textFields: [],
            checkboxes: [],
            dropdowns: [],
            radioGroups: [],
            allFields: []
          };
          
          this.fieldMapping.fields.forEach(field => {
            mappedFields.allFields.push({
              name: field.name,
              type: field.type === 'checkbox' ? 'PDFCheckBox' : 'PDFTextField'
            });
            
            if (field.type === 'checkbox') {
              mappedFields.checkboxes.push(field.name);
            } else {
              mappedFields.textFields.push(field.name);
            }
          });
          
          return mappedFields;
        }
        
        return {
          textFields: [],
          checkboxes: [],
          dropdowns: [],
          radioGroups: [],
          allFields: [],
          message: 'No form fields found. Please configure manual field mapping in backend/src/config/field-mapping.json'
        };
      }

      const fieldInfo = {
        textFields: [],
        checkboxes: [],
        dropdowns: [],
        radioGroups: [],
        allFields: []
      };

      fields.forEach(field => {
        const fieldName = field.getName();
        const fieldType = field.constructor.name;

        fieldInfo.allFields.push({
          name: fieldName,
          type: fieldType
        });

        if (fieldType === 'PDFTextField') {
          fieldInfo.textFields.push(fieldName);
        } else if (fieldType === 'PDFCheckBox') {
          fieldInfo.checkboxes.push(fieldName);
        } else if (fieldType === 'PDFDropdown') {
          fieldInfo.dropdowns.push(fieldName);
        } else if (fieldType === 'PDFRadioGroup') {
          fieldInfo.radioGroups.push(fieldName);
        }
      });

      return fieldInfo;
    } catch (error) {
      throw new Error(`Failed to get form fields: ${error.message}`);
    }
  }
}

export default new PdfService();

