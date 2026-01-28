# PDF Structure Fix Instructions

Your PDF has structural issues that prevent pdf-lib from working with it. Here are solutions:

## Quick Fix: Try Automatic Repair

Run this command to attempt automatic repair:

```bash
cd /Users/stallion/pdf-filler/backend
npm run fix-pdf
```

This will create a `fixed-template.pdf` file. If successful:
1. Replace your original PDF with the fixed version
2. Update the config to use `fixed-template.pdf`
3. Restart the backend server

## Manual Fix (Recommended)

If automatic repair doesn't work, manually fix the PDF:

### Option 1: Using Adobe Acrobat Pro

1. **Open your PDF in Adobe Acrobat Pro** (not Reader)
2. Go to **File → Save As Other → Optimized PDF**
3. Click **"OK"** to save with default optimization settings
4. Save as a new file (e.g., `fixed-template.pdf`)
5. Replace the original PDF with the fixed version
6. Update your config to use the new filename

### Option 2: Using Adobe Acrobat DC

1. Open PDF in Adobe Acrobat DC
2. Go to **File → Export To → PDF/X** or **PDF/A**
3. Choose a standard (PDF/X-1a or PDF/A-1b)
4. Save the file
5. Replace the original PDF

### Option 3: Online PDF Repair Tools

Use online tools like:
- SmallPDF Repair
- ILovePDF Repair
- PDF24 Repair

Upload your PDF, let it repair, and download the fixed version.

## After Fixing

1. Replace the PDF in `backend/templates/`
2. Restart the backend server
3. Test the form submission again

## Why This Happens

The PDF has internal structure issues (corrupted object references) that prevent pdf-lib from:
- Reading page information
- Embedding fonts
- Modifying the document

Re-saving the PDF in Acrobat rebuilds the internal structure, making it compatible with pdf-lib.

## Alternative: Use a Different PDF

If fixing doesn't work, consider:
1. Getting a fresh copy of the PDF from the source
2. Re-creating the PDF from the original document
3. Using a PDF conversion tool to convert to a simpler format

