# Converting XFA Forms to AcroForm

Your PDF is fillable in Acrobat because it uses **XFA (XML Forms Architecture)** forms. However, `pdf-lib` (the library we're using) **does NOT support XFA forms** - it only supports **AcroForm** (standard PDF forms).

## The Problem

- ✅ Your PDF has form fields (XFA format)
- ❌ pdf-lib can't read/write XFA forms
- ✅ pdf-lib can read/write AcroForm forms

## Solution: Convert XFA to AcroForm

### Method 1: Using Adobe Acrobat Pro (Recommended)

1. **Open your PDF in Adobe Acrobat Pro** (not just Reader)
2. Go to **Tools → Prepare Form**
3. Click **"More"** (three dots) in the toolbar
4. Select **"Convert XFA Form to AcroForm"**
5. Save the converted PDF
6. Use the converted PDF in your application

### Method 2: Using Adobe Acrobat DC

1. Open PDF in Adobe Acrobat DC
2. Go to **Tools → Prepare Form**
3. If you see "This document contains an XFA form", click **"Convert to AcroForm"**
4. Save the converted PDF

### Method 3: Re-save in Acrobat

Sometimes simply:
1. Opening in Acrobat Pro
2. Going to **File → Save As Other → Optimized PDF**
3. Or **File → Export To → PDF/X** or **PDF/A**
4. Can convert XFA to AcroForm

## After Conversion

1. Replace your PDF template with the converted version
2. Restart the backend server
3. The form fields should now be detected automatically!

## Verify Conversion

After converting, you can verify it worked:

```bash
cd /Users/stallion/pdf-filler/backend
npm run extract-fields
```

If you see fields listed, the conversion worked!

## Alternative: Use a Different Library

If you can't convert the PDF, we could switch to a library that supports XFA:
- **pdfjs-dist** (Mozilla's PDF.js) - can read XFA but filling is complex
- **hummus-recipe** - has some XFA support
- **pdftk** (command-line tool) - can handle XFA

But converting to AcroForm is the easiest solution.

