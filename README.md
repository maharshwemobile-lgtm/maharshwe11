# Mahar Shwe Mobile Backend

This is the Node.js backend for the Mahar Shwe Mobile website that provides API endpoints for the frontend.

## Setup

1. Install dependencies:
   ```bash
   npm install
   ```

2. For Google Sheets integration, you need to set up Google Service Account credentials:
   - Go to Google Cloud Console
   - Create a service account
   - Enable Google Sheets API
   - Download the JSON key file
   - Share your Google Sheet with the service account email
   - Set the GOOGLE_APPLICATION_CREDENTIALS environment variable

3. Update the spreadsheet ID and sheet name in `server.js` if needed:
   ```javascript
   const SPREADSHEET_ID = 'your-spreadsheet-id';
   const SHEET_NAME = 'your-sheet-name';
   ```

## Running the Server

### Development
```bash
npm run dev
```

### Production
```bash
npm start
```

The server will run on port 3000 by default.

## API Endpoints

- `GET /api/voucher/:voucher` - Lookup repair status by voucher number
- `GET /api/liveRepairs` - Get list of currently repairing phones
- `GET /api/solutions` - Get repair solutions and tips
- `GET /api/currency` - Get live currency exchange rates
- `GET /api/health` - Health check endpoint

## Environment Variables

- `PORT` - Port to run the server on (default: 3000)
- `GOOGLE_APPLICATION_CREDENTIALS` - Path to Google Service Account JSON key file

## Notes

This implementation currently uses mock data since Google Sheets credentials are not configured. To use real data from Google Sheets, you need to:

1. Set up Google Service Account authentication
2. Uncomment and implement the Google Sheets code in each API endpoint
3. Replace the mock data returns with actual data from the sheets

The frontend expects this API to be available at `http://165.22.2.177:3000/api` as configured in `index.html`.