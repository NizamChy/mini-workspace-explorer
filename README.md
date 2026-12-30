# Mini Workspace Explorer

[![CI](https://github.com/NizamChy/mini-workspace-explorer/actions/workflows/ci.yml/badge.svg)](https://github.com/NizamChy/mini-workspace-explorer/actions/workflows/ci.yml)

Folders and text files that live in your browser, with no account and no server.

**[Live site](https://mini-workspace-explorer-three.vercel.app)**

## Features

- Folders inside folders, as deep as you like, in a tree that folds and unfolds.
- Folder tabs show where you are; click one to go back up.
- Create, rename and delete folders and text files. A name can be used once per folder.
- Files are saved as you type.
- Undo after deleting something or starting over.
- Search looks at names and inside files.
- Works with a keyboard and on a phone.

## Tech stack

Next.js, React, TypeScript, Zustand, Tailwind CSS, Vitest, ESLint and Prettier. Hosted on Vercel.

## Getting started

You need Node.js 22.

```bash
git clone https://github.com/NizamChy/mini-workspace-explorer.git
cd mini-workspace-explorer
npm install
npm run dev
```

Open `http://localhost:3000`. No configuration is needed.

## How it works

The workspace is a flat list of items. Each item knows the folder it is in (`parentId`), so a deep tree needs no special handling. The rules for that list (order, path, names, deleting, search) are plain functions in `lib/workspace.ts`.

`lib/store.ts` holds the list and saves it to `localStorage`. A saved workspace is checked when it is read, so old or damaged data cannot break the page. Clearing the browser's site data deletes the workspace.

## Checks

```bash
npm run lint
npm run format:check
npm run typecheck
npm test
npm run build
```

GitHub Actions runs the same checks on every pull request.
