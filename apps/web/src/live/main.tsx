import '@fontsource-variable/newsreader/standard.css';
import '@fontsource-variable/instrument-sans/wdth.css';
import '../styles/app.css';
import './live.css';
import { LOCALE_INFO } from '@searchunveil/core';
import { render } from 'preact';
import { initialLocale } from '../lib/i18n.tsx';
import { LiveSearch } from './LiveSearch.tsx';
import { liveText } from './text.ts';

const locale = initialLocale();
const copy = liveText[locale];
document.documentElement.lang = locale;
document.documentElement.dir = LOCALE_INFO[locale].dir;
document.title = `${copy.title} ${copy.accent} · SearchUnveil`;
const root = document.getElementById('app');
if (root === null) throw new Error('Missing search container.');
render(<LiveSearch locale={locale} copy={copy} />, root);
