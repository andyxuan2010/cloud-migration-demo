# Parent-site content build

The default build remains the standalone GitHub Pages site:

```powershell
./scripts/Build-DocsSite.ps1
./scripts/Test-DocsSite.ps1
```

The parent site can request body-only pages with:

```powershell
./scripts/Build-IntegratedContent.ps1
```

This writes `_integration/`, containing HTML body fragments, `content.css`,
`content.js`, `search-index.json`, and referenced local assets. Fragments are
wrapped in `[data-integrated-content]` and carry `data-page-title`; the scoped stylesheet confines component
styles to that root. The output excludes the standalone topbar and document
wrapper. It is generated from the same Markdown sources and page renderer as
the standalone build.

`Build-DocsSite.ps1 -LayoutMode content` exposes the same format for custom
output locations. Keep the normal no-argument build as the source for GitHub
Pages so the child site retains its own navigation and footer there.
