# Mini Workspace Explorer

A browser-based file manager built with **Next.js, TypeScript, Zustand, and CSS**. It supports arbitrary folder nesting, text-file editing, workspace-wide search, and browser persistence without a backend.

## Run locally

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

For a production build:

```bash
npm run build
npm start
```

## Features

- Recursive sidebar tree with expand/collapse.
- Select folders and navigate through clickable breadcrumbs.
- Create folders and text files.
- Rename files/folders with duplicate-name validation.
- Delete files or entire folder subtrees.
- Text editor with explicit save and an unsaved-change warning when leaving.
- Workspace-wide search across deeply nested items.
- `localStorage` persistence for the workspace structure and file contents.
- Responsive desktop/mobile layout.
- Reset button for returning to the sample workspace.

## Project structure

```text
mini-workspace-explorer/
├── app/
│   ├── globals.css       # Global responsive UI styles
│   ├── layout.tsx        # Root layout and metadata
│   └── page.tsx          # App entry
├── components/
│   ├── Breadcrumbs.tsx
│   ├── CreateModal.tsx
│   ├── Explorer.tsx
│   ├── FileEditor.tsx
│   ├── Modal.tsx
│   ├── RenameModal.tsx
│   ├── SearchResults.tsx
│   └── Tree.tsx
├── lib/
│   ├── seed.ts           # Initial sample workspace
│   ├── store.ts          # Zustand state + persistence
│   └── utils.ts          # Tree/path helper functions
├── types/
│   └── workspace.ts      # Workspace item and state types
├── next.config.ts
├── package.json
└── README.md
```

## State management approach

The application uses **Zustand** as its single client-side state store.

The store owns:

- `items`: all folders/files as a flat array.
- `selectedId`: currently selected folder.
- `openFileId`: currently opened text file.
- `searchQuery`: current search text.
- `expandedIds`: folders expanded in the sidebar.

Zustand's `persist` middleware stores the important state in `localStorage`, so refreshes preserve created, renamed, and deleted items plus file contents.

A flat item collection was chosen instead of nested objects because each item has a `parentId`. This makes create, rename, delete, search, and persistence straightforward while still representing an arbitrarily deep hierarchy.

## File-system data structure

Each item follows:

```ts
interface WorkspaceItem {
  id: string;
  name: string;
  type: "folder" | "file";
  parentId: string | null;
  content?: string;
}
```

Example:

```text
Workspace
├── Projects
│   └── Webbly
│       ├── notes.txt
│       └── tasks.txt
└── README.txt
```

Internally this is stored as one flat array. `parentId` creates the hierarchy.

For folders, `content` is omitted. For text files, `content` contains the saved text.

## Important implementation decisions

### Recursive tree rendering

`Tree.tsx` recursively renders each folder's children. There is no hard-coded nesting depth.

### Folder deletion

Deleting a folder calculates all descendant IDs recursively and removes the entire subtree in one state update.

### Selected-folder deletion

If the selected folder is deleted, the store automatically selects the deleted folder's parent. If an opened file is inside the deleted subtree, the editor closes.

### Duplicate names

Names are compared case-insensitively against siblings only. Therefore `notes.txt` and `Notes.txt` cannot coexist in the same folder, but the same name can exist in different folders.

### Unsaved editor changes

The editor keeps a local draft. Clicking Save writes it to the Zustand store and therefore to `localStorage`. Leaving with unsaved changes displays a browser confirmation.

### Search

Search runs against the entire workspace item collection, so deeply nested items are included. Each result displays its parent path. Clicking a folder selects it; clicking a file opens it.

### Empty workspace

The root workspace cannot be deleted or renamed. Empty folders display an intentional empty state with quick create actions.

## No backend

All data is browser-local. Different browsers/devices do not share the workspace, and clearing site storage removes persisted workspace data.
