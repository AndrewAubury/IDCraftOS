# IDCraftOS

OpenSource ID Badge Design and Print Suite

## Features

- **Card Design**: Design ID cards with support for CR80 (Standard), CR79 (Adhesive), and CR100 (Military) sizes
- **Front & Back**: Design both sides of the card independently
- **Templates**: Create reusable templates with placeholders
- **Visual Indicators**: Show chip and magstripe positions (visual only)
- **Barcodes & QR Codes**: Built-in support for Code 128, Code 39, QR codes, and more
- **Print Preview**: Preview cards with bleed area before printing
- **Export/Import**: Share templates with others using JSON files
- **SQLite Database**: All data stored locally for portability

## Tech Stack

- **Electron** - Desktop application framework
- **React** - UI library
- **Fabric.js** - Canvas manipulation
- **better-sqlite3** - Local database
- **Tailwind CSS** - Styling
- **Zustand** - State management

## Getting Started

### Prerequisites

- Node.js 18+
- npm or yarn

### Installation

1. Clone the repository:
```bash
git clone https://github.com/yourusername/idcraft-os.git
cd idcraft-os
```

2. Install dependencies:
```bash
npm install
```

3. Run in development mode:
```bash
npm run dev
```

4. Build for production:
```bash
npm run build
```

### Building Installers

```bash
# Windows
npm run build:win

# macOS
npm run build:mac

# Linux
npm run build:linux
```

## Project Structure

```
IDCraftOS/
├── electron/           # Electron main process
│   ├── main.js        # Main entry point
│   ├── preload.js     # Preload script
│   └── ipc/           # IPC handlers
├── src/               # React frontend
│   ├── components/    # UI components
│   ├── pages/         # Main pages
│   ├── stores/        # Zustand stores
│   ├── hooks/         # Custom hooks
│   └── utils/         # Utilities
├── database/          # Database schema
└── resources/         # Static assets
```

## Keyboard Shortcuts

| Shortcut | Action |
|----------|--------|
| `Ctrl+Z` | Undo |
| `Ctrl+Y` | Redo |
| `Ctrl+S` | Save Template |
| `Ctrl+P` | Print |
| `Delete` | Delete Selected |
| `Escape` | Deselect All |
| `Tab` | Toggle Front/Back |
| `Ctrl++` | Zoom In |
| `Ctrl+-` | Zoom Out |
| `Ctrl+0` | Reset Zoom |
| `Ctrl+'` | Toggle Grid |
| `Ctrl+;` | Toggle Guides |

## Database

The application uses SQLite for local data storage. The database file is located in:

- **Windows**: `%APPDATA%/IDCraftOS/idcraft.db`
- **macOS**: `~/Library/Application Support/IDCraftOS/idcraft.db`
- **Linux**: `~/.config/IDCraftOS/idcraft.db`

You can back up or move this file to transfer your templates and records to another computer.

## License

MIT License - See LICENSE file for details

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## Support

For support, please open an issue on GitHub.
