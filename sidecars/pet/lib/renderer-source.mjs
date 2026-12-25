// Concatenates the renderer files into the one script that gets injected into the app.
import { existsSync, readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { homedir } from 'node:os';
import { dirname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const RENDERER = join(HERE, '..', 'renderer');
export const ART_DIR = join(HERE, '..', 'art');
const FILES = ['util.js', 'styles.js', 'rig.js', 'fx.js', 'behavior.js', 'pet.js'];

export const BINDING = '__hagemiCall';

// embedded: running in the side pane's own page, a frame of the app, rather than over the window.
// desktop: running in the floating desktop window (desktop/main.mjs), over the whole screen.
export function rendererSource({ standalone = false, embedded = false, desktop = false } = {}) {
  const rigData = readFileSync(join(ART_DIR, 'rig.json'), 'utf8');
  const winterRigData = readFileSync(join(ART_DIR, 'winter', 'rig.json'), 'utf8');
  const body = FILES.map(file => readFileSync(join(RENDERER, file), 'utf8')).join('\n');
  const version = createHash('sha256').update(body + rigData + winterRigData).digest('hex').slice(0, 16);
  // Runs in an isolated world, so these names never touch the app's own globals.
  const hasMotion = hasMotionPack();
  const source = `(async () => {
    'use strict';
    ${embedded ? '' : 'if (window !== window.top) return;'}
    if (window.__hagemiPet) { window.__hagemiPet.dispose(); window.__hagemiPet = null; }
    const HAGEMI = { rigData: ${rigData}, outfits: { winter: ${winterRigData} }, motionPack: ${hasMotion} };
${body}
    const send = message => { try { window.${BINDING}(JSON.stringify(message)); } catch {} };
    window.__hagemiPet = await HAGEMI.boot(send, { standalone: ${standalone}, embedded: ${embedded}, desktop: ${desktop} });
  })().catch(error => { try { window.${BINDING}(JSON.stringify({ type: 'error', message: String(error && error.stack || error).slice(0, 800) })); } catch {} });`;
  return { source, version };
}

// Art is requested by name from the renderer, so the name is untrusted input.
const ART_NAME = /^(?:winter\/)?(?:(?:blink|tail|under|cut)\/)?[a-z0-9_-]{1,32}$/;
export function readArt(name) {
  if (typeof name !== 'string' || !ART_NAME.test(name)) return null;
  try {
    return readFileSync(normalize(join(ART_DIR, `${name}.webp`))).toString('base64');
  } catch {
    return null;
  }
}

// External 30fps transparent VP9 WebM pack (streamed directly from E:\ai_chan_pack with 0 C-drive copy).
const MOTION_CLIPS = Object.freeze({
  idle: '动作_待机_idle.webm',
  look: '动作_东张西望_look.webm',
  wave: '动作_招手_wave.webm',
  move_left: '动作_左移_move-left.webm',
  move_right: '动作_右移_move-right.webm',
  jump: '动作_蹦跳_jump.webm',
  working: '动作_打工_working.webm',
  reviewing: '动作_审阅_reviewing.webm',
  waiting: '动作_等待_waiting.webm',
  fail: '动作_出错委屈_fail.webm',
  sleep_enter: '互动_入睡_sleep-enter.webm',
  sleep_loop: '互动_呼呼大睡_sleep-loop.webm',
  wake: '互动_醒来_wake.webm',
  throw_start: '互动_拎起开始_throw-start.webm',
  throw_loop: '互动_拎起循环_throw-loop.webm',
  land_recover: '互动_落地起身_land-recover.webm',
  cheerful: '情绪_开心_cheerful.webm',
  shy: '情绪_害羞_shy.webm',
  starry: '情绪_星星眼_starry.webm',
  angry: '情绪_生气_angry.webm',
  confused: '情绪_疑惑_confused.webm',
  serious: '情绪_认真_serious.webm',
  exasperated: '情绪_无语_exasperated.webm',
  frightened: '情绪_惊吓_frightened.webm',
});

function resolveMotionDir() {
  const candidates = [
    process.env.HAGEMI_MOTION_DIR,
    'E:\\ai_chan_pack\\03_Gemini_猫娘\\ai_buddy_动效视频_30fps',
    join(homedir(), '.gemini', 'antigravity', 'scratch', 'ai_chan_pack', '03_Gemini_猫娘', 'ai_buddy_动效视频_30fps'),
  ].filter(Boolean);
  for (const dir of candidates) {
    try {
      if (existsSync(join(dir, MOTION_CLIPS.idle))) return dir;
    } catch {}
  }
  return null;
}

export function hasMotionPack() {
  return resolveMotionDir() !== null;
}

export function readMotionVideo(clip) {
  if (typeof clip !== 'string' || !Object.prototype.hasOwnProperty.call(MOTION_CLIPS, clip)) return null;
  const dir = resolveMotionDir();
  if (!dir) return null;
  try {
    return readFileSync(normalize(join(dir, MOTION_CLIPS[clip]))).toString('base64');
  } catch {
    return null;
  }
}
