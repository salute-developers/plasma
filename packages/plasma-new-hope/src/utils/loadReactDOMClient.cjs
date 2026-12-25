exports.loadReactDOMClient = function loadReactDOMClient() {
    // Обработчик позволяет сборщику считать этот require необязательным для React DOM 16–17.
    try {
        return require('react-dom/client');
    } catch (cause) {
        throw new Error('Failed to load react-dom/client', { cause });
    }
};
