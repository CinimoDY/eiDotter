import { addons } from 'storybook/manager-api';
import { DOS_86, dosTheme } from './DOSTheme';

addons.setConfig({ theme: dosTheme((name) => DOS_86[name]) });
