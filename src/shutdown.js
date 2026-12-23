// Stops the server cleanly on SIGTERM or SIGINT: no new connections, requests in flight finish
// (at most 10 seconds), one more save, then exit 0. Logs when shutdown starts and ends.
export function installShutdown(server, { save, log = console.log, timeoutMs = 10000 }) {
  let stopping = false;
  const stop = (signal) => {
    if (stopping) return;
    stopping = true;
    log(`shutdown started on ${signal}`);
    const finish = () => {
      save();
      log('shutdown finished');
      process.exit(0);
    };
    const timer = setTimeout(finish, timeoutMs);
    server.close(() => {
      clearTimeout(timer);
      finish();
    });
  };
  process.on('SIGTERM', () => stop('SIGTERM'));
  process.on('SIGINT', () => stop('SIGINT'));
}
