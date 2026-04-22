# Deployment Instructions for VPS

## Prerequisites
- Access to your VPS via SSH
- Root or sudo privileges
- Ubuntu/Debian-based system (commands may vary for other distributions)

## Step 1: Install Node.js
If Node.js is not already installed on your VPS:

```bash
# Update package list
sudo apt update

# Install Node.js and npm using NodeSource (for LTS version)
curl -fsSL https://deb.nodesource.com/setup_lts.x | sudo -E bash -
sudo apt-get install -y nodejs

# Verify installation
node --version
npm --version
```

## Step 2: Deploy the Application
1. Copy the application files to your VPS:
   ```bash
   # From your local machine, upload the contents of this directory to /var/www/api
   # You can use scp, rsync, or FTP
   scp -r * username@your_vps_ip:/var/www/api/
   ```

2. Navigate to the application directory:
   ```bash
   cd /var/www/api
   ```

3. Install dependencies:
   ```bash
   npm install
   ```

## Step 3: Configure Environment (Optional)
Create a `.env` file if needed (optional):
```bash
PORT=80
# For Google Sheets integration (if you want to use real data):
# GOOGLE_APPLICATION_CREDENTIALS=/path/to/your/service-account-key.json
```

## Step 4: Start the Application
### Option 1: Run directly (for testing)
```bash
# To run on port 3000
npm start

# To run on port 80 (requires sudo)
sudo PORT=80 npm start
```

### Option 2: Run as a service (recommended for production)
1. Create a systemd service file:
   ```bash
   sudo tee /etc/systemd/system/maharshwe.service > /dev/null <<EOF
[Unit]
Description=Mahar Shwe Mobile Backend
After=network.target

[Service]
Type=simple
User=www-data
WorkingDirectory=/var/www/api
ExecStart=/usr/bin/npm start
Restart=on-failure
Environment=PORT=80
# Environment=GOOGLE_APPLICATION_CREDENTIALS=/path/to/key.json

[Install]
WantedBy=multi-user.target
EOF
```

2. Enable and start the service:
   ```bash
   sudo systemctl daemon-reload
   sudo systemctl enable maharshwe.service
   sudo systemctl start maharshwe.service
   ```

3. Check service status:
   ```bash
   sudo systemctl status maharshwe.service
   ```

## Step 5: Configure Nginx as Reverse Proxy (Recommended)
Instead of running Node.js directly on port 80, you can use Nginx as a reverse proxy:

1. Install Nginx:
   ```bash
   sudo apt install nginx
   ```

2. Create a configuration file:
   ```bash
   sudo tee /etc/nginx/sites-available/maharshwe > /dev/null <<EOF
server {
    listen 80;
    server_name your_domain_or_IP;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
EOF
```

3. Enable the site and restart Nginx:
   ```bash
   sudo ln -s /etc/nginx/sites-available/maharshwe /etc/nginx/sites-enabled/
   sudo nginx -t
   sudo systemctl restart nginx
   ```

4. Update your systemd service to run on port 3000 (remove the PORT=80 environment variable).

## Step 6: Set Up Google Sheets Integration (Optional)
To use real data from Google Sheets instead of mock data:

1. Create a Google Service Account:
   - Go to Google Cloud Console
   - Create a service account
   - Download the JSON key file
   - Share your Google Sheet with the service account email

2. Place the key file on your VPS (e.g., `/var/www/api/key.json`)

3. Update the `.env` file:
   ```bash
   GOOGLE_APPLICATION_CREDENTIALS=/var/www/api/key.json
   ```

4. Modify `server.js` to use the credentials:
   ```javascript
   // In each API endpoint, uncomment the Google Sheets code:
   const doc = new GoogleSpreadsheet(SPREADSHEET_ID);
   await doc.useServiceAccountAuth(require('./key.json'));
   await doc.loadInfo();
   // ... rest of the code to get sheet data
   ```

## Step 7: Verify the Deployment
Test the API endpoints:
```bash
curl http://localhost/api/health
curl http://localhost/api/voucher/MS1234
curl http://localhost/api/liveRepairs
```

## Troubleshooting
- Check logs: `sudo journalctl -u maharshwe.service -f`
- Check port availability: `sudo netstat -tulpn | grep :80`
- Check Node.js process: `ps aux | grep node`

## Security Considerations
- Keep your VPS updated: `sudo apt update && sudo apt upgrade`
- Consider setting up a firewall (ufw)
- Regularly update npm packages: `npm update`
- Never commit your service account key to version control