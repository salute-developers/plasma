import { describe, expect, it } from 'vitest';

import { getCoreConfig } from '../src/cssVariables';
import { describeStory, describedRelatedComponents } from '../src/describe';
import { registry } from '../src/registry';
import { storyProps } from '../src/render';
import type { WebPreviewRequest } from '../src/protocol';

describe('describe: запрещённые протоколом имена аргументов', () => {
    it('ни одно описание story не содержит variant и appearance', () => {
        for (const [component, entry] of Object.entries(registry)) {
            for (const story of entry.stories) {
                const names = describeStory(component, entry, story).properties.map((property) => property.name);
                expect(names, `${component}/${story.name}`).not.toContain('variant');
                expect(names, `${component}/${story.name}`).not.toContain('appearance');
            }
        }
    });

    it('аргумент variant идёт в протоколе как storyVariant и возвращается пропсом variant', () => {
        const entry = registry.Select;
        const story = entry.stories[0];
        expect(describeStory('Select', entry, story).properties.map((property) => property.name)).toContain(
            'storyVariant',
        );
        const request = ({
            example: { props: { storyVariant: 'tight' } },
            variations: {},
            resolved: { runtimeKeys: {}, runtimeProps: {} },
        } as unknown) as WebPreviewRequest;
        expect(storyProps(request, story)).toMatchObject({ variant: 'tight' });
        expect(storyProps(request, story)).not.toHaveProperty('storyVariant');
    });
});

describe('describe: связанные компоненты', () => {
    const related = (component: string) =>
        describeStory(component, registry[component], registry[component].stories[0]).relatedComponents;

    it('называет вложенные компоненты story', () => {
        expect(related('AvatarGroup')).toEqual(['Avatar']);
        expect(related('ChipGroup')).toEqual(['Chip']);
        expect(related('Group')).toEqual(['Button', 'IconButton', 'Chip']);
        // Линия загрузки Table — компонент `Skeleton` дизайн-системы (в sdds-serv `LineSkeleton`).
        expect(related('Table')).toContain('Skeleton');
        expect(related('Table')).not.toContain('LineSkeleton');
    });

    it('называет связи compose в обе стороны', () => {
        expect(related('Tabs')).toEqual(['IconTabItem', 'TabItem']);
        expect(related('TabItem')).toEqual(['Tabs']);
        expect(related('Steps')).toEqual(['StepItem']);
    });

    it('не добавляет поле компоненту без связанных', () => {
        expect(describeStory('Button', registry.Button, registry.Button.stories[0])).not.toHaveProperty(
            'relatedComponents',
        );
    });

    it('у каждого вложенного компонента story есть конфиг ядра: story получит его готовым компонентом', () => {
        for (const [component, entry] of Object.entries(registry)) {
            const nested = [...(entry.related?.required ?? []), ...(entry.related?.optional ?? [])];
            expect(describedRelatedComponents(component, entry), component).toEqual(expect.arrayContaining(nested));
            for (const name of nested) {
                expect(getCoreConfig(name), `${component} → ${name}`).toBeTruthy();
            }
        }
    });
});
