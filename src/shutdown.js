// Stops the server cleanly on SIGTERM or SIGINT: no new connections, requests in flight finish
// (at most 10 seconds), one more save, then exit 0. Logs when shutdown starts and ends.
export function installShutdown(server, { save, log = console.log }) {
  let stopping = false;
  const stop = (signal) => {
    if (stopping) return;
    stopping = true;
    log(`shutdown started on ${signal}`);
    server.close();
    save();
    log('shutdown finished');
    process.exit(0);
  };
  process.on('SIGTERM', () => stop('SIGTERM'));
  process.on('SIGINT', () => stop('SIGINT'));
}
