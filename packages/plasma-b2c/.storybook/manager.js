import { addons } from 'storybook/manager-api';
import { registerPackageVersions } from '@salutejs/plasma-sb-utils/managerVersions';

import theme from './theme';
import { version as libVersion } from '../package.json';
import { version as themeVersion } from '@sddsjs/plasma_b2c/package.json';

addons.setConfig({
    theme,
});

registerPackageVersions([
    { name: 'plasma-b2c', version: libVersion },
    { name: 'plasma_b2c', version: themeVersion },
]);
