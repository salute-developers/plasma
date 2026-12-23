import { addons } from 'storybook/manager-api';
import { registerPackageVersions } from '@salutejs/plasma-sb-utils/managerVersions';

import theme from './theme';
import { version as libVersion } from '../package.json';
import { version as themeVersion } from '@sddsjs/plasma-giga/package.json';

addons.setConfig({
    theme,
});

registerPackageVersions([
    { name: 'plasma-giga', version: libVersion },
    { name: '@sddsjs/plasma-giga', version: themeVersion },
]);
