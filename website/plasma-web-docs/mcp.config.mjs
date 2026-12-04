/** @type {import('../../utils/mcp-data/src/config.ts').McpDataConfig} */
export default {
    baseUrl: 'https://plasma.sberdevices.ru/web/',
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
    // Модуль, из которого импортируются токены темы. Разрешается от packages/plasma-web.
    tokens: { entry: '@salutejs/plasma-themes/tokens/plasma_web' },
    // Раздел «Legacy» (устаревшие страницы о цветах, отступах и типографике) в MCP не попадает.
    exclude: ['/docs/legacy'],
    // Страницы раздела «Типографика» описывают компоненты (H1, BodyL, TextM и т. д.):
    // собираются как паспорта и доступны через list_components и get_component.
    extraComponentCategories: {
        typography: { package: 'plasma-web' },
    },
    // Перенесено из старого config.mjs без изменений; генератор это поле не читает.
    qdrantConfig: {
        collectionName: 'plasma-docs',
        payloadSchema: ['metadata.productId', 'metadata.source.url'],
    },
};
