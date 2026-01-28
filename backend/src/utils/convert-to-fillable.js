import { PDFDocument, rgb, StandardFonts } from 'pdf-lib';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

/**
 * Convert PDF to fillable form by adding interactive form fields
 * This creates a new PDF with form fields that can be filled automatically
 */
async function convertToFillable() {
  try {
    const pdfPath = path.join(__dirname, '../../templates/2023 10 10  - Huge TNS (Pty) Ltd - Services Agreement - V6.0 (Final).pdf');
    const outputPath = path.join(__dirname, '../../templates/fillable-template.pdf');
    
    if (!fs.existsSync(pdfPath)) {
      console.error('PDF file not found at:', pdfPath);
      process.exit(1);
    }

    console.log('📄 Loading PDF...');
    const pdfBytes = fs.readFileSync(pdfPath);
    const pdfDoc = await PDFDocument.load(pdfBytes, { ignoreEncryption: true });
    
    const pages = pdfDoc.getPages();
    const form = pdfDoc.getForm();
    
    console.log(`📑 PDF has ${pages.length} page(s)`);
    console.log('\n🔧 Adding form fields...\n');

    // Load field mapping to know where to place fields
    const mappingPath = path.join(__dirname, '../config/field-mapping.json');
    let fieldMapping = null;
    
    if (fs.existsSync(mappingPath)) {
      const mappingData = fs.readFileSync(mappingPath, 'utf8');
      fieldMapping = JSON.parse(mappingData);
      console.log(`✓ Loaded ${fieldMapping.fields?.length || 0} field definitions\n`);
    } else {
      console.log('⚠️  No field-mapping.json found. Creating example fields...\n');
      // Create example fields
      fieldMapping = {
        fields: [
          {
            name: 'companyName',
            label: 'Company Name',
            type: 'text',
            x: 100,
            y: 750,
            width: 200,
            height: 20,
            page: 0
          },
          {
            name: 'contactPerson',
            label: 'Contact Person',
            type: 'text',
            x: 100,
            y: 700,
            width: 200,
            height: 20,
            page: 0
          },
          {
            name: 'email',
            label: 'Email',
            type: 'text',
            x: 100,
            y: 650,
            width: 200,
            height: 20,
            page: 0
          },
          {
            name: 'date',
            label: 'Date',
            type: 'text',
            x: 100,
            y: 600,
            width: 200,
            height: 20,
            page: 0
          }
        ]
      };
    }

    // Add form fields based on mapping
    let fieldsAdded = 0;
    
    if (fieldMapping && fieldMapping.fields) {
      for (const fieldConfig of fieldMapping.fields) {
        try {
          const pageIndex = fieldConfig.page || 0;
          if (pageIndex >= pages.length) {
            console.warn(`⚠️  Page ${pageIndex} doesn't exist, skipping field: ${fieldConfig.name}`);
            continue;
          }

          const page = pages[pageIndex];
          const x = fieldConfig.x || 100;
          const y = fieldConfig.y || 700;
          const width = fieldConfig.width || 200;
          const height = fieldConfig.height || 20;

          if (fieldConfig.type === 'checkbox') {
            const checkbox = form.createCheckBox(fieldConfig.name);
            checkbox.addToPage(page, {
              x: x,
              y: y,
              width: height, // Square checkbox
              height: height,
            });
            console.log(`✓ Added checkbox: ${fieldConfig.name} at (${x}, ${y})`);
          } else {
            const textField = form.createTextField(fieldConfig.name);
            textField.addToPage(page, {
              x: x,
              y: y,
              width: width,
              height: height,
            });
            textField.setFontSize(12);
            textField.enableMultiline(false);
            
            // Set default appearance
            textField.updateAppearances(StandardFonts.Helvetica);
            
            console.log(`✓ Added text field: ${fieldConfig.name} at (${x}, ${y})`);
          }
          
          fieldsAdded++;
        } catch (error) {
          console.error(`✗ Error adding field ${fieldConfig.name}:`, error.message);
        }
      }
    }

    console.log(`\n✅ Successfully added ${fieldsAdded} form field(s)`);
    console.log('\n💾 Saving fillable PDF...');
    
    const filledPdfBytes = await pdfDoc.save();
    fs.writeFileSync(outputPath, filledPdfBytes);
    
    console.log(`\n✨ Fillable PDF created at: ${outputPath}`);
    console.log('\n📝 Next steps:');
    console.log('1. Update your config to use "fillable-template.pdf"');
    console.log('2. Or replace the original PDF with the fillable version');
    console.log('3. Restart the backend server');
    console.log('4. The form fields will now be detected automatically!\n');

  } catch (error) {
    console.error('❌ Error converting PDF:', error.message);
    console.error(error.stack);
    process.exit(1);
  }
}

convertToFillable();

