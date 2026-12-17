// Writes one JSON line per info-level entry. A missing level is silent.
const ORDER = { debug: 0, info: 1, warn: 2, error: 3 };

export function createLogger({ level, write }) {
  return {
    info(fields) {
      if (ORDER[level] !== undefined && ORDER[level] <= ORDER.info) write(JSON.stringify(fields));
    },
  };
}
