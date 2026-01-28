import { PDFDocument } from 'pdf-lib';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

/**
 * Attempt to fix PDF structure by re-saving it
 * This can sometimes resolve structural issues that prevent font embedding
 */
async function fixPdfStructure() {
  try {
    const inputPath = path.join(__dirname, '../../templates/2023 10 10  - Huge TNS (Pty) Ltd - Services Agreement - V6.0 (Final).pdf');
    const outputPath = path.join(__dirname, '../../templates/fixed-template.pdf');
    
    if (!fs.existsSync(inputPath)) {
      console.error('PDF file not found');
      process.exit(1);
    }

    console.log('📄 Loading PDF...');
    const pdfBytes = fs.readFileSync(inputPath);
    
    console.log('🔧 Attempting to fix PDF structure...');
    const pdfDoc = await PDFDocument.load(pdfBytes, { 
      ignoreEncryption: true,
      parseSpeed: 1, // Slower but more thorough parsing
      throwOnInvalidBytes: false // Don't throw on invalid bytes
    });
    
    // Try to access pages to verify structure
    try {
      const pages = pdfDoc.getPages();
      console.log(`✓ PDF loaded successfully with ${pages.length} page(s)`);
    } catch (e) {
      console.error('✗ PDF structure is too corrupted to fix automatically');
      console.error('Error:', e.message);
      console.log('\n💡 Recommendations:');
      console.log('1. Open PDF in Adobe Acrobat Pro');
      console.log('2. Go to File → Save As Other → Optimized PDF');
      console.log('3. Or use File → Export To → PDF/X or PDF/A');
      console.log('4. Replace the original PDF with the optimized version');
      process.exit(1);
    }
    
    // Re-save the PDF (this can fix some structural issues)
    console.log('💾 Re-saving PDF...');
    const fixedBytes = await pdfDoc.save();
    fs.writeFileSync(outputPath, fixedBytes);
    
    console.log(`\n✅ Fixed PDF saved to: ${outputPath}`);
    console.log('\n📝 Next steps:');
    console.log('1. Test the fixed PDF');
    console.log('2. If it works, replace the original PDF with the fixed version');
    console.log('3. Update config to use "fixed-template.pdf"');
    
  } catch (error) {
    console.error('❌ Error fixing PDF:', error.message);
    console.error('\nThe PDF structure is too corrupted for automatic fixing.');
    console.log('\n💡 Manual fix required:');
    console.log('1. Open PDF in Adobe Acrobat Pro');
    console.log('2. File → Save As Other → Optimized PDF');
    console.log('3. Or use a PDF repair tool');
    process.exit(1);
  }
}

fixPdfStructure();

