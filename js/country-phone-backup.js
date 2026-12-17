
// ==========================================
// COUNTRY PHONE SELECTOR
// Menggunakan libphonenumber-js
// ==========================================

// Elemen HTML
const button = document.getElementById('countryButton');
const dropdown = document.getElementById('countryDropdown');
const searchInput = document.getElementById('countrySearch');
const list = document.getElementById('countryList');

const hiddenInput = document.getElementById('countryCode');
const countryIso2Input = document.getElementById('countryIso2');

const selectedFlag = document.getElementById('selectedFlag');
const selectedCode = document.getElementById('selectedCode');
const phoneInput = document.getElementById('phone');

// Pastikan seluruh elemen tersedia
if (
    !button ||
    !dropdown ||
    !searchInput ||
    !list ||
    !hiddenInput ||
    !countryIso2Input ||
    !selectedFlag ||
    !selectedCode ||
    !phoneInput
) {
    console.error('Country Phone: Ada elemen HTML yang tidak ditemukan.');
} else if (
    typeof libphonenumber === 'undefined' ||
    typeof libphonenumber.getCountries !== 'function'
) {
    console.error('Country Phone: Library libphonenumber-js belum dimuat.');
} else {

    // ==========================================
    // 1. MEMBANGUN DATA NEGARA OTOMATIS
    // ==========================================

    const countryNamesID = new Intl.DisplayNames(
        ['id'],
        { type: 'region' }
    );

    const countryNamesEN = new Intl.DisplayNames(
        ['en'],
        { type: 'region' }
    );

    function createFlag(iso2) {
        return `https://flagcdn.com/${iso2.toLocaleLowerCase()}.svg`;
    }

    const countries = libphonenumber.getCountries().map(iso2 => {
        return {
            iso2: iso2,
            code: '+' + libphonenumber.getCountryCallingCode(iso2),
            name: countryNamesID.of(iso2),
            englishName: countryNamesEN.of(iso2),
            flag: createFlag(iso2)
        };
    }).sort((a, b) => a.name.localeCompare(b.name, 'id'));

    // ==========================================
    // 2. NEGARA YANG DIPILIH
    // ==========================================

    let selectedCountry =
        countries.find(country => country.iso2 === countryIso2Input.value) ||
        countries.find(country => country.iso2 === 'ID');

    function selectCountry(country) {
        selectedCountry = country;

        selectedFlag.src = country.flag;
        selectedFlag.alt = `Bendera ${country.name}`;

        selectedCode.textContent = country.code;

        hiddenInput.value = country.code;
        countryIso2Input.value = country.iso2;

        dropdown.classList.add('hidden');
    }

    // Pilihan awal
    selectCountry(selectedCountry);

    // ==========================================
    // 3. PENCARIAN NEGARA
    // ==========================================

    function normalizeText(text) {
        return text
            .toLocaleLowerCase()
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '')
            .trim();
    }

    function renderList(filter = '') {
        const query = normalizeText(filter);

        const filtered = countries.filter(country => {
            const searchable = [
                country.name,
                country.englishName,
                country.iso2,
                country.code
            ];

            return searchable.some(value =>
                normalizeText(value).includes(query)
            );
        });

        list.innerHTML = '';

        if (filtered.length === 0) {
            list.innerHTML = `
                <div class="country-option">
                    Negara tidak ditemukan
                </div>
            `;
            return;
        }

        filtered.forEach(country => {
            const option = document.createElement('div');

            option.className = 'country-option';
            option.dataset.iso2 = country.iso2;

            option.innerHTML = `
                <img
                    src="${country.flag}"
                    alt="Bendera ${country.name}"
                    class="country-flag"
                    loading="lazy"
                >
                <span>${country.name}</span>
                <span>${country.code}</span>
            `;

            list.appendChild(option);
        });
    }

    // ==========================================
    // 4. MEMBUKA DAN MENUTUP DROPDOWN
    // ==========================================

    button.addEventListener('click', event => {
        event.stopPropagation();

        dropdown.classList.toggle('hidden');

        if (!dropdown.classList.contains('hidden')) {
            searchInput.value = '';
            renderList();
            searchInput.focus();
        }
    });

    searchInput.addEventListener('input', () => {
        renderList(searchInput.value);
    });

    document.addEventListener('click', event => {
        if (!event.target.closest('.country-code-wrap')) {
            dropdown.classList.add('hidden');
        }
    });

    // ==========================================
    // 5. MEMILIH NEGARA
    // ==========================================

    list.addEventListener('click', event => {
        const option = event.target.closest('.country-option');

        if (!option || !option.dataset.iso2) return;

        const country = countries.find(
            item => item.iso2 === option.dataset.iso2
        );

        if (!country) return;

        selectCountry(country);
    });

    // ==========================================
    // 6. VALIDASI DAN FORMAT NOMOR TELEPON
    // ==========================================

    function getFullPhoneNumber() {
        const rawPhone = phoneInput.value.trim();

        if (!rawPhone || !selectedCountry) {
            return null;
        }

        try {
            const parsedNumber =
                libphonenumber.parsePhoneNumberFromString(
                    rawPhone,
                    selectedCountry.iso2
                );

            if (!parsedNumber || !parsedNumber.isValid()) {
                return null;
            }

            return parsedNumber.number;
        } catch (error) {
            return null;
        }
    }

    window.YMP3Phone = {
        getFullPhoneNumber
    };

    // Tampilkan daftar negara awal
    renderList();
}
