async function routesCached(): Promise<boolean> {
  if (!("caches" in window)) return false;
  const names = await caches.keys();
  const shell = names.find((n) => n.startsWith("jf-shell-"));
  if (!shell) return false;
  const cache = await caches.open(shell);
  const home = await cache.match("/");
  const glance = await cache.match("/glance/");
  return Boolean(home && glance);
}

export type SwRegistrationCallbacks = {
  onReady: (ready: boolean) => void;
  onUpdateAvailable?: (apply: () => void) => void;
};

export async function registerServiceWorker(
  callbacks: SwRegistrationCallbacks | ((ready: boolean) => void),
): Promise<void> {
  const onReady =
    typeof callbacks === "function" ? callbacks : callbacks.onReady;
  const onUpdateAvailable =
    typeof callbacks === "function" ? undefined : callbacks.onUpdateAvailable;

  if (typeof window === "undefined" || !("serviceWorker" in navigator)) {
    onReady(false);
    return;
  }

  try {
    const reg = await navigator.serviceWorker.register("/sw.js", { scope: "/" });

    const tick = async () => {
      onReady(await routesCached());
    };
    await tick();
    window.setTimeout(() => {
      void tick();
    }, 1000);
    window.setTimeout(() => {
      void tick();
    }, 3000);

    const promptWaiting = (worker: ServiceWorker | null) => {
      if (!worker || !onUpdateAvailable) return;
      onUpdateAvailable(() => {
        worker.postMessage({ type: "SKIP_WAITING" });
      });
    };

    if (reg.waiting) {
      promptWaiting(reg.waiting);
    }

    reg.addEventListener("updatefound", () => {
      const installing = reg.installing;
      if (!installing) return;
      installing.addEventListener("statechange", () => {
        if (installing.state === "installed" && navigator.serviceWorker.controller) {
          promptWaiting(reg.waiting ?? installing);
        } else if (installing.state === "installed") {
          void tick();
        }
      });
    });

    let refreshing = false;
    navigator.serviceWorker.addEventListener("controllerchange", () => {
      if (refreshing) return;
      refreshing = true;
      window.location.reload();
    });
  } catch {
    onReady(false);
  }
}
