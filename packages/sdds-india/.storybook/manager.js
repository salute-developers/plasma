import { addons } from 'storybook/manager-api';
import { registerPackageVersions } from '@salutejs/plasma-sb-utils/managerVersions';

import theme from './theme';
import { version as libVersion } from '../package.json';
import { version as themeVersion } from '@sddsjs/sdds_india/package.json';

addons.setConfig({
    theme,
});

registerPackageVersions([
    { name: 'sdds-india', version: libVersion },
    { name: '@sddsjs/sdds_india', version: themeVersion },
]);
