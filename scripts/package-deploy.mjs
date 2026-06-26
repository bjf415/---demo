/**
 * 打包 standalone 部署产物到 deploy/ 目录
 * 用法: npm run package:deploy
 */
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(__dirname, "..");
const standaloneDir = path.join(root, ".next", "standalone");
const staticDir = path.join(root, ".next", "static");
const publicDir = path.join(root, "public");
const outDir = path.join(root, "deploy");

function copyDir(src, dest) {
  if (!fs.existsSync(src)) return;
  fs.mkdirSync(dest, { recursive: true });
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    const from = path.join(src, entry.name);
    const to = path.join(dest, entry.name);
    if (entry.isDirectory()) copyDir(from, to);
    else fs.copyFileSync(from, to);
  }
}

if (!fs.existsSync(standaloneDir)) {
  console.error("未找到 .next/standalone，请先执行 npm run build");
  process.exit(1);
}

if (fs.existsSync(outDir)) {
  fs.rmSync(outDir, { recursive: true, force: true });
}

copyDir(standaloneDir, outDir);
copyDir(staticDir, path.join(outDir, ".next", "static"));
copyDir(publicDir, path.join(outDir, "public"));

const startSh = `#!/bin/bash
cd "$(dirname "$0")"
export PORT=\${PORT:-3000}
export HOSTNAME=\${HOSTNAME:-0.0.0.0}
echo "启动易达AI私教 Demo，端口 $PORT ..."
exec node server.js
`;

fs.writeFileSync(path.join(outDir, "start.sh"), startSh, { mode: 0o755 });

const envExample = `PORT=3000
HOSTNAME=0.0.0.0
NODE_ENV=production
`;

fs.writeFileSync(path.join(outDir, ".env.example"), envExample);

console.log("");
console.log("部署包已生成: deploy/");
console.log("");
console.log("上传到云服务器后执行:");
console.log("  cd deploy");
console.log("  chmod +x start.sh");
console.log("  ./start.sh");
console.log("");
console.log("或使用 PM2:");
console.log("  pm2 start server.js --name yida-gym-demo");
console.log("");
