Our package `@acme/kit` lives in `packages/kit` of the GitHub repository `acme/mono` and ships agent skills in `skills/`. The package's website is the static directory `public/`, served from the root of the host, and it already has its own `index.html` and `robots.txt`.

Add a `build:site` script to `package.json` that puts a documentation page for every skill on that website, next to the existing files. Links in the skills to source files of the package, such as `../../src/index.ts`, must open that file on GitHub.
