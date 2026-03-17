#!/bin/bash
echo "========================================"
echo "  Late Comer Management System"
echo "  Deploy to Vercel (Easy Mode)"
echo "========================================"
echo ""

echo "Step 1: Installing Vercel CLI..."
npm install -g vercel

echo ""
echo "Step 2: Deploying to Vercel..."
echo ""
echo "After deployment, you'll get a live URL like:"
echo "https://your-project-name.vercel.app"
echo ""

vercel --prod

echo ""
echo "========================================"
echo "Deployment Complete!"
echo "========================================"
echo ""
echo "Note: The frontend is now live but needs"
echo "the backend API to work. Update the"
echo "API_BASE_URL in frontend/index.html"
echo "to point to your backend server."
echo ""
