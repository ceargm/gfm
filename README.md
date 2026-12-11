# Grace Faith Musa — Personal Portfolio

A React + Vite single-page portfolio with a dark, terminal-inspired interface.

## Requirements
- Node.js 20.19+ or 22.12+
- npm

## Run locally
```bash
npm install
npm run dev
```
Open the local URL printed in the terminal (usually http://localhost:5173).

## Enable the Gemini portfolio assistant
1. Copy `.env.example` to `.env.local`.
2. Replace `add_your_key_here` with a Gemini API key.
3. Restart the Vite server if it is already running.

The key is read by the server-side chat endpoint and is not included in the browser bundle. Do not add a `VITE_` prefix or commit `.env.local`. The chatbot returns a setup message until `GEMINI_API_KEY` is configured.

When deploying to Vercel, add `GEMINI_API_KEY` in the project’s Environment Variables settings, then redeploy. The `api/chat.js` function sends chat requests to Gemini and answers using the public portfolio data.

## Enable the contact form
The form sends messages to the portfolio email in `src/data/portfolioData.js` using Resend.

1. Create a Resend account and an API key in its dashboard.
2. Verify a domain in Resend, then choose a sender address on that verified domain.
3. Add `RESEND_API_KEY` and `CONTACT_FROM_EMAIL` to `.env.local`. **Append these lines to the file you already use for Gemini; do not replace it**, or the chatbot key will be lost.
   ```env
   RESEND_API_KEY=re_your_actual_key
   CONTACT_FROM_EMAIL="Grace Portfolio <contact@your-verified-domain.com>"
   ```
4. Restart `npm run dev`. Send a test from the form and check the inbox configured in `portfolioData.js`.

Both values must stay server-side: do not use a `VITE_` prefix, publish the key, or commit `.env.local`. For Vercel, add both variables in **Project Settings → Environment Variables** and redeploy. The sender must be verified with Resend; the recipient is the `email` value in `src/data/portfolioData.js`.

## Production build
```bash
npm run build
npm run preview
```

## Personalize
- Edit profile details, skills, projects, education, and links in `src/data/portfolioData.js`.
- The project and certification archive pages are available from the home-page “View all” links; their counts update from the corresponding data lists.
- Add one or more project screenshots under `public/images/projects/` and certificate scans under `public/images/certifications/`. Put screenshot paths in each project's `images` array in `portfolioData.js` (for example, `['/images/projects/rsu-reqs-01.jpg', '/images/projects/rsu-reqs-02.jpg']`); the project detail view shows a gallery when there is more than one.
- Add real project URLs to each project's `links.liveDemo`, `links.sourceCode`, or `links.setupGuide`; empty links are intentionally not shown.
- Projects marked as sample concepts are placeholders; replace them with real project information before publishing.
- Update the layout in `src/App.jsx` and the design tokens and responsive styles in `src/index.css`.
- The resume is a PDF file, not a React-built preview. Add it as `public/resume/grace-faith-musa-cv.pdf` and set `resumePdf` in `portfolioData.js` to `/resume/grace-faith-musa-cv.pdf` to enable the link.
- Add a favicon at `public/favicon.svg` if desired.

## Deploy to Vercel
1. Push this folder to a GitHub repository.
2. In Vercel, choose **Add New → Project** and import the repository.
3. Keep the detected Vite settings: Build Command `npm run build`, Output Directory `dist`.
4. Deploy, then enable **Web Analytics** in the project’s Vercel dashboard.

Contact-form delivery requires the Resend environment variables above. Certificate and project image previews remain clearly marked placeholders until real images are added.
Visitor traffic is collected by Vercel Analytics and shown in the Vercel dashboard; the public footer identifies the analytics provider but does not publish totals or live visitor counts.
