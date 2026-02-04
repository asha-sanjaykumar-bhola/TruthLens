# TruthLens

Fact-checking and trust analysis for text, URLs, and images.

## Quick Start

### Backend + Chrome Extension

1. **Start the backend** (with Redis for caching):
   ```bash
   docker-compose up -d backend redis
   ```
   Backend runs at `http://localhost:8000`.

2. **Load the Chrome extension**:
   - Open Chrome → Extensions → Enable Developer mode → Load unpacked
   - Select the `chrome-extension` folder
   - The extension uses `http://localhost:8000/analyze` for analysis

3. **Use the extension**: Select text on any page, click "Analyze with TruthLens", or use the context menu "Analyze selection with TruthLens".

### Full stack (Frontend + Backend)

```bash
docker-compose up -d
```

- Frontend: http://localhost:8080
- Backend: http://localhost:8000
# TruthLens_LockedIn
