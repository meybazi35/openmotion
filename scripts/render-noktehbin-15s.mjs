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

  // Original synthesized electronic underscore: warm chord bed, soft pulse and restrained high accents.
  const music = "aevalsrc=exprs=0.050*sin(2*PI*110*t)+0.026*sin(2*PI*164.81*t)+0.022*sin(2*PI*220*t)+0.012*sin(2*PI*329.63*t)+0.012*sin(2*PI*440*t)*pow(max(0,sin(2*PI*0.5*t)),8)|0.048*sin(2*PI*110*t)+0.025*sin(2*PI*164.81*t)+0.021*sin(2*PI*220*t)+0.012*sin(2*PI*329.63*t)+0.012*sin(2*PI*440*t)*pow(max(0,sin(2*PI*0.5*t)),8):sample_rate=48000:duration=15";
  const effects = "aevalsrc=exprs=(if(between(t,0.55,1.15),0.17*sin(2*PI*(620+900*(t-0.55))*(t-0.55))*exp(-5*(t-0.55)),0)+if(between(t,2.55,2.95),0.20*sin(2*PI*1046*(t-2.55))*exp(-12*(t-2.55)),0)+if(between(t,3.35,3.95),0.18*sin(2*PI*(500+1200*(t-3.35))*(t-3.35))*exp(-5*(t-3.35)),0)+if(between(t,6.65,7.05),0.20*sin(2*PI*880*(t-6.65))*exp(-10*(t-6.65)),0)+if(between(t,11.65,12.25),0.18*sin(2*PI*(520+1000*(t-11.65))*(t-11.65))*exp(-5*(t-11.65)),0)+if(between(t,13.0,13.55),0.20*sin(2*PI*1318.5*(t-13.0))*exp(-9*(t-13.0)),0))|(if(between(t,0.55,1.15),0.17*sin(2*PI*(620+900*(t-0.55))*(t-0.55))*exp(-5*(t-0.55)),0)+if(between(t,2.55,2.95),0.20*sin(2*PI*1046*(t-2.55))*exp(-12*(t-2.55)),0)+if(between(t,3.35,3.95),0.18*sin(2*PI*(500+1200*(t-3.35))*(t-3.35))*exp(-5*(t-3.35)),0)+if(between(t,6.65,7.05),0.20*sin(2*PI*880*(t-6.65))*exp(-10*(t-6.65)),0)+if(between(t,11.65,12.25),0.18*sin(2*PI*(520+1000*(t-11.65))*(t-11.65))*exp(-5*(t-11.65)),0)+if(between(t,13.0,13.55),0.20*sin(2*PI*1318.5*(t-13.0))*exp(-9*(t-13.0)),0)):sample_rate=48000:duration=15";
  await run('ffmpeg', [
    '-hide_banner','-loglevel','error','-y',
    '-framerate',String(frameRate),'-i',path.join(tempDir,'frame-%04d.png'),
    '-f','lavfi','-i',music,'-f','lavfi','-i',effects,
    '-filter_complex','[1:a]lowpass=f=4200,volume=0.82[m];[2:a]volume=0.72,highpass=f=180[fx];[m][fx]amix=inputs=2:duration=first:dropout_transition=0,alimiter=limit=0.88,afade=t=in:st=0:d=0.7,afade=t=out:st=14.2:d=0.8[a]',
    '-map','0:v:0','-map','[a]','-frames:v',String(frameCount),
    '-c:v','libx264','-preset','veryfast','-crf','20','-pix_fmt','yuv420p',
    '-c:a','aac','-b:a','192k','-ar','48000','-shortest','-movflags','+faststart',outputFile
  ]);
  process.stdout.write(`Created ${outputFile}\\n`);
} finally {
  if (browser) await browser.close();
  await rm(tempDir, { recursive: true, force: true });
}
