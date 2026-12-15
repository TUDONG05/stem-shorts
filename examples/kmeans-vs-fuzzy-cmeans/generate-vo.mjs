// Voiceover generation for this example, via edge-tts (free, no API key —
// Microsoft Edge neural voices). Shells out to the `edge-tts` CLI once per
// caption line, writes one mp3 per line into assets/vo/, and records the real
// duration of each clip in assets/vo/durations.json (measured with ffprobe) so
// the animation timing in index.html follows the audio instead of an estimate.
//
// SECTIONS below is the script of record for this video: `text` is what the
// voice reads, so English terms carry Vietnamese phonetic spelling there while
// the on-screen caption in index.html keeps the original spelling.
//
// See references/tts.md for voice and rate options.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { execFile } from "node:child_process";
import { promisify } from "node:util";

const execFileAsync = promisify(execFile);
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.basename(__dirname) === "scripts"
  ? path.resolve(__dirname, "..")
  : __dirname;
const REPO_ROOT = path.resolve(ROOT, "..", "..");

function loadEnv() {
  const envPath = path.join(REPO_ROOT, ".env");
  if (!fs.existsSync(envPath)) return {};
  const raw = fs.readFileSync(envPath, "utf8");
  const env = {};
  for (const line of raw.split("\n")) {
    const m = line.trim().match(/^([A-Z_]+)=(.*)$/);
    if (m) env[m[1]] = m[2].trim();
  }
  return env;
}

const { EDGE_TTS_VOICE, EDGE_TTS_RATE } = loadEnv();
const VOICE_ID = EDGE_TTS_VOICE || "vi-VN-NamMinhNeural";
const RATE = EDGE_TTS_RATE || "+20%";

const LINES = [
  { id: "line-1", text: "Đây là K-Means" },
  { id: "line-2", text: "Đây là Fuzzy C-Means" },
  { id: "line-3", text: "Sự khác nhau thực sự là gì?" },
  { id: "line-4", text: "K-Means gán mỗi điểm dữ liệu vào đúng một cụm duy nhất" },
  { id: "line-5", text: "Đây là kiểu phân cụm cứng, hard clustering" },
  { id: "line-6", text: "Không có khái niệm thuộc một phần vào cụm khác" },
  { id: "line-7", text: "Fuzzy C-Means cho mỗi điểm một độ thuộc với tất cả các cụm" },
  { id: "line-8", text: "Đây là kiểu phân cụm mềm, soft clustering" },
  { id: "line-9", text: "Một điểm có thể thuộc bảy mươi phần trăm cụm A và ba mươi phần trăm cụm B" },
  { id: "line-10", text: "K-Means: một điểm bằng một cụm. Fuzzy: một điểm bằng nhiều mức độ thuộc" },
  { id: "line-11", text: "K-Means lặp qua hai bước: gán điểm rồi cập nhật tâm cụm" },
  { id: "line-12", text: "Mỗi điểm được gán vào tâm cụm gần nhất" },
  { id: "line-13", text: "Tâm cụm là trung bình cộng của các điểm trong cụm" },
  { id: "line-14", text: "Fuzzy C-Means cũng lặp hai bước nhưng có trọng số mờ" },
  { id: "line-15", text: "Mỗi điểm đóng góp vào mọi tâm cụm theo độ thuộc của nó" },
  { id: "line-16", text: "Tâm cụm được tính bằng trung bình có trọng số" },
  { id: "line-17", text: "K-Means cập nhật cứng nhắc. Fuzzy cập nhật mềm dẻo hơn" },
  { id: "line-18", text: "K-Means tối ưu bằng cách tối thiểu khoảng cách Euclid" },
  { id: "line-19", text: "Gán điểm vào cụm có tâm gần nhất, argmin khoảng cách" },
  { id: "line-20", text: "Fuzzy C-Means thêm tham số mờ hóa, ký hiệu là m" },
  { id: "line-21", text: "Độ thuộc của một điểm với mọi cụm luôn có tổng bằng một" },
  { id: "line-22", text: "m càng lớn, ranh giới giữa các cụm càng mờ hơn" },
  { id: "line-23", text: "K-Means: công thức đơn giản. Fuzzy: có thêm tham số mờ" },
  { id: "line-24", text: "K-Means cực nhanh và dễ triển khai" },
  { id: "line-25", text: "Phù hợp dữ liệu lớn, cần xử lý tức thời" },
  { id: "line-26", text: "Fuzzy C-Means linh hoạt hơn với dữ liệu không rõ ràng" },
  { id: "line-27", text: "Xử lý tốt các điểm nằm ở ranh giới giữa nhiều cụm" },
  { id: "line-28", text: "Chọn K-Means khi cần tốc độ. Chọn Fuzzy khi cần độ chính xác mờ" },
  { id: "line-29", text: "K-Means rất nhạy cảm với điểm nhiễu, outlier" },
  { id: "line-30", text: "Ranh giới cứng dễ sai khi các cụm chồng lấn" },
  { id: "line-31", text: "Fuzzy C-Means chạy chậm hơn vì tính nhiều độ thuộc" },
  { id: "line-32", text: "Kết quả phụ thuộc vào việc chọn đúng tham số m" },
  { id: "line-33", text: "K-Means yếu khi dữ liệu chồng lấn. Fuzzy yếu về tốc độ" },
  { id: "line-34", text: "K-Means dùng để phân khúc khách hàng theo hành vi mua" },
  { id: "line-35", text: "Cũng dùng để nén ảnh bằng cách gom nhóm màu sắc" },
  { id: "line-36", text: "Fuzzy C-Means dùng trong phân vùng ảnh y tế" },
  { id: "line-37", text: "Nơi ranh giới giữa mô khỏe mạnh và mô bệnh không rõ ràng" },
  { id: "line-38", text: "K-Means hợp dữ liệu tách bạch. Fuzzy hợp dữ liệu mờ ranh giới" },
  { id: "line-39", text: "Cùng một tập dữ liệu, chạy qua cả hai thuật toán" },
  { id: "line-40", text: "K-Means chia cụm với đường biên thẳng, rõ ràng" },
  { id: "line-41", text: "Fuzzy C-Means cho ra vùng chuyển tiếp mềm giữa các cụm" },
  { id: "line-42", text: "Kết quả trực quan cho thấy rõ sự khác biệt về triết lý" },
  { id: "line-43", text: "Chọn đúng thuật toán tùy dữ liệu của bạn có ranh giới rõ hay mờ" },
];

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// edge-tts is an unofficial API and occasionally drops a request
// (NoAudioReceived) — retry a few times before failing the whole run.
async function generateSpeech(text, outPath, attempt = 1) {
  try {
    await execFileAsync("edge-tts", [
      "--voice",
      VOICE_ID,
      "--rate",
      RATE,
      "--text",
      text,
      "--write-media",
      outPath,
    ]);
  } catch (err) {
    if (attempt >= 3) throw err;
    await sleep(1000 * attempt);
    await generateSpeech(text, outPath, attempt + 1);
  }
}

async function getDuration(filePath) {
  const { stdout } = await execFileAsync("ffprobe", [
    "-v",
    "error",
    "-show_entries",
    "format=duration",
    "-of",
    "default=noprint_wrappers=1:nokey=1",
    filePath,
  ]);
  return parseFloat(stdout.trim());
}

async function main() {
  const outDir = path.join(ROOT, "assets", "vo");
  fs.mkdirSync(outDir, { recursive: true });
  const durations = {};

  for (const line of LINES) {
    const outPath = path.join(outDir, `${line.id}.mp3`);
    process.stdout.write(`Generating ${line.id}: "${line.text}" ... `);
    await generateSpeech(line.text, outPath);
    const dur = await getDuration(outPath);
    durations[line.id] = dur;
    console.log(`${dur.toFixed(2)}s`);
  }

  fs.writeFileSync(
    path.join(outDir, "durations.json"),
    JSON.stringify(durations, null, 2),
  );
  console.log("Done. Durations written to assets/vo/durations.json");
}

if (import.meta.url === `file://${process.argv[1]}`) {
  main().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}

export { LINES };
