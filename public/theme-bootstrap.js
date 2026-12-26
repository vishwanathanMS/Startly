(function () {
  try {
    var mode = localStorage.getItem('startly:v2:theme') || 'system';
    var prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    var resolved = mode === 'system' ? (prefersDark ? 'dark' : 'light') : mode;
    document.documentElement.setAttribute('data-theme', resolved === 'dark' ? 'dark' : 'light');

    var settingsRaw = localStorage.getItem('startly:v2:settings');
    if (settingsRaw) {
      var parsed = JSON.parse(settingsRaw);
      var density = parsed && parsed.state && parsed.state.density;
      if (density === 'compact' || density === 'comfortable') {
        document.documentElement.setAttribute('data-density', density);
      }
    }
  } catch {
    document.documentElement.setAttribute('data-theme', 'light');
  }
})();
