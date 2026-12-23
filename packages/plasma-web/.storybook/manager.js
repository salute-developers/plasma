import { addons } from 'storybook/manager-api';
import { registerPackageVersions } from '@salutejs/plasma-sb-utils/managerVersions';

import theme from './theme';
import { version as libVersion } from '../package.json';
import { version as themeVersion } from '@sddsjs/plasma_web/package.json';

addons.setConfig({
    theme,
});

registerPackageVersions([
    { name: 'plasma-web', version: libVersion },
    { name: 'plasma_web', version: themeVersion },
]);
