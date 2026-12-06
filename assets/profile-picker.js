(() => {
    const preferenceKey = 'dirk-preferred-profile';
    const languagePreferenceKey = 'dirk-preferred-language';
    const destinations = new Map([
        ['music-en', 'en/'],
        ['music-nl', 'nl/'],
        ['software', 'software/']
    ]);
    const translations = {
        en: {
            title: 'Dirk Ornée | Music & Software Engineering',
            description: 'Explore Dirk Ornée’s work as a musician, mixing engineer, and software engineer.',
            languageNav: 'Language',
            intro: 'Select a profile.',
            musicTitle: 'Musician & Mixing Engineer',
            musicDescription: 'Have a look and listen to some of the projects I\'ve collaborated\n' +
                '                on.',
            musicAction: 'View music',
            softwareTitle: 'Software Engineer',
            softwareDescription: 'A glimpse into my work as a software engineer.',
            softwareAction: 'View software'
        },
        nl: {
            title: 'Dirk Ornée | Muziek & Software Engineering',
            description: 'Ontdek het werk van Dirk Ornée als muzikant, mix engineer en software engineer.',
            languageNav: 'Taal',
            intro: 'Kies een profiel.',
            musicTitle: 'Muzikant & Mixing Engineer',
            musicDescription: 'Neem een kijkje en luister naar een aantal projecten waaraan ik heb meegewerkt.',
            musicAction: 'Bekijk muziek',
            softwareTitle: 'Software Engineer',
            softwareDescription: 'Een kijkje in mijn werk als software engineer.',
            softwareAction: 'Bekijk software'
        }
    };

    const supportedLanguages = new Set(Object.keys(translations));
    const normalizeLanguage = value => {
        const language = value?.toLowerCase().split('-')[0];
        return supportedLanguages.has(language) ? language : null;
    };

    const params = new URLSearchParams(location.search);
    let savedLanguage;
    try {
        savedLanguage = localStorage.getItem(languagePreferenceKey);
    } catch {
        // Language detection still works when browser storage is unavailable.
    }

    const browserLanguages = [...(navigator.languages || []), navigator.language];
    const language = normalizeLanguage(params.get('lang'))
        || normalizeLanguage(savedLanguage)
        || browserLanguages.map(normalizeLanguage).find(Boolean)
        || 'en';
    const translation = translations[language];

    if (!params.has('choose')) {
        let preference;
        try {
            preference = localStorage.getItem(preferenceKey);
        } catch {
            // The picker also works when browser storage is unavailable.
        }

        const preferredDestination = destinations.get(preference);
        if (preferredDestination) {
            location.replace(new URL(preferredDestination, document.baseURI));
            return;
        }
    }

    document.documentElement.lang = language;
    document.title = translation.title;
    document.querySelectorAll('[data-picker-copy]').forEach(element => {
        const key = element.dataset.pickerCopy.replace(/-([a-z])/g, (_, letter) => letter.toUpperCase());
        element.textContent = translation[key];
    });
    document.querySelectorAll('[data-picker-description]').forEach(element => {
        element.content = translation.description;
    });
    document.querySelectorAll('meta[property="og:title"], meta[name="twitter:title"]').forEach(element => {
        element.content = translation.title;
    });
    const languageNav = document.querySelector('[data-picker-language-nav]');
    languageNav.setAttribute('aria-label', translation.languageNav);

    for (const link of document.querySelectorAll('[data-picker-language]')) {
        const selected = link.dataset.pickerLanguage === language;
        if (selected) link.setAttribute('aria-current', 'page');
        else link.removeAttribute('aria-current');

        link.addEventListener('click', event => {
            if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;

            try {
                localStorage.setItem(languagePreferenceKey, link.dataset.pickerLanguage);
            } catch {
                // Follow the link normally even if saving the preference fails.
            }
        });
    }

    const musicLink = document.querySelector('[data-music-profile]');
    musicLink.dataset.profile = `music-${language}`;
    musicLink.href = new URL(destinations.get(musicLink.dataset.profile), document.baseURI).href;
    musicLink.hreflang = language;

    for (const link of document.querySelectorAll('[data-profile]')) {
        link.addEventListener('click', event => {
            if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;

            try {
                localStorage.setItem(preferenceKey, link.dataset.profile);
            } catch {
                // Follow the link normally even if saving the preference fails.
            }
        });
    }
})();