# Abhishek Semwal | QA portfolio

Open **Abhishek-Portfolio.html** in a modern browser for a single-file preview. The file contains the 3D model, renderer, illustrations, fonts, styles and résumé. External links and the email client still depend on the visitor’s system.

## Work on the site

Run the commands from the folder containing this README. Node.js 18 or newer is sufficient and no package installation is required.

| Command | Purpose |
| --- | --- |
| `node scripts/serve.mjs --watch` | Build, serve and watch the source files. Refresh after changes. |
| `node scripts/build.mjs` | Generate the static site in dist/ |
| `node scripts/check.mjs` | Rebuild and check assets, links, animation cues and shop mappings |
| `node scripts/standalone.mjs` | Rebuild and refresh Abhishek-Portfolio.html |

The preview runs at http://127.0.0.1:4321 by default. Restart it after editing the artwork modules or build scripts. The npm command aliases are in package.json.

## Change content and interactions

- Edit text, professional details, services, contacts, scene captions and impact times in `content/content.json`.
- The opening sequence loops the four punches in `bug-found.glb` across two rounds with seven different defect graphics. The remaining four actions follow automatically before the sequence repeats. `src/punches.js` maps the presentation time to the clip's animation time. `src/stage.js` projects each knuckle onto the graphic at contact. The falling icons and their fragments are in `src/targets.mjs`.
- The other moves use `facepalm.glb`, `boxing.glb` (boxing footwork), `inspect.glb` (a backflip) and `cheering.glb`. The source filenames are retained for compatibility.
- `scripts/avatar.mjs` combines the five clips with a single copy of the shared character. Replacements require the same skeleton. The stills in `public/images` use the matching clip names.
- Edit the page template in `src/page.mjs`, graphics in `src/art.mjs`, colors and layout in `src/styles.css`, and the sample shop and contact form in `src/main.js`.
- In the Bug Lab, hover or focus an area to inspect it. Click, tap again or press Enter to toggle the fix. Run all tests plays every example. Reset restores the sample shop. The Bug Lab simulates faults and their fixes. No live payments, orders or tests run on another website.
- The form builds an email draft in the visitor's email application. It does not send or store messages.
- To update the résumé, edit `resume/resume.html` and print to PDF with browser headers and footers off. Save it as `public/Abhishek_Semwal_Resume.pdf`.

## Publish

Run `node scripts/pages.mjs` to test the project and refresh the GitHub Pages build. Commit the changes in `docs/` along with the source. The publishing source is `main` and `/docs` for [abhisheksemwal.me](https://abhisheksemwal.me).

Set `site.url` in the content file once a public address is chosen, then rebuild for absolute social-preview URLs. Deploy the contents of `dist/` with index.html at the root. JavaScript modules need a JavaScript MIME type. The GLB type is `model/gltf-binary`. All asset paths are relative.

## Accessibility and credits

The animation starts automatically without visible controls. Reduced-motion preferences start the avatar paused. Browsers without WebGL 2 use still poses. The original avatar exports, portrait, résumé and portfolio information were supplied for this project.

Three.js r180, GLTFLoader and BufferGeometryUtils are bundled under the MIT license in `public/vendor/three/LICENSE`. Rethink Sans is covered by `public/fonts/OFL.txt`. Permanent Marker is covered by `public/fonts/marker/LICENSE`.
