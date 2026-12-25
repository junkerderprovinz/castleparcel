// A slider for a limit in gigabytes. One step past the largest size stands for no limit, which the server keeps as 0.
const GB = 2 ** 30;

export function gbScale(min: number, largest: number, step: number) {
  const max = largest + step;
  return {
    min,
    max,
    step,
    noLimit: (position: number) => position >= max,
    toBytes: (position: number) => (position >= max ? 0 : position * GB),
    toPosition: (bytes: number) => (bytes === 0 ? max : Math.min(largest, Math.max(min, Math.round(bytes / GB / step) * step))),
  };
}
