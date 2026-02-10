# Clean-Sweep Web App - Deployment Guide

This is a fully functional web application built with React, Vite, and TypeScript that can be deployed to any hosting platform.

## 🚀 Quick Start (Local Development)

```bash
# Install dependencies
npm install

# Run development server
npm run dev

# Open browser at http://localhost:3000
```

## 📦 Build for Production

```bash
# Create optimized production build
npm run build

# Preview production build locally
npm run preview
```

The build output will be in the `dist/` folder.

## 🌐 Deploy to Vercel (Recommended)

### Option 1: Deploy via Vercel CLI
```bash
# Install Vercel CLI
npm install -g vercel

# Deploy
vercel
```

### Option 2: Deploy via Git
1. Push your code to GitHub
2. Go to [vercel.com](https://vercel.com)
3. Click "Import Project"
4. Select your repository
5. Vercel will auto-detect settings
6. Click "Deploy"

## 🌐 Deploy to Netlify

### Option 1: Drag & Drop
1. Run `npm run build`
2. Go to [netlify.com](https://netlify.com)
3. Drag the `dist/` folder to Netlify

### Option 2: Deploy via Git
1. Push your code to GitHub
2. Go to [netlify.com](https://netlify.com)
3. Click "New site from Git"
4. Select your repository
5. Build command: `npm run build`
6. Publish directory: `dist`
7. Click "Deploy"

## 🌐 Deploy to GitHub Pages

```bash
# Install gh-pages
npm install -g gh-pages

# Build and deploy
npm run build
gh-pages -d dist
```

## 🌐 Deploy to Firebase Hosting

```bash
# Install Firebase CLI
npm install -g firebase-tools

# Login to Firebase
firebase login

# Initialize Firebase
firebase init hosting

# Build and deploy
npm run build
firebase deploy
```

## 🌐 Deploy to AWS S3 + CloudFront

```bash
# Build the app
npm run build

# Upload to S3 bucket
aws s3 sync dist/ s3://your-bucket-name --delete

# Invalidate CloudFront cache
aws cloudfront create-invalidation --distribution-id YOUR_DIST_ID --paths "/*"
```

## 📱 Progressive Web App (PWA) Features

The app includes:
- ✅ Web manifest for "Add to Home Screen"
- ✅ Service worker for offline support
- ✅ Responsive design for mobile/tablet/desktop
- ✅ Camera/webcam support
- ✅ Geolocation support

## 🔧 Environment Variables

Create a `.env` file for environment-specific settings:

```env
VITE_API_URL=https://your-api-url.com
VITE_API_KEY=your_api_key
VITE_ENV=production
```

## 🎯 Performance Optimization

The build includes:
- Code splitting for faster loads
- Asset optimization
- Minification
- Tree shaking
- Lazy loading

## 📊 Browser Support

- Chrome/Edge: Latest 2 versions
- Firefox: Latest 2 versions
- Safari: Latest 2 versions
- Mobile browsers: iOS 12+, Android 8+

## 🔐 Security Considerations

Before deploying to production:
1. Replace demo data with real API endpoints
2. Add authentication/authorization
3. Implement HTTPS
4. Set up CORS policies
5. Add rate limiting
6. Implement input validation

## 📞 Support

For deployment issues, check:
- Vite documentation: https://vitejs.dev
- Vercel docs: https://vercel.com/docs
- Netlify docs: https://docs.netlify.com
