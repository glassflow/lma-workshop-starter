import { LMA } from './lma.js';
import { TRANSCRIPTS } from './transcripts.js';

const VERSION = 2; // 2: connected calls carry a transcript

function mulberry32(a) {
  return function () { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

const PERSONAS = {
  cdr: { id: 'cdr', name: 'Alex Morgan', first: 'Alex', role: 'Customer Development Rep', team: 'DCC · Corporate Segment', focus: 'Convert MAQLs into qualified opportunities' },
  glis: { id: 'glis', name: 'Priya Shah', first: 'Priya', role: 'Global Lead Inbound Specialist', team: 'DCC · Inbound', focus: 'Qualify inbound MAQLs within SLA' },
  sde: { id: 'sde', name: 'Jonas Weber', first: 'Jonas', role: 'Sales Development Executive', team: 'Net-New Acquisition', focus: 'Open net-new enterprise accounts' },
};

const HERO_ACCOUNTS = [
  { id: 'A-001', name: 'Northstar Manufacturing', industry: 'Industrial Manufacturing', segment: 'Enterprise', country: 'Germany', city: 'Stuttgart', employees: 8400, revenue: '€2.1B', domain: 'northstar-mfg.com',
    installedBase: ['SAP ECC 6.0 (EHP7)', 'SAP Ariba Sourcing', 'SAP SuccessFactors Employee Central'], relationship: 'Customer since 2009 · ECC end-of-maintenance in scope · 2 active contracts',
    committee: [{ name: 'Dana Whitfield', title: 'VP Operations', role: 'Champion' }, { name: 'Markus Lenz', title: 'CFO', role: 'Economic buyer' }, { name: 'Sofia Brandt', title: 'Head of IT Architecture', role: 'Technical evaluator' }],
    positioning: 'RISE with SAP for a phased ECC-to-S/4HANA move, led by SAP Digital Manufacturing for shop-floor visibility.',
    pains: ['shop-floor visibility across 6 plants', 'ECC end of mainstream maintenance', 'manual production reporting'] },
  { id: 'A-002', name: 'Helix Retail Group', industry: 'Retail', segment: 'Enterprise', country: 'Netherlands', city: 'Amsterdam', employees: 12600, revenue: '€3.4B', domain: 'helixretail.com',
    installedBase: ['SAP S/4HANA (2021)', 'SAP Customer Data Platform (pilot)'], relationship: 'Customer since 2016 · renewal window opens Q2',
    committee: [{ name: 'Marta Kowalski', title: 'Director E-Commerce', role: 'Champion' }, { name: 'Pieter de Vries', title: 'CIO', role: 'Economic buyer' }],
    positioning: 'SAP Customer Experience + Emarsys to unify loyalty and personalised promotions across 420 stores.',
    pains: ['fragmented loyalty data', 'low email engagement', 'promotion ROI tracking'] },
  { id: 'A-003', name: 'Aster Logistics', industry: 'Transportation & Logistics', segment: 'Midmarket', country: 'Poland', city: 'Wrocław', employees: 2300, revenue: '€410M', domain: 'asterlogistics.eu',
    installedBase: ['None (net-new)'], relationship: 'Net-new logo · prior contact via partner in 2023',
    committee: [{ name: 'Tomasz Nowak', title: 'Head of Operations', role: 'Champion' }, { name: 'Ewa Zielinska', title: 'Finance Director', role: 'Economic buyer' }],
    positioning: 'SAP Business ByDesign or GROW with SAP to replace spreadsheets and a legacy TMS.',
    pains: ['spreadsheet-driven planning', 'no real-time fleet costs'] },
  { id: 'A-004', name: 'Vantage BioPharma', industry: 'Life Sciences', segment: 'Enterprise', country: 'Switzerland', city: 'Basel', employees: 5100, revenue: 'CHF 1.6B', domain: 'vantagebio.ch',
    installedBase: ['SAP S/4HANA (2020)', 'SAP Integrated Business Planning'], relationship: 'Customer since 2012 · acquisition by Corvex Health Group announced',
    committee: [{ name: 'Lukas Meier', title: 'VP Supply Chain', role: 'Champion' }, { name: 'Anna Rossi', title: 'Group CIO (Corvex)', role: 'New economic buyer' }],
    positioning: 'Use the post-merger integration to consolidate onto one S/4HANA instance with SAP Signavio for process harmonisation.',
    pains: ['post-merger system landscape', 'GxP compliance across two ERPs'] },
  { id: 'A-005', name: 'Kestrel Energy Systems', industry: 'Utilities', segment: 'Enterprise', country: 'Germany', city: 'Hamburg', employees: 6900, revenue: '€2.8B', domain: 'kestrel-energy.de',
    installedBase: ['SAP IS-U', 'SAP BW/4HANA'], relationship: 'Customer since 2011 · 3 account records in Sales Cloud V2',
    committee: [{ name: 'Henrik Olsen', title: 'Head of Asset Management', role: 'Champion' }, { name: 'Claudia Fischer', title: 'CDO', role: 'Economic buyer' }],
    positioning: 'SAP Asset Performance Management + SAP Sustainability Control Tower for grid assets.',
    pains: ['unplanned grid downtime', 'ESG reporting effort'] },
  { id: 'A-006', name: 'Orion Fintech Partners', industry: 'Financial Services', segment: 'Midmarket', country: 'United Kingdom', city: 'London', employees: 1400, revenue: '£290M', domain: 'orionfintech.co.uk',
    installedBase: ['SAP Concur'], relationship: 'Concur customer since 2019 · no ERP relationship',
    committee: [{ name: 'Rachel Adeyemi', title: 'COO', role: 'Champion' }, { name: 'James Hart', title: 'CFO', role: 'Economic buyer' }],
    positioning: 'GROW with SAP (S/4HANA Cloud Public Edition) to support expansion into 4 EU markets.',
    pains: ['month-end close takes 12 days', 'multi-entity consolidation'] },
  { id: 'A-007', name: 'Meridian Foods', industry: 'Consumer Products', segment: 'Midmarket', country: 'France', city: 'Lyon', employees: 3200, revenue: '€780M', domain: 'meridianfoods.fr',
    installedBase: ['SAP Business One (3 subsidiaries)'], relationship: 'B1 customer · met at SAP Sapphire Barcelona booth',
    committee: [{ name: 'Camille Laurent', title: 'Supply Chain Director', role: 'Champion' }],
    positioning: 'Consolidate B1 subsidiaries onto S/4HANA Cloud with SAP IBP for demand sensing.',
    pains: ['forecast accuracy', 'subsidiary consolidation'] },
  { id: 'A-008', name: 'Bluewater Maritime', industry: 'Transportation & Logistics', segment: 'Enterprise', country: 'Denmark', city: 'Copenhagen', employees: 4700, revenue: '€1.9B', domain: 'bluewater-maritime.com', formerName: 'Bluewater Shipping A/S',
    installedBase: ['SAP S/4HANA (2019)', 'SAP Fieldglass'], relationship: 'Customer since 2015 · rebranded Oct 2026',
    committee: [{ name: 'Mads Jensen', title: 'Fleet Technology Lead', role: 'Champion' }],
    positioning: 'SAP Business Network for Logistics to digitise freight collaboration post-rebrand.',
    pains: ['carrier collaboration', 'fuel cost visibility'] },
  { id: 'A-009', name: 'Cobalt Automotive Parts', industry: 'Automotive', segment: 'Midmarket', country: 'Czech Republic', city: 'Brno', employees: 1900, revenue: '€350M', domain: 'cobalt-auto.cz',
    installedBase: ['None (net-new)'], relationship: 'Net-new · 2 duplicate account records detected',
    committee: [{ name: 'Petr Svoboda', title: 'Plant Manager', role: 'Champion' }],
    positioning: 'GROW with SAP for manufacturing with SAP Digital Manufacturing starter scope.',
    pains: ['quality traceability', 'OEM delivery penalties'] },
  { id: 'A-010', name: 'Lumen Healthcare', industry: 'Healthcare', segment: 'Enterprise', country: 'Spain', city: 'Madrid', employees: 9800, revenue: '€1.2B', domain: 'lumenhealth.es',
    installedBase: ['SAP S/4HANA (2018)'], relationship: 'Went quiet in 2025 · re-engaged via webinar',
    committee: [{ name: 'Lucía Fernández', title: 'Director Procurement', role: 'Champion' }],
    positioning: 'SAP Ariba to control indirect spend across 14 hospitals.',
    pains: ['maverick spend', 'supplier onboarding time'] },
  { id: 'A-011', name: 'Pinecrest Utilities', industry: 'Utilities', segment: 'Midmarket', country: 'Ireland', city: 'Cork', employees: 1100, revenue: '€240M', domain: 'pinecrest.ie',
    installedBase: ['None (net-new)'], relationship: 'Re-engaged after 9 months via SAP.com content',
    committee: [{ name: 'Sean Murphy', title: 'Head of Finance', role: 'Champion' }],
    positioning: 'GROW with SAP to replace a legacy billing-adjacent finance stack.',
    pains: ['regulatory reporting'] },
  { id: 'A-012', name: 'Arcadia Hotels', industry: 'Travel & Hospitality', segment: 'Midmarket', country: 'Italy', city: 'Milan', employees: 2600, revenue: '€520M', domain: 'arcadiahotels.it',
    installedBase: ['SAP Concur'], relationship: 'Inactive for 140 days', committee: [{ name: 'Giulia Bianchi', title: 'CFO', role: 'Economic buyer' }],
    positioning: 'SAP S/4HANA Cloud for hospitality finance.', pains: ['multi-property reporting'] },
  { id: 'A-013', name: 'Silverline Telecom', industry: 'Telecommunications', segment: 'Enterprise', country: 'Austria', city: 'Vienna', employees: 7300, revenue: '€2.4B', domain: 'silverline.at',
    installedBase: ['SAP S/4HANA (2022)'], relationship: 'Asked to reconnect after budget cycle (Q2 2027)', committee: [{ name: 'Florian Huber', title: 'VP Customer Care', role: 'Champion' }],
    positioning: 'SAP Service Cloud V2 for customer care modernisation.', pains: ['call handling time'] },
  { id: 'A-014', name: 'Quanta Chemicals', industry: 'Chemicals', segment: 'Enterprise', country: 'Belgium', city: 'Antwerp', employees: 5600, revenue: '€3.0B', domain: 'quantachem.be',
    installedBase: ['SAP ECC 6.0'], relationship: 'Inactive for 95 days', committee: [{ name: 'Elise Peeters', title: 'Head of EHS', role: 'Champion' }],
    positioning: 'SAP EHS + S/4HANA for product compliance.', pains: ['product compliance'] },
  { id: 'A-015', name: 'Evergreen Packaging', industry: 'Industrial Manufacturing', segment: 'Midmarket', country: 'Sweden', city: 'Gothenburg', employees: 1700, revenue: '€300M', domain: 'evergreenpack.se',
    installedBase: ['None (net-new)'], relationship: 'Future interest: evaluating after new plant opens', committee: [{ name: 'Erik Lindqvist', title: 'COO', role: 'Champion' }],
    positioning: 'GROW with SAP with a sustainability footprint add-on.', pains: ['packaging footprint reporting'] },
];

const nba = (type, label, bestTime, channelReason) => ({ type, label, bestTime, channelReason });

const HERO_LEADS = [
  { id: 'L-001', name: 'Dana Whitfield', title: 'VP Operations', email: 'd.whitfield@northstar-mfg.com', phone: '+49 711 555 0142', accountId: 'A-001', priority: 'HIGH', score: 94, rank: 1, status: 'active', followUpDue: false,
    signalSummary: 'High intent • product visit', nextBestAction: nba('call', 'Call today', 'Today 10:30–11:30 CET', 'Answered 3 of last 4 calls in this window'),
    scoreFactors: [{ label: 'Pricing page visits (4× in 48h)', weight: 34 }, { label: 'ECC end-of-maintenance fit', weight: 26 }, { label: 'Champion engaged', weight: 20 }, { label: 'Buying committee identified', weight: 14 }],
    source: 'Inbound MAQL', lastTouchDays: 6, consent: 'granted',
    enrichment: [{ field: 'title', label: 'Job title', current: 'Operations Manager', suggested: 'VP Operations', source: 'Account Brain', confidence: 96 }, { field: 'phone', label: 'Direct phone', current: '—', suggested: '+49 711 555 0142', source: 'CDP', confidence: 88 }, { field: 'accountLink', label: 'Account association', current: 'Northstar GmbH (orphan)', suggested: 'Northstar Manufacturing (A-001)', source: 'BDM identity stitch', confidence: 92 }] },
  { id: 'L-002', name: 'Marta Kowalski', title: 'Director E-Commerce', email: 'marta.kowalski@helixretail.com', phone: '+31 20 555 0199', accountId: 'A-002', priority: 'HIGH', score: 91, rank: 2, status: 'active', followUpDue: false,
    signalSummary: 'Renewed engagement', nextBestAction: nba('email', 'Send tailored email', 'Tue 08:00 CET', 'Opens email on mobile before 9am'),
    scoreFactors: [{ label: 'Re-opened 3 nurture emails', weight: 30 }, { label: 'CDP pilot in place', weight: 28 }, { label: 'Renewal window Q2', weight: 22 }, { label: 'Loyalty whitepaper download', weight: 11 }],
    source: 'Marketing nurture', lastTouchDays: 21, consent: 'granted', enrichment: [] },
  { id: 'L-003', name: 'Tomasz Nowak', title: 'Head of Operations', email: 'tomasz.nowak@asterlogistics.eu', phone: '', accountId: 'A-003', priority: 'MEDIUM', score: 74, rank: 3, status: 'active', followUpDue: true,
    signalSummary: 'Webinar + download', nextBestAction: nba('review', 'Review qualification', 'Before Thu', 'MAQL missing budget & timeline'),
    scoreFactors: [{ label: 'Attended GROW webinar', weight: 26 }, { label: 'Downloaded TMS checklist', weight: 22 }, { label: 'Net-new ICP fit', weight: 18 }, { label: 'Missing BANT fields', weight: -8 }],
    source: 'Event', lastTouchDays: 3, consent: 'limited',
    enrichment: [{ field: 'phone', label: 'Direct phone', current: '—', suggested: '+48 71 555 0110', source: 'CDP', confidence: 81 }, { field: 'employer', label: 'Employer', current: 'Aster Log. Sp. z o.o.', suggested: 'Aster Logistics', source: 'BDM identity stitch', confidence: 95 }] },
  { id: 'L-004', name: 'Lukas Meier', title: 'VP Supply Chain', email: 'lukas.meier@vantagebio.ch', phone: '+41 61 555 0177', accountId: 'A-004', priority: 'HIGH', score: 88, rank: 4, status: 'active', followUpDue: false,
    signalSummary: 'Acquisition announced', nextBestAction: nba('call', 'Call to reposition', 'Today 14:00 CET', 'Event-driven: talk before integration plan is set'),
    scoreFactors: [{ label: 'M&A event (Corvex)', weight: 36 }, { label: 'IBP usage high', weight: 20 }, { label: 'Champion visited Signavio page', weight: 18 }],
    source: 'Account Brain signal', lastTouchDays: 12, consent: 'granted', enrichment: [] },
  { id: 'L-005', name: 'Henrik Olsen', title: 'Head of Asset Management', email: 'h.olsen@kestrel-energy.de', phone: '+49 40 555 0133', accountId: 'A-005', priority: 'HIGH', score: 86, rank: 5, status: 'active', followUpDue: true,
    signalSummary: 'Event follow-up • demo request', nextBestAction: nba('call', 'Follow up on demo request', 'Today 16:00 CET', 'Requested demo at E-world 2026'),
    scoreFactors: [{ label: 'Demo request', weight: 38 }, { label: 'APM content consumption', weight: 18 }, { label: 'Duplicate accounts reduce confidence', weight: -6 }],
    source: 'Event', lastTouchDays: 2, consent: 'granted', enrichment: [] },
  { id: 'L-006', name: 'Rachel Adeyemi', title: 'COO', email: 'r.adeyemi@orionfintech.co.uk', phone: '', accountId: 'A-006', priority: 'HIGH', score: 84, rank: 6, status: 'active', followUpDue: false,
    signalSummary: 'Pricing page • 3 visits', nextBestAction: nba('email', 'Send GROW with SAP brief', 'Wed 09:00 GMT', 'Prefers email; never answered cold calls'),
    scoreFactors: [{ label: 'Pricing page visits', weight: 28 }, { label: 'EU expansion news', weight: 24 }, { label: 'Concur relationship', weight: 16 }],
    source: 'Inbound MAQL', lastTouchDays: 9, consent: 'granted',
    enrichment: [{ field: 'phone', label: 'Direct phone', current: '—', suggested: '+44 20 5550 0188', source: 'CDP', confidence: 77 }, { field: 'title', label: 'Job title', current: 'Director Operations', suggested: 'COO', source: 'Account Brain', confidence: 93 }] },
  { id: 'L-007', name: 'Camille Laurent', title: 'Supply Chain Director', email: 'c.laurent@meridianfoods.fr', phone: '+33 4 55 50 01 21', accountId: 'A-007', priority: 'MEDIUM', score: 71, rank: 7, status: 'active', followUpDue: true,
    signalSummary: 'Booth scan at Sapphire', nextBestAction: nba('email', 'Send event recap + IBP demo', 'Mon 10:00 CET', 'Event follow-ups convert best within 5 days'),
    scoreFactors: [{ label: 'Booth conversation logged', weight: 24 }, { label: 'B1 consolidation fit', weight: 22 }], source: 'Event', lastTouchDays: 4, consent: 'granted', enrichment: [] },
  { id: 'L-008', name: 'Mads Jensen', title: 'Fleet Technology Lead', email: 'mads.jensen@bluewater-maritime.com', phone: '+45 33 55 50 14', accountId: 'A-008', priority: 'MEDIUM', score: 68, rank: 8, status: 'active', followUpDue: false,
    signalSummary: 'Company rebranded', nextBestAction: nba('review', 'Confirm account update', 'This week', 'Account name changed; records outdated'),
    scoreFactors: [{ label: 'Business Network content', weight: 20 }, { label: 'Rebrand → system changes likely', weight: 18 }], source: 'Account Brain signal', lastTouchDays: 18, consent: 'granted', enrichment: [] },
  { id: 'L-009', name: 'Petr Svoboda', title: 'Plant Manager', email: 'p.svoboda@cobalt-auto.cz', phone: '', accountId: 'A-009', priority: 'LOW', score: 52, rank: 9, status: 'active', followUpDue: false,
    signalSummary: 'Whitepaper download', nextBestAction: nba('nurture', 'Add to manufacturing nurture', 'Next week', 'Early-stage research behaviour'),
    scoreFactors: [{ label: 'One content download', weight: 14 }, { label: 'ICP fit', weight: 16 }], source: 'Web', lastTouchDays: 30, consent: 'unknown', enrichment: [] },
  { id: 'L-010', name: 'Lucía Fernández', title: 'Director Procurement', email: 'lucia.fernandez@lumenhealth.es', phone: '+34 91 555 0166', accountId: 'A-010', priority: 'MEDIUM', score: 73, rank: 10, status: 're-engaged', followUpDue: false,
    signalSummary: 'Re-engaged via webinar', nextBestAction: nba('call', 'Reconnect call', 'Thu 11:00 CET', 'Attended Ariba webinar after 11 months silence'),
    scoreFactors: [{ label: 'Webinar attendance', weight: 26 }, { label: 'Previous opportunity (lost on timing)', weight: 20 }], source: 'Marketing nurture', lastTouchDays: 1, consent: 'granted', enrichment: [] },
  { id: 'L-011', name: 'Sean Murphy', title: 'Head of Finance', email: 'sean.murphy@pinecrest.ie', phone: '', accountId: 'A-011', priority: 'LOW', score: 55, rank: 11, status: 're-engaged', followUpDue: false,
    signalSummary: 'Returned to SAP.com', nextBestAction: nba('email', 'Send reg-reporting guide', 'Fri 09:00 GMT', 'Reading regulatory reporting content'),
    scoreFactors: [{ label: 'SAP.com return visit', weight: 18 }], source: 'Web', lastTouchDays: 2, consent: 'granted', enrichment: [] },
  { id: 'L-012', name: 'Giulia Bianchi', title: 'CFO', email: 'g.bianchi@arcadiahotels.it', phone: '+39 02 555 0101', accountId: 'A-012', priority: 'LOW', score: 38, rank: 900, status: 'nurture', nurtureReason: 'inactive', reengageWindow: 'Early Jan · after budget freeze', followUpDue: false,
    signalSummary: 'No activity 140 days', nextBestAction: nba('nurture', 'Enroll in finance nurture', '—', 'Inactive'), scoreFactors: [], source: 'Outbound', lastTouchDays: 140, consent: 'granted', enrichment: [] },
  { id: 'L-013', name: 'Florian Huber', title: 'VP Customer Care', email: 'f.huber@silverline.at', phone: '+43 1 555 0123', accountId: 'A-013', priority: 'MEDIUM', score: 61, rank: 901, status: 'nurture', nurtureReason: 'future', reengageWindow: 'Apr 2027 · after budget cycle', followUpDue: false,
    signalSummary: 'Asked to reconnect Q2 2027', nextBestAction: nba('nurture', 'Schedule Q2 re-engagement', 'Apr 2027', 'Expressed future interest'), scoreFactors: [], source: 'Outbound', lastTouchDays: 45, consent: 'granted', enrichment: [] },
  { id: 'L-014', name: 'Elise Peeters', title: 'Head of EHS', email: 'e.peeters@quantachem.be', phone: '', accountId: 'A-014', priority: 'LOW', score: 34, rank: 902, status: 'nurture', nurtureReason: 'inactive', reengageWindow: 'When EHS content is consumed', followUpDue: false,
    signalSummary: 'No activity 95 days', nextBestAction: nba('nurture', 'Enroll in compliance nurture', '—', 'Inactive'), scoreFactors: [], source: 'Web', lastTouchDays: 95, consent: 'limited', enrichment: [] },
  { id: 'L-015', name: 'Erik Lindqvist', title: 'COO', email: 'erik.lindqvist@evergreenpack.se', phone: '+46 31 555 0190', accountId: 'A-015', priority: 'MEDIUM', score: 58, rank: 903, status: 'nurture', nurtureReason: 'future', reengageWindow: 'Sep 2027 · new plant opening', followUpDue: false,
    signalSummary: 'Evaluating after plant opening', nextBestAction: nba('nurture', 'Re-engage on plant news', 'Sep 2027', 'Future interest'), scoreFactors: [], source: 'Partner', lastTouchDays: 60, consent: 'granted', enrichment: [] },
];

const HERO_SIGNALS = [
  ['L-001', 'SAP.com', 'Visited SAP Digital Manufacturing pricing page (4×)', 95, true], ['L-001', 'CDP', 'Matched to Northstar buying group (3 contacts active)', 240, false], ['L-001', 'Outreach', 'Opened "ECC 2027 roadmap" email twice', 1300, false], ['L-001', 'BDM', 'Intent topic surge: "MES cloud"', 2900, false],
  ['L-002', 'Marketo', 'Re-opened 3 loyalty nurture emails', 180, true], ['L-002', 'SAP.com', 'Downloaded "Loyalty in unified commerce" whitepaper', 600, false], ['L-002', 'Sales Cloud V2', 'Renewal window opens in 4 months', 4000, false],
  ['L-003', 'CMI', 'Attended "GROW with SAP for logistics" webinar (52 min)', 1440, false], ['L-003', 'SAP.com', 'Downloaded TMS replacement checklist', 1500, false],
  ['L-004', 'Account Brain', 'Acquisition by Corvex Health Group announced', 300, true], ['L-004', 'SAP.com', 'Visited SAP Signavio solution page', 900, false],
  ['L-005', 'Crystal records', 'Demo request at E-world 2026 booth', 2880, false], ['L-005', 'ONE 360', 'Asset management content consumption up 3×', 4320, false],
  ['L-006', 'SAP.com', 'Pricing page visits (3) · GROW with SAP', 520, false], ['L-006', 'Account Brain', 'Announced expansion into 4 EU markets', 7000, false],
  ['L-007', 'Crystal records', 'Booth scan at SAP Sapphire Barcelona', 5760, false], ['L-008', 'Account Brain', 'Rebrand: Bluewater Shipping A/S → Bluewater Maritime', 10080, false],
  ['L-009', 'SAP.com', 'Downloaded quality traceability whitepaper', 20000, false], ['L-010', 'CMI', 'Attended Ariba spend control webinar', 1440, false], ['L-011', 'SAP.com', 'Returned after 9 months · 4 pages on reg reporting', 2600, false],
  ['L-013', 'Outreach', 'Replied: "please reconnect after budget cycle"', 64800, false], ['L-015', 'Account Brain', 'New plant in Borås announced for 2027', 86400, false],
];

const FIRST = ['Anna', 'Ben', 'Chloé', 'David', 'Elena', 'Felix', 'Greta', 'Hugo', 'Ines', 'Jan', 'Kira', 'Leon', 'Mia', 'Nils', 'Olga', 'Paul', 'Rosa', 'Simon', 'Tara', 'Uwe', 'Vera', 'Wim', 'Yara', 'Zoe'];
const LAST = ['Becker', 'Costa', 'Dubois', 'Eriksen', 'Fontaine', 'García', 'Hansen', 'Ivanova', 'Jansen', 'Keller', 'Larsen', 'Moreau', 'Novak', 'Ortiz', 'Peters', 'Quinn', 'Romano', 'Schmidt', 'Toth', 'Varga', 'Walsh', 'Young'];
const PREFIX = ['Apex', 'Brightline', 'Cedar', 'Delta', 'Ember', 'Fjord', 'Granite', 'Harbor', 'Iris', 'Juniper', 'Keystone', 'Lighthouse', 'Mosaic', 'Nimbus', 'Oakridge', 'Polaris', 'Quarry', 'Redwood', 'Summit', 'Tidal', 'Upland', 'Vertex', 'Willow', 'Zenith'];
const SUFFIX = [['Industries', 'Industrial Manufacturing'], ['Retail', 'Retail'], ['Logistics', 'Transportation & Logistics'], ['Health', 'Healthcare'], ['Energy', 'Utilities'], ['Foods', 'Consumer Products'], ['Systems', 'High Tech'], ['Pharma', 'Life Sciences'], ['Capital', 'Financial Services'], ['Telecom', 'Telecommunications']];
const TITLES = ['IT Director', 'CFO', 'Head of Procurement', 'VP Finance', 'Operations Manager', 'CIO', 'Head of Supply Chain', 'Director HR', 'Controller', 'Head of Digital'];
const SIGNALS = [['SAP.com', 'Product page visit'], ['Marketo', 'Email click-through'], ['CMI', 'Webinar attended'], ['SAP.com', 'Whitepaper download'], ['Outreach', 'Replied to sequence'], ['CDP', 'Buying group activity'], ['Crystal records', 'Event registration'], ['ONE 360', 'Content engagement up']];
const NBAS = [['call', 'Call today'], ['email', 'Send tailored email'], ['review', 'Review qualification'], ['email', 'Share customer story'], ['call', 'Book discovery call'], ['nurture', 'Add to nurture']];
const SOURCES = ['Inbound MAQL', 'Event', 'Web', 'Marketing nurture', 'Outbound', 'Partner'];
const COUNTRIES = ['Germany', 'France', 'Netherlands', 'Spain', 'Italy', 'Poland', 'Austria', 'Sweden', 'United Kingdom', 'Belgium'];

// 137 filler leads: 117 open (5 re-engaged, 13 HIGH, 9 follow-up), 14 nurture, 6 converted.
function generateFillerLeads(seed = 42) {
  const rnd = mulberry32(seed);
  const pick = (a) => a[Math.floor(rnd() * a.length)];
  const leads = [], accounts = [];
  for (let i = 0; i < 137; i++) {
    const n = String(i + 16).padStart(3, '0');
    const [suffix, industry] = SUFFIX[i % SUFFIX.length];
    const accName = `${PREFIX[i % PREFIX.length]} ${suffix}${i >= 120 ? ' Group' : ''}`;
    accounts.push({ id: `A-${n}`, name: accName, industry, segment: rnd() < 0.35 ? 'Enterprise' : 'Midmarket', country: pick(COUNTRIES), employees: 300 + Math.floor(rnd() * 9000), domain: accName.toLowerCase().replace(/[^a-z]+/g, '') + '.com',
      installedBase: rnd() < 0.5 ? ['None (net-new)'] : ['SAP ECC 6.0'], relationship: rnd() < 0.5 ? 'Net-new logo' : 'Existing customer', committee: [], positioning: 'GROW with SAP starter scope.', pains: ['manual processes'] });
    const open = i < 117;
    const status = !open ? (i < 131 ? 'nurture' : 'converted') : i < 5 ? 're-engaged' : 'active';
    const priority = open && i >= 5 && i < 18 ? 'HIGH' : rnd() < 0.55 ? 'MEDIUM' : 'LOW';
    const score = priority === 'HIGH' ? 70 + Math.floor(rnd() * 14) : priority === 'MEDIUM' ? 45 + Math.floor(rnd() * 24) : 15 + Math.floor(rnd() * 30);
    const [src, sig] = pick(SIGNALS);
    const [nbaType, nbaLabel] = priority === 'HIGH' ? pick(NBAS.slice(0, 5)) : pick(NBAS);
    const first = pick(FIRST), last = pick(LAST);
    leads.push({
      id: `L-${n}`, name: `${first} ${last}`, title: pick(TITLES), email: `${first}.${last}`.toLowerCase().normalize('NFD').replace(/[^a-z.]/g, '') + '@' + accounts[i].domain, phone: rnd() < 0.6 ? '+49 30 555 ' + String(1000 + i) : '',
      accountId: `A-${n}`, priority, score, rank: 0, status, nurtureReason: status === 'nurture' ? (i % 2 ? 'inactive' : 'future') : undefined, reengageWindow: status === 'nurture' ? (i % 2 ? 'When new content is consumed' : 'Next budget cycle') : undefined,
      followUpDue: open && i >= 20 && i < 29, signalSummary: sig, nextBestAction: nba(nbaType, nbaLabel, pick(['Today', 'Tomorrow AM', 'This week', 'Next week']), `${src} signal`),
      scoreFactors: [{ label: sig, weight: Math.round(score * 0.4) }, { label: 'ICP fit', weight: Math.round(score * 0.3) }], source: pick(SOURCES), lastTouchDays: 1 + Math.floor(rnd() * 60), consent: rnd() < 0.8 ? 'granted' : 'limited', enrichment: [],
      _signal: [src, sig, 60 + Math.floor(rnd() * 20000)],
    });
  }
  leads.filter((l) => l.status !== 'nurture' && l.status !== 'converted').sort((a, b) => b.score - a.score).forEach((l, k) => (l.rank = 16 + k));
  leads.filter((l) => l.rank === 0).forEach((l, k) => (l.rank = 1000 + k));
  return { leads, accounts };
}

// ---- sales history: competitors, calls, closed deals ----
// Read through LMA.select.callsFor / lastCall / opportunitiesFor / competitorById.

const COMPETITORS = [
  { id: 'oracle', name: 'Oracle', products: ['Oracle Fusion Cloud ERP', 'NetSuite'], aliases: ['Oracle', 'NetSuite', 'Fusion'] },
  { id: 'microsoft', name: 'Microsoft', products: ['Dynamics 365 Finance', 'Dynamics 365 Business Central'], aliases: ['Microsoft', 'Dynamics', 'Business Central'] },
  { id: 'salesforce', name: 'Salesforce', products: ['Commerce Cloud', 'Sales Cloud'], aliases: ['Salesforce', 'Commerce Cloud'] },
  { id: 'workday', name: 'Workday', products: ['Workday Financials', 'Workday HCM'], aliases: ['Workday'] },
  { id: 'infor', name: 'Infor', products: ['Infor CloudSuite Industrial', 'Infor LN'], aliases: ['Infor', 'CloudSuite'] },
  { id: 'coupa', name: 'Coupa', products: ['Coupa Spend Management'], aliases: ['Coupa'] },
];

// [leadId, daysAgo, minutes, outcome, rep persona, notes]. Notes are what the rep typed after the call.
const HERO_CALLS = [
  ['L-001', 34, 22, 'connected', 'cdr', 'Intro call. Dana runs operations across 6 plants; production reporting is still manual in Excel every Monday. ECC maintenance end is on the board agenda for Q1. She mentioned Infor reached out to their plant managers last year but nothing came of it.'],
  ['L-001', 13, 41, 'connected', 'cdr', 'Discovery with Dana and Sofia Brandt (IT architecture). Sofia wants a phased move, not big-bang. Budget for 2027 is being set in January. They are also looking at Oracle Fusion Cloud ERP: Oracle gave them a reference visit at a German automotive supplier. Dana prefers to stay with SAP if the shop-floor piece (Digital Manufacturing) is in scope. Next: send the IDC study and propose a plant visit.'],
  ['L-001', 6, 18, 'connected', 'cdr', 'Follow-up after the pricing page visits. Dana asked for a rough price range for RISE plus Digital Manufacturing for 2 pilot plants. CFO Markus Lenz will join the next call. She said Oracle offered a 30% first-year discount and asked if we can match. Agreed: commercial call next Tuesday with Markus.'],
  ['L-002', 40, 25, 'connected', 'cdr', 'Marta is unhappy with the loyalty data split across 3 tools. Pilot of Customer Data Platform is going well in NL. Salesforce Commerce Cloud is their e-commerce front end and Salesforce is pitching Data Cloud as the loyalty layer.'],
  ['L-002', 21, 30, 'connected', 'cdr', 'Walked through Emarsys personalisation. Marta liked the store-level promotions demo. Concern: CIO Pieter de Vries thinks Salesforce Data Cloud is simpler because they already run Commerce Cloud. Need a side-by-side on integration effort before the Q2 renewal.'],
  ['L-003', 3, 15, 'connected', 'glis', 'Tomasz attended the GROW webinar. They plan fleets in spreadsheets and the legacy TMS is end of life. Budget not confirmed; timeline H1 2027. Microsoft Dynamics 365 Business Central came up as a cheaper option a partner suggested.'],
  ['L-004', 12, 35, 'connected', 'cdr', 'Lukas confirmed the Corvex acquisition closes in Q1. Corvex runs Oracle Fusion Cloud ERP group-wide and their CIO Anna Rossi will decide the target landscape. Lukas wants to keep S/4HANA and IBP. We need to reach Anna Rossi before the integration plan is fixed.'],
  ['L-005', 9, 0, 'no-answer', 'cdr', 'No answer. Left no voicemail.'],
  ['L-005', 2, 20, 'connected', 'cdr', 'Henrik requested the APM demo at E-world. 40 substations with unplanned downtime last winter. Prefers Thursdays. Also evaluating an Infor EAM upgrade with their current integrator. Demo booked for Thursday 10:00.'],
  ['L-006', 16, 0, 'voicemail', 'cdr', 'Voicemail. Rachel prefers email, per her assistant.'],
  ['L-006', 9, 12, 'connected', 'cdr', 'Short call with Rachel after she replied to the email. Month-end close takes 12 days across 5 entities. Expanding into 4 EU markets next year. Shortlist: GROW with SAP, NetSuite and Workday Financials. Workday is favourite with the CFO James Hart because they already use Workday HCM.'],
  ['L-007', 4, 28, 'connected', 'cdr', 'Met Camille at the Sapphire booth, then this call. Forecast accuracy is their pain; the 3 Business One subsidiaries do not share one plan. She is also talking to Microsoft about Dynamics 365 for the group. Wants an IBP demo with their own data.'],
  ['L-008', 18, 14, 'connected', 'sde', 'Mads confirmed the rebrand to Bluewater Maritime and new email domain. Interested in Business Network for Logistics for carrier collaboration. No competitor mentioned.'],
  ['L-009', 30, 0, 'no-answer', 'sde', 'No answer.'],
  ['L-010', 1, 26, 'connected', 'cdr', 'Lucía re-engaged after the Ariba webinar. Last year we lost the deal on timing; budget is now approved for 2027. Coupa is again on the shortlist and gave them a free spend analysis. She wants a benchmark for 14 hospitals.'],
  ['L-011', 2, 10, 'connected', 'glis', 'Sean is reading about regulatory reporting. Early stage. Their accountant suggested Microsoft Dynamics 365 Finance. Send the reg-reporting guide.'],
  ['L-013', 45, 16, 'connected', 'sde', 'Florian asked us to reconnect after the budget cycle in Q2 2027. Their contact centre runs on Salesforce Service Cloud today.'],
];

const LOSS_REASONS = ['Lost to competitor', 'Price', 'No decision', 'Timing', 'Missing capability'];
const WIN_REASONS = ['Industry fit', 'Existing SAP relationship', 'Partner support', 'Time to value', 'Integration with installed base'];
const PRODUCTS = ['S/4HANA Cloud', 'RISE with SAP', 'GROW with SAP', 'SAP Ariba', 'SAP Customer Experience', 'SAP IBP', 'SAP Digital Manufacturing', 'SAP Signavio', 'SAP SuccessFactors'];

// Closed deals over the last 12 months: 46 generated + 4 for hero accounts.
function buildOpportunities(accounts, seed = 7) {
  const rnd = mulberry32(seed);
  const pick = (a) => a[Math.floor(rnd() * a.length)];
  const opps = [
    { id: 'O-001', accountId: 'A-010', name: 'Lumen Healthcare · Ariba indirect spend', product: 'SAP Ariba', amount: 420000, stage: 'closed-lost', closedDaysAgo: 330, reason: 'Timing', competitorId: 'coupa', owner: 'cdr' },
    { id: 'O-002', accountId: 'A-001', name: 'Northstar · SuccessFactors Employee Central', product: 'SAP SuccessFactors', amount: 310000, stage: 'closed-won', closedDaysAgo: 290, reason: 'Existing SAP relationship', competitorId: 'workday', owner: 'cdr' },
    { id: 'O-003', accountId: 'A-004', name: 'Vantage BioPharma · IBP expansion phase 1', product: 'SAP IBP', amount: 260000, stage: 'closed-won', closedDaysAgo: 120, reason: 'Integration with installed base', competitorId: null, owner: 'cdr' },
    { id: 'O-004', accountId: 'A-012', name: 'Arcadia Hotels · S/4HANA Cloud finance', product: 'S/4HANA Cloud', amount: 180000, stage: 'closed-lost', closedDaysAgo: 150, reason: 'Lost to competitor', competitorId: 'oracle', owner: 'sde' },
  ];
  const pool = accounts.filter((a) => !['A-010', 'A-001', 'A-004', 'A-012'].includes(a.id));
  for (let i = 0; i < 46; i++) {
    const acc = pool[Math.floor(rnd() * pool.length)];
    const won = rnd() < 0.42;
    const product = pick(PRODUCTS);
    const reason = won ? pick(WIN_REASONS) : pick(LOSS_REASONS);
    const competitorId = reason === 'Lost to competitor' || rnd() < 0.55 ? pick(COMPETITORS).id : null;
    opps.push({ id: `O-${String(i + 5).padStart(3, '0')}`, accountId: acc.id, name: `${acc.name} · ${product}`, product,
      amount: Math.round((40 + rnd() * 760) * 1000 / 5000) * 5000, stage: won ? 'closed-won' : 'closed-lost', closedDaysAgo: 3 + Math.floor(rnd() * 360),
      reason, competitorId, owner: pick(['cdr', 'glis', 'sde']) });
  }
  return opps.sort((a, b) => a.closedDaysAgo - b.closedDaysAgo);
}

function buildMockData() {
  const filler = generateFillerLeads(42);
  const leads = [...HERO_LEADS, ...filler.leads].map((l) => ({ contactedAt: null, journeyId: null, snoozedUntil: null, dismissReason: null, ...JSON.parse(JSON.stringify(l)),
    enrichment: (l.enrichment || []).map((e) => ({ decision: null, ...e })) }));
  const signals = HERO_SIGNALS.map(([leadId, source, label, minutesAgo, isNew], i) => ({ id: `S-${i + 1}`, leadId, source, label, minutesAgo, isNew }));
  leads.forEach((l) => { if (l._signal) { signals.push({ id: `S-${l.id}`, leadId: l.id, source: l._signal[0], label: l._signal[1], minutesAgo: l._signal[2], isNew: false }); delete l._signal; } });
  return {
    version: VERSION,
    persona: 'cdr',
    personas: PERSONAS,
    leads,
    accounts: [...JSON.parse(JSON.stringify(HERO_ACCOUNTS)), ...filler.accounts],
    signals,
    duplicates: [
      { id: 'D-1', leadId: 'L-005', accountId: 'A-005', candidate: { name: 'Kestrel Energy Systems GmbH', domain: 'kestrel-energy.de', address: 'Am Sandtorkai 12, Hamburg', owner: 'Unassigned', created: '2024-03' }, matchReasons: ['Same email domain kestrel-energy.de', 'Identical billing address', 'Same D-U-N-S number'], confidence: 96, suggestion: 'merge', resolution: null },
      { id: 'D-2', leadId: 'L-005', accountId: 'A-005', candidate: { name: 'Kestrel Energy Services Ltd', domain: 'kestrel-energy.co.uk', address: 'Aberdeen, UK', owner: 'UK territory', created: '2022-11' }, matchReasons: ['Shared parent D-U-N-S', 'Same brand name, different legal entity'], confidence: 83, suggestion: 'link-child', resolution: null },
      { id: 'D-3', leadId: 'L-009', accountId: 'A-009', candidate: { name: 'Cobalt Auto s.r.o.', domain: 'cobalt-auto.cz', address: 'Hněvkovského 65, Brno', owner: 'Unassigned', created: '2025-06' }, matchReasons: ['Same email domain', 'Same address', 'Name similarity 0.91'], confidence: 91, suggestion: 'merge', resolution: null },
    ],
    companyChanges: [
      { id: 'C-1', leadId: 'L-004', accountId: 'A-004', type: 'acquisition', headline: 'Vantage BioPharma to be acquired by Corvex Health Group', source: 'Account Brain', detected: '5h ago',
        evidence: ['Press release, Corvex Health Group investor relations (Nov 2026)', 'Commercial register filing in Basel', 'LinkedIn: 3 Vantage executives list Corvex as parent'],
        affected: ['Account A-004 Vantage BioPharma', '6 contacts', '1 open opportunity (IBP expansion)', 'Territory assignment CH-Enterprise'],
        proposal: [{ field: 'Parent account', from: '—', to: 'Corvex Health Group (new)' }, { field: 'Account hierarchy', from: 'Standalone', to: 'Subsidiary of Corvex Health Group' }, { field: 'Economic buyer', from: 'Lukas Meier', to: 'Anna Rossi (Group CIO, Corvex)' }], status: 'detected' },
      { id: 'C-2', leadId: 'L-008', accountId: 'A-008', type: 'rename', headline: 'Bluewater Shipping A/S rebranded as Bluewater Maritime', source: 'Account Brain', detected: '7d ago',
        evidence: ['Company website redirect bluewater-shipping.dk → bluewater-maritime.com', 'Danish CVR register name change'],
        affected: ['Account A-008', '11 contacts with old email domain', '2 Marketo programs'],
        proposal: [{ field: 'Account name', from: 'Bluewater Shipping A/S', to: 'Bluewater Maritime' }, { field: 'Email domain', from: 'bluewater-shipping.dk', to: 'bluewater-maritime.com' }], status: 'detected' },
    ],
    contentLibrary: [
      { id: 'K-1', title: 'IDC: Business value of SAP Digital Manufacturing', type: 'Analyst report', industries: ['Industrial Manufacturing', 'Automotive'] },
      { id: 'K-2', title: 'RISE with SAP: ECC to S/4HANA migration playbook', type: 'Guide', industries: ['Industrial Manufacturing', 'Life Sciences', 'Chemicals'] },
      { id: 'K-3', title: 'Customer story: unified loyalty at a European retailer', type: 'Customer story', industries: ['Retail', 'Consumer Products'] },
      { id: 'K-4', title: 'GROW with SAP: first 90 days', type: 'Webinar replay', industries: ['Transportation & Logistics', 'Financial Services', 'Utilities', 'Automotive'] },
      { id: 'K-5', title: 'SAP Signavio for post-merger harmonisation', type: 'Solution brief', industries: ['Life Sciences', 'Financial Services'] },
      { id: 'K-6', title: 'Asset performance in grid operations', type: 'Customer story', industries: ['Utilities', 'Energy'] },
      { id: 'K-7', title: 'Ariba spend control benchmark 2026', type: 'Benchmark', industries: ['Healthcare', 'Retail', 'Consumer Products'] },
      { id: 'K-8', title: 'SAP Business Network for Logistics overview', type: 'Solution brief', industries: ['Transportation & Logistics'] },
    ],
    journeys: [
      { id: 'J-1', name: 'Finance transformation nurture', stages: ['Awareness', 'Value', 'Proof', 'Meeting'], cadence: '6 touches · 8 weeks', program: 'MKT-FIN-2026-Q4' },
      { id: 'J-2', name: 'Manufacturing modernisation', stages: ['Awareness', 'Use cases', 'Customer proof', 'Workshop'], cadence: '5 touches · 6 weeks', program: 'MKT-MFG-2026-Q4' },
      { id: 'J-3', name: 'Compliance & sustainability', stages: ['Regulation update', 'Benchmark', 'Expert session'], cadence: '4 touches · 6 weeks', program: 'MKT-ESG-2026-Q4' },
      { id: 'J-4', name: 'Future-interest keep-warm', stages: ['Check-in', 'Relevant news', 'Re-engage'], cadence: '3 touches · quarterly', program: 'MKT-KW-2027' },
    ],
    dataSources: [
      { id: 'cdp', name: 'SAP Customer Data Platform', short: 'CDP', role: 'Identity stitching · one-customer segmentation', freshness: '4 min', coverage: 91, status: 'healthy', signals24h: 1840 },
      { id: 'bdm', name: 'Behavioral Data Model', short: 'BDM', role: 'Governed behavioural signals (phase 1 live, phase 2 in build)', freshness: '15 min', coverage: 78, status: 'healthy', signals24h: 2310 },
      { id: 'marketo', name: 'Marketo', short: 'Marketo', role: 'Email & nurture programs · execution', freshness: '10 min', coverage: 96, status: 'healthy', signals24h: 1290 },
      { id: 'outreach', name: 'Outreach', short: 'Outreach', role: 'Sales engagement sequences', freshness: '2 min', coverage: 88, status: 'healthy', signals24h: 640 },
      { id: 'accountbrain', name: 'Account Brain', short: 'Account Brain', role: 'Firmographics · company events · intent', freshness: '1 h', coverage: 84, status: 'degraded', signals24h: 210 },
      { id: 'salescloud', name: 'SAP Sales Cloud V2', short: 'Sales Cloud V2', role: 'System of record for leads, accounts, activities', freshness: 'live', coverage: 100, status: 'healthy', signals24h: 980 },
      { id: 'one360', name: 'ONE 360', short: 'ONE 360', role: 'Engagement & consumption signals', freshness: '30 min', coverage: 72, status: 'healthy', signals24h: 450 },
    ],
    foundation: { identityStitchRate: 87, contactHealth: 81, contractsEnforced: 14, contractsTotal: 18, privacyBaseline: 'Enforced (DPP v2)' },
    syncQueue: [
      { id: 'sync-seed-1', kind: 'activity', leadId: 'L-001', summary: 'Log web session summary to Dana Whitfield', diff: [{ field: 'Activity', from: '—', to: 'Pricing page research (4 visits, 11 min)' }] },
      { id: 'sync-seed-2', kind: 'field-update', leadId: 'L-002', summary: 'Update lead stage for Marta Kowalski', diff: [{ field: 'Lead stage', from: 'Nurture', to: 'MQL' }] },
      { id: 'sync-seed-3', kind: 'field-update', leadId: 'L-007', summary: 'Add event source to Camille Laurent', diff: [{ field: 'Campaign', from: '—', to: 'SAP Sapphire Barcelona 2026' }] },
      { id: 'sync-seed-4', kind: 'activity', leadId: 'L-005', summary: 'Log demo request call note', diff: [{ field: 'Call note', from: '—', to: 'Demo requested for APM, prefers Thursdays' }] },
      { id: 'sync-seed-5', kind: 'field-update', leadId: 'L-003', summary: 'Fill missing qualification fields', diff: [{ field: 'Timeline', from: '—', to: 'H1 2027' }, { field: 'Budget', from: '—', to: 'Under review' }] },
      { id: 'sync-seed-6', kind: 'field-update', leadId: 'L-010', summary: 'Set lead status to re-engaged', diff: [{ field: 'Status', from: 'Inactive', to: 'Re-engaged' }] },
      { id: 'sync-seed-7', kind: 'activity', leadId: 'L-006', summary: 'Log email opens (3) from Outreach', diff: [{ field: 'Engagement', from: '1 open', to: '4 opens' }] },
      { id: 'sync-seed-8', kind: 'field-update', leadId: 'L-016', summary: 'Correct country on lead', diff: [{ field: 'Country', from: 'DE', to: 'AT' }] },
    ].map((i, k) => ({ status: 'proposed', createdBy: 'ai', ts: k, ...i })),
    activityLog: [],
    competitors: JSON.parse(JSON.stringify(COMPETITORS)),
    calls: HERO_CALLS.map(([leadId, daysAgo, minutes, outcome, rep, notes], i) => {
      const id = `CALL-${String(i + 1).padStart(3, '0')}`;
      // transcript: the recorder's text of a connected call, one "Speaker: words" line per turn
      return { id, leadId, daysAgo, minutes, outcome, rep, notes, ...(TRANSCRIPTS[id] ? { transcript: TRANSCRIPTS[id] } : {}) };
    }),
    opportunities: buildOpportunities([...HERO_ACCOUNTS, ...filler.accounts]),
  };
}

LMA.data = { VERSION, buildMockData, generateFillerLeads };
