// ==========================================
// COUNTRY PHONE SELECTOR - BISA DIPAKAI ULANG
// Menggunakan libphonenumber-js
// ==========================================

function createCountryPhone(ids) {
    const button = document.getElementById(ids.button);
    const dropdown = document.getElementById(ids.dropdown);
    const searchInput = document.getElementById(ids.search);
    const list = document.getElementById(ids.list);
    const hiddenInput = document.getElementById(ids.code);
    const countryIso2Input = document.getElementById(ids.iso2);
    const selectedFlag = document.getElementById(ids.flag);
    const selectedCode = document.getElementById(ids.selectedCode);
    const phoneInput = document.getElementById(ids.phone);

    // Halaman ini tidak punya form telepon ini, lewati saja tanpa error
    if (!button || !dropdown || !searchInput || !list || !hiddenInput ||
        !countryIso2Input || !selectedFlag || !selectedCode || !phoneInput) {
        return null;
    }

    if (typeof libphonenumber === 'undefined' ||
        typeof libphonenumber.getCountries !== 'function') {
        console.error('Country Phone: Library libphonenumber-js belum dimuat.');
        return null;
    }

    const countryNamesID = new Intl.DisplayNames(['id'], { type: 'region' });
    const countryNamesEN = new Intl.DisplayNames(['en'], { type: 'region' });

    const countries = libphonenumber.getCountries().map(iso2 => ({
        iso2,
        code: '+' + libphonenumber.getCountryCallingCode(iso2),
        name: countryNamesID.of(iso2),
        englishName: countryNamesEN.of(iso2),
        flag: `https://flagcdn.com/${iso2.toLowerCase()}.svg`
    })).sort((a, b) => a.name.localeCompare(b.name, 'id'));

    let selectedCountry =
        countries.find(c => c.iso2 === countryIso2Input.value) ||
        countries.find(c => c.iso2 === 'ID');

    function selectCountry(country) {
        selectedCountry = country;
        selectedFlag.src = country.flag;
        selectedFlag.alt = `Bendera ${country.name}`;
        selectedCode.textContent = country.code;
        hiddenInput.value = country.code;
        countryIso2Input.value = country.iso2;
        dropdown.classList.add('hidden');
    }

    selectCountry(selectedCountry);

    function normalizeText(text) {
        return text.toLowerCase().normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '').trim();
    }

    function renderList(filter = '') {
        const query = normalizeText(filter);
        const filtered = countries.filter(country =>
            [country.name, country.englishName, country.iso2, country.code]
                .some(v => normalizeText(v).includes(query))
        );

        list.innerHTML = filtered.length === 0
            ? '<div class="country-option">Negara tidak ditemukan</div>'
            : '';

        filtered.forEach(country => {
            const option = document.createElement('div');
            option.className = 'country-option';
            option.dataset.iso2 = country.iso2;
            option.innerHTML = `
                <img src="${country.flag}" alt="Bendera ${country.name}" class="country-flag" loading="lazy">
                <span>${country.name}</span>
                <span>${country.code}</span>`;
            list.appendChild(option);
        });
    }

    button.addEventListener('click', event => {
        event.stopPropagation();
        dropdown.classList.toggle('hidden');
        if (!dropdown.classList.contains('hidden')) {
            searchInput.value = '';
            renderList();
            searchInput.focus();
        }
    });

    searchInput.addEventListener('input', () => renderList(searchInput.value));

    document.addEventListener('click', event => {
        if (!event.target.closest('.country-code-wrap')) {
            dropdown.classList.add('hidden');
        }
    });

    list.addEventListener('click', event => {
        const option = event.target.closest('.country-option');
        if (!option || !option.dataset.iso2) return;
        const country = countries.find(c => c.iso2 === option.dataset.iso2);
        if (country) selectCountry(country);
    });

    function getFullPhoneNumber() {
        const rawPhone = phoneInput.value.trim();
        if (!rawPhone || !selectedCountry) return null;
        try {
            const parsed = libphonenumber.parsePhoneNumberFromString(rawPhone, selectedCountry.iso2);
            return parsed && parsed.isValid() ? parsed.number : null;
        } catch {
            return null;
        }
    }

    function reset() {
        phoneInput.value = '';
        const indonesia = countries.find(c => c.iso2 === 'ID');
        if (indonesia) selectCountry(indonesia);
    }

    renderList();
    return { getFullPhoneNumber, reset };
}

// Form donasi - id lama, tidak berubah
window.YMP3Phone = createCountryPhone({
    button: 'countryButton',
    dropdown: 'countryDropdown',
    search: 'countrySearch',
    list: 'countryList',
    code: 'countryCode',
    iso2: 'countryIso2',
    flag: 'selectedFlag',
    selectedCode: 'selectedCode',
    phone: 'phone'
});

// Form surat doa - id baru
window.YMP3PrayerPhone = createCountryPhone({
    button: 'prayerCountryButton',
    dropdown: 'prayerCountryDropdown',
    search: 'prayerCountrySearch',
    list: 'prayerCountryList',
    code: 'prayerCountryCode',
    iso2: 'prayerCountryIso2',
    flag: 'prayerSelectedFlag',
    selectedCode: 'prayerSelectedCode',
    phone: 'prayerPhone'
});