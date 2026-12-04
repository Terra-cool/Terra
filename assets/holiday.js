/* Terra — holiday season on the landing page (Dec 1 - Jan 6, every year).
 *
 * Turns on the winter section, a light snowfall over the hero and a seasonal pill. The phone
 * mockup shows the most-liked photo from the community's "First Snow" challenge when there is
 * one (public API, credited to its photographer); otherwise the usual photo stays.
 */
(function () {
    var FIRST_SEASON_YEAR = 2026;
    var API = 'https://api.terra.photos';
    var CDN = 'https://terra.photos/cdn-cgi/imagedelivery/KQHYu9Cpu1CdECmhpNzhEg/';

    function seasonYear(d) {
        var m = d.getMonth() + 1;
        var y = null;
        if (m === 12) y = d.getFullYear();
        else if (m === 1 && d.getDate() < 7) y = d.getFullYear() - 1;
        return y !== null && y >= FIRST_SEASON_YEAR ? y : null;
    }

    // ?holiday=1 previews the season on any date (handy for checking the page in July).
    var preview = /[?&]holiday=1\b/.test(location.search);
    var year = seasonYear(new Date()) || (preview ? Math.max(FIRST_SEASON_YEAR, new Date().getFullYear()) : null);
    if (year === null) return;

    var root = document.documentElement;
    root.classList.add('is-holiday');

    document.querySelectorAll('[data-season-year]').forEach(function (el) { el.textContent = String(year); });
    document.querySelectorAll('[data-next-year]').forEach(function (el) { el.textContent = String(year + 1); });

    var section = document.getElementById('holiday');
    if (section) section.hidden = false;

    var pill = document.getElementById('heroPill');
    if (pill) {
        pill.setAttribute('href', '#holiday');
        pill.innerHTML = '<b>WINTER ' + year + '</b> Holiday challenges are live &rarr;';
    }

    var navLinks = document.querySelector('.nav-links');
    if (navLinks && !navLinks.querySelector('a[href="/#holiday"]')) {
        var li = document.createElement('li');
        li.innerHTML = '<a href="/#holiday">Winter</a>';
        navLinks.insertBefore(li, navLinks.firstChild);
    }

    // Snowfall over the hero (skipped when the visitor prefers reduced motion).
    var snow = document.getElementById('heroSnow');
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (snow && !reduce) {
        var frag = document.createDocumentFragment();
        for (var i = 0; i < 36; i++) {
            var f = document.createElement('i');
            var size = 2 + Math.random() * 4;
            f.style.left = (Math.random() * 100).toFixed(2) + '%';
            f.style.width = f.style.height = size.toFixed(1) + 'px';
            f.style.opacity = (0.35 + Math.random() * 0.55).toFixed(2);
            f.style.animationDuration = (9 + Math.random() * 10).toFixed(1) + 's';
            f.style.animationDelay = (-Math.random() * 18).toFixed(1) + 's';
            f.style.setProperty('--drift', ((Math.random() - 0.5) * 60).toFixed(0) + 'px');
            frag.appendChild(f);
        }
        snow.appendChild(frag);
    }

    // Community photo for the phone mockup: top "First Snow" entry of this season.
    var img = document.getElementById('heroPostImg');
    if (!img || !window.fetch) return;
    var challengeId = 'h' + String(year % 100).padStart(2, '0') + 'snow';
    var controller = 'AbortController' in window ? new AbortController() : null;
    var timer = setTimeout(function () { if (controller) controller.abort(); }, 4000);
    fetch(API + '/api/public/challenge_posts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ challenge_id: challengeId, sort: 'likes', min: 0, max: 1 }),
        signal: controller ? controller.signal : undefined
    })
        .then(function (r) { return r.ok ? r.json() : null; })
        .then(function (data) {
            var post = data && data.success && data.results && data.results[0];
            if (!post || !/^[A-Za-z0-9_.-]+$/.test(post.first_image_id || '')) return;
            var next = new Image();
            next.onload = function () {
                img.src = next.src;
                img.alt = 'First Snow ' + year + ' photo by @' + (post.username || 'a Terra photographer');
                var set = function (id, text) { var el = document.getElementById(id); if (el) el.textContent = text; };
                set('heroPostBadge', '❄ First Snow ' + year);
                set('heroPostUser', '@' + (post.username || 'terra'));
                set('heroPostCap', post.caption || 'The first snow of the season.');
                set('heroPostTags', '#Snow #Winter #FirstSnow');
            };
            next.src = CDN + encodeURIComponent(post.first_image_id) + '/public';
        })
        .catch(function () { /* keep the default photo */ })
        .then(function () { clearTimeout(timer); });
})();
