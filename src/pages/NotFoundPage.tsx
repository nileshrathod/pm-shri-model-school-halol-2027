import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';

export const NotFoundPage: React.FC = () => {
  const { t } = useLanguage();
  return (
    <div className="sx-container py-20 text-center space-y-5 max-w-xl">
      <div className="font-mono text-sm text-sx-heritage tabular-nums">404</div>
      <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-sx-ink">
        {t('notFound.title')}
      </h1>
      <p className="text-sm sm:text-base text-sx-ink-muted leading-relaxed">
        {t('notFound.description')}
      </p>
      <div className="pt-2">
        <Link
          to="/"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md bg-sx-accent text-sx-accent-contrast text-sm font-medium hover:bg-sx-accent-hover transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>{t('notFound.returnHome')}</span>
        </Link>
      </div>
    </div>
  );
};
