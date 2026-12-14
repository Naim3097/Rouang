#!/usr/bin/env node
/**
 * Cut the landing page's hero film: several shots of one finished project, each dissolving into
 * the next and the last into the first, as one silent loop with no visible seam.
 *
 *   node scripts/media/landing-film.cjs <source-dir>
 *
 * Reads scripts/media/landing-film.json. For each cut (wide 16:9 for large screens, narrow 9:16 for
 * a phone held upright) it crops every shot around its focusX, applies the ROUANG grade (as
 * films.cjs does), dissolves the shots into each other, and closes the loop: the chain runs on into
 * the first shot again and is trimmed so that its last frame leads straight into its first. Audio
 * and ALL metadata are dropped. H.264 MP4 with fast start, and the loop's first frame as its poster
 * (the hero's still, so the still and the film line up exactly). Output: public/films/landing/.
 */
const fs = require("fs");
const path = require("path");
const { execFileSync } = require("child_process");

const root = path.resolve(__dirname, "../..");
const srcDir = process.argv[2];
if (!srcDir) {
  console.error("Usage: node scripts/media/landing-film.cjs <source-dir>");
  process.exit(1);
}
const cfg = JSON.parse(fs.readFileSync(path.join(__dirname, "landing-film.json"), "utf8"));
const src = path.join(srcDir, cfg.source);
if (!fs.existsSync(src)) {
  console.error(`Missing ${src}`);
  process.exit(1);
}

// The same grade as films.cjs and export.cjs.
function gradeFilter(k) {
  const mix = `colorchannelmixer=rr=${(1 + 0.025 * k) * 1.01}:rg=${0.01 * k}:gg=1.01:br=0:bg=${0.01 * k}:bb=${(1 - 0.035 * k) * 1.01}`;
  return [mix, `eq=saturation=${1 - 0.1 * k}`, `curves=all='0/${((6 * k) / 255).toFixed(4)} 1/${(1 - 0.05 * k + (6 * k) / 255).toFixed(4)}'`].join(",");
}

const v = JSON.parse(execFileSync("ffprobe", ["-v", "error", "-print_format", "json", "-show_streams", src]).toString()).streams.find(
  (s) => s.codec_type === "video",
);
const SW = v.width;
const SH = v.height;
const { fade, fps } = cfg;
// The chain: every shot, then the first again to close the loop.
const chain = [...cfg.shots, cfg.shots[0]];
const durations = chain.map((s) => +(s.end - s.start).toFixed(3));
// The loop's length: every shot once, less one dissolve per shot (the last dissolve is into the first).
const loop = +(cfg.shots.reduce((t, s) => t + (s.end - s.start), 0) - cfg.shots.length * fade).toFixed(3);

const outDir = path.join(root, "public/films/landing");
fs.mkdirSync(outDir, { recursive: true });
const manifest = { source: cfg.source, seconds: loop, cuts: {} };

for (const cut of cfg.cuts) {
  const aspect = cut.width / cut.height;
  const args = ["-v", "error", "-y"];
  for (const s of chain) args.push("-ss", String(s.start), "-t", String(+(s.end - s.start).toFixed(3)), "-i", src);
  const parts = chain.map((s, i) => {
    // The largest crop of the cut's shape, centred on the shot's focus.
    const ch = SH;
    const cw = Math.min(SW, Math.round((ch * aspect) / 2) * 2);
    const cx = Math.max(0, Math.min(SW - cw, Math.round((s.focusX ?? 0.5) * SW - cw / 2)));
    return `[${i}:v]crop=${cw}:${ch}:${cx}:0,scale=${cut.width}:${cut.height}:flags=lanczos,fps=${fps},${gradeFilter(cfg.grade)},format=yuv420p,settb=AVTB,setpts=PTS-STARTPTS[s${i}]`;
  });
  // Dissolves: each shot starts dissolving in where the chain so far ends, less one fade.
  let prev = "s0";
  let at = durations[0];
  for (let i = 1; i < chain.length; i++) {
    const offset = +(at - fade).toFixed(3);
    parts.push(`[${prev}][s${i}]xfade=transition=fade:duration=${fade}:offset=${offset}[x${i}]`);
    prev = `x${i}`;
    at = offset + durations[i];
  }
  // From one fade into the first shot to the same point in its repeat: the last frame leads into the first.
  parts.push(`[${prev}]trim=start=${fade}:duration=${loop},setpts=PTS-STARTPTS[out]`);

  const mp4 = path.join(outDir, `${cfg.out}-${cut.shape}.mp4`);
  const jpg = path.join(outDir, `${cfg.out}-${cut.shape}.jpg`);
  execFileSync("ffmpeg", [
    ...args,
    "-filter_complex", parts.join(";"),
    "-map", "[out]",
    "-an", "-map_metadata", "-1", "-map_chapters", "-1",
    "-c:v", "libx264", "-preset", "slow", "-crf", String(cut.crf),
    "-maxrate", cut.maxrate, "-bufsize", `${parseFloat(cut.maxrate) * 2}M`,
    "-profile:v", "high", "-pix_fmt", "yuv420p", "-movflags", "+faststart",
    mp4,
  ]);
  execFileSync("ffmpeg", ["-v", "error", "-y", "-i", mp4, "-frames:v", "1", "-q:v", "3", "-map_metadata", "-1", jpg]);
  manifest.cuts[cut.shape] = {
    src: `/films/landing/${cfg.out}-${cut.shape}.mp4`,
    poster: `/films/landing/${cfg.out}-${cut.shape}.jpg`,
    width: cut.width,
    height: cut.height,
    kb: Math.round(fs.statSync(mp4).size / 1024),
    posterKb: Math.round(fs.statSync(jpg).size / 1024),
  };
  console.log(cut.shape, `${cut.width}x${cut.height}`, `${loop}s`, `${manifest.cuts[cut.shape].kb} KB`, `(poster ${manifest.cuts[cut.shape].posterKb} KB)`);
}
fs.writeFileSync(path.join(__dirname, "landing-film-manifest.json"), JSON.stringify(manifest, null, 2) + "\n");
