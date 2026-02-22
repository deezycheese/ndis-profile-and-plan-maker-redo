# Deployment Instructions for Vercel

This application is built with React and Vite. It is ready to be deployed to Vercel.

## Prerequisites

1.  A Vercel account (https://vercel.com)
2.  Your Google Gemini API Key

## Steps to Deploy

1.  **Push to GitHub/GitLab/Bitbucket**:
    *   Push this code to a repository on your preferred git provider.

2.  **Import Project in Vercel**:
    *   Go to your Vercel Dashboard.
    *   Click "Add New..." -> "Project".
    *   Import the repository you just pushed.

3.  **Configure Project**:
    *   **Framework Preset**: Vercel should automatically detect **Vite**. If not, select it.
    *   **Root Directory**: `./` (default)
    *   **Build Command**: `npm run build` (default)
    *   **Output Directory**: `dist` (default)

4.  **Environment Variables (Crucial)**:
    *   Expand the "Environment Variables" section.
    *   Add a new variable:
        *   **Key**: `GEMINI_API_KEY`
        *   **Value**: Your actual Gemini API key (starts with `AIza...`)
    *   *Note: The app expects `GEMINI_API_KEY`, which is mapped to `process.env.API_KEY` during the build.*

5.  **Deploy**:
    *   Click "Deploy".
    *   Wait for the build to complete.

## Troubleshooting

*   **White screen on load**: Check the browser console. If you see 404 errors for assets, ensure the "Output Directory" is set to `dist`.
*   **API Errors**: If the plan generation fails, check that your `GEMINI_API_KEY` is correct in the Vercel Environment Variables settings. You may need to redeploy after changing environment variables.
