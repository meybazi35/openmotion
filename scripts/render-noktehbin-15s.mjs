import { mkdir, mkdtemp, rm } from 'node:fs/promises';
import { spawn } from 'node:child_process';
import os from 'node:os';
import path from 'node:path';
import puppeteer from 'puppeteer-core';

const root = process.cwd();
const outputDir = path.join(root, 'dist');
const outputFile = path.join(outputDir, 'noktehbin-first-15-seconds.mp4');
const frameRate = 24;
const frameCount = 15 * frameRate;
const browserPath = process.env.CHROMIUM_PATH || '/usr/bin/chromium';
const tempDir = await mkdtemp(path.join(os.tmpdir(), 'noktehbin-motion-'));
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
    executablePath: browserPath, headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage', '--hide-scrollbars']
  });
  const page = await browser.newPage();
  await page.setViewport({ width: 1080, height: 1920, deviceScaleFactor: 1 });
  page.on('pageerror', error => process.stderr.write('Browser page error: ' + error.stack + '\\n'));
  page.on('console', message => { if (message.type() === 'error') process.stderr.write('Browser console error: ' + message.text() + '\\n'); });
  await page.goto('file://' + path.join(root, 'noktehbin/first-15s/index.html'), { waitUntil: 'load' });
  await page.evaluate(() => document.fonts.ready);
  await page.waitForFunction(() => typeof window.renderAt === 'function', { timeout: 5000 });
  for (let frame = 0; frame < frameCount; frame++) {
    await page.evaluate(t => window.renderAt(t), frame / frameRate);
    await page.screenshot({ path: path.join(tempDir, `frame-${String(frame).padStart(4, '0')}.png`) });
    if (frame % 48 === 0) process.stdout.write(`Rendered ${frame}/${frameCount} frames\\n`);
  }
  await browser.close(); browser = undefined;

  // Stable lavfi sine sources: layered electronic chord bed plus six timed digital chimes.
  const tone = (frequency, duration = 15) => `sine=frequency=${frequency}:sample_rate=48000:duration=${duration}`;
  const fxTimes = [550, 2550, 3350, 6650, 11650, 13000];
  const fxFreqs = [880, 1046, 1320, 880, 990, 1318];
  const audioInputs = [
    '-f','lavfi','-i',tone(110),
    '-f','lavfi','-i',tone(164.81),
    '-f','lavfi','-i',tone(220)
  ];
  for (let i = 0; i < fxFreqs.length; i++) {
    audioInputs.push('-f','lavfi','-i',tone(fxFreqs[i], 0.42));
  }
  const audioFilters = [
    '[1:a]volume=0.035[m1]',
    '[2:a]volume=0.025[m2]',
    '[3:a]volume=0.018[m3]',
    '[m1][m2][m3]amix=inputs=3:duration=first,lowpass=f=4200,volume=0.9[music]'
  ];
  for (let i = 0; i < fxFreqs.length; i++) {
    audioFilters.push(`[${i + 4}:a]volume=0.16,afade=t=out:st=0.18:d=0.24,adelay=${fxTimes[i]}| ${fxTimes[i]}[fx${i}]`.replace('| ', '|'));
  }
  audioFilters.push(
    '[fx0][fx1][fx2][fx3][fx4][fx5]amix=inputs=6:duration=longest[effects]',
    '[music][effects]amix=inputs=2:duration=first,alimiter=limit=0.88,afade=t=in:st=0:d=0.7,afade=t=out:st=14.2:d=0.8[a]'
  );
  await run('ffmpeg', [
    '-hide_banner','-loglevel','error','-y',
    '-framerate',String(frameRate),'-i',path.join(tempDir,'frame-%04d.png'),
    ...audioInputs,
    '-filter_complex',audioFilters.join(';'),
    '-map','0:v:0','-map','[a]','-frames:v',String(frameCount),
    '-c:v','libx264','-preset','veryfast','-crf','20','-pix_fmt','yuv420p',
    '-c:a','aac','-b:a','192k','-ar','48000','-shortest','-movflags','+faststart',outputFile
  ]);
  process.stdout.write(`Created ${outputFile}\\n`);
} finally {
  if (browser) await browser.close();
  await rm(tempDir, { recursive: true, force: true });
}
