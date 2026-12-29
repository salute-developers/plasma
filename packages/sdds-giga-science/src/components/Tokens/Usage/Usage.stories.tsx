import type { Meta } from '@storybook/react-vite';
import { sdds_giga_science_default__light } from '@sddsjs/sdds_giga_science';
import { createToastNotify, getTokenUsageStories } from '@salutejs/plasma-sb-utils';

import { Accordion, AccordionItem } from '../../Accordion';
import { TextField } from '../../TextField/TextField';
import { ToastProvider, useToast } from '../../Toast/Toast';

const { meta: META, Default } = getTokenUsageStories({
    configModules: import.meta.glob('../../**/*.config.{ts,tsx}', { eager: true, query: '?token-usage' }),
    theme: sdds_giga_science_default__light[0],
    accordion: Accordion,
    accordionItem: AccordionItem,
    textField: TextField,
    provider: ToastProvider,
    useNotify: createToastNotify(useToast),
});

const meta: Meta = {
    ...META,
    title: 'Tokens/Usage',
};

export default meta;

export { Default };
