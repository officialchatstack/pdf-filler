import { PDFDocument } from 'pdf-lib';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

/**
 * Detect what type of form fields the PDF uses
 * Some PDFs use XFA (XML Forms Architecture) which pdf-lib doesn't support
 */
async function detectFormType() {
  try {
    const pdfPath = path.join(__dirname, '../../templates/2023 10 10  - Huge TNS (Pty) Ltd - Services Agreement - V6.0 (Final).pdf');
    
    if (!fs.existsSync(pdfPath)) {
      console.error('PDF file not found at:', pdfPath);
      process.exit(1);
    }

    console.log('📄 Analyzing PDF form structure...\n');
    const pdfBytes = fs.readFileSync(pdfPath);
    
    // Check for XFA forms in raw PDF bytes
    const pdfString = pdfBytes.toString('binary');
    const hasXFA = pdfString.includes('/XFA') || pdfString.includes('xfa:');
    
    console.log('🔍 Form Detection Results:');
    console.log('='.repeat(60));
    console.log(`XFA Forms Detected: ${hasXFA ? 'YES ⚠️' : 'NO'}`);
    
    if (hasXFA) {
      console.log('\n⚠️  This PDF uses XFA (XML Forms Architecture) forms.');
      console.log('pdf-lib does NOT support XFA forms.');
      console.log('\nSolutions:');
      console.log('1. Use Adobe Acrobat to convert XFA to AcroForm');
      console.log('2. Use a different PDF library that supports XFA');
      console.log('3. Use text overlay method (current implementation)');
    }
    
    // Try to load with pdf-lib
    try {
      const pdfDoc = await PDFDocument.load(pdfBytes, { ignoreEncryption: true });
      const form = pdfDoc.getForm();
      const fields = form.getFields();
      
      console.log(`\n📋 pdf-lib Detection:`);
      console.log(`   Form object exists: ${form ? 'YES' : 'NO'}`);
      console.log(`   Fields found: ${fields.length}`);
      
      if (fields.length > 0) {
        console.log('\n✅ Interactive form fields detected!');
        console.log('\nFields:');
        fields.forEach((field, index) => {
          console.log(`  ${index + 1}. ${field.getName()} (${field.constructor.name})`);
        });
      } else {
        console.log('\n❌ No fields detected by pdf-lib');
        if (hasXFA) {
          console.log('   This is likely because the PDF uses XFA forms.');
        } else {
          console.log('   The PDF may have form fields in a different format.');
        }
      }
    } catch (error) {
      console.error('\n❌ Error loading PDF:', error.message);
    }
    
    // Check PDF structure
    console.log('\n📊 PDF Structure Analysis:');
    console.log('='.repeat(60));
    
    // Look for form-related keywords
    const formKeywords = {
      '/AcroForm': 'AcroForm (Standard PDF forms)',
      '/XFA': 'XFA (XML Forms Architecture)',
      '/Fields': 'Fields array',
      '/NeedAppearances': 'NeedAppearances flag',
      '/SigFlags': 'Signature flags'
    };
    
    console.log('\nForm-related structures found:');
    let foundAny = false;
    for (const [keyword, description] of Object.entries(formKeywords)) {
      if (pdfString.includes(keyword)) {
        console.log(`  ✓ ${description}`);
        foundAny = true;
      }
    }
    
    if (!foundAny) {
      console.log('  (No standard form structures detected)');
    }
    
    console.log('\n' + '='.repeat(60));
    console.log('💡 Recommendations:');
    console.log('='.repeat(60));
    
    if (hasXFA) {
      console.log(`
1. Convert XFA to AcroForm using Adobe Acrobat:
   - Open PDF in Adobe Acrobat Pro
   - Go to Tools → Prepare Form
   - Click "More" → "Convert XFA Form to AcroForm"
   - Save the converted PDF
   - Use the converted PDF in your application

2. Alternative: Use a library that supports XFA
   - pdfjs-dist (Mozilla's PDF.js) can read XFA
   - But filling XFA forms is complex

3. Current workaround: Text overlay method
   - We're using this now
   - Works but requires manual coordinate mapping
      `);
    } else {
      console.log(`
The PDF appears to have form fields, but pdf-lib isn't detecting them.
This could be because:

1. Fields are in a non-standard format
2. PDF structure is corrupted
3. Fields are embedded differently

Try:
- Opening in Adobe Acrobat and re-saving
- Using "Save As" to create a fresh copy
- Checking if fields are actually interactive in Acrobat
      `);
    }
    
  } catch (error) {
    console.error('Error:', error.message);
    process.exit(1);
  }
}

detectFormType();

