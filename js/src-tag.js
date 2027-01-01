// Ad attribution without cookies: a landing URL like ?src=gads-tpl is kept for this tab
// (sessionStorage) and sends the install / copy-template links to the ad counter pages
// (install-ad.html, copy-template-ad.html, install-claude-ad.html, install-chatgpt-ad.html). Cloudflare Web Analytics drops query strings,
// so the separate path is what it counts; ?from= keeps the source for anything else.
(function () {
    var src = null;
    try {
        var fromUrl = new URLSearchParams(location.search).get('src');
        if (fromUrl && /^[a-z0-9-]{1,30}$/i.test(fromUrl)) {
            src = fromUrl.toLowerCase();
            sessionStorage.setItem('ctms-src', src);
        } else {
            src = sessionStorage.getItem('ctms-src');
        }
    } catch (e) { /* storage blocked: tag only when src is in this URL */ }
    if (!src) return;

    var links = document.querySelectorAll('a[href^="install.html"], a[href^="copy-template.html"], a[href^="/install.html"], a[href^="/copy-template.html"], ' +
        'a[href^="install-salesforce.html"], a[href^="install-salesforce-sandbox.html"]');
    for (var i = 0; i < links.length; i++) {
        var url = new URL(links[i].getAttribute('href'), location.href);
        url.searchParams.set('from', (url.searchParams.get('from') || 'link') + '-' + src);
        var path = url.pathname.replace(/^\//, '').replace(/\.html$/, '-ad.html');
        links[i].setAttribute('href', path + url.search + url.hash);
    }

    // Claude and ChatGPT links leave the site directly; ad visitors pass a counter page first
    var connect = {
        'https://claude.ai/directory/connectors/ctms-container-tracking': 'install-claude-ad.html',
        'https://chatgpt.com/plugins/plugin_asdk_app_6b0c58d94f488191ba5a49bdfb6b4b78': 'install-chatgpt-ad.html'
    };
    Object.keys(connect).forEach(function (target) {
        var out = document.querySelectorAll('a[href="' + target + '"]');
        for (var j = 0; j < out.length; j++) {
            out[j].setAttribute('href', connect[target] + '?from=link-' + encodeURIComponent(src));
        }
    });
})();
