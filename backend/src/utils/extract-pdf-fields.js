import { PDFDocument } from 'pdf-lib';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function extractPdfFields() {
  try {
    const pdfPath = path.join(__dirname, '../../templates/2023 10 10  - Huge TNS (Pty) Ltd - Services Agreement - V6.0 (Final).pdf');
    
    if (!fs.existsSync(pdfPath)) {
      console.error('PDF file not found at:', pdfPath);
      process.exit(1);
    }

    const pdfBytes = fs.readFileSync(pdfPath);
    
    // Check for XFA forms
    const pdfString = pdfBytes.toString('binary');
    const hasXFA = pdfString.includes('/XFA') || pdfString.includes('xfa:');
    
    if (hasXFA) {
      console.log('\n⚠️  WARNING: This PDF uses XFA (XML Forms Architecture) forms.');
      console.log('pdf-lib does NOT support XFA forms.');
      console.log('\nTo fix this:');
      console.log('1. Open PDF in Adobe Acrobat Pro');
      console.log('2. Go to Tools → Prepare Form');
      console.log('3. Click "More" → "Convert XFA Form to AcroForm"');
      console.log('4. Save the converted PDF');
      console.log('5. Use the converted PDF in your application\n');
      process.exit(1);
    }
    
    const pdfDoc = await PDFDocument.load(pdfBytes, { ignoreEncryption: true });
    const form = pdfDoc.getForm();
    const allFields = form.getFields();

    if (allFields.length === 0) {
      console.log('\n❌ No form fields detected.');
      console.log('This could mean:');
      console.log('1. PDF uses XFA forms (see warning above)');
      console.log('2. PDF has no interactive form fields');
      console.log('3. Fields are in a non-standard format\n');
      process.exit(1);
    }

    const fields = {
      textFields: [],
      checkboxes: [],
      dropdowns: [],
      radioGroups: []
    };

    // Get all field names
    const fieldNames = allFields.map(field => {
      const fieldName = field.getName();
      const fieldType = field.constructor.name;
      
      return {
        name: fieldName,
        type: fieldType
      };
    });

    // Categorize fields
    fieldNames.forEach(field => {
      if (field.type === 'PDFTextField') {
        fields.textFields.push(field.name);
      } else if (field.type === 'PDFCheckBox') {
        fields.checkboxes.push(field.name);
      } else if (field.type === 'PDFDropdown') {
        fields.dropdowns.push(field.name);
      } else if (field.type === 'PDFRadioGroup') {
        fields.radioGroups.push(field.name);
      }
    });

    console.log('\n=== PDF Form Fields ===\n');
    console.log('Text Fields:', fields.textFields);
    console.log('\nCheckboxes:', fields.checkboxes);
    console.log('\nDropdowns:', fields.dropdowns);
    console.log('\nRadio Groups:', fields.radioGroups);
    console.log('\n=== All Fields (for mapping) ===\n');
    console.log(JSON.stringify(fieldNames, null, 2));
    
    // Save to a JSON file for reference
    const outputPath = path.join(__dirname, '../../templates/pdf-fields.json');
    fs.writeFileSync(outputPath, JSON.stringify(fields, null, 2));
    console.log(`\nFields saved to: ${outputPath}`);

  } catch (error) {
    console.error('Error extracting PDF fields:', error);
    process.exit(1);
  }
}

extractPdfFields();

