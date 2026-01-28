# PDF Field Mapping Guide

Your PDF doesn't have interactive form fields, so we need to use manual field mapping with text overlay.

## How to Configure Field Mapping

1. **Open your PDF** in a PDF viewer (Adobe Reader, Preview, etc.)

2. **Identify the fields** you want to fill and note their approximate positions

3. **Edit `backend/src/config/field-mapping.json`** with your field definitions:

```json
{
  "fields": [
    {
      "name": "companyName",
      "label": "Company Name",
      "type": "text",
      "x": 100,
      "y": 700,
      "page": 0,
      "fontSize": 12
    },
    {
      "name": "date",
      "label": "Date",
      "type": "text",
      "x": 400,
      "y": 700,
      "page": 0,
      "fontSize": 12
    }
  ]
}
```

## Understanding PDF Coordinates

- **Origin (0,0)** is at the **bottom-left** corner of the page
- **X** increases going **right**
- **Y** increases going **up**
- **Page numbers** start at **0** (first page = 0, second page = 1, etc.)

## Finding Coordinates

### Option 1: Use a PDF Tool
- Use tools like `pdfinfo` or PDF viewers with coordinate display
- Some PDF editors show coordinates when you hover over text

### Option 2: Trial and Error
1. Start with approximate coordinates
2. Submit the form and check the generated PDF
3. Adjust coordinates as needed

### Option 3: Use PDF Form Field Inspector
If your PDF was created from a form, you might be able to:
1. Open it in Adobe Acrobat
2. Use "Prepare Form" tool to see field positions
3. Note the coordinates

## Field Types

- **text**: Regular text input
- **checkbox**: Boolean field (draws a checkmark when true)

## Example Configuration

For a typical form with company name, date, and signature:

```json
{
  "fields": [
    {
      "name": "companyName",
      "label": "Company Name",
      "type": "text",
      "x": 100,
      "y": 750,
      "page": 0,
      "fontSize": 12
    },
    {
      "name": "signatureDate",
      "label": "Date",
      "type": "text",
      "x": 400,
      "y": 750,
      "page": 0,
      "fontSize": 12
    },
    {
      "name": "agreed",
      "label": "I Agree",
      "type": "checkbox",
      "x": 100,
      "y": 200,
      "page": 0,
      "fontSize": 14
    }
  ]
}
```

## After Configuration

1. Save the `field-mapping.json` file
2. Restart the backend server
3. Refresh the frontend - the form fields should now appear!

## Tips

- Start with one field to test coordinates
- Use consistent font sizes for readability
- Leave enough space between fields
- Test with different text lengths to ensure it fits

