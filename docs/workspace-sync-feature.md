# Workspace Sync Feature Documentation

## Overview

This documentation covers the workspace sync feature implemented in the AstroPhysics study lab, which enables users to synchronize their dashboard state across devices and preserve their work session.

## What This Feature Does

The workspace sync feature provides:

1. **User Authentication** - Account registration, login, and session management
2. **State Synchronization** - Manual push/pull of dashboard state between localStorage and server
3. **Conflict Resolution** - Intelligent handling of version conflicts when multiple devices modify data
4. **Offline Support** - Full functionality without internet connection with localStorage fallback
5. **Visual Feedback** - Clear indicators for sync status and connection state

## Technical Implementation

### Core Components

#### 1. Authentication System
- **Files**: `webapp/src/lib/sync/auth.ts`, `webapp/src/lib/sync/client.ts`
- **Server Endpoints**: `/api/auth/register`, `/api/auth/login`, `/api/auth/logout`, `/api/auth/me`
- **Security**: Password hashing with argon2, cookie-based session management
- **Features**: Registration enabled/disabled via environment variable, secure token handling

#### 2. Workspace Sync Store
- **File**: `webapp/src/lib/sync/syncStore.ts`
- **Operations**: Push to server, pull from server, conflict resolution
- **Storage**: 512KB limit for remote payloads, localStorage backup
- **Conflict Handling**: Version-based detection and restore/push resolution

#### 3. UI Components
- **Files**: `webapp/src/components/AccountSection.tsx`, `webapp/src/components/SettingsModal.tsx`
- **Features**: Account management interface, sync controls, status indicators
- **Integration**: Seamlessly integrated into existing SettingsModal

#### 4. Backend API
- **Files**: `server/routes.py`, `server/workspace.py`, `server/auth.py`
- **Database**: PostgreSQL/SQLite support for user data and snapshots
- **Security**: CSRF protection, input validation, rate limiting considerations

### Workflow

#### User Experience Flow

1. **Initial Visit** - User sees "Connect to Server" button in Settings
2. **Authentication** - User registers or logs in with email/password
3. **Sync State** - Dashboard state saved locally in localStorage
4. **Manual Sync** - User clicks "Save to Server" or "Restore from Server"
5. **Conflict Handling** - Automatic resolution with user confirmation
6. **Offline Mode** - All functionality works without internet

#### Technical Workflow

1. **Client Side**: Dashboard exports state to JSON via `exportState()`
2. **Sync Store**: Manages generation counters and version tracking
3. **API Calls**: Secure HTTP requests with same-origin credentials
4. **Server Side**: Validates requests, updates database snapshots
5. **Response Handling**: Proper error handling and status codes

### State Format

The workspace state is stored as a JSON object with the following structure:

```json
{
  "weeks": [],
  "projects": [],
  "notes": [],
  "tasks": [],
  "resources": [],
  "roadmap": [],
  "monthlyGoals": [],
  "habits": [],
  "diary": [],
  "library": [],
  "observations": [],
  "dark": false,
  "schemaVersion": 3
}
```

### Configuration

#### Environment Variables

- `REGISTRATION_ENABLED=true/false` - Control whether new user registration is allowed
- `DATABASE_URL` - Database connection string (SQLite or PostgreSQL)
- `SESSION_HOURS` - Session duration in hours (default: 24)

#### Server Configuration

```python
# server/settings.py
@dataclass(frozen=True)
class Settings:
    host: str = "127.0.0.1"
    port: int = 8000
    service_name: str = "astrophysics-server"
    version: str = "0.1.0"
    cors_origins: tuple[str, ...] = ()
    database_url: str = "sqlite:///./astrolab.sqlite3"
    cookie_secure: bool = True
    session_hours: int = 24
    registration_enabled: bool = False
```

### Performance Considerations

#### Storage Limits

- **LocalStorage**: Unlimited (browser dependent)
- **Remote Storage**: 512KB limit per snapshot
- **Database**: Configurable via database settings

#### Sync Frequency

- Sync operations are manual, not automatic
- Users control when to push/pull data
- Reduces unnecessary network calls

#### Conflict Resolution

- Version-based conflict detection
- Smart preference for newer versions
- User confirmation for overwrites
- Automatic fallback to local data on errors

### Testing

#### Test Coverage

**Server Tests (Pytest)**:
- Authentication flows (register, login, logout, me)
- Workspace sync operations (save, latest, history)
- Conflict resolution scenarios
- Error handling and edge cases
- **Coverage**: 118 server testů (pytest --collect-only -q server/tests)

**E2E Tests (Playwright)**:
- Complete authentication flow
- Manual sync operations
- Conflict resolution scenarios
- Offline behavior
- Error states
- **Coverage**: 230 testů v 32 souborech (playwright --list; 230 je počet sebraných testů, ne provedených v jediném běhu - offline spec 09 je v plném lokálním běhu bez PWA_PREVIEW_URL přeskočen záměrně (skipped by design) a běží zvlášť nad preview buildem)

**Account Flow Tests**:
- Dedicated E2E test suite for account functionality
- 20 tests collected (playwright --list)
- Comprehensive sync scenarios

#### Test Structure

```typescript
// e2e/08-account-flow.spec.ts
test("no /api call on settings mount; connect is explicit", async ({ page }) => {
  // Verifies lazy loading of auth components
})

test("account form posts credentials and saves the local dashboard snapshot", async ({ page }) => {
  // Tests complete auth + sync flow
})

test("connect → login → save → conflict → restore flow", async ({ page }) => {
  // Tests conflict resolution
})
// ... 13 more test scenarios
```

### Development Guidelines

#### Coding Standards

- **TypeScript**: Full type coverage for all sync operations
- **Error Handling**: Graceful degradation and user-friendly messages
- **Security**: Input validation, CSRF protection, secure password storage
- **Accessibility**: WCAG compliant UI with proper ARIA labels

#### React Patterns

- **State Management**: Local state with global sync store coordination
- **Effects**: Minimal use, focused on external system integration
- **Components**: Pure, testable components with clear interfaces
- **Performance**: Efficient re-renders with proper dependency arrays

#### Testing Strategy

- **Unit Tests**: Core sync logic and utilities
- **Integration Tests**: Component and API integration
- **E2E Tests**: Complete user workflows
- **Visual Tests**: Component appearance and layout

### Deployment and Operations

#### Environment Setup

```bash
# Install dependencies
uv sync --extra server
npm install --prefix webapp

# Run server
astrophysics-server

# Run tests
PYTHONPATH=src uv run pytest server/tests
npm run e2e
```

#### Monitoring

- **Logs**: Server logs for authentication and sync operations
- **Metrics**: Monitor sync success/failure rates
- **Errors**: Centralized error reporting and alerting
- **Performance**: Response time monitoring for sync operations

#### Maintenance

- **Backups**: Regular database backups
- **Cleanup**: Old snapshots are pruned to 100 per slot on save (server/workspace.py); no periodic job exists.
- **Security**: Regular security audits and dependency updates
- **Updates**: Version control for sync feature changes

### Known Issues and Limitations

#### Current Limitations

1. **Sync Frequency**: Manual sync only (no background synchronization)
2. **Storage Limits**: 512KB limit for remote snapshots
3. **Conflict Resolution**: User confirmation required for overwrites
4. **Offline Features**: Local-only mode without server capabilities

#### Planned Improvements

1. **Background Sync**: Automatic sync when network becomes available
2. **Compression**: Reduce payload sizes for better performance
3. **Conflict Automation**: More automated conflict resolution
4. **Real-time Sync**: Live synchronization for multiple users
5. **Enhanced Storage**: Larger remote storage limits

### Troubleshooting

#### Common Issues

**Issue**: User cannot connect to server
**Solution**: Check server is running and CORS configuration

**Issue**: Sync fails with conflict
**Solution**: Review version numbers and check both devices

**Issue**: Offline mode not working
**Solution**: Check localStorage permissions and browser settings

**Issue**: Large dashboard exceeds sync limit
**Solution**: Export dashboard to file and import selectively

#### Error Messages

- **"Server is unavailable — application works without connection."**
  - Cause: Network connectivity issue
  - Solution: Check internet connection, retry sync

- **"Data exceeds 512 kB for synchronization. Use export to file."**
  - Cause: Large dashboard state
  - Solution: Use export functionality

- **"Conflict detected — server has newer data."**
  - Cause: Concurrent modification on different devices
  - Solution: Choose to restore server data or overwrite

### Migration Guide

#### From Previous Version

If upgrading from a previous version without sync functionality:

1. **Manual Migration**: Export current dashboard and import after sync enabled
2. **Fresh Start**: New sync enabled by default, old data remains accessible
3. **Data Preservation**: All existing localStorage data preserved

#### Upgrading

```bash
# Update to latest version
git pull
uv sync --extra server
npm update --prefix webapp
astrophysics-server
```

### API Reference

#### Client API

```typescript
// Authentication
api.register(email, password)
api.login(email, password)  
api.logout()
api.me()

// Workspace sync
api.saveSnapshot(slot, baseVersion, payload)
api.latestSnapshot(slot)
api.conflictVersion(error)
```

#### Server API

```python
# Auth endpoints
POST /api/auth/register
POST /api/auth/login
POST /api/auth/logout
GET /api/auth/me

# Workspace endpoints
PUT /api/workspace/{slot}
GET /api/workspace/{slot}/latest
GET /api/workspace/{slot}/history
```

## References

- AstroPhysics Project Documentation
- React/TypeScript Best Practices
- FastAPI Security Guidelines
- PostgreSQL/SQLite Best Practices
- Web Security Standards (OWASP)

## Changelog

- **Version 0.1.0**: Initial implementation with full sync functionality
- **Features**: Authentication, manual sync, conflict resolution, offline support
- **Tests**: 118 server testů + 230 E2E testů (20 z nich account flow; 230 je počet sebraných E2E testů dle playwright --list, ne provedených v jediném běhu - offline spec 09 je v plném lokálním běhu bez PWA_PREVIEW_URL přeskočen záměrně (skipped by design) a běží zvlášť nad preview buildem)
- **Status**: Production ready with comprehensive testing
