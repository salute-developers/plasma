import { addons } from 'storybook/manager-api';
import { registerPackageVersions } from '@salutejs/plasma-sb-utils/managerVersions';

import theme from './theme';
import { version as libVersion } from '../package.json';
import { version as themeVersion } from '@sddsjs/sdds_giga_science/package.json';

addons.setConfig({
    theme,
});

registerPackageVersions([
    { name: 'sdds-giga-science', version: libVersion },
    { name: 'sdds_giga_science', version: themeVersion },
]);
