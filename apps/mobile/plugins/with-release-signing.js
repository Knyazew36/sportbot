const { withAppBuildGradle } = require('expo/config-plugins');

// Release подписываем своим ключом из ~/.sportbot/keystore.properties (storeFile, storePassword, keyAlias,
// keyPassword). android/ генерируется заново на каждой сборке, поэтому подпись вписывает плагин, а не правка руками.
// Файла нет (чужая машина) — остаётся debug-ключ; build-apk.sh для rustore это не пропустит
const LOAD = `
    def releaseProps = new Properties()
    def releasePropsFile = file(System.getenv('SPORTBOT_KEYSTORE_PROPERTIES') ?: "\${System.getProperty('user.home')}/.sportbot/keystore.properties")
    if (releasePropsFile.exists()) {
        releasePropsFile.withInputStream { releaseProps.load(it) }
    }
    signingConfigs {
        if (releasePropsFile.exists()) {
            release {
                storeFile file(releaseProps['storeFile'])
                storePassword releaseProps['storePassword']
                keyAlias releaseProps['keyAlias']
                keyPassword releaseProps['keyPassword']
            }
        }`;

module.exports = (config) =>
  withAppBuildGradle(config, (mod) => {
    let gradle = mod.modResults.contents;
    if (gradle.includes('releasePropsFile')) return mod;
    const release = /(release \{\s*(?:\/\/.*\s*)*)signingConfig signingConfigs\.debug/;
    if (!gradle.includes('    signingConfigs {') || !release.test(gradle)) {
      throw new Error('with-release-signing: шаблон build.gradle изменился, подпись не вписана');
    }
    gradle = gradle.replace(release, '$1signingConfig releasePropsFile.exists() ? signingConfigs.release : signingConfigs.debug');
    mod.modResults.contents = gradle.replace('    signingConfigs {', () => LOAD.slice(1));
    return mod;
  });
