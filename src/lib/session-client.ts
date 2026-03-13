export function getOrCreateSession() {
  if (typeof window === "undefined") {
    return {
      sessionId: "",
      sessionStartTime: "",
    };
  }

  const existingSessionId = window.localStorage.getItem("auto-capture-session-id");
  const existingSessionStart = window.sessionStorage.getItem("auto-capture-session-start");

  const sessionId = existingSessionId || crypto.randomUUID();
  const sessionStartTime = existingSessionStart || new Date().toISOString();

  window.localStorage.setItem("auto-capture-session-id", sessionId);
  window.sessionStorage.setItem("auto-capture-session-start", sessionStartTime);

  return {
    sessionId,
    sessionStartTime,
  };
}

export function getSessionSnapshot(sessionStartTime: string) {
  if (typeof window === "undefined") {
    return {
      screenResolution: "",
      timezone: "",
      language: "",
      sessionDuration: 0,
    };
  }

  const startedAt = new Date(sessionStartTime).getTime();
  const sessionDuration = Number.isNaN(startedAt) ? 0 : Math.max(0, Math.floor((Date.now() - startedAt) / 1000));

  return {
    screenResolution: `${window.screen.width} x ${window.screen.height}`,
    timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
    language: navigator.language,
    sessionDuration,
  };
}