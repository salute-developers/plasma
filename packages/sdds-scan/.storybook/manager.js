import { addons } from 'storybook/manager-api';
import { registerPackageVersions } from '@salutejs/plasma-sb-utils/managerVersions';

import theme from './theme';
import { version as libVersion } from '../package.json';
import { version as themeVersion } from '@sddsjs/sdds_scan/package.json';

addons.setConfig({
    theme,
});

registerPackageVersions([
    { name: 'sdds-scan', version: libVersion },
    { name: '@sddsjs/sdds_scan', version: themeVersion },
]);
