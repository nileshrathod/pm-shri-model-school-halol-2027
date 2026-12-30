import React from 'react';
import { Link } from 'react-router-dom';
import { ExternalLink, MapPin } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { useSchoolData } from '../contexts/SchoolDataContext';
import { SchoolCrest } from '../components/SchoolCrest';

export const AboutPage: React.FC = () => {
  const { lang, t, bi } = useLanguage();
  const { data } = useSchoolData();
  const { settings } = data;

  const milestones = [
    {
      year: '2014',
      title: {
        en: 'Establishment of Government Model School, Halol',
        gu: 'સરકારી મોડેલ સ્કૂલ, હાલોલની સ્થાપના',
      },
      detail: {
        en: 'Established in 2014 under the Government of Gujarat Model School initiative at Pratappura, Halol (Panchmahal district) to expand access to quality co-educational secondary and higher secondary schooling in Gujarati medium.',
        gu: 'પંચમહાલ જિલ્લાના પ્રતાપપુરા, હાલોલ ખાતે ગુજરાતી માધ્યમમાં ગુણવત્તાયુક્ત સહ-શિક્ષણ માધ્યમિક અને ઉચ્ચતર માધ્યમિક શિક્ષણ માટે ૨૦૧૪ માં સ્થાપના.',
      },
    },
    {
      year: 'Std. 6–12',
      title: {
        en: 'GSEB Secondary & Higher Secondary Progression',
        gu: 'GSEB માધ્યમિક અને ઉચ્ચતર માધ્યમિક શિક્ષણ',
      },
      detail: {
        en: 'Provides an unbroken academic continuum from Standard 6 through Standard 12 affiliated with the Gujarat Secondary and Higher Secondary Education Board (GSEB), preparing students for SSC and HSC board examinations.',
        gu: 'ગુજરાત માધ્યમિક અને ઉચ્ચતર માધ્યમિક શિક્ષણ બોર્ડ (GSEB) સંલગ્ન ધોરણ ૬ થી ૧૨ સુધીનું સળંગ શિક્ષણ અને SSC-HSC બોર્ડ પરીક્ષાની તૈયારી.',
      },
    },
    {
      year: 'PM SHRI',
      title: {
        en: 'Selection under PM SHRI Schools Initiative (NEP 2020)',
        gu: 'PM SHRI શાળા પહેલ હેઠળ પસંદગી (NEP 2020)',
      },
      detail: {
        en: 'Upgraded as a PM SHRI (PM ScHools for Rising India) exemplar institution showcasing National Education Policy 2020 pedagogy, inquiry-driven classrooms, green campus practices, cultural preservation, and interschool athletics.',
        gu: 'રાષ્ટ્રીય શિક્ષણ નીતિ (NEP 2020) ના અમલીકરણ, પ્રાયોગિક શિક્ષણ, ગ્રીન કેમ્પસ, સાંસ્કૃતિક વારસા અને રમતગમતના વિકાસ માટે PM SHRI આદર્શ શાળા તરીકે પસંદગી.',
      },
    },
  ];

  return (
    <div className="sx-container py-10 lg:py-14 space-y-14">
      {/* Page Header */}
      <header className="max-w-3xl space-y-4 border-b border-sx-line pb-8">
        <div className="flex items-center gap-3">
          <SchoolCrest size={44} />
          <SchoolCrest size={38} showGsebEmblem gsebLogoUrl={settings.gsebLogoUrl} />
          <span className="font-mono text-xs text-sx-ink-subtle tabular-nums">
            {t('common.udise')}: {settings.udiseCode} · {t('common.estd')} {settings.establishedYear}
          </span>
        </div>
        <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-sx-ink leading-tight">
          {t('about.title')}
        </h1>
        <p className="text-base sm:text-lg text-sx-ink-muted leading-relaxed">
          {t('about.subtitle')}
        </p>
      </header>

      {/* Two-Column Asymmetric Layout: Mission & Accession Metadata */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-7 space-y-6">
          <h2 className="font-serif text-2xl font-semibold text-sx-ink">
            {t('about.missionHeading')}
          </h2>
          <div className="space-y-4 text-sx-ink-muted leading-relaxed max-w-prose">
            <p>
              {lang === 'gu'
                ? 'પીએમ શ્રી મોડેલ સ્કૂલ, હાલોલ એ ગુજરાત સરકાર દ્વારા સંચાલિત સહ-શિક્ષણ શાળા છે, જે પ્રતાપપુરા GIDC, હાલોલ (પંચમહાલ જિલ્લો) ખાતે ધોરણ ૬ થી ૧૨ સુધીનું શિક્ષણ ગુજરાતી માધ્યમમાં પ્રદાન કરે છે.'
                : 'PM SHRI Model School, Halol is a Government co-educational school located at GIDC, Pratappura, Halol in Panchmahal district, Gujarat, serving learners from Standards 6 to 12 in Gujarati medium.'}
            </p>
            <p>
              {lang === 'gu'
                ? 'રાષ્ટ્રીય શિક્ષણ નીતિ (NEP 2020) અને PM SHRI માળખા હેઠળ, અમારી શાળા વૈજ્ઞાનિક અભિગમ, ભાષાકીય સમૃદ્ધિ, સંસ્કૃત અને સાંસ્કૃતિક વારસાના સંવર્ધન તેમજ હોકી અને એથ્લેટિક્સ જેવી રમતગમત પ્રવૃત્તિઓ દ્વારા વિદ્યાર્થીઓના સર્વાંગી વિકાસ પર ભાર મૂકે છે.'
                : 'Guided by the National Education Policy (NEP 2020) and the PM SHRI Schools framework, the institution emphasizes conceptual mastery, inquiry-based learning, preservation of Gujarati and Sanskrit heritage, and holistic physical growth through athletics and team sports.'}
            </p>
          </div>

          {/* Leadership Message */}
          <div className="mt-8 p-6 sm:p-7 rounded-lg bg-sx-surface border border-sx-line space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-sx-ink-subtle">
              <span className="font-medium text-sx-heritage">{t('home.leadershipHeading')}</span>
              <span>
                {settings.leadershipMessage.approved
                  ? t('common.verified')
                  : t('common.pendingOffice')}
              </span>
            </div>
            <blockquote className="font-serif text-lg sm:text-xl italic text-sx-ink leading-snug">
              “{bi(settings.leadershipMessage.quote)}”
            </blockquote>
            <p className="text-sm text-sx-ink-muted leading-relaxed">
              {bi(settings.leadershipMessage.body)}
            </p>
            <div className="pt-2 border-t border-sx-line text-sm">
              <div className="font-semibold text-sx-ink">{bi(settings.leadershipMessage.authorName)}</div>
              <div className="text-xs text-sx-ink-subtle">{bi(settings.leadershipMessage.authorRole)}</div>
            </div>
          </div>
        </div>

        {/* Official Institutional Profile Definition List */}
        <aside className="lg:col-span-5 space-y-6">
          <div className="rounded-lg overflow-hidden border border-sx-line bg-sx-surface-elevated">
            <img
              src="/assets/school/llLvMgA3LTc.jpg"
              alt={bi(settings.schoolName)}
              className="w-full aspect-[16/10] object-cover"
            />
            <div className="px-4 py-2.5 text-xs text-sx-ink-muted border-t border-sx-line">
              {bi(settings.schoolName)} · {lang === 'gu' ? 'પ્રતાપપુરા કેમ્પસ, હાલોલ' : 'Pratappura Campus, Halol'}
            </div>
          </div>
          <div className="p-6 sm:p-7 rounded-lg bg-sx-surface-elevated border border-sx-line space-y-5">
            <h2 className="font-serif text-xl font-semibold text-sx-ink">
              {t('about.credentialsHeading')}
            </h2>

            <dl className="divide-y divide-sx-line text-sm">
              <div className="py-3 first:pt-0">
                <dt className="text-xs text-sx-ink-subtle">Official English Name</dt>
                <dd className="mt-0.5 font-medium text-sx-ink">{settings.schoolName.en}</dd>
              </div>
              <div className="py-3">
                <dt className="text-xs text-sx-ink-subtle">સત્તાવાર ગુજરાતી નામ</dt>
                <dd className="mt-0.5 font-medium text-sx-ink">{settings.schoolName.gu}</dd>
              </div>
              <div className="py-3">
                <dt className="text-xs text-sx-ink-subtle">{t('contact.udiseLabel')}</dt>
                <dd className="mt-0.5 font-mono font-medium text-sx-ink tabular-nums">
                  {settings.udiseCode}
                </dd>
              </div>
              <div className="py-3">
                <dt className="text-xs text-sx-ink-subtle">
                  {lang === 'gu' ? 'સ્થાપના વર્ષ' : 'Established Year'}
                </dt>
                <dd className="mt-0.5 font-mono font-medium text-sx-ink tabular-nums">
                  {settings.establishedYear}
                </dd>
              </div>
              <div className="py-3">
                <dt className="text-xs text-sx-ink-subtle">
                  {lang === 'gu' ? 'શાળા પ્રકાર' : 'School Type'}
                </dt>
                <dd className="mt-0.5 text-sx-ink">{bi(settings.schoolType)}</dd>
              </div>
              <div className="py-3">
                <dt className="text-xs text-sx-ink-subtle">
                  {lang === 'gu' ? 'શૈક્ષણિક ધોરણો' : 'Education Levels'}
                </dt>
                <dd className="mt-0.5 text-sx-ink">{bi(settings.educationLevels)}</dd>
              </div>
              <div className="py-3">
                <dt className="text-xs text-sx-ink-subtle">
                  {lang === 'gu' ? 'શિક્ષણ માધ્યમ' : 'Medium of Instruction'}
                </dt>
                <dd className="mt-0.5 text-sx-ink">{bi(settings.mediumOfInstruction)}</dd>
              </div>
              <div className="py-3">
                <dt className="text-xs text-sx-ink-subtle">
                  {lang === 'gu' ? 'શિક્ષણ બોર્ડ' : 'Education Board'}
                </dt>
                <dd className="mt-0.5 text-sx-ink">{bi(settings.boardName)}</dd>
              </div>
              <div className="py-3">
                <dt className="text-xs text-sx-ink-subtle">{t('contact.addressLabel')}</dt>
                <dd className="mt-0.5 text-sx-ink leading-relaxed">{bi(settings.address)}</dd>
              </div>
            </dl>

            <div className="pt-2 flex flex-wrap gap-3">
              <a
                href={settings.googleMapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-medium text-sx-accent hover:underline"
              >
                <MapPin className="w-3.5 h-3.5" />
                <span>{t('common.openMaps')}</span>
              </a>
              <span className="text-sx-line-strong" aria-hidden="true">·</span>
              <a
                href={settings.gsebPortalUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-xs font-medium text-sx-accent hover:underline"
              >
                <span>gseb.org</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        </aside>
      </div>

      {/* Heritage Timeline */}
      <section className="pt-6 border-t border-sx-line space-y-6">
        <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-sx-ink">
          {t('about.heritageHeading')}
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {milestones.map((item) => (
            <div
              key={item.year}
              className="p-6 rounded-lg bg-sx-surface-elevated border border-sx-line space-y-2.5"
            >
              <div className="font-mono text-sm font-semibold text-sx-heritage tabular-nums">
                {item.year}
              </div>
              <h3 className="font-serif text-lg font-semibold text-sx-ink leading-snug">
                {bi(item.title)}
              </h3>
              <p className="text-sm text-sx-ink-muted leading-relaxed">{bi(item.detail)}</p>
            </div>
          ))}
        </div>

        <div className="pt-4">
          <Link
            to="/contact"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md bg-sx-accent text-sx-accent-contrast text-sm font-medium hover:bg-sx-accent-hover transition-colors"
          >
            {t('nav.contact')}
          </Link>
        </div>
      </section>
    </div>
  );
};
