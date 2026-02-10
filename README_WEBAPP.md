# 🌍 Clean-Sweep Web Application

A fully responsive web application for waste management and community reporting. Built with React, TypeScript, and Vite.

## ✨ Features

### 📸 Photo Capture
- **Desktop**: Direct webcam access for taking photos
- **Mobile**: Native camera integration
- **Gallery**: Upload existing photos from device

### 🤖 AI-Powered Detection
- Automatic waste type detection from photos
- Smart categorization suggestions
- Real-time image analysis

### 📍 Location Services
- GPS-based location capture
- Manual location entry
- Coordinates display

### 📱 Progressive Web App (PWA)
- Install as app on mobile/desktop
- Offline support with service worker
- "Add to Home Screen" capability
- App-like experience

### 🎨 Responsive Design
- Mobile-first approach
- Tablet-optimized layouts
- Desktop-friendly interface
- Adaptive components

## 🚀 Getting Started

### Prerequisites
- Node.js 18+ installed
- npm or yarn package manager

### Installation

```bash
# Clone or navigate to project directory
cd "Clean-Sweep Mobile App Wire_frame"

# Install dependencies
npm install

# Start development server
npm run dev
```

The app will open at `http://localhost:3000`

## 📦 Build for Production

```bash
# Create optimized production build
npm run build

# Output will be in dist/ folder
```

## 🧪 Preview Production Build

```bash
# Build first
npm run build

# Preview the production build
npm run preview

# Opens at http://localhost:4173
```

## 🌐 Deployment Options

### Quick Deploy to Vercel (Recommended)
1. Push code to GitHub
2. Import project at [vercel.com](https://vercel.com)
3. Auto-deploys on every commit

### Deploy to Netlify
1. Connect GitHub repo at [netlify.com](https://netlify.com)
2. Build command: `npm run build`
3. Publish directory: `dist`

### Other Platforms
- **GitHub Pages**: Use `gh-pages` package
- **Firebase**: Use Firebase Hosting
- **AWS S3**: Static website hosting
- **Azure Static Web Apps**: GitHub integration

See [DEPLOYMENT.md](./DEPLOYMENT.md) for detailed instructions.

## 📂 Project Structure

```
Clean-Sweep Mobile App Wire_frame/
├── public/              # Static assets
│   ├── manifest.json    # PWA manifest
│   └── sw.js           # Service worker
├── src/
│   ├── components/     # React components
│   │   ├── ReportScreen.tsx    # Photo capture & reporting
│   │   ├── DashboardScreen.tsx # User dashboard
│   │   ├── HomeScreen.tsx      # Landing page
│   │   └── ...
│   ├── styles/         # Global styles
│   ├── App.tsx         # Main app component
│   └── main.tsx        # Entry point
├── index.html          # HTML template
├── vite.config.ts      # Vite configuration
├── package.json        # Dependencies
└── README.md           # This file
```

## 🛠️ Technologies Used

- **Framework**: React 18.3
- **Build Tool**: Vite 6.3
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **UI Components**: Radix UI
- **Icons**: Lucide React
- **Charts**: Recharts

## 🔧 Configuration

### Environment Variables

Create a `.env` file:

```env
VITE_API_URL=https://your-api-url.com
VITE_API_KEY=your_api_key_here
VITE_ENV=production
```

### PWA Configuration

Edit `public/manifest.json` to customize:
- App name and description
- Theme colors
- Icons
- Display mode

## 📱 Camera Support

### Desktop/Laptop
- Uses `navigator.mediaDevices.getUserMedia()`
- Requires HTTPS in production
- Supports all modern browsers

### Mobile
- Native camera integration
- Rear camera preferred for waste photos
- Falls back to file picker if camera unavailable

### Permissions Required
- Camera access
- Geolocation (optional)
- Storage (for offline mode)

## 🌐 Browser Support

| Browser | Version |
|---------|---------|
| Chrome | 90+ |
| Edge | 90+ |
| Firefox | 88+ |
| Safari | 14+ |
| Mobile Safari | iOS 12+ |
| Chrome Android | Latest |

## 🔒 Security Notes

⚠️ **Before Production Deployment:**

1. **Replace Demo Data**: Connect to real backend APIs
2. **Add Authentication**: Implement user login/signup
3. **Enable HTTPS**: Required for camera and geolocation
4. **Set up CORS**: Configure API CORS policies
5. **Add Rate Limiting**: Prevent API abuse
6. **Input Validation**: Sanitize all user inputs
7. **Environment Variables**: Never commit API keys

## 📊 Performance

- **Lighthouse Score**: 95+ (optimized build)
- **Code Splitting**: Automatic chunk splitting
- **Tree Shaking**: Removes unused code
- **Asset Optimization**: Images and fonts optimized
- **Lazy Loading**: Components loaded on demand

## 🐛 Common Issues

### Camera Not Working
- Ensure HTTPS (required for camera API)
- Check browser permissions
- Try different browser

### Build Fails
- Delete `node_modules` and reinstall
- Clear npm cache: `npm cache clean --force`
- Update Node.js to latest LTS

### Port Already in Use
- Change port in `vite.config.ts`
- Or kill process using port 3000

## 📞 Support

- [Documentation](./DEPLOYMENT.md)
- [Vite Docs](https://vitejs.dev)
- [React Docs](https://react.dev)

## 📄 License

This project is for educational/demonstration purposes.

---

**Made with ❤️ for cleaner communities**
