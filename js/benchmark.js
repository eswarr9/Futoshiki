import { run } from "./metrics.js";
import { solvers } from "./solvers.js";
export function benchmark(cases) {
  const samples = solvers.map(() => []);
  const rows = [];
  // One observation times the entire selected set, adding solver times only.
  for (let round = 0; round < 33; round++) {
    for (let j = 0; j < 4; j++) {
      const i = (round + j) % 4;
      let total;
      for (const { p, pref } of cases) {
        // Average repeated measurements to reduce browser clock quantization.
        const repeats = cases.length === 1 ? 50 : 5;
        let elapsed = 0,
          stats;
        for (let k = 0; k < repeats; k++) {
          stats = run(solvers[i], p, pref).stats;
          if (!stats.valid) throw new Error("Invalid benchmark solution");
          elapsed += stats.ms;
        }
        stats.ms = elapsed / repeats;
        if (!total) total = stats;
        else
          for (const key in stats) {
            if (key === "valid") total.valid = total.valid && stats.valid;
            else if (["frontier", "depth"].includes(key) && stats[key] != null)
              total[key] = Math.max(total[key], stats[key]);
            else if (stats[key] != null) total[key] += stats[key];
          }
      }
      if (round >= 3) samples[i].push(total.ms);
      rows[i] = total;
    }
  }
  rows.forEach((row, i) => {
    const times = samples[i].sort((a, b) => a - b);
    row.ms = Number(((times[14] + times[15]) / 2).toFixed(5));
  });
  return rows;
}
if (typeof self !== "undefined" && typeof document === "undefined")
  self.onmessage = (e) => self.postMessage(benchmark(e.data));
