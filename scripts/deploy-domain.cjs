// ==================== bus/web/scripts/deploy-domain.cjs ====================
// Builds the React web app with base=/dev/ and copies ONLY into website/dev/
// so https://nightbusjourney.com/ stays untouched while https://nightbusjourney.com/dev/
// serves the full NightBus app on the Razorpay-registered domain.

const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const webRoot = path.resolve(__dirname, '..');
const distDir = path.join(webRoot, 'dist');
const websiteRoot = path.resolve(webRoot, '..', 'website');
const targetDevDir = path.join(websiteRoot, 'dev');

if (!fs.existsSync(websiteRoot)) {
  console.error('❌ website repo not found at:', websiteRoot);
  process.exit(1);
}

console.log('📦 1. Building production bundle with Vite (--base=/dev/)...');
execSync('npx vite build --base=/dev/', { stdio: 'inherit', cwd: webRoot });

console.log('📁 2. Updating ONLY website/dev/ subfolder (main website untouched)...');
fs.rmSync(targetDevDir, { recursive: true, force: true });
fs.mkdirSync(targetDevDir, { recursive: true });
fs.cpSync(distDir, targetDevDir, { recursive: true });
fs.writeFileSync(path.join(targetDevDir, '.nojekyll'), '');

console.log('✅ Built and staged into:', targetDevDir);
