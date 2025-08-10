# SPY Performance Dashboard

An interactive dashboard for SPY (S&P 500) performance analysis and prediction with email signup functionality.

## 🚀 Live Demo

Visit the dashboard at: `https://yourusername.github.io/spy-dashboard`

## ✨ Features

- **Historical Data Analysis**: Monthly SPY returns from 2007-present
- **Prediction Tool**: Future value predictions based on historical averages
- **Market Analytics**: Statistical insights and performance metrics
- **Email Signup**: Stay updated with new features and insights
- **Responsive Design**: Works on desktop, tablet, and mobile

## 📈 Quick Start

1. Select a year and month in the Prediction Tool
2. View historical data in the table
3. Explore analytics for market insights
4. Sign up for updates to stay informed

## � Technology Stack

- **Frontend**: HTML5, CSS3, JavaScript (ES6+)
- **Deployment**: GitHub Pages
- **Storage**: LocalStorage for user preferences
- **Analytics**: Built-in tracking (extensible)

## 📊 Data Source

Historical SPY monthly returns data from 2007 to present, calculated with a base value of $140.

## 🔧 Development

### Local Development
```bash
# Clone the repository
git clone https://github.com/yourusername/spy-dashboard.git

# Navigate to project directory
cd spy-dashboard

# Start local server
python3 -m http.server 8000

# Open browser to http://localhost:8000
```

### Deployment to GitHub Pages

1. **Fork/Clone this repository**
2. **Enable GitHub Pages**:
   - Go to repository Settings
   - Scroll to "Pages" section
   - Select "Deploy from a branch"
   - Choose "main" branch and "/ (root)" folder
   - Click Save

3. **Your site will be live at**: `https://yourusername.github.io/spy-dashboard`

## � Email Signup Features

- **Smart Timing**: Shows after 10 seconds or on exit intent
- **Local Storage**: Remembers signup status
- **Privacy Focused**: No external services required
- **Mobile Responsive**: Works on all devices
- **Easy Integration**: Ready for email service integration

### Integrating with Email Services

To connect with email services like Mailchimp, ConvertKit, or others:

1. **Replace the form submission** in `assets/js/email-signup.js`
2. **Add your API endpoint** in the `handleSubmit` method
3. **Update the form action** if needed

Example for Mailchimp:
```javascript
// In handleSubmit method, replace the localStorage part with:
const response = await fetch('YOUR_MAILCHIMP_ENDPOINT', {
    method: 'POST',
    headers: {
        'Content-Type': 'application/json',
    },
    body: JSON.stringify({
        email_address: email,
        status: 'subscribed',
        merge_fields: {
            FNAME: name
        }
    })
});
```

## 📱 Progressive Web App Ready

The dashboard is optimized for:
- Fast loading
- Offline capability (with service worker)
- Mobile-first design
- SEO optimization

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📄 License

MIT License - feel free to use this project for personal or commercial purposes.

## ⚠️ Disclaimer

This tool is for educational purposes only and should not be used for investment decisions. Past performance does not guarantee future results.

## 🎯 Roadmap

- [ ] Real-time data integration
- [ ] Advanced prediction models
- [ ] User accounts and preferences
- [ ] Email newsletter automation
- [ ] Mobile app version
- [ ] API for developers

---

Built with ❤️ for the investment community. Stay informed, invest wisely!
