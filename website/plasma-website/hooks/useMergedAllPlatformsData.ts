import React, { useState, useEffect } from 'react';

import { PACKAGES_INFO } from '../utils';
import { createChangelogLink } from '../utils/constants';
import type { ChangelogItem } from '../utils/constants';

const androidPlatformsMetaUrl =
    'https://raw.githubusercontent.com/salute-developers/plasma-android/main/tokens/summary.json';

const iosPlatformsMetaUrl =
    'https://raw.githubusercontent.com/salute-developers/plasma-ios/refs/heads/main/summary.json';

const verticals: Record<
    string,
    {
        title: string;
        package: string;
        version: string;
        links: Record<string, Record<'href', string>>;
    }
> = {
    plasmaSDService: {
        title: 'React',
        package: '@salutejs/plasma-b2c',
        version: PACKAGES_INFO['@salutejs/plasma-b2c'][0],
        links: {
            storybook: {
                href: '/b2c-storybook/',
            },
            documentation: {
                href: '/b2c/',
            },
        },
    },
    plasmaSDMid: {
        title: 'React',
        package: '@salutejs/plasma-web',
        version: PACKAGES_INFO['@salutejs/plasma-web'][0],
        links: {
            storybook: {
                href: '/web-storybook/',
            },
            documentation: {
                href: '/web/',
            },
        },
    },
    plasmaHomeDS: {
        title: 'React',
        package: '@salutejs/plasma-homeds',
        version: PACKAGES_INFO['@salutejs/plasma-homeds'][0],
        links: {
            storybook: {
                href: '/homeds-storybook/',
            },
            documentation: {
                href: '/homeds/',
            },
        },
    },
    plasmaGigaApp: {
        title: 'React',
        package: '@salutejs/plasma-giga',
        version: PACKAGES_INFO['@salutejs/plasma-giga'][0],
        links: {
            storybook: {
                href: '/giga-storybook/',
            },
            documentation: {
                href: '/giga/',
            },
        },
    },
    SDDSService: {
        title: 'React',
        package: '@salutejs/sdds-serv',
        version: PACKAGES_INFO['@salutejs/sdds-serv'][0],
        links: {
            storybook: {
                href: '/sdds-serv-storybook/',
            },
            documentation: {
                href: '/sdds-serv/',
            },
        },
    },
    GigaScience: {
        title: 'React',
        package: '@salutejs/sdds-giga-science',
        version: PACKAGES_INFO['@salutejs/sdds-giga-science'][0],
        links: {
            storybook: {
                href: '/sdds-giga-science-storybook/',
            },
            documentation: {
                href: '/sdds-giga-science/',
            },
        },
    },
    SDDSFinAI: {
        title: 'React',
        package: '@salutejs/sdds-finai',
        version: PACKAGES_INFO['@salutejs/sdds-finai'][0],
        links: {
            storybook: {
                href: '/sdds-finai-storybook/',
            },
            documentation: {
                href: '/sdds-finai/',
            },
        },
    },
    SDDSPlatformAI: {
        title: 'React',
        package: '@salutejs/sdds-platform-ai',
        version: PACKAGES_INFO['@salutejs/sdds-platform-ai'][0],
        links: {
            storybook: {
                href: '/sdds-platform-ai-storybook/',
            },
            documentation: {
                href: '/sdds-platform-ai/',
            },
        },
    },
    SDDSDFA: {
        title: 'React',
        package: '@salutejs/sdds-dfa',
        version: PACKAGES_INFO['@salutejs/sdds-dfa'][0],
        links: {
            storybook: {
                href: '/sdds-dfa-storybook/',
            },
            documentation: {
                href: '/sdds-dfa/',
            },
        },
    },
    SDDSCS: {
        title: 'React',
        package: '@salutejs/sdds-cs',
        version: PACKAGES_INFO['@salutejs/sdds-cs'][0],
        links: {
            storybook: {
                href: '/sdds-cs-storybook/',
            },
            documentation: {
                href: '/sdds-cs/',
            },
        },
    },
    SDDSScan: {
        title: 'React',
        package: '@salutejs/sdds-scan',
        version: PACKAGES_INFO['@salutejs/sdds-scan'][0],
        links: {
            storybook: {
                href: '/sdds-scan-storybook/',
            },
            documentation: {
                href: '/sdds-scan/',
            },
        },
    },
    SDDSBizcom: {
        title: 'React',
        package: '@salutejs/sdds-bizcom',
        version: PACKAGES_INFO['@salutejs/sdds-bizcom'][0],
        links: {
            storybook: {
                href: '/sdds-bizcom-storybook/',
            },
            documentation: {
                href: '/sdds-bizcom/',
            },
        },
    },
    SDDSNetology: {
        title: 'React',
        package: '@salutejs/sdds-netology',
        version: PACKAGES_INFO['@salutejs/sdds-netology'][0],
        links: {
            storybook: {
                href: '/sdds-netology-storybook/',
            },
            documentation: {
                href: '/sdds-netology/',
            },
        },
    },
    SDDSInsol: {
        title: 'React',
        package: '@salutejs/sdds-insol',
        version: PACKAGES_INFO['@salutejs/sdds-insol'][0],
        links: {
            storybook: {
                href: '/sdds-insol-storybook/',
            },
            documentation: {
                href: '/sdds-insol/',
            },
        },
    },
    SDDSInsolNext: {
        title: 'React',
        package: '@salutejs/sdds-insol-next',
        version: PACKAGES_INFO['@salutejs/sdds-insol-next'][0],
        links: {
            storybook: {
                href: '/sdds-insol-next-storybook/',
            },
            documentation: {
                href: '/sdds-insol-next/',
            },
        },
    },
    SDDSOS: {
        title: 'React',
        package: '@salutejs/sdds-os',
        version: PACKAGES_INFO['@salutejs/sdds-os'][0],
        links: {
            storybook: {
                href: '/sdds-os-storybook/',
            },
        },
    },
};

export type VerticalKey = keyof typeof verticals;
export type Platforms = 'web' | 'viewSystem' | 'composeUi' | 'swiftui';

export type AllPlatformsData = Record<
    VerticalKey,
    Record<'web' | 'viewSystem' | 'composeUi' | 'swiftui', ChangelogItem>
>;

// INFO: Хук объединяет данные о вертикалях и пакетах как нативной платформы так и web
export const useMergedAllPlatformsData = (skipFetch = false) => {
    const [data, setData] = useState<AllPlatformsData>({});
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        if (skipFetch) {
            setLoading(false);

            return;
        }

        const fetchData = async () => {
            try {
                setLoading(true);
                setError(null);

                const androidPlatformsResponse = await fetch(androidPlatformsMetaUrl);
                const iosPlatformsResponse = await fetch(iosPlatformsMetaUrl);

                if (!androidPlatformsResponse.ok) {
                    throw new Error(`HTTP error! status: ${androidPlatformsResponse.status}`);
                }

                if (!iosPlatformsResponse.ok) {
                    throw new Error(`HTTP error! status: ${iosPlatformsResponse.status}`);
                }

                const androidPlatformsData = await androidPlatformsResponse.json();
                const iosPlatformsData = await iosPlatformsResponse.json();

                const verticalsIncludeWebPlatform = Object.keys(verticals);
                const verticalsAll = verticalsIncludeWebPlatform
                    .concat(Object.keys(androidPlatformsData))
                    .concat(Object.keys(iosPlatformsData));

                const result: AllPlatformsData = Array.from(new Set(verticalsAll)).reduce((acc, key) => {
                    const webPlatform = verticalsIncludeWebPlatform.includes(key) ? { React: verticals[key] } : {};

                    return {
                        ...acc,
                        [key]: {
                            ...webPlatform,
                            ...androidPlatformsData[key],
                            ...iosPlatformsData[key],
                        },
                    };
                }, {});

                setData(result);

                const storage = Object.entries(result).reduce((acc, [vertical, platforms]) => {
                    return {
                        ...acc,
                        [vertical]: Object.entries(platforms).reduce(
                            (data, [platform, { title = 'React', version, links }]) => {
                                return {
                                    ...data,
                                    [platform]: {
                                        route: createChangelogLink({ version, vertical, platform }),
                                        changelogURL: links?.changelogData?.href || '',
                                        title,
                                    },
                                };
                            },
                            {},
                        ),
                    };
                }, {});

                localStorage.setItem('CHANGELOG_DATA', JSON.stringify(storage));
            } catch (e) {
                // @ts-ignore
                setError(e?.message || '');

                console.error('Error fetching GitHub data:', e);
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, [skipFetch]);

    return { data, loading, error };
};
