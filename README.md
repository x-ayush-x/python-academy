# Python Academy

Local study app for Bennett University B.Tech CSE Semester 1 Python.

## Start

\`\`\`sh
npm install
npm run dev
\`\`\`

Open the local address shown by Vite. Start with **Start learning** or open **Practice sheets** to find an original question. Study progress, notes, and bookmarks stay in the browser. Use **Study progress** to download or restore a backup.

The app and its Python laboratory run locally. The project bundles Pyodide 0.27.7 and matching browser builds of NumPy and Pandas. Desktop plotting packages such as Matplotlib are used in the verification environment and are not bundled in the browser. The original PDFs are available beside each question.

\`\`\`sh
npm run build
npm run preview
\`\`\`

See [PROGRESS.md](PROGRESS.md) for the current milestone, [CONTENT_INVENTORY.md](CONTENT_INVENTORY.md) for source details, and [PYTHON_VERIFICATION.md](PYTHON_VERIFICATION.md) for the checks and their scope.

## GitHub Pages

The Pages workflow builds the app from `main` and publishes `dist`. It reads the repository's Pages path so the app, practice PDFs, and Python runtime resolve under the same site URL. In the repository, select **Settings → Pages → GitHub Actions** as the publishing source. Manual deployments are available from the **Actions** tab.
