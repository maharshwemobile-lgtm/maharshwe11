const express = require('express');
const cors = require('cors');
const { GoogleSpreadsheet } = require('google-spreadsheet');
const fetch = require('node-fetch');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

// Google Sheets configuration
const SPREADSHEET_ID = '14EfYo_dMWQG0n4h6GKDerDz1bdFLKWafQKr67g8WWEE'; // From Apps Script
const SHEET_NAME = 'Mahar Shwe Mobile'; // Main sheet for Mahar Shwe

// Mock data for fallback
const mockLiveRepairs = [
  { voucher: "MS1234", model: "iPhone 12", owner: "Aung Aung", issue: "Screen broken", shop: "Mahar Shwe" },
  { voucher: "AC5678", model: "Samsung A52", owner: "Su Su", issue: "Battery drain", shop: "AC Mobile" },
  { voucher: "TL9012", model: "Xiaomi Note", owner: "Mg Mg", issue: "Camera not working", shop: "The Light" }
];

const mockSolutions = [
  { id: 1, title: "iPhone battery drain fix", model: "iPhone 12", content: "Calibrate battery and check background apps.", author: "KMA", date: "20/04/2026" },
  { id: 2, title: "Samsung water damage repair", model: "Samsung A52", content: "Use rice bag and avoid charging.", author: "Admin", date: "18/04/2026" }
];

// Voucher lookup endpoint
app.get('/api/voucher/:voucher', async (req, res) => {
  try {
    const voucher = req.params.voucher.toUpperCase().trim();
    
    // Try to get data from Google Sheets
    try {
      const doc = new GoogleSpreadsheet(SPREADSHEET_ID);
      // Note: In a real implementation, you would use service account credentials
      // For now, we'll fall back to mock data since we don't have credentials
      throw new Error('No credentials provided');
    } catch (sheetsError) {
      console.log('Using mock data for voucher lookup:', sheetsError.message);
      
      // Mock voucher data
      if (voucher === 'MS1234') {
        return res.json({
          found: true,
          voucher: 'MS1234',
          customer: 'Aung Aung',
          model: 'iPhone 12',
          issue: 'Screen broken',
          shop: 'Mahar Shwe Mobile',
          status: 'ပြင်ပြီး ✅',
          cost: 45000
        });
      }
      
      return res.json({ found: false });
    }
  } catch (error) {
    console.error('Error in voucher lookup:', error);
    res.status(500).json({ error: true, message: 'Internal server error' });
  }
});

// Live repairs endpoint
app.get('/api/liveRepairs', async (req, res) => {
  try {
    // Try to get data from Google Sheets
    try {
      const doc = new GoogleSpreadsheet(SPREADSHEET_ID);
      // Note: In a real implementation, you would use service account credentials
      // For now, we'll fall back to mock data since we don't have credentials
      throw new Error('No credentials provided');
    } catch (sheetsError) {
      console.log('Using mock data for live repairs:', sheetsError.message);
      return res.json(mockLiveRepairs);
    }
  } catch (error) {
    console.error('Error in live repairs:', error);
    res.status(500).json({ error: true, message: 'Internal server error' });
  }
});

// Solutions endpoint
app.get('/api/solutions', async (req, res) => {
  try {
    // Try to get data from Google Sheets
    try {
      const doc = new GoogleSpreadsheet(SPREADSHEET_ID);
      // Note: In a real implementation, you would use service account credentials
      // For now, we'll fall back to mock data since we don't have credentials
      throw new Error('No credentials provided');
    } catch (sheetsError) {
      console.log('Using mock data for solutions:', sheetsError.message);
      return res.json(mockSolutions);
    }
  } catch (error) {
    console.error('Error in solutions:', error);
    res.status(500).json({ error: true, message: 'Internal server error' });
  }
});

// Currency endpoint
app.get('/api/currency', async (req, res) => {
  try {
    // Try to get live currency data
    try {
      const response = await fetch('https://api.exchangerate-api.com/v4/latest/USD');
      const data = await response.json();
      
      if (data && data.rates) {
        const rates = [
          { code: "USD", rate: data.rates.MMK, change: "—" },
          { code: "THB", rate: data.rates.MMK / data.rates.THB, change: "—" },
          { code: "SGD", rate: data.rates.MMK / data.rates.SGD, change: "—" }
        ];
        return res.json(rates);
      }
      throw new Error('Invalid response from currency API');
    } catch (apiError) {
      console.log('Using mock data for currency:', apiError.message);
      // Fallback mock data
      const mockRates = [
        { code: "USD", rate: 3520, change: "+0.5%" },
        { code: "THB", rate: 98.5, change: "-0.2%" },
        { code: "SGD", rate: 2610, change: "+0.1%" }
      ];
      return res.json(mockRates);
    }
  } catch (error) {
    console.error('Error in currency:', error);
    res.status(500).json({ error: true, message: 'Internal server error' });
  }
});

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

module.exports = app;