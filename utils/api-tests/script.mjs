/* Скрипт для подготовки файлов с тестами под разные библиотеки.
 * basicLib - библиотека для исходных файлов. Компоненты для тестов должны браться только из нее.
 * libs - массив с библиотеками, в которых будет проверяться API.
 * includeComponents / excludeComponents - начало пути внутри src/components:
 * имя компонента или отдельный файл теста (например, 'TextField/TextField.appearance').
 * Происходит это заменой импорта с basicLib на нужную в данный момент библиотеку.
 * Далее скрипт генерирует файлы на основе этих мета-данных и уже после этого запускается тестирование.
 * Файлы из sharedDir копируются в tests/shared без вариантов для отдельных библиотек. */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const config = {
    basicLib: '@salutejs/plasma-b2c',
    libs: [
        {
            name: '@salutejs/plasma-b2c',
            excludeComponents: ['TextField', 'CodeArea', 'BottomSheet', '_beta/Modal'],
        },
        {
            name: '@salutejs/plasma-web',
            excludeComponents: ['TextField', 'CodeArea', 'BottomSheet', '_beta/Modal'],
        },
        {
            name: '@salutejs/plasma-giga',
            excludeComponents: ['Editable'],
        },
        {
            name: '@salutejs/sdds-bizcom',
            excludeComponents: ['CodeArea', 'BottomSheet', 'Editable', '_beta/Modal'],
        },
        {
            name: '@salutejs/sdds-cs',
            excludeComponents: ['RatingInput', 'Select', 'CodeArea', 'BottomSheet', 'Editable', 'Wheel'],
        },
        {
            name: '@salutejs/sdds-dfa',
            excludeComponents: ['InformationWrapper', 'CodeArea', 'BottomSheet', 'Editable', '_beta/Modal'],
        },
        {
            name: '@salutejs/sdds-finai',
            excludeComponents: ['RatingInput', 'CodeArea', 'BottomSheet'],
        },
        {
            name: '@salutejs/sdds-insol',
            excludeComponents: ['RatingInput', 'CodeArea', 'BottomSheet', 'Editable', '_beta/Modal'],
        },
        {
            name: '@salutejs/sdds-insol-next',
            includeComponents: ['_beta/Modal'],
        },
        {
            name: '@salutejs/sdds-netology',
            excludeComponents: ['RatingInput', 'CodeArea', 'BottomSheet', 'Editable', '_beta/Modal'],
        },
        {
            name: '@salutejs/sdds-platform-ai',
            excludeComponents: [
                'RatingInput',
                'CodeArea',
                'BottomSheet',
                'Editable',
                'TextField/TextField.appearance',
                'Select/Select.appearance',
                '_beta/Modal',
            ],
        },
        {
            name: '@salutejs/sdds-scan',
            excludeComponents: [
                'CodeArea',
                'Sheet',
                'BottomSheet',
                'Editable',
                'TextField/TextField.appearance',
                'Select/Select.appearance',
                '_beta/Modal',
            ],
        },
        {
            name: '@salutejs/sdds-serv',
            excludeComponents: ['CodeArea', 'BottomSheet', 'Editable', '_beta/Modal'],
        },
        {
            name: '@salutejs/sdds-giga-science',
            excludeComponents: ['CodeArea', 'BottomSheet', 'Editable'],
        },
    ],
    includeComponents: [],
    excludeComponents: [],
    sharedDir: 'utils',
    srcDir: 'src',
    outDir: 'tests',
};

(() => {
    function getFiles(dir) {
        return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
            const fullPath = path.join(dir, entry.name);
            return entry.isDirectory() ? getFiles(fullPath) : fullPath;
        });
    }

    function hasComponent(filePath, components) {
        return components.some((component) => filePath.includes(`src/components/${component}`));
    }

    function shouldSkipComponent(filePath, { includeComponents, excludeComponents }) {
        if (
            Array.isArray(includeComponents) &&
            includeComponents.length > 0 &&
            !hasComponent(filePath, includeComponents)
        ) {
            return true;
        }

        return Array.isArray(excludeComponents) && hasComponent(filePath, excludeComponents);
    }

    function getComponentName(filePath) {
        const pathParts = filePath.split(path.sep);
        const componentsIndex = pathParts.indexOf('components');

        return componentsIndex === -1 ? null : pathParts[componentsIndex + 1];
    }

    try {
        const filename = fileURLToPath(import.meta.url);
        const dirname = path.dirname(filename);

        const SRC_DIR = path.resolve(dirname, config.srcDir);
        const OUT_DIR = path.resolve(dirname, config.outDir);

        const files = getFiles(SRC_DIR);
        const checkedComponents = new Set();
        let generatedFilesCount = 0;

        files.forEach((filePath) => {
            const relPath = path.relative(SRC_DIR, filePath);
            const originalContent = fs.readFileSync(filePath, 'utf8');

            if (relPath.split(path.sep)[0] === config.sharedDir) {
                const targetPath = path.join(OUT_DIR, 'shared', path.relative(config.sharedDir, relPath));

                fs.mkdirSync(path.dirname(targetPath), { recursive: true });
                fs.writeFileSync(targetPath, originalContent);
                generatedFilesCount += 1;
                return;
            }

            if (shouldSkipComponent(filePath, config)) {
                return;
            }

            config.libs.forEach(({ name, includeComponents, excludeComponents }) => {
                if (shouldSkipComponent(filePath, { includeComponents, excludeComponents })) {
                    return;
                }

                const libFolder = name.replace('@salutejs/', '');
                const targetPath = path.join(OUT_DIR, libFolder, relPath);

                const transformedContent = originalContent.replace(new RegExp(config.basicLib, 'g'), name);

                fs.mkdirSync(path.dirname(targetPath), { recursive: true });
                fs.writeFileSync(targetPath, transformedContent);

                const componentName = getComponentName(filePath);
                if (componentName) {
                    checkedComponents.add(componentName);
                }
                generatedFilesCount += 1;
            });
        });

        console.log(
            `Файлы для тестов сгенерированы успешно. Компонентов для проверки: ${checkedComponents.size}. Сгенерировано файлов: ${generatedFilesCount}.`,
        );
    } catch (err) {
        console.error('Ошибка генерации тестов: ', err);
        process.exit(1);
    }
})();
