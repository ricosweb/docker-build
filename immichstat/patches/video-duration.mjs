// Fix für Immich v3: asset.duration ist jetzt eine Zahl (Millisekunden) statt Text "HH:MM:SS".
// ImmichStat 1.0.0 castet nach interval → "cannot cast type integer to interval" und zeigt 0.
// Neue Abfrage kann beide Formate. Ist die alte Abfrage nicht mehr im Code (Upstream hat es
// selbst behoben), wird nichts geändert – dann kann dieser Patch weg.
import { readFileSync, writeFileSync } from 'node:fs';

const file = 'src/lib/server/db/stats.ts';
const src = readFileSync(file, 'utf8');
const old = /SELECT EXTRACT\(EPOCH FROM SUM\(duration::interval\)\) as total_seconds\s+FROM asset\s+WHERE type = 'VIDEO'\s+AND duration IS NOT NULL\s+AND duration ~ '\^\[0-9\]\{2\}:\[0-9\]\{2\}:\[0-9\]\{2\}'/;
const neu = `SELECT SUM(CASE
                WHEN duration::text ~ '^[0-9]+$' THEN duration::text::numeric / 1000
                WHEN duration::text ~ '^[0-9]{2}:[0-9]{2}:[0-9]{2}' THEN EXTRACT(EPOCH FROM duration::text::interval)
            END) as total_seconds
            FROM asset
            WHERE type = 'VIDEO'
            AND duration IS NOT NULL`;

if (!old.test(src)) {
	console.log(`Patch video-duration: alte Abfrage nicht gefunden in ${file} – übersprungen (Upstream geändert?)`);
} else {
	writeFileSync(file, src.replace(old, () => neu)); // Funktion: kein $-Ersetzungsmuster
	console.log('Patch video-duration: angewendet');
}
