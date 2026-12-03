// Every feature registers itself when it is imported, and every folder under src/features/ with an
// index.js or index.jsx is imported here by itself. A new feature is a new folder: nothing to add to
// this file. Their order in the app comes from each feature's `order`. See README.md, "Adding a feature".
import.meta.glob('./*/index.{js,jsx}', { eager: true });
