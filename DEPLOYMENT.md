# Deployment Guide

This guide will help you deploy the Document Signature App to production.

## Prerequisites

- MongoDB Atlas account (free tier available)
- Vercel account (for frontend)
- Render or Railway account (for backend)

## Step 1: Setup MongoDB Atlas

1. Go to https://www.mongodb.com/cloud/atlas/register
2. Create a free account and cluster
3. Click "Connect" → "Connect your application"
4. Copy the connection string
5. In "Network Access", add `0.0.0.0/0` to allow all IPs (or specific IPs)
6. In "Database Access", create a database user with read/write permissions

## Step 2: Deploy Backend (Render)

### Option A: Using Render Dashboard

1. Go to https://render.com and sign up
2. Click "New +" → "Web Service"
3. Connect your GitHub repository
4. Configure:
   - **Name**: document-signature-backend
   - **Root Directory**: `server`
   - **Environment**: Node
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`
5. Add Environment Variables:
   - `MONGODB_URI`: Your MongoDB Atlas connection string
   - `JWT_SECRET`: Generate a random 64-character string
   - `JWT_EXPIRE`: 7d
   - `NODE_ENV`: production
   - `CLIENT_URL`: Your Vercel frontend URL (add after frontend deployment)
6. Click "Create Web Service"
7. Copy the backend URL (e.g., https://your-app.onrender.com)

### Option B: Using Railway

1. Go to https://railway.app and sign up
2. Click "New Project" → "Deploy from GitHub repo"
3. Select your repository
4. Add a new service for the backend
5. Set root directory to `server`
6. Add the same environment variables as above
7. Deploy

## Step 3: Deploy Frontend (Vercel)

1. Go to https://vercel.com and sign up
2. Click "Add New" → "Project"
3. Import your GitHub repository
4. Configure:
   - **Framework Preset**: Vite
   - **Root Directory**: `client`
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
5. Add Environment Variable:
   - `VITE_API_URL`: Your backend URL from Render/Railway
6. Click "Deploy"
7. Copy your frontend URL

## Step 4: Update Backend with Frontend URL

1. Go back to your backend deployment (Render/Railway)
2. Update the `CLIENT_URL` environment variable with your Vercel URL
3. Redeploy the backend

## Step 5: Update Frontend API Calls

If you're using environment variables for API URL, update `client/vite.config.js`:

```javascript
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: process.env.VITE_API_URL || 'http://localhost:5000',
        changeOrigin: true
      }
    }
  }
})
```

Or update axios base URL in your frontend code.

## Step 6: Test Your Deployment

1. Visit your Vercel frontend URL
2. Register a new account
3. Upload a PDF document
4. Create a signature request
5. Test the public signing link
6. Verify audit logs are working

## Environment Variables Summary

### Backend (.env)
```env
PORT=5000
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/document-signature-app
JWT_SECRET=your-super-secret-key-min-32-characters
JWT_EXPIRE=7d
NODE_ENV=production
CLIENT_URL=https://your-frontend.vercel.app
```

### Frontend (Vercel Environment Variables)
```env
VITE_API_URL=https://your-backend.onrender.com
```

## Security Checklist

- ✅ Use strong JWT_SECRET (minimum 32 characters)
- ✅ Enable HTTPS (automatic on Vercel/Render)
- ✅ Set proper CORS origins
- ✅ Use MongoDB Atlas with authentication
- ✅ Restrict MongoDB network access
- ✅ Never commit .env files to git
- ✅ Use environment variables for all secrets
- ✅ Enable rate limiting (optional, for production)

## Monitoring

### Backend Logs
- Render: Dashboard → Your Service → Logs
- Railway: Dashboard → Your Service → Deployments → Logs

### Frontend Logs
- Vercel: Dashboard → Your Project → Deployments → Function Logs

## Troubleshooting

### CORS Errors
- Make sure `CLIENT_URL` in backend matches your frontend URL exactly
- Check CORS configuration in `server/server.js`

### MongoDB Connection Errors
- Verify connection string is correct
- Check MongoDB Atlas network access settings
- Ensure database user has proper permissions

### File Upload Issues
- Check if uploads directory exists
- Verify file size limits
- Check server disk space

## Scaling Considerations

For production at scale, consider:
- Using AWS S3 or Cloudinary for file storage
- Implementing Redis for session management
- Adding rate limiting middleware
- Setting up CDN for static assets
- Implementing email notifications
- Adding webhook support
- Setting up monitoring (Sentry, LogRocket)

## Cost Estimate

- MongoDB Atlas: Free (M0 tier, 512MB)
- Render: Free tier available (with limitations)
- Vercel: Free tier available
- Total: $0/month for development/testing

For production with higher traffic:
- MongoDB Atlas: $9-57/month
- Render: $7-25/month
- Vercel: $20/month
- Total: ~$36-102/month
