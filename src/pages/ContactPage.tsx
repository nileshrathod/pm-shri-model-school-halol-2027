import React, { useState } from 'react';
import { CheckCircle2, ExternalLink, Instagram, MapPin, Send, Youtube } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { useSchoolData } from '../contexts/SchoolDataContext';

export const ContactPage: React.FC = () => {
  const { t, bi } = useLanguage();
  const { data, submitContactInquiry } = useSchoolData();
  const { settings } = data;

  const [senderName, setSenderName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!senderName.trim() || !email.trim() || !subject.trim() || !message.trim()) return;
    setSubmitError(null);
    setSubmitting(true);
    const result = await submitContactInquiry({
      senderName: senderName.trim(),
      email: email.trim(),
      phone: phone.trim(),
      subject: subject.trim(),
      message: message.trim(),
    });
    setSubmitting(false);
    if (!result.ok) {
      setSubmitError(result.error || 'Could not submit your inquiry.');
      return;
    }
    setSenderName('');
    setEmail('');
    setPhone('');
    setSubject('');
    setMessage('');
    setSubmitted(true);
  };

  const mapEmbedQuery = encodeURIComponent(
    `PM SHRI Model School, Pratappura, Halol, Gujarat ${settings.pinCode}`
  );

  return (
    <div className="sx-container py-10 lg:py-14 space-y-10">
      <header className="max-w-3xl space-y-2 border-b border-sx-line pb-6">
        <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-sx-ink">
          {t('contact.title')}
        </h1>
        <p className="text-sm sm:text-base text-sx-ink-muted leading-relaxed">
          {t('contact.subtitle')}
        </p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10">
        {/* Left: Office Details & Google Map Embed */}
        <div className="lg:col-span-5 space-y-6">
          <div className="p-6 rounded-lg bg-sx-surface-elevated border border-sx-line space-y-4">
            <h2 className="font-serif text-xl font-semibold text-sx-ink">
              {t('contact.officeInfo')}
            </h2>

            <dl className="divide-y divide-sx-line text-sm">
              <div className="py-3 first:pt-0">
                <dt className="text-xs text-sx-ink-subtle">{t('contact.addressLabel')}</dt>
                <dd className="mt-1 text-sx-ink leading-relaxed">{bi(settings.address)}</dd>
              </div>
              <div className="py-3">
                <dt className="text-xs text-sx-ink-subtle">{t('contact.udiseLabel')}</dt>
                <dd className="mt-1 font-mono tabular-nums text-sx-ink">{settings.udiseCode}</dd>
              </div>
              <div className="py-3">
                <dt className="text-xs text-sx-ink-subtle">{t('contact.phoneLabel')}</dt>
                <dd className="mt-1 text-sx-ink">
                  {settings.phone || t('common.pendingOffice')}
                </dd>
              </div>
              <div className="py-3">
                <dt className="text-xs text-sx-ink-subtle">{t('contact.emailLabel')}</dt>
                <dd className="mt-1 text-sx-ink">
                  {settings.email || t('common.pendingOffice')}
                </dd>
              </div>
              <div className="py-3">
                <dt className="text-xs text-sx-ink-subtle">{t('contact.hoursLabel')}</dt>
                <dd className="mt-1 text-sx-ink">{bi(settings.officeHours)}</dd>
              </div>
              <div className="py-3">
                <dt className="text-xs text-sx-ink-subtle">{t('contact.coordsLabel')}</dt>
                <dd className="mt-1 font-mono tabular-nums text-sx-ink">
                  {settings.latitude}° N, {settings.longitude}° E
                </dd>
              </div>
            </dl>

            <div className="pt-2 flex flex-wrap items-center gap-4 text-xs">
              <a
                href={settings.youtubeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 font-medium text-sx-accent hover:underline"
              >
                <Youtube className="w-4 h-4" />
                <span>{settings.youtubeHandle}</span>
              </a>
              <a
                href={settings.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 font-medium text-sx-accent hover:underline"
              >
                <Instagram className="w-4 h-4" />
                <span>{settings.instagramHandle}</span>
              </a>
            </div>
          </div>

          {/* Google Map Embed */}
          <div className="rounded-lg overflow-hidden border border-sx-line bg-sx-surface-elevated">
            <div className="aspect-[16/10] w-full bg-sx-surface">
              <iframe
                title={bi(settings.schoolName)}
                src={`https://maps.google.com/maps?q=${mapEmbedQuery}&t=&z=14&ie=UTF8&iwloc=&output=embed`}
                className="w-full h-full border-0"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>
            <div className="p-4 border-t border-sx-line flex items-center justify-between gap-3 text-xs">
              <span className="text-sx-ink-muted truncate">Pratappura GIDC, Halol — {settings.pinCode}</span>
              <a
                href={settings.googleMapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 font-medium text-sx-accent hover:underline shrink-0"
              >
                <MapPin className="w-3.5 h-3.5" />
                <span>{t('common.openMaps')}</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          </div>
        </div>

        {/* Right: Contact Inquiry Form */}
        <div className="lg:col-span-7">
          <div className="p-6 sm:p-8 rounded-lg bg-sx-surface-elevated border border-sx-line space-y-6">
            <div className="space-y-1.5">
              <h2 className="font-serif text-2xl font-semibold text-sx-ink">
                {t('contact.formTitle')}
              </h2>
              <p className="text-sm text-sx-ink-muted leading-relaxed">
                {t('contact.formDesc')}
              </p>
            </div>

            {submitted && (
              <div className="p-4 rounded-md bg-emerald-600/10 border border-emerald-600/30 text-emerald-800 dark:text-emerald-300 text-sm flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" />
                <span>{t('contact.submitSuccess')}</span>
              </div>
            )}

            {submitError && (
              <div className="p-4 rounded-md bg-red-600/10 border border-red-600/30 text-red-700 dark:text-red-300 text-sm">
                {submitError}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className="block space-y-1.5">
                  <span className="text-xs font-medium text-sx-ink">{t('contact.nameLabel')} *</span>
                  <input
                    type="text"
                    required
                    value={senderName}
                    onChange={(e) => setSenderName(e.target.value)}
                    className="w-full h-10 px-3 rounded-md bg-sx-canvas border border-sx-line text-sm text-sx-ink"
                  />
                </label>

                <label className="block space-y-1.5">
                  <span className="text-xs font-medium text-sx-ink">{t('contact.senderEmailLabel')} *</span>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full h-10 px-3 rounded-md bg-sx-canvas border border-sx-line text-sm text-sx-ink"
                  />
                </label>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className="block space-y-1.5">
                  <span className="text-xs font-medium text-sx-ink">{t('contact.senderPhoneLabel')}</span>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full h-10 px-3 rounded-md bg-sx-canvas border border-sx-line text-sm text-sx-ink"
                  />
                </label>

                <label className="block space-y-1.5">
                  <span className="text-xs font-medium text-sx-ink">{t('contact.subjectLabel')} *</span>
                  <input
                    type="text"
                    required
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    className="w-full h-10 px-3 rounded-md bg-sx-canvas border border-sx-line text-sm text-sx-ink"
                  />
                </label>
              </div>

              <label className="block space-y-1.5">
                <span className="text-xs font-medium text-sx-ink">{t('contact.messageLabel')} *</span>
                <textarea
                  rows={5}
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  className="w-full p-3 rounded-md bg-sx-canvas border border-sx-line text-sm text-sx-ink resize-y"
                />
              </label>

              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md bg-sx-accent text-sx-accent-contrast text-sm font-medium hover:bg-sx-accent-hover transition-colors disabled:opacity-60"
              >
                <Send className="w-4 h-4" />
                <span>{submitting ? '...' : t('contact.submitButton')}</span>
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};
