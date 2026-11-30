/**
 * EUROYoung: member numbers for the home page of euroyoung.eu
 * ------------------------------------------------------------
 * A Google Apps Script web app that publishes ONLY two aggregate numbers, never names or
 * email addresses:
 *
 *   members    number of members of the Google Group (or of registrations in the membership
 *              form, see MEMBERS_SOURCE below)
 *   countries  number of different countries found in the "Affiliation(s)" answers of the
 *              membership form ("institution1, country1; institution2, country2")
 *
 * The website reads them once a day while it is rebuilt (.github/workflows/deploy.yml): visitors
 * of the site never contact Google. Setup in the README, section "Member numbers".
 */

// ---- settings ----------------------------------------------------------------------------
const GROUP_EMAIL = 'euroyoung@googlegroups.com';
// ID of the spreadsheet with the answers of the membership form: the long code in its address,
// https://docs.google.com/spreadsheets/d/<ID>/edit
const RESPONSES_SHEET_ID = 'PASTE-THE-SPREADSHEET-ID-HERE';
// Start of the title of the affiliation question in the form.
const AFFILIATION_QUESTION = 'Affiliation';
// 'group': members of the Google Group (Google only lists those with a Google account, so the
//          number can be lower than the one shown on groups.google.com);
// 'form':  registrations in the membership form.
const MEMBERS_SOURCE = 'group';
// -------------------------------------------------------------------------------------------

function doGet() {
  const cache = CacheService.getScriptCache();
  let json = cache.get('stats');
  if (!json) {
    json = JSON.stringify(computeStats());
    cache.put('stats', json, 6 * 60 * 60);
  }
  return ContentService.createTextOutput(json).setMimeType(ContentService.MimeType.JSON);
}

/** Run this once from the editor to check the numbers before deploying. */
function computeStats() {
  const answers = affiliationAnswers_();
  let members = null;
  if (MEMBERS_SOURCE === 'group') {
    try {
      members = GroupsApp.getGroupByEmail(GROUP_EMAIL).getUsers().length;
    } catch (e) {
      console.warn('Cannot read the group members: ' + e);
    }
  }
  if (members === null) members = answers.length;
  const countries = new Set();
  answers.forEach((a) => countriesIn_(a).forEach((c) => countries.add(c)));
  const out = {
    members: members,
    countries: countries.size,
    updated: Utilities.formatDate(new Date(), 'Europe/Rome', 'yyyy-MM-dd'),
  };
  console.log(JSON.stringify(out) + '  countries: ' + Array.from(countries).sort().join(', '));
  return out;
}

function affiliationAnswers_() {
  const sheet = SpreadsheetApp.openById(RESPONSES_SHEET_ID).getSheets()[0];
  const rows = sheet.getDataRange().getValues();
  const header = rows.shift().map(String);
  const col = header.findIndex((h) => h.trim().toLowerCase().startsWith(AFFILIATION_QUESTION.toLowerCase()));
  if (col < 0) throw new Error('Column "' + AFFILIATION_QUESTION + '..." not found');
  return rows.map((r) => String(r[col] || '')).filter((s) => s.trim());
}

// Country names and common variants, matched as whole words (case-insensitive).
const COUNTRIES = {
  Albania: ['albania'], Algeria: ['algeria'], Argentina: ['argentina'], Armenia: ['armenia'],
  Australia: ['australia'], Austria: ['austria', 'österreich', 'osterreich'], Azerbaijan: ['azerbaijan'],
  Belarus: ['belarus'], Belgium: ['belgium', 'belgique', 'belgië', 'belgie'],
  'Bosnia and Herzegovina': ['bosnia'], Brazil: ['brazil', 'brasil'], Bulgaria: ['bulgaria'],
  Canada: ['canada'], Chile: ['chile'], China: ['china', 'p.r. china', 'prc'], Colombia: ['colombia'],
  Croatia: ['croatia', 'hrvatska'], Cyprus: ['cyprus'], 'Czech Republic': ['czech republic', 'czechia'],
  Denmark: ['denmark', 'danmark'], Ecuador: ['ecuador'], Egypt: ['egypt'], Estonia: ['estonia'],
  Finland: ['finland', 'suomi'], France: ['france'], Georgia: ['georgia'],
  Germany: ['germany', 'deutschland'], Greece: ['greece', 'hellas'], Hungary: ['hungary'],
  Iceland: ['iceland'], India: ['india'], Indonesia: ['indonesia'], Iran: ['iran'], Ireland: ['ireland'],
  Israel: ['israel'], Italy: ['italy', 'italia'], Japan: ['japan'], Jordan: ['jordan'],
  Kazakhstan: ['kazakhstan'], Kosovo: ['kosovo'], Latvia: ['latvia'], Lebanon: ['lebanon'],
  Lithuania: ['lithuania'], Luxembourg: ['luxembourg'], Malta: ['malta'], Mexico: ['mexico', 'méxico'],
  Moldova: ['moldova'], Montenegro: ['montenegro'], Morocco: ['morocco'],
  Netherlands: ['netherlands', 'the netherlands', 'nederland', 'holland'], 'New Zealand': ['new zealand'],
  'North Macedonia': ['north macedonia', 'macedonia'], Norway: ['norway', 'norge'], Pakistan: ['pakistan'],
  Peru: ['peru', 'perú'], Poland: ['poland', 'polska'], Portugal: ['portugal'], Qatar: ['qatar'],
  Romania: ['romania'], Russia: ['russia'], 'Saudi Arabia': ['saudi arabia'], Serbia: ['serbia'],
  Singapore: ['singapore'], Slovakia: ['slovakia'], Slovenia: ['slovenia'], 'South Africa': ['south africa'],
  'South Korea': ['south korea', 'korea'], Spain: ['spain', 'españa', 'espana'],
  Sweden: ['sweden', 'sverige'], Switzerland: ['switzerland', 'schweiz', 'suisse', 'svizzera'],
  Tunisia: ['tunisia'], Turkey: ['turkey', 'türkiye', 'turkiye'], Ukraine: ['ukraine'],
  'United Arab Emirates': ['united arab emirates', 'uae'],
  'United Kingdom': ['united kingdom', 'uk', 'u.k.', 'england', 'scotland', 'wales', 'great britain', 'northern ireland'],
  'United States': ['united states', 'usa', 'u.s.a.', 'us'], Uruguay: ['uruguay'], Vietnam: ['vietnam', 'viet nam'],
};

function countriesIn_(text) {
  const t = ' ' + text.toLowerCase().replace(/[;,()/|]+/g, ' , ') + ' ';
  const found = new Set();
  Object.keys(COUNTRIES).forEach((name) => {
    COUNTRIES[name].forEach((alias) => {
      const a = alias.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      if (new RegExp('(^|[\\s,])' + a + '(?=[\\s,]|$)').test(t)) found.add(name);
    });
  });
  // "Georgia" is also a US state and "Jordan" a surname: keep them only when nothing else matched.
  if (found.size > 1) { found.delete('Georgia'); found.delete('Jordan'); }
  return Array.from(found);
}
