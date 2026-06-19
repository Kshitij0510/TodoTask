const path = require('node:path');
const { buildForge } = require('app-builder-lib');
const { MakerBase } = require('@electron-forge/maker-base');

class MakerNSIS extends MakerBase {
  name = 'nsis';

  defaultPlatforms = ['win32'];

  isSupportedOnCurrentPlatform() {
    return process.platform === 'win32';
  }

  async make(options) {
    return buildForge(
      { dir: options.dir },
      {
        win: [`nsis:${options.targetArch}`],
        config: {
          appId: 'com.electron-todo-task.desktop',
          productName: options.appName,
          directories: {
            output: path.join(options.makeDir, 'nsis'),
          },
          nsis: this.config,
        },
      },
    );
  }
}

module.exports = MakerNSIS;
module.exports.default = MakerNSIS;
