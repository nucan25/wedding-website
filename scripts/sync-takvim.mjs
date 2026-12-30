import { readFileSync, writeFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const admin = JSON.parse(readFileSync(join(root, 'public/admin-content.json'), 'utf8'));

const VTIMEZONE = `BEGIN:VTIMEZONE
TZID:Europe/Istanbul
X-LIC-LOCATION:Europe/Istanbul
BEGIN:STANDARD
TZOFFSETFROM:+0300
TZOFFSETTO:+0300
TZNAME:+03
DTSTART:19700101T000000
END:STANDARD
END:VTIMEZONE`;

const EVENTS = [
  {
    id: 'event-kina',
    uid: 'kina-2027@dugun-sitesi',
    summary: 'Kına Gecesi',
    endLocal: '20270128T220000',
    note: 'Karşılama: 18:00',
  },
  {
    id: 'event-wedding',
    uid: 'dugun-2027@dugun-sitesi',
    summary: 'Sümeyye & Nurullah Düğün Davetiyesi',
    endLocal: '20270130T230000',
    note: 'Karşılama: 18:00',
  },
  {
    id: 'event-gelin-cikarma',
    uid: 'gelin-cikarma-2027@dugun-sitesi',
    summary: 'Gelin Çıkarma',
    endLocal: '20270130T120000',
    note: 'Hazırlık: 09:00, konvoy: 09:30',
  },
];

function icsEscape(value) {
  return String(value)
    .replace(/\\/g, '\\\\')
    .replace(/\r/g, '')
    .replace(/\n/g, '\\n')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,');
}

function formatIstanbulLocal(iso) {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Europe/Istanbul',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  }).formatToParts(new Date(iso));

  const get = (type) => parts.find((p) => p.type === type)?.value ?? '00';
  return `${get('year')}${get('month')}${get('day')}T${get('hour')}${get('minute')}${get('second')}`;
}

function extractGeo(directionsUrl) {
  if (!directionsUrl) return null;

  const coordQuery = directionsUrl.match(/[?&]q=(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)/);
  if (coordQuery) {
    return { lat: coordQuery[1], lon: coordQuery[2] };
  }

  const googlePlace = directionsUrl.match(/!1d(-?\d+(?:\.\d+)?)!2d(-?\d+(?:\.\d+)?)/);
  if (googlePlace) {
    return { lat: googlePlace[2], lon: googlePlace[1] };
  }

  return null;
}

function buildLocation(venueName, venueAddress) {
  const name = venueName?.trim() ?? '';
  const address = (venueAddress ?? '').replace(/\//g, ', ').trim();

  if (/Doğuşehir Sitesi/i.test(name)) {
    return 'Doğuşehir Sitesi A Blok, Yunus Emre Mah., Hürmet Sok., Kayakyolu, Erzurum';
  }

  if (name && address && name !== address) {
    return `${name}, ${address}`;
  }

  return address || name;
}

function buildVevent(meta) {
  const event = admin.events?.[meta.id];
  if (!event?.date) {
    throw new Error(`admin-content.json: events.${meta.id} eksik`);
  }

  const startLocal = formatIstanbulLocal(event.date);
  const locationText = buildLocation(event.venueName, event.venueAddress);
  const geo = extractGeo(event.directionsUrl);
  const mapsUrl = event.directionsUrl?.trim();

  const descriptionParts = [
    event.title ?? meta.summary,
    `Mekan: ${event.venueName}`,
    `Adres: ${(event.venueAddress ?? '').replace(/\//g, ', ')}`,
    meta.note,
  ];
  if (mapsUrl) {
    descriptionParts.push(`Harita: ${mapsUrl}`);
  }

  const lines = [
    'BEGIN:VEVENT',
    `UID:${meta.uid}`,
    `DTSTAMP:${formatIstanbulLocal(new Date().toISOString()).slice(0, 8)}T000000Z`,
    `DTSTART;TZID=Europe/Istanbul:${startLocal}`,
    `DTEND;TZID=Europe/Istanbul:${meta.endLocal}`,
    `SUMMARY:${icsEscape(meta.summary)}`,
    `LOCATION:${icsEscape(locationText)}`,
  ];

  if (geo) {
    lines.push(`GEO:${geo.lat};${geo.lon}`);
  }

  if (mapsUrl) {
  const urlForIcs =
      meta.id === 'event-wedding'
        ? 'https://www.google.com/maps?q=Armada%20D%C3%BC%C4%9F%C3%BCn%20Ve%20Kongre%20Salonu%2C%20Harput%20Mahallesi%2C%205.%20Sk.%20No%3A17%2C%2025070%20Paland%C3%B6ken%2FErzurum'
        : mapsUrl;
    lines.push(`URL:${urlForIcs}`);
  }

  lines.push(`DESCRIPTION:${icsEscape(descriptionParts.filter(Boolean).join('\n'))}`);
  lines.push('END:VEVENT');

  return lines.join('\r\n');
}

const body = [
  'BEGIN:VCALENDAR',
  'VERSION:2.0',
  'PRODID:-//Düğün Sitesi//TR',
  'CALSCALE:GREGORIAN',
  'METHOD:PUBLISH',
  VTIMEZONE,
  ...EVENTS.map((meta) => buildVevent(meta)),
  'END:VCALENDAR',
  '',
].join('\r\n');

writeFileSync(join(root, 'public/takvim.ics'), body, 'utf8');
console.log('public/takvim.ics güncellendi (admin-content.json ile).');