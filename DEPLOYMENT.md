# 🚀 Deployment Guide

This guide covers how to deploy the Tic Tac Toe game to various hosting platforms.

## 📋 Pre-deployment Checklist

- [ ] All tests passing (`npm run test:run`)
- [ ] Production build successful (`npm run build`)
- [ ] Type checking passes (`npm run type-check`)
- [ ] Bundle size optimized (check `dist/` folder)
- [ ] Meta tags and favicon configured
- [ ] README.md updated with current information

## 🌐 Deployment Options

### 1. Netlify (Recommended)

**Quick Deploy:**
1. Build the project: `npm run build`
2. Drag and drop the `dist` folder to [Netlify Drop](https://app.netlify.com/drop)

**Git Integration:**
1. Connect your repository to Netlify
2. Set build command: `npm run build`
3. Set publish directory: `dist`
4. Deploy automatically on git push

### 2. Vercel

1. Install Vercel CLI: `npm i -g vercel`
2. Run `vercel` in project directory
3. Follow the prompts
4. Automatic deployments on git push

### 3. GitHub Pages

1. Install gh-pages: `npm install --save-dev gh-pages`
2. Add to package.json scripts:
   ```json
   "deploy": "gh-pages -d dist"
   ```
3. Build and deploy:
   ```bash
   npm run build
   npm run deploy
   ```

### 4. Firebase Hosting

1. Install Firebase CLI: `npm install -g firebase-tools`
2. Initialize Firebase: `firebase init hosting`
3. Set public directory to `dist`
4. Build and deploy:
   ```bash
   npm run build
   firebase deploy
   ```

### 5. AWS S3 + CloudFront

1. Build the project: `npm run build`
2. Upload `dist` contents to S3 bucket
3. Configure S3 for static website hosting
4. Set up CloudFront distribution (optional, for CDN)

## ⚙️ Build Configuration

### Environment Variables

No environment variables are required for basic deployment.

### Build Optimization

The production build includes:
- **Code Splitting**: Vendor libraries separated from app code
- **Minification**: JavaScript and CSS minified with Terser
- **Tree Shaking**: Unused code eliminated
- **Asset Optimization**: Images and fonts optimized
- **Gzip Compression**: Assets compressed for faster loading

### Bundle Analysis

To analyze bundle size:
```bash
npm run build:analyze
```

## 🔧 Platform-Specific Configuration

### Netlify

Create `netlify.toml`:
```toml
[build]
  publish = "dist"
  command = "npm run build"

[[redirects]]
  from = "/*"
  to = "/index.html"
  status = 200
```

### Vercel

Create `vercel.json`:
```json
{
  "buildCommand": "npm run build",
  "outputDirectory": "dist",
  "routes": [
    { "handle": "filesystem" },
    { "src": "/(.*)", "dest": "/index.html" }
  ]
}
```

### Apache (.htaccess)

For Apache servers, create `.htaccess` in `dist`:
```apache
Options -MultiViews
RewriteEngine On
RewriteCond %{REQUEST_FILENAME} !-f
RewriteRule ^ index.html [QSA,L]
```

### Nginx

Nginx configuration:
```nginx
location / {
  try_files $uri $uri/ /index.html;
}
```

## 📊 Performance Optimization

### Lighthouse Scores Target

- **Performance**: 90+
- **Accessibility**: 95+
- **Best Practices**: 90+
- **SEO**: 90+

### Optimization Features

- Lazy loading for non-critical resources
- Efficient CSS and JavaScript bundling
- Optimized images and icons
- Service worker ready (PWA capabilities)
- Proper caching headers

## 🔍 Post-Deployment Testing

After deployment, verify:

1. **Functionality**
   - [ ] Game loads correctly
   - [ ] All interactions work (clicking cells, buttons)
   - [ ] AI makes moves properly
   - [ ] Score tracking persists

2. **Performance**
   - [ ] Fast initial load (< 3 seconds)
   - [ ] Smooth animations
   - [ ] Responsive on all devices

3. **SEO & Meta Tags**
   - [ ] Proper title and description
   - [ ] Open Graph tags working
   - [ ] Favicon displays correctly

4. **Accessibility**
   - [ ] Keyboard navigation works
   - [ ] Screen reader compatibility
   - [ ] Proper contrast ratios

## 🐛 Troubleshooting

### Common Issues

**Build Fails:**
- Check Node.js version (16+)
- Clear node_modules and reinstall
- Check for TypeScript errors

**Assets Not Loading:**
- Verify base URL configuration
- Check file paths in build output
- Ensure proper MIME types

**Routing Issues:**
- Configure server for SPA routing
- Add proper redirects/rewrites
- Check .htaccess or server config

### Debug Commands

```bash
# Check build output
npm run build && ls -la dist/

# Test production build locally
npm run preview

# Check for TypeScript errors
npm run type-check

# Run all tests
npm run test:run
```

## 📈 Monitoring

Consider adding:
- Google Analytics for usage tracking
- Error monitoring (Sentry, LogRocket)
- Performance monitoring (Web Vitals)
- Uptime monitoring

## 🔄 Continuous Deployment

Set up automatic deployments:
1. Connect repository to hosting platform
2. Configure build settings
3. Enable automatic deployments on push
4. Set up branch protection rules
5. Add deployment status checks

---

**Happy Deploying! 🚀**