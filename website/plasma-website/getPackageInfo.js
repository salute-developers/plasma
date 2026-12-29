// eslint-disable-next-line @typescript-eslint/no-var-requires
const { statSync, readFileSync } = require('fs');

const getLatestReleaseVersion = (name) => {
    let [latestVersion, releaseDate] = ['', ''];
    const path = `../../packages/${name}/package.json`;

    try {
        const data = readFileSync(path, 'utf8');
        latestVersion = JSON.parse(data).version;

        const stats = statSync(path);
        const date = stats.mtime;
        const isCurrentYear = new Date().getFullYear() === date.getFullYear();

        releaseDate = new Date(date).toLocaleString('ru', {
            year: isCurrentYear ? undefined : 'numeric',
            month: 'long',
            day: 'numeric',
        });
    } catch (error) {
        // eslint-disable-next-line no-console
        console.log('error', error);
    }

    return [latestVersion, releaseDate];
};

module.exports = {
    '@salutejs/plasma-b2c': getLatestReleaseVersion('plasma-b2c'),
    '@salutejs/plasma-web': getLatestReleaseVersion('plasma-web'),
    '@salutejs/plasma-giga': getLatestReleaseVersion('plasma-giga'),
    '@salutejs/plasma-homeds': getLatestReleaseVersion('plasma-homeds'),
    '@salutejs/plasma-icons': getLatestReleaseVersion('plasma-icons'),
    '@salutejs/sdds-netology': getLatestReleaseVersion('sdds-netology'),
    '@salutejs/sdds-cs': getLatestReleaseVersion('sdds-cs'),
    '@salutejs/sdds-dfa': getLatestReleaseVersion('sdds-dfa'),
    '@salutejs/sdds-finai': getLatestReleaseVersion('sdds-finai'),
    '@salutejs/sdds-insol': getLatestReleaseVersion('sdds-insol'),
    '@salutejs/sdds-insol-next': getLatestReleaseVersion('sdds-insol-next'),
    '@salutejs/sdds-serv': getLatestReleaseVersion('sdds-serv'),
    '@salutejs/sdds-giga-science': getLatestReleaseVersion('sdds-giga-science'),
    '@salutejs/sdds-scan': getLatestReleaseVersion('sdds-scan'),
    '@salutejs/sdds-bizcom': getLatestReleaseVersion('sdds-bizcom'),
    '@salutejs/sdds-platform-ai': getLatestReleaseVersion('sdds-platform-ai'),
    '@salutejs/sdds-os': getLatestReleaseVersion('sdds-os'),
};
