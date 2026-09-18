# Deployment Architecture

## Platformy

| Platforma | Artefakt | Distribuce |
|---|---|---|
| Web (desktop + mobile) | `webapp/dist/` | Vercel |
| PWA (iOS/Android) | z Vercel | Safari/Chrome → Add to Home Screen |
| macOS | `artifacts/AstroLab-macOS.dmg` | GitHub Releases / Download page |
| iOS (native) | — | Není (pouze PWA) |

## CI/CD Pipeline

V repozitáři nejsou definované GitHub Actions workflow (`.github/workflows/` prázdné).

### Doporučený pipeline

```yaml
# .github/workflows/ci.yml (navrhováno)
name: CI
on: [push, pull_request]
jobs:
  python:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-python@v5
        with: { python-version: '3.11' }
      - run: pip install -r requirements.txt
      - run: PYTHONPATH=src pytest
  server:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-python@v5
        with: { python-version: '3.11' }
      - run: pip install -e .[server]
      - run: pytest server/tests
  webapp:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version: '20', cache: 'npm', cache-dependency-path: 'webapp/package-lock.json' }
      - run: cd webapp && npm ci
      - run: cd webapp && npm run lint
      - run: cd webapp && npm run build
      - run: cd webapp && npm run e2e
  macos:
    runs-on: macos-latest
    if: github.ref == 'refs/heads/main'  # jen pro release
    steps:
      - uses: actions/checkout@v4
      - run: ./scripts/build-macos-dmg.sh ${{ github.event.inputs.version }}
      - run: ./scripts/test-macos-dmg.sh
      - uses: softprops/action-gh-release@v2
        with: { files: artifacts/AstroLab-macOS.dmg }
```

## Release proces

1. Aktualizuj verzi v `webapp/package.json` a `server/settings.py`.
2. Commit + tag `vX.Y.Z-beta.N`.
3. Spusť build DMG (macOS runner).
4. Vytvoř GitHub Release s DMG assetem.
5. Vercel auto-deploy z `main`.

## Download page

`download/index.html` — GitHub Pages hub:
- Webapp link (Vercel).
- TestFlight link (iOS) — pokud bude.
- DMG download link (GitHub Release asset).
