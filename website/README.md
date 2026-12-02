# Swell Proxy Official Landing Page & Interactive Replica

A single-page interactive landing page for **Swell Proxy**, featuring a live browser-based Windows 11 desktop + WinUI 3 Fluent 2 replica (`Dashboard`, `Servers & AI Check`, `Route Hit Simulator`, `Connections & Topology`, `Mini Mode`, and `System Tray Quick Panel`).

## Local Preview

Double-click [`start-website.bat`](./start-website.bat) or run in terminal:

```powershell
cd website
npm run dev
```

Then open `http://localhost:4321` in your browser.

## Production Static Build

```powershell
cd website
npm run build
```

Static assets are emitted to `website/dist/` with relative asset paths (`base: './'`), ready for GitHub Pages (`https://yaog6700-bit.github.io/Swell-Proxy/`) or any custom domain without extra path configuration.
