(function () {
    var root = document.documentElement
    root.classList.remove('no-js')

    /* Theme toggle (persisted, falls back to system preference) */
    var toggles = document.querySelectorAll('.theme-toggle')
    try {
        var saved = localStorage.getItem('theme')
        if (saved) root.setAttribute('data-theme', saved)
    } catch (e) {}

    function currentTheme() {
        return root.getAttribute('data-theme') ||
            (window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark')
    }

    function syncToggleLabel() {
        var label = currentTheme() === 'light' ? 'Switch to dark theme' : 'Switch to light theme'
        toggles.forEach(function (t) { t.setAttribute('aria-label', label) })
    }
    syncToggleLabel()
    window.matchMedia('(prefers-color-scheme: light)').addEventListener('change', syncToggleLabel)

    toggles.forEach(function (t) {
        t.addEventListener('click', function () {
            var next = currentTheme() === 'light' ? 'dark' : 'light'
            function apply() {
                root.setAttribute('data-theme', next)
                try { localStorage.setItem('theme', next) } catch (e) {}
                syncToggleLabel()
            }
            var calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches
            if (document.startViewTransition && !calm) document.startViewTransition(apply)
            else apply()
        })
    })

    /* Pointer spotlight */
    if (window.matchMedia('(pointer: fine)').matches) {
        window.addEventListener('pointermove', function (e) {
            root.style.setProperty('--mx', e.clientX + 'px')
            root.style.setProperty('--my', e.clientY + 'px')
        }, { passive: true })
    }

    /* Time in a current role. The HTML carries a static value as a fallback;
       this keeps it current. Months are counted inclusively, like the static
       durations on past roles (start month through this month). */
    document.querySelectorAll('[data-since]').forEach(function (el) {
        var start = el.getAttribute('data-since').split('-')
        var now = new Date()
        var months = (now.getFullYear() - Number(start[0])) * 12 + (now.getMonth() + 1 - Number(start[1])) + 1
        if (!(months >= 1)) return
        var y = Math.floor(months / 12)
        var m = months % 12
        el.textContent = [y ? y + ' y' : '', m ? m + ' m' : ''].filter(Boolean).join(' ')
    })

    /* Stagger index for skill pills */
    document.querySelectorAll('.tags').forEach(function (list) {
        list.querySelectorAll('.tag').forEach(function (tag, i) { tag.style.setProperty('--i', i) })
    })

    /* Scroll reveal */
    var reveals = document.querySelectorAll('.reveal')
    if ('IntersectionObserver' in window) {
        var io = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                if (entry.isIntersecting) {
                    entry.target.classList.add('in')
                    io.unobserve(entry.target)
                }
            })
        }, { threshold: 0.08, rootMargin: '0px 0px -40px 0px' })
        reveals.forEach(function (el) { io.observe(el) })
    } else {
        reveals.forEach(function (el) { el.classList.add('in') })
    }

    /* Active nav link on scroll */
    var links = document.querySelectorAll('.nav a, .topbar-links a')
    var sections = Array.prototype.map.call(document.querySelectorAll('.nav a'), function (a) {
        return document.querySelector(a.getAttribute('href'))
    })
    var topbar = document.getElementById('topbar')
    var topbarLinks = topbar.querySelector('.topbar-links')
    if ('IntersectionObserver' in window) {
        var navIo = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                if (entry.isIntersecting) {
                    links.forEach(function (a) {
                        var on = a.getAttribute('href') === '#' + entry.target.id
                        a.classList.toggle('active', on)
                        if (on) {
                            a.setAttribute('aria-current', 'true')
                            if (topbarLinks.contains(a)) {
                                topbarLinks.scrollTo({
                                    left: a.offsetLeft - (topbarLinks.clientWidth - a.offsetWidth) / 2,
                                    behavior: 'smooth'
                                })
                            }
                        } else a.removeAttribute('aria-current')
                    })
                }
            })
        }, { rootMargin: '-40% 0px -55% 0px' })
        sections.forEach(function (s) { if (s) navIo.observe(s) })
    }

    /* Collapsible detail: closed on phones, always open elsewhere and in print.
       The content is in the HTML either way, so crawlers and no-JS visitors see it. */
    var folds = document.querySelectorAll('.fold')
    var phone = window.matchMedia('(max-width: 639px)')
    function setFolds(open) { folds.forEach(function (f) { f.open = open }) }
    function armFolds() { requestAnimationFrame(function () { root.classList.add('folds-ready') }) }
    setFolds(!phone.matches)
    armFolds() /* enable the open/close animation only after the initial state is set */
    phone.addEventListener('change', function (e) { setFolds(!e.matches) })
    window.addEventListener('beforeprint', function () {
        root.classList.remove('folds-ready') /* no animation while printing */
        setFolds(true)
    })
    window.addEventListener('afterprint', function () {
        setFolds(!phone.matches)
        armFolds()
    })

    /* Open the fold that contains a hash target */
    function openForHash() {
        var id = decodeURIComponent(location.hash.slice(1))
        var target = id && document.getElementById(id)
        var fold = target && target.closest('.fold')
        if (fold) fold.open = true
    }
    window.addEventListener('hashchange', openForHash)
    openForHash()

    /* Show the mobile section bar once the intro block has scrolled away */
    var side = document.querySelector('.side')
    if ('IntersectionObserver' in window && side) {
        new IntersectionObserver(function (entries) {
            topbar.classList.toggle('show', !entries[0].isIntersecting)
        }).observe(side)
    }
})()
