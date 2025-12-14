import { Buffer } from 'buffer';

// Polyfill Node's Buffer for browser bundles (needed by some dependencies)
if (!window.Buffer) {
  window.Buffer = Buffer;
}
