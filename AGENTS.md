# AGENTS.md

## Project structure

- `index.html` is the home page.
- Shared and screen-specific CSS/JS live under `wwwroot/css/` and `wwwroot/js/`.
- Derive screen path names from the design file's **Nhóm màn hình** and **Tên màn hình** values, converting each to lowercase kebab-case:
  - HTML: `<nhom-man-hinh>/<ten-man-hinh>.html`
  - CSS: `wwwroot/css/<nhom-man-hinh>/<ten-man-hinh>.css`
  - JavaScript: `wwwroot/js/<nhom-man-hinh>/<ten-man-hinh>.js`

## Project rules

- Use HTML5, CSS3, and vanilla JavaScript (ES6+). Do not add frontend frameworks.
- Screen HTML files reference shared and screen assets with `../wwwroot/` relative paths.
- Screen navigation links to the home page with `../index.html`.
- The home page links to each screen using its kebab-case group folder and screen filename.
- Do not add explanatory copy, features, or behavior that the design file does not specify.
- Do not copy new or changed screens into `deployment/` as part of screen work. Deployment output is managed separately by the user's release script.

## Design workflow

1. Before editing the home page, read `DESIGN.md`.
2. Before editing or creating a screen, read its design file under `Docs/Calculator/` and use its exact `Nhóm màn hình` and `Tên màn hình` values.
3. When adding a screen, add its navigation card to `index.html` and record the route in `DESIGN.md`.

## Quality assurance

- Apply `$frontend-design` and `$web-design-guidelines`.
- Use semantic HTML, keyboard access, visible focus states, responsive layouts, and reduced-motion support.
