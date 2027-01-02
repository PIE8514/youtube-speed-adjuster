# YouTube Video and Shorts Speed Adjuster

[Chrome Web Store](https://chromewebstore.google.com/detail/dplbjjdhonggfnepdenjpjilcngbbcke) · [Issues](https://github.com/PIE8514/youtube-speed-adjuster/issues) · [Privacy](https://pie8514.github.io/youtube-speed-adjuster/privacy-en.html)

## 한국어

일반 영상과 쇼츠의 속도를 0.25배부터 4배까지 따로 설정합니다. 배속 숫자를 누르면 슬라이더와 프리셋 8개가 열립니다. Shift + 쉼표와 Shift + 마침표로 0.25배씩 조절하고 Alt + 0으로 초기화하세요.

이 폴더에서 Node.js로 `node build.cjs`를 실행하세요. 외부 패키지는 필요 없습니다. Chrome 또는 Brave 확장 프로그램 관리 화면에서 개발자 모드를 켜고 생성된 `extension` 폴더를 로드한 뒤 YouTube를 새로고침하세요.

설정은 브라우저에 저장합니다. 영상 전환을 감지할 때 영상 ID를 메모리에서만 비교합니다. 시청 기록을 저장하거나 전송하지 않습니다. 후원 링크는 비어 있습니다.

## English

Set separate speeds for videos and Shorts from 0.25× to 4×. Click the speed to see the slider and eight presets. Shift + comma slows playback, Shift + period speeds it up, and Alt + 0 resets it.

Run `node build.cjs` in this directory with Node.js. No dependencies are needed. The script copies the runtime files and places en.json and ko.json under the locale directories. In Chrome or Brave, enable developer mode on the extensions page, load the unpacked `extension` folder, and refresh YouTube.

Preferences stay in browser storage. Video IDs are compared in memory to detect navigation. The extension does not store or send viewing history. Support links are unset.

## License

Copyright (C) 2027 PIE8514

This directory is free software under the [GNU General Public License, version 3 only](LICENSE) (SPDX: GPL-3.0-only), without warranty. This license covers the extension and its artwork in this directory, not unrelated website content or third-party trademarks.

공개용 소스는 1.6.3 기반이며 앱 아이콘과 초기화 아이콘을 새로 그렸습니다. 이 폴더에만 GPL 3.0을 적용합니다.

Based on 1.6.3 with independently drawn replacement icons. Run `icons.ps1` with Windows PowerShell to regenerate the PNGs. The reset arrow is inline SVG in speed.js. The store submission uses the earlier artwork.
