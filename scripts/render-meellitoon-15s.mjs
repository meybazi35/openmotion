import { mkdir, mkdtemp, rm } from 'node:fs/promises';
import { spawn } from 'node:child_process';
import os from 'node:os';
import path from 'node:path';
import puppeteer from 'puppeteer-core';

const root = process.cwd();
const outputDir = path.join(root, 'dist');
const outputFile = path.join(outputDir, 'meellitoon-first-15-seconds.mp4');
const frameRate = 24;
const frameCount = 15 * frameRate;
const browserPath = process.env.CHROMIUM_PATH || '/usr/bin/chromium';
const tempDir = await mkdtemp(path.join(os.tmpdir(), 'meellitoon-motion-'));
let browser;
function run(command, args) {
  return new Promise((resolve, reject) => {
    const child = spawn(command, args, { stdio: 'inherit' });
    child.once('error', reject);
    child.once('exit', code => code === 0 ? resolve() : reject(new Error(`${command} exited with code ${code}`)));
  });
}
try {
  await mkdir(outputDir, { recursive: true });
  browser = await puppeteer.launch({
    executablePath: browserPath,
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage', '--hide-scrollbars']
  });
  const page = await browser.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
  await page.goto('file://' + path.join(root, 'meellitoon/first-15s/index.html'), { waitUntil: 'load' });
  await page.evaluate(() => document.fonts.ready);
  for (let frame = 0; frame < frameCount; frame++) {
    const seconds = frame / frameRate;
    await page.evaluate(t => window.renderAt(t), seconds);
    await page.screenshot({ path: path.join(tempDir, `frame-${String(frame).padStart(4, '0')}.png`) });
    if (frame % 48 === 0) process.stdout.write(`Rendered ${frame}/${frameCount} frames\\n`);
  }
  await browser.close();
  browser = undefined;
  await run('ffmpeg', [
    '-hide_banner', '-loglevel', 'error', '-y',
    '-framerate', String(frameRate), '-i', path.join(tempDir, 'frame-%04d.png'),
    '-frames:v', String(frameCount), '-an', '-c:v', 'libx264', '-preset', 'veryfast',
    '-crf', '20', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', outputFile
  ]);
  process.stdout.write(`Created ${outputFile}\\n`);
} finally {
  if (browser) await browser.close();
  await rm(tempDir, { recursive: true, force: true });
}
