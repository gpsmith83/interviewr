export {};

declare global {
  interface Window {
    interviewr: {
      ping: () => Promise<{ ok: true }>;
    };
  }
}
