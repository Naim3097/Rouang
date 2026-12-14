#!/usr/bin/env node
/**
 * Encode a project's full-length film for the web (round 17: the Ampang highlight film).
 *
 *   node scripts/media/reel.cjs <source.mp4> <project> <out-name> <poster-seconds>
 *
 * The source is the videographer's master (kept outside the repository: 1.1 GB for Ampang). This
 * writes to public/films/projects/<project>/:
 *   <out-name>-av1.mp4  AV1 (SVT-AV1), 1080p, the source's frame rate, for browsers that play AV1
 *   <out-name>.mp4      H.264 High, 720p, the same frame rate, for every other browser
 *   <out-name>.jpg      the still shown before it plays: the frame at <poster-seconds>
 * Both films keep the soundtrack (AAC, 128 kb/s stereo), drop ALL metadata (creation time, any
 * location) and start with the index (fast start), so they stream as soon as play is pressed. A
 * keyframe every 2 seconds keeps seeking quick. The settings hold each file under 50 MB for a film
 * of about five minutes (GitHub warns above that), without dropping to 25 fps: Ampang's 4:44 at 50 fps
 * came to 46.8 MB (AV1) and 48.3 MB (H.264), from 1.1 GB.
 */
const fs = require("fs");
const path = require("path");
const { execFileSync } = require("child_process");
const sharp = require("sharp");

const [src, project, out, posterAt] = process.argv.slice(2);
if (!src || !project || !out || !posterAt) {
  console.error("Usage: node scripts/media/reel.cjs <source.mp4> <project> <out-name> <poster-seconds>");
  process.exit(1);
}
const dir = path.resolve(__dirname, "../../public/films/projects", project);
fs.mkdirSync(dir, { recursive: true });
const common = ["-map", "0:v:0", "-map", "0:a:0?", "-map_metadata", "-1", "-map_chapters", "-1", "-g", "100", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "128k", "-ac", "2", "-movflags", "+faststart"];
const run = (args) => execFileSync("ffmpeg", ["-v", "error", "-y", "-i", src, ...args], { stdio: "inherit" });

run(["-vf", "scale=1920:1080:flags=lanczos", "-c:v", "libsvtav1", "-preset", "6", "-crf", "43", ...common, path.join(dir, `${out}-av1.mp4`)]);
run(["-vf", "scale=1280:720:flags=lanczos", "-c:v", "libx264", "-preset", "slow", "-crf", "26", "-maxrate", "2M", "-bufsize", "4M", "-profile:v", "high", "-level", "4.0", ...common, path.join(dir, `${out}.mp4`)]);

(async () => {
  const frame = execFileSync("ffmpeg", ["-v", "error", "-ss", String(posterAt), "-i", src, "-frames:v", "1", "-f", "image2pipe", "-c:v", "png", "-"], { maxBuffer: 64 * 1024 * 1024 });
  await sharp(frame).resize({ width: 1920, withoutEnlargement: true }).jpeg({ quality: 82, mozjpeg: true }).toFile(path.join(dir, `${out}.jpg`));
  for (const f of [`${out}-av1.mp4`, `${out}.mp4`, `${out}.jpg`]) {
    console.log(f, `${(fs.statSync(path.join(dir, f)).size / 1048576).toFixed(1)} MB`);
  }
})();
