# Contributing to ReadHarbor

Thanks for helping readers own their libraries.

## Setup
```bash
git clone https://github.com/rafixbo/readharbor.git
cd readharbor
npm run serve   # demo at http://localhost:4173, no install needed
npm test        # 63 unit tests
npm run lint
```
For the desktop shell: `npm install && npm start`.

## Guidelines
- Keep zero runtime dependencies. New logic goes in `core.js` as pure functions with tests in `tests/`.
- English only in code, comments and docs.
- Relative asset paths only (the demo is a GitHub Pages project site).
- Escape all user/article text before rendering; never expose Node APIs to the renderer.
- Small, focused pull requests with a clear description and passing CI.
