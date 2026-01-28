# Convert PDF to Fillable Form

This guide explains how to automatically convert your PDF into a fillable form with interactive form fields.

## Quick Start

1. **Configure field positions** in `backend/src/config/field-mapping.json`
   - Add all the fields you want with their coordinates (x, y)
   - Include width and height for text fields

2. **Run the conversion script**:
   ```bash
   cd /Users/stallion/pdf-filler/backend
   npm run convert-to-fillable
   ```

3. **Update the config** to use the new fillable PDF:
   - Edit `backend/src/config/config.js` or `.env`
   - Change `PDF_TEMPLATE_PATH` to `templates/fillable-template.pdf`

4. **Restart the backend server**

5. **Done!** The form fields will now be detected automatically.

## How It Works

The conversion script:
1. Loads your original PDF
2. Reads field definitions from `field-mapping.json`
3. Creates interactive form fields at the specified positions
4. Saves a new PDF (`fillable-template.pdf`) with form fields

## Field Mapping Format

Update `field-mapping.json` with complete field definitions:

```json
{
  "fields": [
    {
      "name": "companyName",
      "label": "Company Name",
      "type": "text",
      "x": 100,
      "y": 750,
      "width": 200,
      "height": 20,
      "page": 0
    },
    {
      "name": "agreed",
      "label": "I Agree",
      "type": "checkbox",
      "x": 100,
      "y": 200,
      "width": 15,
      "height": 15,
      "page": 0
    }
  ]
}
```

### Field Properties:
- **name**: Unique field identifier (used in form data)
- **label**: Human-readable label (optional, for reference)
- **type**: `"text"` or `"checkbox"`
- **x, y**: Position coordinates (from bottom-left)
- **width, height**: Field dimensions in points
- **page**: Page number (0-indexed)

## Finding Coordinates

Use one of these methods:

1. **HTML Coordinate Finder**: Open `backend/src/utils/coordinate-helper.html` in browser
2. **Adobe Acrobat**: Tools → Prepare Form → Click to add fields
3. **Trial and Error**: Start with approximate coordinates and adjust

## After Conversion

Once you have the fillable PDF:
- The system will automatically detect all form fields
- No manual coordinate mapping needed
- Form fields work like a normal PDF form
- Users can fill it in any PDF viewer

## Benefits

✅ **Automatic field detection** - No manual mapping needed  
✅ **Standard PDF form fields** - Works in any PDF viewer  
✅ **Better user experience** - Fields are properly defined  
✅ **Easier maintenance** - One-time setup, works forever  

## Troubleshooting

**Fields not appearing?**
- Check coordinates are correct
- Ensure page numbers are correct (0-indexed)
- Verify field dimensions are reasonable

**Fields in wrong position?**
- Adjust x, y coordinates in field-mapping.json
- Re-run the conversion script
- Check PDF page dimensions match your coordinates

**Want to add more fields?**
- Add new field definitions to field-mapping.json
- Re-run `npm run convert-to-fillable`
- Restart backend server

