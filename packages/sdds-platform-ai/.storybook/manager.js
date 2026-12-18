import { addons } from 'storybook/manager-api';
import { registerPackageVersions } from '@salutejs/plasma-sb-utils/managerVersions';

import theme from './theme';
import { version as libVersion } from '../package.json';
import { version as themeVersion } from '@sddsjs/sdds_platform_ai/package.json';

addons.setConfig({
    theme,
});

registerPackageVersions([
    { name: 'sdds-platform-ai', version: libVersion },
    { name: 'sdds_platform_ai', version: themeVersion },
]);
