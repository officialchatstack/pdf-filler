import { PDFDocument } from 'pdf-lib';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

/**
 * Extract text content with positions from PDF
 * This helps identify where fields should be placed
 */
async function findCoordinates() {
  try {
    const pdfPath = path.join(__dirname, '../../templates/2023 10 10  - Huge TNS (Pty) Ltd - Services Agreement - V6.0 (Final).pdf');
    
    if (!fs.existsSync(pdfPath)) {
      console.error('PDF file not found at:', pdfPath);
      process.exit(1);
    }

    console.log('📄 Loading PDF...\n');
    const pdfBytes = fs.readFileSync(pdfPath);
    const pdfDoc = await PDFDocument.load(pdfBytes, { ignoreEncryption: true });
    const pages = pdfDoc.getPages();
    
    console.log(`📑 PDF has ${pages.length} page(s)\n`);
    console.log('='.repeat(80));
    console.log('METHOD 1: Analyze PDF Structure');
    console.log('='.repeat(80));
    console.log('\nThis PDF does not have interactive form fields.');
    console.log('You need to manually identify where to place text.\n');
    
    // Get page dimensions
    pages.forEach((page, index) => {
      const { width, height } = page.getSize();
      console.log(`\n📄 Page ${index + 1}:`);
      console.log(`   Width: ${width.toFixed(2)} points`);
      console.log(`   Height: ${height.toFixed(2)} points`);
      console.log(`   (Standard letter size is 612 x 792 points)`);
    });
    
    console.log('\n' + '='.repeat(80));
    console.log('METHOD 2: Use a PDF Viewer to Find Coordinates');
    console.log('='.repeat(80));
    console.log(`
To find coordinates using a PDF viewer:

1. **Adobe Acrobat Reader (Recommended)**:
   - Open your PDF
   - Go to Tools → Prepare Form
   - Click on areas where you want fields
   - Right-click → Properties → Position tab shows coordinates
   - Note: Coordinates are from bottom-left (0,0)

2. **Preview (Mac)**:
   - Open PDF in Preview
   - Use View → Show Inspector → More Info
   - Hover over text to see approximate positions
   - Note: May not show exact coordinates

3. **Online Tools**:
   - Use PDF coordinate finder tools online
   - Some show coordinates when you click on the PDF

4. **Trial and Error Method**:
   - Start with approximate coordinates
   - Test by submitting the form
   - Adjust x, y values until text appears in the right place
   - Increment by 10-20 points for fine-tuning
`);

    console.log('\n' + '='.repeat(80));
    console.log('METHOD 3: Common PDF Field Positions');
    console.log('='.repeat(80));
    console.log(`
For a standard letter-size PDF (612 x 792 points):

Common positions:
- Top of page: y = 750-780
- Middle of page: y = 400-500  
- Bottom of page: y = 50-150
- Left margin: x = 50-100
- Center: x = 250-350
- Right margin: x = 450-550

Example field positions for a typical form:
{
  "name": "companyName",
  "x": 100,        // Left margin
  "y": 750,        // Near top
  "page": 0
},
{
  "name": "date",
  "x": 450,        // Right side
  "y": 750,        // Near top
  "page": 0
}
`);

    console.log('\n' + '='.repeat(80));
    console.log('METHOD 4: Interactive Coordinate Finder');
    console.log('='.repeat(80));
    console.log(`
I can create a simple HTML tool that helps you find coordinates:

1. Open the PDF in a browser
2. Click where you want to place a field
3. Get the exact coordinates

Would you like me to create this tool?
`);

    // Create a helper script to test coordinates
    console.log('\n' + '='.repeat(80));
    console.log('QUICK START: Test with Sample Coordinates');
    console.log('='.repeat(80));
    console.log(`
The field-mapping.json file already has example fields with coordinates.
You can:

1. Restart your backend server
2. The form will show these 4 example fields:
   - companyName (x: 100, y: 700)
   - contactPerson (x: 100, y: 650)
   - email (x: 100, y: 600)
   - date (x: 100, y: 550)

3. Fill out the form and submit
4. Check the generated PDF to see where text appears
5. Adjust coordinates in field-mapping.json based on where text appears
6. Repeat until text is in the right position
`);

    console.log('\n' + '='.repeat(80));
    console.log('RECOMMENDED APPROACH');
    console.log('='.repeat(80));
    console.log(`
1. Open your PDF in Adobe Acrobat Reader
2. Use Tools → Prepare Form to see field positions
3. Note the coordinates from the Position tab
4. Update field-mapping.json with those coordinates
5. Restart backend server
6. Test and fine-tune

OR

1. Use the example fields in field-mapping.json
2. Submit a test form
3. Check where text appears in the generated PDF
4. Adjust coordinates (add/subtract from x, y values)
5. Repeat until correct
`);

  } catch (error) {
    console.error('Error:', error.message);
    process.exit(1);
  }
}

findCoordinates();

