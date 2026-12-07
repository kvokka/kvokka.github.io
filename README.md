# Mike Beliakov — CV

Source of [kvokka.github.io](https://kvokka.github.io): the CV as a web page and as a PDF, both rendered from one file.

| File | What |
|---|---|
| [`cv.yml`](cv.yml) | all the content. Text accepts `**bold**`, `*italic*` and `[links](https://…)` |
| [`style.css`](style.css) | the look, for the screen and for print (the PDF) |
| [`build.mjs`](build.mjs) | renders `dist/index.html`, then prints it with Chromium (Playwright) to `dist/Mikhail_Beliakov_CV.pdf` |
| [`.github/workflows/pages.yml`](.github/workflows/pages.yml) | CI: builds every pull request, publishes `master` |

## Changing the CV

1. Edit `cv.yml` (content) or `style.css` (look) on a branch.
2. Preview locally (below), or open a pull request: CI builds it and attaches the PDF to the run as the
   **cv-pdf** artifact (the PR's *Checks* tab → the run → *Artifacts*). Nothing is published from a pull request.
3. Merge to `master`. CI rebuilds and publishes the site, with the PDF at
   <https://kvokka.github.io/Mikhail_Beliakov_CV.pdf> (the site's *Download PDF* button links to it).

The PDF is never committed: CI builds it from the source every time, so it cannot drift from `cv.yml`.

## Local preview

The build needs Node.js 24+ and Chromium. Once:

```sh
npm ci
npx playwright install --with-deps chromium
```

Then:

```sh
npm run dev     # rebuilds dist/ on every save of cv.yml, style.css or build.mjs
npm run build   # one build
npm test
```

Open `dist/index.html` (the web page) and `dist/Mikhail_Beliakov_CV.pdf` (the PDF) straight from disk; no server
is needed. A PDF viewer that reloads on change (most do) shows each save.

Without Chromium's system libraries on the host, build in the Playwright image CI uses (Docker only, no Node needed
on the host):

```sh
npm run docker:build
```

## Deploy

Every push to `master` publishes `dist/` through GitHub Actions. The repository's Pages source must be
**GitHub Actions**: <https://github.com/kvokka/kvokka.github.io/settings/pages> → *Build and deployment* →
*Source*.

The Playwright version in `package.json` and the image tag in the workflow and in `docker:build` go together:
update them at once.

## License

[MIT](LICENSE)
