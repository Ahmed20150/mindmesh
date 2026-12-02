// Seeds a demo researcher account with linked notes on urban climate.
// Safe to run repeatedly: the demo user (and their notes/links) is deleted and re-created.
const bcrypt = require('bcryptjs');
const { db, createSchema, now, newId } = require('./db');

const DEMO_EMAIL = 'maya.okafor@northbridge.edu';
const DEMO_PASSWORD = 'canopy-2026';

const NOTES = [
  ['Urban heat islands', 'Dense city cores run 1-3 C warmer than surrounding countryside by day and up to 7 C warmer at night. Driven by dark surfaces, waste heat, and missing vegetation.'],
  ['Tree canopy cover', 'Canopy cover above 40% lowers street-level temperatures by 2-4 C in mid-latitude cities. Shade matters more than evapotranspiration at midday.'],
  ['Cool roofs', 'High-albedo roof coatings reflect 60-80% of sunlight. Biggest gains on low-rise, flat-roofed districts. Watch for winter heating penalty in cold climates.'],
  ['Surface albedo', 'Fraction of sunlight a surface reflects. Fresh asphalt ~0.05, aged concrete ~0.3, white membrane ~0.8. Key lever for daytime surface temperature.'],
  ['Evapotranspiration', 'Plants cool air by releasing water vapour. Effect drops sharply in drought when trees close their stomata, so irrigation policy matters.'],
  ['Green roofs', 'Sedum roofs cut peak roof temperature by 20+ C and retain 50-70% of summer rainfall. Higher upfront cost than cool roofs; structural load is the usual blocker.'],
  ['Stormwater runoff', 'Impervious surfaces send rain straight to drains. Combined sewer overflows spike after 10mm+ events. Links heat strategy to flood strategy.'],
  ['Heat vulnerability index', 'Composite of age 65+, living alone, no AC, low income, and low canopy. Use census tracts. Validate against heat-related EMS calls.'],
  ['Heat-health action plans', 'City playbooks triggered by forecast thresholds: cooling centres, wellness checks, extended pool hours. Effectiveness depends on reaching isolated residents.'],
  ['Cooling centres', 'Libraries and community halls opened during heatwaves. Usage is low unless transit is free and hours run into the evening.'],
  ['Land surface temperature data', 'Landsat 8/9 thermal band at 100m, resampled to 30m. Daytime overpass ~10:30 local, so it misses evening peaks. Cloud masking is essential.'],
  ['Phoenix field visit notes', 'Met the Office of Heat Response. Shade structures at bus stops are the most-requested intervention. Cool pavement pilot showed lower surface temps but higher pedestrian glare.'],
  ['Street canyon geometry', 'Height-to-width ratio controls how much sky a street sees. Deep canyons trap longwave radiation at night but shade pedestrians by day.'],
  ['Equity in tree planting', 'Historically redlined neighbourhoods have ~20% less canopy today. Planting programmes need maintenance budgets, not just saplings.'],
  ['Paper outline: canopy and heat deaths', 'Draft structure: 1) LST vs canopy by tract, 2) heat mortality 2015-2025, 3) vulnerability index as moderator, 4) policy implications for planting targets.'],
];

const LINKS = [
  ['Urban heat islands', 'Tree canopy cover'],
  ['Urban heat islands', 'Surface albedo'],
  ['Urban heat islands', 'Street canyon geometry'],
  ['Urban heat islands', 'Land surface temperature data'],
  ['Urban heat islands', 'Heat vulnerability index'],
  ['Tree canopy cover', 'Evapotranspiration'],
  ['Tree canopy cover', 'Equity in tree planting'],
  ['Tree canopy cover', 'Paper outline: canopy and heat deaths'],
  ['Tree canopy cover', 'Street canyon geometry'],
  ['Cool roofs', 'Surface albedo'],
  ['Cool roofs', 'Green roofs'],
  ['Green roofs', 'Stormwater runoff'],
  ['Green roofs', 'Evapotranspiration'],
  ['Heat vulnerability index', 'Heat-health action plans'],
  ['Heat vulnerability index', 'Equity in tree planting'],
  ['Heat vulnerability index', 'Paper outline: canopy and heat deaths'],
  ['Heat-health action plans', 'Cooling centres'],
  ['Phoenix field visit notes', 'Cooling centres'],
  ['Phoenix field visit notes', 'Surface albedo'],
  ['Land surface temperature data', 'Paper outline: canopy and heat deaths'],
];

function seed() {
  createSchema();

  const run = db.transaction(() => {
    // Removing the user cascades to their notes and links.
    db.prepare('DELETE FROM users WHERE email = ?').run(DEMO_EMAIL);

    const userId = newId();
    db.prepare('INSERT INTO users (id, email, password_hash, created_at) VALUES (?, ?, ?, ?)')
      .run(userId, DEMO_EMAIL, bcrypt.hashSync(DEMO_PASSWORD, 10), now());

    // Spread notes over the last few weeks so the list order looks natural.
    const ids = {};
    const insertNote = db.prepare(
      'INSERT INTO notes (id, user_id, title, body, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?)'
    );
    const base = Date.now();
    NOTES.forEach(([title, body], i) => {
      const created = new Date(base - (NOTES.length - i) * 26 * 3600 * 1000);
      const updated = new Date(created.getTime() + ((i * 7) % 20) * 3600 * 1000);
      ids[title] = newId();
      insertNote.run(ids[title], userId, title, body, now(created), now(updated));
    });

    const insertLink = db.prepare(
      'INSERT INTO links (id, user_id, note_a_id, note_b_id, created_at) VALUES (?, ?, ?, ?, ?)'
    );
    LINKS.forEach(([from, to]) => {
      const [a, b] = [ids[from], ids[to]].sort();
      insertLink.run(newId(), userId, a, b, now());
    });
  });
  run();

  console.log(`Seeded ${NOTES.length} notes and ${LINKS.length} links.`);
  console.log('Demo login:');
  console.log(`  email:    ${DEMO_EMAIL}`);
  console.log(`  password: ${DEMO_PASSWORD}`);
}

seed();
