# PDF Form Filler

A web application that allows users to fill out a form, which is then mapped to editable fields in a PDF template and sent via email using Postmark API.

## Project Structure

```
pdf-filler/
├── frontend/          # Angular application
│   └── src/
│       └── app/
│           ├── components/
│           │   └── pdf-form/    # Main form component
│           └── services/
│               └── pdf.service.ts
├── backend/           # Node.js/Express API
│   ├── src/
│   │   ├── routes/    # API routes
│   │   ├── services/  # PDF and email services
│   │   └── server.js  # Express server
│   └── templates/     # PDF template files
└── README.md
```

## Features

- Dynamic form generation based on PDF template fields
- Real-time form validation
- PDF form filling using pdf-lib
- Email delivery via Postmark API
- Modern, responsive UI

## Prerequisites

- Node.js (v18 or higher)
- npm or yarn
- Postmark account and Server Token
- Angular CLI (installed globally or via npx)

## Setup Instructions

### Backend Setup

1. Navigate to the backend directory:
   ```bash
   cd backend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Create a `.env` file in the backend directory:
   ```env
   PORT=3000
   POSTMARK_SERVER_TOKEN=your-postmark-server-token-here
   FROM_EMAIL=noreply@example.com
   CORS_ORIGIN=http://localhost:4200
   PDF_TEMPLATE_PATH=templates/2023 10 10  - Huge TNS (Pty) Ltd - Services Agreement - V6.0 (Final).pdf
   ```

4. Ensure your PDF template is in the `backend/templates/` directory.

5. Start the backend server:
   ```bash
   npm start
   ```

   Or for development with auto-reload:
   ```bash
   npm run dev
   ```

### Frontend Setup

1. Navigate to the frontend directory:
   ```bash
   cd frontend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the development server:
   ```bash
   npm start
   ```

   The application will be available at `http://localhost:4200`

## Usage

1. Start both the backend and frontend servers.
2. Open your browser and navigate to `http://localhost:4200`.
3. The form will automatically load fields from your PDF template.
4. Fill out the form fields.
5. Enter the recipient email address.
6. Click "Submit & Send PDF".
7. The filled PDF will be sent to the specified email address.

## API Endpoints

### GET `/api/fields`
Returns all form fields from the PDF template.

**Response:**
```json
{
  "success": true,
  "fields": {
    "textFields": ["field1", "field2"],
    "checkboxes": ["checkbox1"],
    "dropdowns": ["dropdown1"],
    "radioGroups": ["radio1"],
    "allFields": [...]
  }
}
```

### POST `/api/submit-form`
Submits form data, fills PDF, and sends email.

**Request Body:**
```json
{
  "formData": {
    "field1": "value1",
    "field2": "value2"
  },
  "recipientEmail": "recipient@example.com"
}
```

**Response:**
```json
{
  "success": true,
  "message": "PDF filled and emailed successfully",
  "emailResult": {
    "messageId": "...",
    "submittedAt": "..."
  }
}
```

## Configuration

### Postmark Setup

1. Sign up for a Postmark account at https://postmarkapp.com
2. Create a Server and get your Server Token
3. Add the token to your `.env` file as `POSTMARK_SERVER_TOKEN`
4. Verify your sender email address in Postmark

### PDF Template

- Place your PDF template in `backend/templates/`
- Update `PDF_TEMPLATE_PATH` in `.env` to match your file name
- The PDF should have editable form fields

## Development

### Extracting PDF Fields

To see what fields are available in your PDF:

```bash
cd backend
npm run extract-fields
```

This will output all form fields and save them to `templates/pdf-fields.json`.

## Troubleshooting

- **CORS errors**: Make sure `CORS_ORIGIN` in `.env` matches your frontend URL
- **PDF not found**: Verify the PDF file path in `.env` is correct
- **Email not sending**: Check your Postmark Server Token and sender email verification
- **Form fields not loading**: Ensure the backend server is running and accessible

## License

ISC

