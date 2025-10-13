<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://github.com/user-attachments/assets/0aa67016-6eaf-458a-adb2-6e31a0763ed6" />
</div>

# Run and deploy your AI Studio app

This contains everything you need to run your app locally.

View your app in AI Studio: https://ai.studio/apps/drive/1q2mJ1Mnf8nIqeZjJrJhn7esW0iwB__dm

## Run Locally

**Prerequisites:**  Node.js


1. Install dependencies:
   `npm install`
2. Run the app:
   `npm run dev`
3. Open the in-app **Settings → Gemini API** panel and paste your Gemini API key. The key is saved in your browser only.

## Test or build the project

Running the production build is the closest equivalent to an automated test
suite for this project:

```bash
npm run build
```

## Update the codebase and push to GitHub

If you make changes in this workspace and want them on GitHub, follow these
steps from the project root:

1. Review the changes:
   ```bash
   git status
   git diff
   ```
2. Stage the files you want to upload:
   ```bash
   git add <path-to-file>
   ```
3. Commit your work with a descriptive message:
   ```bash
   git commit -m "Describe your update"
   ```
4. Push the commit to your GitHub repository:
   ```bash
   git push origin <branch-name>
   ```

Replace `<branch-name>` with the branch you are using (for example `main`).
