/** @type {import('../../utils/mcp-data/src/config.ts').McpDataConfig} */
export default {
    baseUrl: 'https://plasma.sberdevices.ru/b2c/',
    tools: [
        'list_components',
        'search_icons',
        'get_installation_guide',
        'get_nextjs_guide',
        'get_functions',
        'get_form_guide',
        'get_tokens',
        'get_component',
    ],
    // Модуль, из которого импортируются токены темы. Разрешается от packages/plasma-b2c.
    tokens: { entry: '@sddsjs/plasma_b2c/theme/tokens' },
    // Раздел «Legacy» (устаревшие страницы о цветах и отступах) в MCP не попадает.
    exclude: ['/docs/legacy'],
    // Страницы раздела «Типографика» описывают компоненты (H1, BodyL, TextM и т. д.):
    // собираются как паспорта и доступны через list_components и get_component.
    extraComponentCategories: {
        typography: { package: 'plasma-b2c' },
    },
    // Перенесено из старого config.mjs без изменений; генератор это поле не читает.
    qdrantConfig: {
        collectionName: 'plasma-docs',
        payloadSchema: ['metadata.productId', 'metadata.source.url'],
    },
};
